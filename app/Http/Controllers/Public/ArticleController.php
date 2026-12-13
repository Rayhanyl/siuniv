<?php

namespace App\Http\Controllers\Public;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Http\Controllers\Controller;
use App\Models\Article;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->string('search', '')->limit(100, ''));
        $category = trim((string) $request->string('category', ''));

        $validCategories = collect(ArticleCategory::cases())->pluck('value')->all();

        $articles = Article::query()
            ->with('author:id,name')
            ->where('status', ArticleStatus::PUBLISHED->value)
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('excerpt', 'like', "%{$search}%");
                });
            })
            ->when(in_array($category, $validCategories, true), function ($query) use ($category) {
                $query->where('category', $category);
            })
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('Public/Articles/Index', [
            'articles' => $articles,
            'categories' => ArticleCategory::options(),
            'filters' => [
                'search' => $search,
                'category' => $category,
            ],
        ]);
    }

    public function show(string $slug): Response
    {
        $article = Article::query()
            ->with('author:id,name')
            ->where('status', ArticleStatus::PUBLISHED->value)
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedArticles = Article::query()
            ->with('author:id,name')
            ->where('status', ArticleStatus::PUBLISHED->value)
            ->where('id', '!=', $article->id)
            ->orderByRaw('CASE WHEN category = ? THEN 0 ELSE 1 END', [$article->category?->value ?? $article->category])
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        return Inertia::render('Public/Articles/Show', [
            'article' => $article,
            'relatedArticles' => $relatedArticles,
        ]);
    }
}
