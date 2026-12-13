<?php

namespace App\Http\Controllers\Public;

use App\Enums\FaqCategory;
use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Faq;
use App\Models\FeeGroup;
use Inertia\Inertia;
use Inertia\Response;

class AdmissionController extends Controller
{
    public function __invoke(): Response
    {
        $departments = Department::query()
            ->with('faculty:id,name,code')
            ->orderBy('name')
            ->get();

        $feeGroups = FeeGroup::query()
            ->orderBy('group')
            ->get();

        $faqs = Faq::query()
            ->where('is_active', true)
            ->whereIn('category', [
                FaqCategory::PMB->value,
                FaqCategory::UKT->value,
                FaqCategory::GENERAL->value,
            ])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('Public/Admission', [
            'departments' => $departments,
            'feeGroups' => $feeGroups,
            'faqs' => $faqs,
        ]);
    }
}
