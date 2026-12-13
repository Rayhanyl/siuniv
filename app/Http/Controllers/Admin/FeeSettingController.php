<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveFeeSettingRequest;
use App\Models\AcademicYear;
use App\Models\Department;
use App\Models\FeeSetting;
use App\Traits\AppliesTableQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeeSettingController extends Controller
{
    use AppliesTableQuery;

    public function index(Request $request): Response
    {
        $query = FeeSetting::query()
            ->with(['academicYear:id,name,semester', 'department:id,name,code']);

        $this->applyTableQuery(
            $query,
            $request,
            [],
            ['id' => 'id', 'max_installments' => 'max_installments', 'min_first_installment_percent' => 'min_first_installment_percent'],
            'id',
            'asc',
        );

        return Inertia::render('Admin/FeeSettings/Index', [
            'feeSettings' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['sort', 'direction', 'per_page']),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'semester']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function store(SaveFeeSettingRequest $request): RedirectResponse
    {
        $data = $this->normalizeInstallmentRules($request->validated());

        FeeSetting::query()->create($data);

        flashMessage(MessageType::CREATED->message('aturan cicilan UKT'));

        return redirect()->route('admin.fee-settings.index');
    }

    public function update(SaveFeeSettingRequest $request, FeeSetting $feeSetting): RedirectResponse
    {
        $data = $this->normalizeInstallmentRules($request->validated());

        $feeSetting->update($data);

        flashMessage(MessageType::UPDATED->message('aturan cicilan UKT'));

        return redirect()->route('admin.fee-settings.index');
    }

    public function destroy(FeeSetting $feeSetting): RedirectResponse
    {
        if (is_null($feeSetting->academic_year_id) && is_null($feeSetting->department_id)) {
            flashMessage('Aturan cicilan default global tidak dapat dihapus.', 'error');

            return redirect()->route('admin.fee-settings.index');
        }

        $feeSetting->delete();

        flashMessage(MessageType::DELETED->message('aturan cicilan UKT'));

        return redirect()->route('admin.fee-settings.index');
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function normalizeInstallmentRules(array $data): array
    {
        if (! ($data['allow_installment'] ?? false)) {
            $data['max_installments'] = 1;
        }

        return $data;
    }
}
