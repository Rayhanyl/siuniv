@extends('pdf.layout')

@section('title', 'Rekap Presensi - ' . ($schedule->course?->code ?? ''))
@section('doc_badge', 'REKAP PRESENSI KELAS')

@section('content')
    <h2 style="margin: 0 0 12px 0; font-size: 14px; color: #0f172a;">
        Rekap Kehadiran Mahasiswa
    </h2>

    <table class="meta-table">
        <tr>
            <td class="meta-label">Mata Kuliah</td>
            <td><strong>{{ $schedule->course?->code ?? '-' }} — {{ $schedule->course?->name ?? '-' }}</strong></td>
            <td class="meta-label">Tahun Akademik</td>
            <td>{{ $schedule->academicYear?->name ?? '-' }} ({{ $schedule->academicYear?->semester?->value ?? '-' }})</td>
        </tr>
        <tr>
            <td class="meta-label">Dosen Pengampu</td>
            <td>{{ $schedule->teacher?->user?->name ?? '-' }}</td>
            <td class="meta-label">Kelas</td>
            <td>{{ $schedule->classroom?->name ?? '-' }}</td>
        </tr>
        <tr>
            <td class="meta-label">Program Studi</td>
            <td>{{ $schedule->department?->name ?? '-' }}</td>
            <td class="meta-label">Jadwal</td>
            <td>{{ $schedule->day_of_week?->value ?? $schedule->day_of_week }}, {{ substr((string) $schedule->start_time, 0, 5) }}–{{ substr((string) $schedule->end_time, 0, 5) }}</td>
        </tr>
    </table>

    <table class="data-table">
        <thead>
            <tr>
                <th>No</th>
                <th>NIM</th>
                <th>Nama Mahasiswa</th>
                <th class="text-right">Hadir</th>
                <th class="text-right">Pertemuan</th>
                <th class="text-right">Persentase</th>
            </tr>
        </thead>
        <tbody>
            @forelse($rows as $idx => $row)
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td>{{ $row['student_number'] }}</td>
                    <td><strong>{{ $row['name'] }}</strong></td>
                    <td class="text-right">{{ $row['present_count'] }}</td>
                    <td class="text-right">{{ $row['total_sections'] }}</td>
                    <td class="text-right"><strong>{{ number_format((float) $row['attendance_percentage'], 1) }}%</strong></td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align: center; color: #64748b;">
                        Belum ada peserta KRS yang disetujui pada kelas ini.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection
