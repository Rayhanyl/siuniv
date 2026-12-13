<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>@yield('title', 'Dokumen Resmi AKADEMA')</title>
    <style>
        * {
            box-sizing: border-box;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #1e293b;
            line-height: 1.45;
            margin: 0;
            padding: 24px;
        }
        .header {
            border-bottom: 2px solid #0f172a;
            padding-bottom: 12px;
            margin-bottom: 18px;
        }
        .brand-row {
            width: 100%;
            border-collapse: collapse;
        }
        .brand-title {
            font-size: 16px;
            font-weight: bold;
            color: #0f172a;
            margin: 0;
        }
        .brand-sub {
            font-size: 10px;
            color: #475569;
            margin: 2px 0 0 0;
        }
        .badge {
            display: inline-block;
            padding: 3px 8px;
            font-size: 9px;
            font-weight: bold;
            border-radius: 4px;
            text-transform: uppercase;
        }
        .badge-navy {
            background-color: #0f172a;
            color: #fde68a;
        }
        .badge-emerald {
            background-color: #dcfce7;
            color: #166534;
        }
        .badge-amber {
            background-color: #fef3c7;
            color: #92400e;
        }
        .badge-rose {
            background-color: #fee2e2;
            color: #991b1b;
        }
        .meta-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 16px;
        }
        .meta-table td {
            padding: 4px 6px;
            vertical-align: top;
        }
        .meta-label {
            color: #64748b;
            width: 145px;
        }
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
            margin-bottom: 16px;
        }
        .data-table th,
        .data-table td {
            border: 1px solid #cbd5e1;
            padding: 7px 8px;
            text-align: left;
        }
        .data-table th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-size: 10px;
            text-transform: uppercase;
        }
        .text-right {
            text-align: right;
        }
        .summary-box {
            border: 1px solid #cbd5e1;
            background-color: #f8fafc;
            padding: 12px;
            border-radius: 4px;
            margin-bottom: 16px;
        }
        .footer {
            margin-top: 24px;
            padding-top: 10px;
            border-top: 1px solid #e2e8f0;
            font-size: 9px;
            color: #64748b;
        }
    </style>
</head>
<body>
    <div class="header">
        <table class="brand-row">
            <tr>
                <td>
                    <p class="brand-title">{{ $profile->university_name ?? 'AKADEMA — Universitas Terpadu' }}</p>
                    <p class="brand-sub">
                        {{ $profile->address ?? 'Sistem Informasi Akademik Terpadu' }}
                        @if(!empty($profile?->email))
                            • {{ $profile->email }}
                        @endif
                    </p>
                </td>
                <td class="text-right">
                    <span class="badge badge-navy">@yield('doc_badge', 'DOKUMEN RESMI')</span>
                </td>
            </tr>
        </table>
    </div>

    @yield('content')

    <div class="footer">
        Dicetak otomatis melalui Sistem Informasi Akademik AKADEMA pada {{ ($printedAt ?? now())->format('d/m/Y H:i') }} WIB.
    </div>
</body>
</html>
