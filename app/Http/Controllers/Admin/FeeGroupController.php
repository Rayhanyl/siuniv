<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveFeeGroupRequest;
use App\Models\FeeGroup;
use App\Traits\AppliesTableQuery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeeGroupController extends Controller
{
    use AppliesTableQuery;

    public function index(Request $request): Response
    {
        $query = FeeGroup::query()->withCount(['students', 'fees']);

        $this->applyTableQuery(
            $query,
            $request,
            ['group', 'amount'],
            ['id' => 'id', 'group' => 'group', 'amount' => 'amount'],
            'group',
            'asc',
        );

        return Inertia::render('Admin/FeeGroups/Index', [
            'feeGroups' => $query->paginate($this->resolvePerPage($request))->withQueryString(),
            'filters' => $request->only(['search', 'sort', 'direction', 'per_page']),
        ]);
    }

    public function store(SaveFeeGroupRequest $request): RedirectResponse
    {
        FeeGroup::query()->create($request->validated());

        flashMessage(MessageType::CREATED->message('golongan UKT'));

        return redirect()->route('admin.fee-groups.index');
    }

    public function update(SaveFeeGroupRequest $request, FeeGroup $feeGroup): RedirectResponse
    {
        $feeGroup->update($request->validated());

        flashMessage(MessageType::UPDATED->message('golongan UKT'));

        return redirect()->route('admin.fee-groups.index');
    }

    public function destroy(FeeGroup $feeGroup): RedirectResponse
    {
        if ($feeGroup->students()->exists() || $feeGroup->fees()->exists()) {
            flashMessage(
                'Golongan UKT tidak dapat dihapus karena masih digunakan pada data mahasiswa atau tagihan UKT.',
                'error',
            );

            return redirect()->route('admin.fee-groups.index');
        }

        $feeGroup->delete();

        flashMessage(MessageType::DELETED->message('golongan UKT'));

        return redirect()->route('admin.fee-groups.index');
    }
}
