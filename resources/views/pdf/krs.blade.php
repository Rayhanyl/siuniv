@extends('pdf.layout')

@section('title', 'Kartu Rencana Studi - ' . ($studyPlan->student?->student_number ?? ''))
@section('doc_badge', 'KARTU RENCANA STUDI (KRS)')

@section('content')
    <h2 style="margin: 0 0 12px 0; font-size: 14px; color: #0f172a;">
        Kartu Rencana Studi Resmi Mahasiswa
    </h2>

    <table class="meta-table">
        <tr>
            <td class="meta-label">Nama Mahasiswa</td>
            <td><strong>{{ $studyPlan->student?->user?->name ?? '-' }}</strong></td>
            <td class="meta-label">Tahun Akademik</td>
            <td>{{ $studyPlan->academicYear?->name ?? '-' }} ({{ $studyPlan->academicYear?->semester?->value ?? '-' }})</td>
        </tr>
        <tr>
            <td class="meta-label">NIM</td>
            <td><strong>{{ $studyPlan->student?->student_number ?? '-' }}</strong></td>
            <td class="meta-label">Semester</td>
            <td>Semester {{ $studyPlan->semester }}</td>
        </tr>
        <tr>
            <td class="meta-label">Program Studi</td>
            <td>{{ $studyPlan->student?->department?->name ?? '-' }} ({{ $studyPlan->student?->department?->degree ?? '-' }})</td>
            <td class="meta-label">Kelas Induk</td>
            <td>{{ $studyPlan->student?->classroom?->name ?? '-' }}</td>
        </tr>
        <tr>
            <td class="meta-label">Disetujui Oleh</td>
            <td>{{ $studyPlan->reviewer?->name ?? 'Operator Program Studi' }}</td>
            <td class="meta-label">Waktu Persetujuan</td>
            <td>{{ $studyPlan->reviewed_at ? $studyPlan->reviewed_at->format('d/m/Y H:i') . ' WIB' : '-' }}</td>
        </tr>
    </table>

    @php
        $totalCredits = 0;
    @endphp

    <table class="data-table">
        <thead>
            <tr>
                <th>No</th>
                <th>Kode</th>
                <th>Mata Kuliah</th>
                <th>Kelas</th>
                <th>Jadwal & Ruang</th>
                <th>Dosen Pengampu</th>
                <th class="text-right">SKS</th>
            </tr>
        </thead>
        <tbody>
            @foreach($studyPlan->schedules as $idx => $schedule)
                @php
                    $credit = (int) ($schedule->course?->credit ?? 0);
                    $totalCredits += $credit;
                @endphp
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td>{{ $schedule->course?->code ?? '-' }}</td>
                    <td><strong>{{ $schedule->course?->name ?? '-' }}</strong></td>
                    <td>{{ $schedule->classroom?->name ?? '-' }}</td>
                    <td>
                        {{ $schedule->day_of_week?->value ?? $schedule->day_of_week }},
                        {{ substr((string) $schedule->start_time, 0, 5) }}–{{ substr((string) $schedule->end_time, 0, 5) }}
                        <br>
                        <span style="color: #64748b;">{{ $schedule->room ?? '-' }}</span>
                    </td>
                    <td>{{ $schedule->teacher?->user?->name ?? '-' }}</td>
                    <td class="text-right">{{ $credit }}</td>
                </tr>
            @endforeach
            <tr>
                <td colspan="6" class="text-right"><strong>Total SKS Diambil</strong></td>
                <td class="text-right"><strong>{{ $totalCredits }} SKS</strong></td>
            </tr>
        </tbody>
    </table>
@endsection
