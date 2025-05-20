<?php

namespace App\Traits;

use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

trait Hasfile
{
    public function upload_file(Request $request, $column, $folder): ?string
    {
        return $request->hasFile($column) ? $request->file($column)->store($folder) : null;
    }

    public function update_file(Request $request, Model $model, $column, $folder): ?string
    {
        if ($request->hasFile($column)) {
            $this->delete_file($model, $column);
            $thunmail = $request->file($column)->store($folder);
        }else{
            $thunmail = $model->$column;
        }

        return $thunmail;
    }

    public function delete_file(Model $model, $column): void
    {
        if ($model->$column) {
            Storage::delete($model->$column);
        }
    }
}