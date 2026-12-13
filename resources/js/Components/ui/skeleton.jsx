import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-slate-200/85 dark:bg-navy-800/60',
                className,
            )}
            {...props}
        />
    );
}

export { Skeleton };
