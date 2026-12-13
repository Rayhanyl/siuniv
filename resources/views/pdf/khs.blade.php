@extends('pdf.layout')

@section('title', 'Kartu Hasil Studi - ' . ($studyResult->student?->student_number ?? ''))
@section('doc_badge', 'KARTU HASIL STUDI (KHS)')

@section('content')
    <h2 style="margin: 0 0 12px 0; font-size: 14px; color: #0f172a;">
        Kartu Hasil Studi Mahasiswa
    </h2>

    <table class="meta-table">
        <tr>
            <td class="meta-label">Nama Mahasiswa</td>
            <td><strong>{{ $studyResult->student?->user?->name ?? '-' }}</strong></td>
            <td class="meta-label">Tahun Akademik</td>
            <td>{{ $studyResult->academicYear?->name ?? '-' }} ({{ $studyResult->academicYear?->semester?->value ?? '-' }})</td>
        </tr>
        <tr>
            <td class="meta-label">NIM</td>
            <td><strong>{{ $studyResult->student?->student_number ?? '-' }}</strong></td>
            <td class="meta-label">Semester</td>
            <td>Semester {{ $studyResult->semester }}</td>
        </tr>
        <tr>
            <td class="meta-label">Program Studi</td>
            <td>{{ $studyResult->student?->department?->name ?? '-' }} ({{ $studyResult->student?->department?->degree ?? '-' }})</td>
            <td class="meta-label">Kelas Induk</td>
            <td>{{ $studyResult->student?->classroom?->name ?? '-' }}</td>
        </tr>
    </table>

    @php
        $totalCredits = 0;
        $totalPoints = 0;
    @endphp

    <table class="data-table">
        <thead>
            <tr>
                <th>No</th>
                <th>Kode</th>
                <th>Mata Kuliah</th>
                <th class="text-right">SKS</th>
                <th class="text-right">Nilai Angka</th>
                <th class="text-right">Huruf</th>
                <th class="text-right">Bobot</th>
                <th class="text-right">Mutu</th>
            </tr>
        </thead>
        <tbody>
            @foreach($studyResult->grades as $idx => $item)
                @php
                    $credit = (int) ($item->course?->credit ?? 0);
                    $quality = $credit * (float) $item->weight_of_value;
                    $totalCredits += $credit;
                    $totalPoints += $quality;
                @endphp
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td>{{ $item->course?->code ?? '-' }}</td>
                    <td><strong>{{ $item->course?->name ?? '-' }}</strong></td>
                    <td class="text-right">{{ $credit }}</td>
                    <td class="text-right">{{ number_format((float) $item->grade, 2) }}</td>
                    <td class="text-right"><strong>{{ $item->letter }}</strong></td>
                    <td class="text-right">{{ number_format((float) $item->weight_of_value, 2) }}</td>
                    <td class="text-right">{{ number_format($quality, 2) }}</td>
                </tr>
            @endforeach
            <tr>
                <td colspan="3" class="text-right"><strong>Total</strong></td>
                <td class="text-right"><strong>{{ $totalCredits }} SKS</strong></td>
                <td colspan="3"></td>
                <td class="text-right"><strong>{{ number_format($totalPoints, 2) }}</strong></td>
            </tr>
        </tbody>
    </table>

    <div class="summary-box">
        <table style="width: 100%; border-collapse: collapse;">
            <tr>
                <td>Indeks Prestasi Semester (IPS)</td>
                <td class="text-right"><strong>{{ number_format((float) $studyResult->gpa, 2) }}</strong></td>
            </tr>
            <tr>
                <td>Indeks Prestasi Kumulatif (IPK)</td>
                <td class="text-right"><strong>{{ number_format((float) ($cumulative['ipk'] ?? 0), 2) }} ({{ $cumulative['total_credits'] ?? 0 }} SKS)</strong></td>
            </tr>
        </table>
    </div>
@endsection
