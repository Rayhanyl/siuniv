<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Controller;
use App\Models\Grade;
use App\Models\Schedule;
use App\Services\StudyResultService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class GradeUnlockController extends Controller
{
    public function __construct(
        protected StudyResultService $studyResultService,
    ) {}

    public function __invoke(Request $request, Schedule $schedule): RedirectResponse
    {
        $this->authorize('unlockSchedule', [Grade::class, $schedule]);
        $this->studyResultService->unlockSchedule($schedule, $request->user());

        flashMessage('Kunci nilai kelas berhasil dibuka kembali. Dosen kini dapat memperbarui nilai.');

        return back();
    }
}
