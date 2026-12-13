import { Skeleton } from '@/Components/ui/skeleton';

export function DashboardSkeleton() {
    return (
        <div className="py-8" aria-busy="true" aria-label="Memuat halaman dasbor">
            <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                {/* Banner Skeleton */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                    <Skeleton className="h-6 w-44 rounded-full" />
                    <Skeleton className="mt-4 h-8 w-72 sm:w-96" />
                    <Skeleton className="mt-3 h-4 w-full max-w-xl" />
                    <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />
                </div>

                {/* 4 Stat / Module Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm"
                        >
                            <Skeleton className="h-10 w-10 rounded-lg" />
                            <Skeleton className="mt-4 h-4 w-32" />
                            <Skeleton className="mt-2 h-3 w-full" />
                            <Skeleton className="mt-1.5 h-3 w-4/5" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function TableSkeleton({ rows = 6, columns = 5 }) {
    return (
        <div className="py-8" aria-busy="true" aria-label="Memuat tabel data">
            <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-1 gap-3">
                        <Skeleton className="h-10 w-full max-w-xs rounded-lg" />
                        <Skeleton className="h-10 w-32 rounded-lg" />
                    </div>
                    <Skeleton className="h-10 w-36 rounded-lg" />
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div
                        className="grid gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3.5"
                        style={{
                            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                        }}
                    >
                        {Array.from({ length: columns }).map((_, index) => (
                            <Skeleton key={index} className="h-4 w-24" />
                        ))}
                    </div>

                    <div className="divide-y divide-slate-100">
                        {Array.from({ length: rows }).map((_, rowIndex) => (
                            <div
                                key={rowIndex}
                                className="grid items-center gap-4 px-5 py-4"
                                style={{
                                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                                }}
                            >
                                {Array.from({ length: columns }).map((__, colIndex) => (
                                    <Skeleton
                                        key={colIndex}
                                        className={
                                            colIndex === 0
                                                ? 'h-4 w-32'
                                                : 'h-4 w-20'
                                        }
                                    />
                                ))}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3.5">
                        <Skeleton className="h-4 w-40" />
                        <div className="flex gap-2">
                            <Skeleton className="h-8 w-8 rounded-md" />
                            <Skeleton className="h-8 w-8 rounded-md" />
                            <Skeleton className="h-8 w-8 rounded-md" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function FormSkeleton({ fields = 4 }) {
    return (
        <div className="py-8" aria-busy="true" aria-label="Memuat formulir">
            <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="mt-2 h-4 w-80 max-w-full" />

                    <div className="mt-6 max-w-xl space-y-5">
                        {Array.from({ length: fields }).map((_, index) => (
                            <div key={index}>
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="mt-2 h-10 w-full rounded-lg" />
                            </div>
                        ))}
                        <Skeleton className="h-10 w-40 rounded-lg" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function AuthFormSkeleton() {
    return (
        <div className="space-y-5" aria-busy="true" aria-label="Memuat halaman autentikasi">
            <div>
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-2 h-10 w-full rounded-lg" />
            </div>
            <div>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-2 h-10 w-full rounded-lg" />
            </div>
            <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-11 w-full rounded-lg" />
        </div>
    );
}

export function LandingSkeleton() {
    return (
        <div className="bg-background py-16" aria-busy="true" aria-label="Memuat halaman">
            <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                <div className="grid gap-10 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        <Skeleton className="h-7 w-56 rounded-full" />
                        <Skeleton className="h-12 w-full max-w-xl" />
                        <Skeleton className="h-12 w-4/5 max-w-lg" />
                        <Skeleton className="h-5 w-full max-w-lg" />
                        <div className="flex gap-4 pt-2">
                            <Skeleton className="h-12 w-48 rounded-xl" />
                            <Skeleton className="h-12 w-40 rounded-xl" />
                        </div>
                    </div>
                    <div className="lg:col-span-5">
                        <Skeleton className="h-72 w-full rounded-2xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}
