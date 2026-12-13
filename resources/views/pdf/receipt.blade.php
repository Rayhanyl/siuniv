@extends('pdf.layout')

@section('title', 'Kwitansi Pembayaran UKT - ' . $fee->fee_code)
@section('doc_badge', 'KWITANSI UKT')

@section('content')
    <h2 style="margin: 0 0 12px 0; font-size: 14px; color: #0f172a;">
        Bukti Tagihan & Riwayat Pembayaran UKT
    </h2>

    <table class="meta-table">
        <tr>
            <td class="meta-label">Kode Tagihan</td>
            <td><strong>{{ $fee->fee_code }}</strong></td>
            <td class="meta-label">Tahun Akademik</td>
            <td>{{ $fee->academicYear?->name ?? '-' }} ({{ $fee->academicYear?->semester?->value ?? '-' }})</td>
        </tr>
        <tr>
            <td class="meta-label">Nama Mahasiswa</td>
            <td><strong>{{ $fee->student?->user?->name ?? '-' }}</strong></td>
            <td class="meta-label">NIM</td>
            <td>{{ $fee->student?->student_number ?? '-' }}</td>
        </tr>
        <tr>
            <td class="meta-label">Program Studi</td>
            <td>{{ $fee->student?->department?->name ?? '-' }} ({{ $fee->student?->department?->degree ?? '-' }})</td>
            <td class="meta-label">Semester</td>
            <td>Semester {{ $fee->semester }}</td>
        </tr>
        <tr>
            <td class="meta-label">Golongan UKT</td>
            <td>{{ $fee->feeGroup ? 'Golongan ' . $fee->feeGroup->group : '-' }}</td>
            <td class="meta-label">Status Tagihan</td>
            <td>
                @php
                    $statusVal = $fee->status?->value ?? (string) $fee->status;
                    $badgeClass = match ($statusVal) {
                        'Lunas' => 'badge-emerald',
                        'Dicicil' => 'badge-amber',
                        default => 'badge-rose',
                    };
                @endphp
                <span class="badge {{ $badgeClass }}">{{ $statusVal }}</span>
            </td>
        </tr>
    </table>

    <div class="summary-box">
        <table style="width: 100%; border-collapse: collapse;">
            <tr>
                <td>Total Tagihan UKT</td>
                <td class="text-right"><strong>{{ formatRupiah($fee->total_amount) }}</strong></td>
            </tr>
            <tr>
                <td>Total Sudah Dibayar</td>
                <td class="text-right" style="color: #166534;"><strong>{{ formatRupiah($fee->paid_amount) }}</strong></td>
            </tr>
            <tr>
                <td style="padding-top: 6px; border-top: 1px solid #cbd5e1;"><strong>Sisa Tagihan</strong></td>
                <td class="text-right" style="padding-top: 6px; border-top: 1px solid #cbd5e1;">
                    <strong>{{ formatRupiah($fee->remaining_amount) }}</strong>
                </td>
            </tr>
        </table>
    </div>

    <h3 style="margin: 0 0 6px 0; font-size: 12px; color: #0f172a;">Rincian Transaksi Pembayaran</h3>
    <table class="data-table">
        <thead>
            <tr>
                <th>Termin</th>
                <th>ID Order</th>
                <th>Metode</th>
                <th>Status</th>
                <th>Waktu Lunas</th>
                <th>Verifikator</th>
                <th class="text-right">Nominal</th>
            </tr>
        </thead>
        <tbody>
            @forelse($fee->installments as $item)
                @php
                    $itemStatus = $item->status?->value ?? (string) $item->status;
                @endphp
                <tr>
                    <td>Termin #{{ $item->installment_number }}</td>
                    <td>{{ $item->order_id }}</td>
                    <td>{{ strtoupper((string) $item->payment_method) }}</td>
                    <td>{{ $itemStatus }}</td>
                    <td>{{ $item->paid_at ? $item->paid_at->format('d/m/Y H:i') : '-' }}</td>
                    <td>{{ $item->verifier?->name ?? ($itemStatus === 'Sukses' ? 'Otomatis Midtrans' : '-') }}</td>
                    <td class="text-right">{{ formatRupiah($item->amount) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" style="text-align: center; color: #64748b;">
                        Belum ada transaksi pembayaran pada tagihan ini.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection
