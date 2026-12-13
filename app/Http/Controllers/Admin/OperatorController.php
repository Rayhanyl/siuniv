<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MessageType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveOperatorRequest;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Operator;
use App\Services\OperatorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OperatorController extends Controller
{
    public function __construct(
        protected OperatorService $operatorService,
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Operator::class);

        return Inertia::render('Admin/Operators/Index', [
            'operators' => $this->operatorService->paginateForIndex($request),
            'filters' => $request->only(['search', 'faculty_id', 'department_id', 'sort', 'direction', 'per_page']),
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Operator::class);

        return Inertia::render('Admin/Operators/Create', $this->formOptions());
    }

    public function store(SaveOperatorRequest $request): RedirectResponse
    {
        $this->authorize('create', Operator::class);
        $this->operatorService->create($request->validated(), $request->file('avatar'));

        flashMessage(MessageType::CREATED->message('operator'));

        return redirect()->route('admin.operators.index');
    }

    public function edit(Operator $operator): Response
    {
        $this->authorize('update', $operator);
        $operator->load('user:id,name,email,avatar');

        return Inertia::render('Admin/Operators/Edit', [
            'operator' => $operator,
            ...$this->formOptions(),
        ]);
    }

    public function update(SaveOperatorRequest $request, Operator $operator): RedirectResponse
    {
        $this->authorize('update', $operator);
        $this->operatorService->update($operator, $request->validated(), $request->file('avatar'));

        flashMessage(MessageType::UPDATED->message('operator'));

        return redirect()->route('admin.operators.index');
    }

    public function destroy(Operator $operator): RedirectResponse
    {
        $this->authorize('delete', $operator);
        $this->operatorService->delete($operator);

        flashMessage(MessageType::DELETED->message('operator'));

        return redirect()->route('admin.operators.index');
    }

    /**
     * @return array<string, mixed>
     */
    protected function formOptions(): array
    {
        return [
            'faculties' => Faculty::query()->orderBy('name')->get(['id', 'name', 'code']),
            'departments' => Department::query()->orderBy('name')->get(['id', 'faculty_id', 'name', 'code']),
        ];
    }
}
