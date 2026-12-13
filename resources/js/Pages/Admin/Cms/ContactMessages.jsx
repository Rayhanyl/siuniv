import ConfirmDialog from '@/Components/shared/ConfirmDialog';
import DataTable from '@/Components/shared/DataTable';
import DataTableToolbar from '@/Components/shared/DataTableToolbar';
import PageHeader from '@/Components/shared/PageHeader';
import { TableSkeleton } from '@/Components/shared/PageSkeletons';
import StatusBadge from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { useTableFilters } from '@/hooks/useTableFilters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDateID } from '@/lib/formatters';
import { Head, router } from '@inertiajs/react';
import { CheckCheck, Eye, MailOpen, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function ContactMessages({ messages, filters = {} }) {
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [processing, setProcessing] = useState(false);

    const { filters: tableFilters, updateFilter, toggleSort, resetFilters } =
        useTableFilters({
            routeName: 'admin.cms.contact-messages.index',
            initialFilters: filters,
        });

    const hasActiveFilters = Boolean(tableFilters.search || tableFilters.is_read);

    const handleToggleRead = (msg) => {
        setProcessing(true);
        router.patch(
            route('admin.cms.contact-messages.toggle-read', msg.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (selectedMessage?.id === msg.id) {
                        setSelectedMessage((prev) =>
                            prev ? { ...prev, is_read: !prev.is_read } : null,
                        );
                    }
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        setProcessing(true);
        router.delete(route('admin.cms.contact-messages.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setDeleteTarget(null);
            },
        });
    };

    const columns = [
        {
            key: 'name',
            sortKey: 'name',
            sortable: true,
            label: 'Pengirim',
            render: (row) => (
                <div>
                    <p className="font-bold text-navy-950">{row.name}</p>
                    <p className="text-xs text-slate-500">{row.email}</p>
                </div>
            ),
        },
        {
            key: 'subject',
            sortKey: 'subject',
            sortable: true,
            label: 'Subjek & Pesan',
            render: (row) => (
                <div className="max-w-md">
                    <p className="truncate font-semibold text-navy-900">{row.subject}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {row.message}
                    </p>
                </div>
            ),
        },
        {
            key: 'is_read',
            sortKey: 'is_read',
            sortable: true,
            label: 'Status',
            render: (row) => (
                <StatusBadge status={row.is_read ? 'Sudah Dibaca' : 'Belum Dibaca'} />
            ),
        },
        {
            key: 'created_at',
            sortKey: 'created_at',
            sortable: true,
            label: 'Dikirim Pada',
            render: (row) => (
                <span className="text-xs text-slate-600">
                    {formatDateID(row.created_at)}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Aksi',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (row) => (
                <div className="inline-flex items-center justify-end gap-1.5">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Lihat pesan ${row.subject}`}
                        onClick={() => setSelectedMessage(row)}
                    >
                        <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label="Ubah status baca"
                        disabled={processing}
                        onClick={() => handleToggleRead(row)}
                    >
                        {row.is_read ? (
                            <MailOpen className="h-3.5 w-3.5 text-slate-500" />
                        ) : (
                            <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Hapus pesan ${row.subject}`}
                        onClick={() => setDeleteTarget(row)}
                        className="text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-lg font-bold text-navy-950">
                    Inbox Pesan Kontak
                </h2>
            }
            skeleton={<TableSkeleton rows={6} columns={5} />}
        >
            <Head title="Pesan Kontak (CMS)" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="CMS Portal Publik"
                        title="Inbox Pesan Kontak Publik"
                        description="Tinjau pertanyaan atau masukan yang dikirim pengunjung melalui halaman Kontak."
                    />

                    <DataTableToolbar
                        search={tableFilters.search}
                        searchPlaceholder="Cari pengirim, subjek, atau isi pesan..."
                        onSearchChange={(val) => updateFilter('search', val)}
                        perPage={tableFilters.per_page}
                        onPerPageChange={(val) => updateFilter('per_page', val)}
                        hasActiveFilters={hasActiveFilters}
                        onReset={resetFilters}
                        filters={
                            <Select
                                value={tableFilters.is_read || 'all'}
                                onValueChange={(val) => updateFilter('is_read', val)}
                            >
                                <SelectTrigger className="h-10 w-40 bg-white text-xs font-medium">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="0">Belum Dibaca</SelectItem>
                                    <SelectItem value="1">Sudah Dibaca</SelectItem>
                                </SelectContent>
                            </Select>
                        }
                    />

                    <DataTable
                        columns={columns}
                        paginator={messages}
                        sort={tableFilters.sort}
                        direction={tableFilters.direction}
                        onSort={toggleSort}
                        emptyTitle="Kotak masuk masih kosong"
                        emptyDescription="Pesan dari form Hubungi Kami pada portal publik akan tampil di sini."
                    />
                </div>
            </div>

            <Dialog
                open={Boolean(selectedMessage)}
                onOpenChange={(open) => !open && setSelectedMessage(null)}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-navy-950">
                            {selectedMessage?.subject}
                        </DialogTitle>
                        <DialogDescription>
                            Dari {selectedMessage?.name} ({selectedMessage?.email}) &bull;{' '}
                            {formatDateID(selectedMessage?.created_at)}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                        {selectedMessage?.message}
                    </div>

                    <DialogFooter className="gap-2">
                        {selectedMessage && (
                            <Button
                                type="button"
                                variant="outline"
                                disabled={processing}
                                onClick={() => handleToggleRead(selectedMessage)}
                            >
                                {selectedMessage.is_read
                                    ? 'Tandai Belum Dibaca'
                                    : 'Tandai Sudah Dibaca'}
                            </Button>
                        )}
                        <Button
                            type="button"
                            onClick={() => setSelectedMessage(null)}
                        >
                            Tutup
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus Pesan Kontak?"
                description={`Pesan "${deleteTarget?.subject ?? ''}" dari ${deleteTarget?.name ?? ''} akan dihapus permanen.`}
                confirmLabel="Ya, Hapus"
                processing={processing}
                onConfirm={handleConfirmDelete}
            />
        </AuthenticatedLayout>
    );
}
