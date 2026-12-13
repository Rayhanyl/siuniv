@extends('pdf.layout')

@section('title', 'Rekap Nilai Kelas - ' . ($schedule->course?->code ?? ''))
@section('doc_badge', 'REKAP NILAI AKHIR')

@section('content')
    <h2 style="margin: 0 0 12px 0; font-size: 14px; color: #0f172a;">
        Rekap Nilai Akhir Mahasiswa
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
    </table>

    <table class="data-table">
        <thead>
            <tr>
                <th>No</th>
                <th>NIM</th>
                <th>Nama Mahasiswa</th>
                <th class="text-right">Nilai Akhir</th>
                <th class="text-right">Huruf Mutu</th>
                <th class="text-right">Bobot IPK</th>
                <th>Keterangan</th>
            </tr>
        </thead>
        <tbody>
            @foreach($rows as $idx => $row)
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td>{{ $row['student_number'] }}</td>
                    <td><strong>{{ $row['name'] }}</strong></td>
                    <td class="text-right">{{ number_format((float) $row['final_score'], 2) }}</td>
                    <td class="text-right"><strong>{{ $row['letter'] }}</strong></td>
                    <td class="text-right">{{ number_format((float) $row['weight_of_value'], 2) }}</td>
                    <td>{{ ($row['is_passing'] ?? false) ? 'Lulus' : 'Tidak Lulus' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
@endsection
