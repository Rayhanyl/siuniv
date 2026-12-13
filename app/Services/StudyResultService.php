<?php

namespace App\Services;

use App\Enums\StudyPlanStatus;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Grade;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\StudyPlan;
use App\Models\StudyResult;
use App\Models\StudyResultGrade;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class StudyResultService
{
    public function __construct(
        protected GradingConfigResolver $resolver,
        protected AttendanceService $attendanceService,
    ) {}

    public function isScheduleLocked(Schedule $schedule): bool
    {
        return Grade::query()
            ->where('schedule_id', $schedule->id)
            ->where('is_locked', true)
            ->exists();
    }

    /**
     * @return Collection<int, mixed>
     */
    public function getTeacherSchedules(int $teacherId, ?AcademicYear $activeYear): Collection
    {
        return Schedule::query()
            ->with(['course:id,code,name,credit', 'classroom:id,name', 'department:id,name,code', 'academicYear:id,name,semester,is_grade_open'])
            ->withCount([
                'studyPlans as approved_participants_count' => fn ($q) => $q->where('status', StudyPlanStatus::APPROVED->value),
            ])
            ->where('teacher_id', $teacherId)
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get()
            ->map(function (Schedule $schedule) {
                return [
                    'id' => $schedule->id,
                    'course_id' => $schedule->course_id,
                    'course_code' => $schedule->course?->code,
                    'course_name' => $schedule->course?->name,
                    'credit' => (int) ($schedule->course?->credit ?? 0),
                    'classroom_name' => $schedule->classroom?->name,
                    'department_name' => $schedule->department?->name,
                    'academic_year_name' => $schedule->academicYear?->name,
                    'academic_year_semester' => $schedule->academicYear?->semester?->value,
                    'is_grade_open' => (bool) ($schedule->academicYear?->is_grade_open ?? false),
                    'participants_count' => (int) ($schedule->approved_participants_count ?? 0),
                    'is_locked' => $this->isScheduleLocked($schedule),
                ];
            })
            ->values();
    }

    /**
     * @return array<string, mixed>
     */
    public function getScheduleGradingSheet(Schedule $schedule, ?string $activeCategory = null, ?int $activeSection = 1): array
    {
        $weights = $this->resolver->resolveWeights(
            $schedule->course_id,
            $schedule->department_id,
            $schedule->academic_year_id,
        );
        $scales = $this->resolver->resolveScales($schedule->department_id);
        $isLocked = $this->isScheduleLocked($schedule);

        $students = $this->attendanceService->getApprovedStudents($schedule);

        $allGrades = Grade::query()
            ->where('schedule_id', $schedule->id)
            ->get();

        $allAttendances = Attendance::query()
            ->where('schedule_id', $schedule->id)
            ->get(['student_id', 'section', 'status']);

        $totalAttendanceSections = $allAttendances->pluck('section')->unique()->count();

        $categoryList = collect($weights)->pluck('category')->values()->all();
        $selectedCategory = $activeCategory && collect($categoryList)->contains(fn ($c) => strcasecmp($c, $activeCategory) === 0)
            ? collect($categoryList)->first(fn ($c) => strcasecmp($c, $activeCategory) === 0)
            : ($categoryList[0] ?? 'Tugas');

        $rows = $students->map(function (Student $student) use (
            $weights,
            $scales,
            $allGrades,
            $allAttendances,
            $totalAttendanceSections,
            $selectedCategory,
            $activeSection,
        ) {
            $studentGrades = $allGrades->where('student_id', $student->id);
            $componentScores = [];
            $weightedSum = 0.0;

            foreach ($weights as $comp) {
                $catName = $comp['category'];
                $weightPct = (float) $comp['weight'];

                $matchingGrades = $studentGrades->filter(
                    fn (Grade $g) => strcasecmp($g->category, $catName) === 0,
                );

                if ($matchingGrades->isNotEmpty()) {
                    $catAvg = round((float) $matchingGrades->avg('grade'), 2);
                } elseif (strcasecmp($catName, 'Presensi') === 0 && $totalAttendanceSections > 0) {
                    $presentCount = $allAttendances
                        ->where('student_id', $student->id)
                        ->where('status', true)
                        ->count();
                    $catAvg = round(($presentCount / $totalAttendanceSections) * 100, 2);
                } else {
                    $catAvg = 0.0;
                }

                $componentScores[$catName] = $catAvg;
                $weightedSum += ($weightPct / 100.0) * $catAvg;
            }

            $finalScore = round($weightedSum, 2);
            $resolved = $this->resolver->resolveLetterGrade($finalScore, $scales);

            $editingMatch = $studentGrades->first(
                fn (Grade $g) => strcasecmp($g->category, (string) $selectedCategory) === 0
                    && ((int) ($g->section ?? 1) === (int) ($activeSection ?? 1)),
            );

            return [
                'student_id' => $student->id,
                'student_number' => $student->student_number,
                'name' => $student->user?->name ?? $student->student_number,
                'classroom_name' => $student->classroom?->name ?? '-',
                'input_grade' => $editingMatch ? (float) $editingMatch->grade : 0,
                'component_scores' => $componentScores,
                'final_score' => $finalScore,
                'letter' => $resolved['letter'],
                'weight_of_value' => $resolved['weight_of_value'],
                'is_passing' => $resolved['is_passing'],
            ];
        })->values();

        return [
            'weights' => $weights,
            'scales' => $scales,
            'selected_category' => $selectedCategory,
            'selected_section' => $activeSection ?? 1,
            'is_locked' => $isLocked,
            'rows' => $rows,
        ];
    }

    /**
     * @param  array<int, array{student_id: int, grade: float|int}>  $items
     */
    public function saveGrades(Schedule $schedule, string $category, ?int $section, array $items): void
    {
        $schedule->loadMissing('academicYear');

        if (! ($schedule->academicYear?->is_grade_open ?? false)) {
            throw ValidationException::withMessages([
                'grade' => 'Periode input nilai pada tahun akademik ini sedang ditutup.',
            ]);
        }

        if ($this->isScheduleLocked($schedule)) {
            throw ValidationException::withMessages([
                'grade' => 'Nilai kelas ini telah difinalisasi (terkunci) dan tidak dapat diubah.',
            ]);
        }

        $weights = $this->resolver->resolveWeights(
            $schedule->course_id,
            $schedule->department_id,
            $schedule->academic_year_id,
        );

        $matchedCategory = collect($weights)
            ->pluck('category')
            ->first(fn ($c) => strcasecmp((string) $c, trim($category)) === 0);

        if (! $matchedCategory) {
            throw ValidationException::withMessages([
                'category' => 'Kategori penilaian tidak terdaftar pada konfigurasi bobot mata kuliah ini.',
            ]);
        }

        $approvedIds = array_flip($this->attendanceService->getApprovedStudents($schedule)->pluck('id')->all());
        foreach ($items as $item) {
            if (! isset($approvedIds[(int) $item['student_id']])) {
                throw ValidationException::withMessages([
                    'grades' => 'Terdapat mahasiswa yang belum terdaftar pada KRS disetujui jadwal ini.',
                ]);
            }
        }

        $sectionVal = $section ?? 1;

        DB::transaction(function () use ($schedule, $matchedCategory, $sectionVal, $items) {
            foreach ($items as $item) {
                Grade::query()->updateOrCreate(
                    [
                        'schedule_id' => $schedule->id,
                        'student_id' => (int) $item['student_id'],
                        'category' => $matchedCategory,
                        'section' => $sectionVal,
                    ],
                    [
                        'academic_year_id' => $schedule->academic_year_id,
                        'course_id' => $schedule->course_id,
                        'classroom_id' => $schedule->classroom_id,
                        'grade' => round((float) $item['grade'], 2),
                        'is_locked' => false,
                    ],
                );
            }
        });
    }

    public function finalizeSchedule(Schedule $schedule): int
    {
        $schedule->loadMissing(['academicYear', 'course:id,code,name,credit']);

        if (! ($schedule->academicYear?->is_grade_open ?? false)) {
            throw ValidationException::withMessages([
                'grade' => 'Periode input nilai pada tahun akademik ini sedang ditutup.',
            ]);
        }

        $sheet = $this->getScheduleGradingSheet($schedule);
        $defaultCategory = $sheet['weights'][0]['category'] ?? 'Tugas';

        return DB::transaction(function () use ($schedule, $sheet, $defaultCategory) {
            Grade::query()
                ->where('schedule_id', $schedule->id)
                ->update(['is_locked' => true]);

            $processedCount = 0;

            foreach ($sheet['rows'] as $row) {
                $studentId = (int) $row['student_id'];

                $hasGradeRow = Grade::query()
                    ->where('schedule_id', $schedule->id)
                    ->where('student_id', $studentId)
                    ->exists();

                if (! $hasGradeRow) {
                    Grade::query()->create([
                        'academic_year_id' => $schedule->academic_year_id,
                        'schedule_id' => $schedule->id,
                        'course_id' => $schedule->course_id,
                        'student_id' => $studentId,
                        'classroom_id' => $schedule->classroom_id,
                        'category' => $defaultCategory,
                        'section' => 1,
                        'grade' => 0,
                        'is_locked' => true,
                    ]);
                }

                $plan = StudyPlan::query()
                    ->where('student_id', $studentId)
                    ->where('academic_year_id', $schedule->academic_year_id)
                    ->where('status', StudyPlanStatus::APPROVED->value)
                    ->first();

                $student = Student::query()->findOrFail($studentId);
                $semester = (int) ($plan?->semester ?? $student->semester);

                $studyResult = StudyResult::query()->firstOrCreate(
                    [
                        'student_id' => $studentId,
                        'academic_year_id' => $schedule->academic_year_id,
                    ],
                    [
                        'semester' => $semester,
                        'gpa' => 0,
                    ],
                );

                StudyResultGrade::query()->updateOrCreate(
                    [
                        'study_result_id' => $studyResult->id,
                        'course_id' => $schedule->course_id,
                    ],
                    [
                        'letter' => $row['letter'],
                        'weight_of_value' => $row['weight_of_value'],
                        'grade' => $row['final_score'],
                    ],
                );

                $this->recalculateSemesterGpa($studyResult);
                $processedCount++;
            }

            return $processedCount;
        });
    }

    public function unlockSchedule(Schedule $schedule, User $actor): void
    {
        DB::transaction(function () use ($schedule, $actor) {
            Grade::query()
                ->where('schedule_id', $schedule->id)
                ->update(['is_locked' => false]);

            Log::info('Nilai kelas dibuka kuncinya oleh Admin/Operator.', [
                'schedule_id' => $schedule->id,
                'actor_id' => $actor->id,
                'actor_email' => $actor->email,
            ]);
        });
    }

    public function recalculateSemesterGpa(StudyResult $studyResult): float
    {
        $items = StudyResultGrade::query()
            ->with('course:id,credit')
            ->where('study_result_id', $studyResult->id)
            ->get();

        $totalCredits = 0;
        $totalPoints = 0.0;

        foreach ($items as $item) {
            $credit = (int) ($item->course?->credit ?? 0);
            $totalCredits += $credit;
            $totalPoints += $credit * (float) $item->weight_of_value;
        }

        $gpa = $totalCredits > 0 ? round($totalPoints / $totalCredits, 2) : 0.0;
        $studyResult->update(['gpa' => $gpa]);

        return $gpa;
    }

    /**
     * Hitung IPK kumulatif mahasiswa (mengambil nilai terbaik untuk mata kuliah mengulang).
     *
     * @return array{ipk: float, total_credits: int}
     */
    public function computeCumulativeGpa(Student $student): array
    {
        $grades = StudyResultGrade::query()
            ->with('course:id,credit')
            ->whereHas('studyResult', fn ($q) => $q->where('student_id', $student->id))
            ->get();

        $bestByCourse = [];

        foreach ($grades as $item) {
            $courseId = $item->course_id;
            $weight = (float) $item->weight_of_value;
            $credit = (int) ($item->course?->credit ?? 0);

            if (! isset($bestByCourse[$courseId]) || $weight > $bestByCourse[$courseId]['weight']) {
                $bestByCourse[$courseId] = [
                    'weight' => $weight,
                    'credit' => $credit,
                ];
            }
        }

        $totalCredits = 0;
        $totalPoints = 0.0;

        foreach ($bestByCourse as $entry) {
            $totalCredits += $entry['credit'];
            $totalPoints += $entry['credit'] * $entry['weight'];
        }

        return [
            'ipk' => $totalCredits > 0 ? round($totalPoints / $totalCredits, 2) : 0.0,
            'total_credits' => $totalCredits,
        ];
    }
}
