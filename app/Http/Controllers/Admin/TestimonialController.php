<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Cms\SaveTestimonialRequest;
use App\Models\Testimonial;
use App\Traits\AppliesTableQuery;
use App\Traits\Hasfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialController extends Controller
{
    use AppliesTableQuery, Hasfile;

    public function index(Request $request): Response
    {
        $query = Testimonial::query();

        if ($request->filled('is_active') && in_array($request->input('is_active'), ['0', '1'], true)) {
            $query->where('is_active', (bool) $request->input('is_active'));
        }

        $this->applyTableQuery(
            $query,
            $request,
            ['name', 'role_or_batch', 'department_name', 'quote'],
            [
                'id' => 'id',
                'name' => 'name',
                'sort_order' => 'sort_order',
                'is_active' => 'is_active',
            ],
            'sort_order',
            'asc',
        );

        return Inertia::render('Admin/Cms/Testimonials/Index', [
            'testimonials' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['search', 'is_active', 'sort', 'direction', 'per_page']),
        ]);
    }

    public function store(SaveTestimonialRequest $request): RedirectResponse
    {
        $data = $request->safe()->except(['photo']);
        $data['photo'] = $this->upload_file($request, 'photo', 'cms/testimonials');

        Testimonial::query()->create($data);

        flashMessage(MessageType::CREATED->message('testimoni'));

        return redirect()->route('admin.cms.testimonials.index');
    }

    public function update(SaveTestimonialRequest $request, Testimonial $testimonial): RedirectResponse
    {
        $data = $request->safe()->except(['photo']);
        $data['photo'] = $this->update_file($request, $testimonial, 'photo', 'cms/testimonials');

        $testimonial->update($data);

        flashMessage(MessageType::UPDATED->message('testimoni'));

        return redirect()->route('admin.cms.testimonials.index');
    }

    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        $this->delete_file($testimonial, 'photo');
        $testimonial->delete();

        flashMessage(MessageType::DELETED->message('testimoni'));

        return redirect()->route('admin.cms.testimonials.index');
    }
}
