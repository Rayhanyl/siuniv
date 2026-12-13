<?php

namespace App\Http\Controllers\Public;

use App\Enums\ArticleStatus;
use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Faq;
use App\Models\Student;
use App\Models\Teachers;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $stats = [
            'faculties' => Faculty::query()->count(),
            'departments' => Department::query()->count(),
            'teachers' => Teachers::query()->count(),
            'active_students' => Student::query()
                ->where('status', StudentStatus::ACTIVE->value)
                ->count(),
            'courses' => Course::query()->count(),
        ];

        $faculties = Faculty::query()
            ->withCount('departments')
            ->with(['departments' => fn ($query) => $query->orderBy('name')])
            ->orderBy('name')
            ->get();

        $featuredDepartments = Department::query()
            ->with('faculty:id,name,code,slug')
            ->withCount(['courses', 'teachers'])
            ->orderByRaw("CASE WHEN accreditation = 'Unggul' THEN 0 ELSE 1 END")
            ->orderBy('name')
            ->limit(6)
            ->get();

        $articles = Article::query()
            ->with('author:id,name')
            ->where('status', ArticleStatus::PUBLISHED->value)
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        $testimonials = Testimonial::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->limit(6)
            ->get();

        $faqs = Faq::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->limit(4)
            ->get();

        return Inertia::render('Public/Home', [
            'stats' => $stats,
            'faculties' => $faculties,
            'featuredDepartments' => $featuredDepartments,
            'articles' => $articles,
            'testimonials' => $testimonials,
            'faqs' => $faqs,
        ]);
    }

    public function about(): Response
    {
        $stats = [
            'faculties' => Faculty::query()->count(),
            'departments' => Department::query()->count(),
            'teachers' => Teachers::query()->count(),
            'active_students' => Student::query()
                ->where('status', StudentStatus::ACTIVE->value)
                ->count(),
        ];

        $faculties = Faculty::query()
            ->withCount(['departments', 'teachers'])
            ->orderBy('name')
            ->get();

        $faqs = Faq::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('Public/About', [
            'stats' => $stats,
            'faculties' => $faculties,
            'faqs' => $faqs,
        ]);
    }
}
