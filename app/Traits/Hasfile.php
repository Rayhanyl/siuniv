<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

trait Hasfile
{
    public function upload_file(Request $request, string $column, string $folder): ?string
    {
        return $request->hasFile($column)
            ? $request->file($column)->store($folder, 'public')
            : null;
    }

    public function update_file(Request $request, Model $model, string $column, string $folder): ?string
    {
        if ($request->hasFile($column)) {
            $this->delete_file($model, $column);

            return $request->file($column)->store($folder, 'public');
        }

        return $model->{$column};
    }

    public function delete_file(Model $model, string $column): void
    {
        if ($model->{$column}) {
            Storage::disk('public')->delete($model->{$column});
        }
    }
}
