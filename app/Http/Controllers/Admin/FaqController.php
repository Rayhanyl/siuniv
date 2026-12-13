<?php

namespace App\Http\Controllers\Admin;

use App\Enums\FaqCategory;
use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Cms\SaveFaqRequest;
use App\Models\Faq;
use App\Traits\AppliesTableQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FaqController extends Controller
{
    use AppliesTableQuery;

    public function index(Request $request): Response
    {
        $query = Faq::query();

        if ($category = $request->string('category')->trim()->value()) {
            $query->where('category', $category);
        }

        if ($request->filled('is_active') && in_array($request->input('is_active'), ['0', '1'], true)) {
            $query->where('is_active', (bool) $request->input('is_active'));
        }

        $this->applyTableQuery(
            $query,
            $request,
            ['question', 'answer'],
            [
                'id' => 'id',
                'question' => 'question',
                'category' => 'category',
                'sort_order' => 'sort_order',
                'is_active' => 'is_active',
            ],
            'sort_order',
            'asc',
        );

        return Inertia::render('Admin/Cms/Faqs/Index', [
            'faqs' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['search', 'category', 'is_active', 'sort', 'direction', 'per_page']),
            'categories' => FaqCategory::options(),
        ]);
    }

    public function store(SaveFaqRequest $request): RedirectResponse
    {
        Faq::query()->create($request->validated());

        flashMessage(MessageType::CREATED->message('FAQ'));

        return redirect()->route('admin.cms.faqs.index');
    }

    public function update(SaveFaqRequest $request, Faq $faq): RedirectResponse
    {
        $faq->update($request->validated());

        flashMessage(MessageType::UPDATED->message('FAQ'));

        return redirect()->route('admin.cms.faqs.index');
    }

    public function destroy(Faq $faq): RedirectResponse
    {
        $faq->delete();

        flashMessage(MessageType::DELETED->message('FAQ'));

        return redirect()->route('admin.cms.faqs.index');
    }
}
