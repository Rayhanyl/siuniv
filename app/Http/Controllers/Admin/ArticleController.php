<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ArticleCategory;
use App\Enums\ArticleStatus;
use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Cms\SaveArticleRequest;
use App\Models\Article;
use App\Traits\AppliesTableQuery;
use App\Traits\Hasfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    use AppliesTableQuery, Hasfile;

    public function index(Request $request): Response
    {
        $query = Article::query()->with('author:id,name');

        if ($category = $request->string('category')->trim()->value()) {
            $query->where('category', $category);
        }

        if ($status = $request->string('status')->trim()->value()) {
            $query->where('status', $status);
        }

        $this->applyTableQuery(
            $query,
            $request,
            ['title', 'excerpt'],
            [
                'id' => 'id',
                'title' => 'title',
                'category' => 'category',
                'status' => 'status',
                'published_at' => 'published_at',
            ],
            'id',
            'desc',
        );

        $articles = $query
            ->paginate($this->resolvePerPage($request))
            ->withQueryString();

        return Inertia::render('Admin/Cms/Articles/Index', [
            'articles' => $articles,
            'filters' => $request->only(['search', 'category', 'status', 'sort', 'direction', 'per_page']),
            'categories' => ArticleCategory::options(),
            'statuses' => ArticleStatus::options(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Cms/Articles/Create', [
            'categories' => ArticleCategory::options(),
            'statuses' => ArticleStatus::options(),
        ]);
    }

    public function store(SaveArticleRequest $request): RedirectResponse
    {
        $data = $request->safe()->except(['thumbnail']);
        $data['slug'] = $this->generateUniqueSlug($data['title']);
        $data['user_id'] = $request->user()->id;
        $data['thumbnail'] = $this->upload_file($request, 'thumbnail', 'cms/articles');
        $data['published_at'] = $this->resolvePublishedAt($data['status'], $data['published_at'] ?? null);

        Article::query()->create($data);

        flashMessage(MessageType::CREATED->message('artikel'));

        return redirect()->route('admin.cms.articles.index');
    }

    public function edit(Article $article): Response
    {
        return Inertia::render('Admin/Cms/Articles/Edit', [
            'article' => $article,
            'categories' => ArticleCategory::options(),
            'statuses' => ArticleStatus::options(),
        ]);
    }

    public function update(SaveArticleRequest $request, Article $article): RedirectResponse
    {
        $data = $request->safe()->except(['thumbnail']);
        $data['slug'] = $this->generateUniqueSlug($data['title'], $article->id);
        $data['thumbnail'] = $this->update_file($request, $article, 'thumbnail', 'cms/articles');
        $data['published_at'] = $this->resolvePublishedAt(
            $data['status'],
            $data['published_at'] ?? $article->published_at?->toDateTimeString(),
        );

        $article->update($data);

        flashMessage(MessageType::UPDATED->message('artikel'));

        return redirect()->route('admin.cms.articles.index');
    }

    public function destroy(Article $article): RedirectResponse
    {
        $this->delete_file($article, 'thumbnail');
        $article->delete();

        flashMessage(MessageType::DELETED->message('artikel'));

        return redirect()->route('admin.cms.articles.index');
    }

    protected function generateUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($title) ?: 'artikel';
        $slug = $baseSlug;
        $counter = 2;

        while (
            Article::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    protected function resolvePublishedAt(string $status, ?string $publishedAt): mixed
    {
        if ($status === ArticleStatus::PUBLISHED->value && empty($publishedAt)) {
            return now();
        }

        return $publishedAt ?: null;
    }
}
