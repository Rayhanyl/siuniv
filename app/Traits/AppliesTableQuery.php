<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

trait AppliesTableQuery
{
    /**
     * Apply whitelisted search, sorting, and bounded pagination to an Eloquent query.
     *
     * @param  array<int, string>  $searchableColumns
     * @param  array<string, string>  $sortableColumns  map of request sort key => database column
     */
    protected function applyTableQuery(
        Builder $query,
        Request $request,
        array $searchableColumns = [],
        array $sortableColumns = ['id' => 'id'],
        string $defaultSort = 'id',
        string $defaultDirection = 'desc',
    ): Builder {
        $search = trim((string) $request->input('search', ''));

        if ($search !== '' && $searchableColumns !== []) {
            $query->where(function (Builder $subQuery) use ($searchableColumns, $search) {
                foreach ($searchableColumns as $index => $column) {
                    $method = $index === 0 ? 'where' : 'orWhere';
                    $subQuery->{$method}($column, 'like', "%{$search}%");
                }
            });
        }

        $sortKey = (string) $request->input('sort', $defaultSort);
        $sortColumn = $sortableColumns[$sortKey] ?? ($sortableColumns[$defaultSort] ?? 'id');

        $direction = strtolower((string) $request->input('direction', $defaultDirection));
        $sortDirection = in_array($direction, ['asc', 'desc'], true) ? $direction : $defaultDirection;

        return $query->orderBy($sortColumn, $sortDirection);
    }

    protected function resolvePerPage(Request $request, int $default = 10, int $max = 100): int
    {
        $perPage = (int) $request->input('per_page', $default);

        if ($perPage < 1) {
            return $default;
        }

        return min($perPage, $max);
    }
}
