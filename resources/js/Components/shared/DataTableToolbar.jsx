import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { RotateCcw, Search } from 'lucide-react';

export default function DataTableToolbar({
    search = '',
    searchPlaceholder = 'Cari data...',
    onSearchChange,
    perPage = '10',
    onPerPageChange,
    onReset,
    hasActiveFilters = false,
    filters = null,
    actions = null,
}) {
    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => onSearchChange?.(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="h-10 bg-white pl-9 text-sm"
                    />
                </div>

                {filters}

                {onPerPageChange && (
                    <Select
                        value={String(perPage)}
                        onValueChange={(value) => onPerPageChange(value)}
                    >
                        <SelectTrigger className="h-10 w-[124px] bg-white text-xs font-medium">
                            <SelectValue placeholder="10 / hal" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">10 / hal</SelectItem>
                            <SelectItem value="25">25 / hal</SelectItem>
                            <SelectItem value="50">50 / hal</SelectItem>
                            <SelectItem value="100">100 / hal</SelectItem>
                        </SelectContent>
                    </Select>
                )}

                {hasActiveFilters && onReset && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onReset}
                        className="h-10 gap-1.5 text-xs"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset</span>
                    </Button>
                )}
            </div>

            {actions && (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </div>
    );
}
