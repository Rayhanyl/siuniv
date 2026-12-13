import { BRAND } from '@/lib/brand';
import { cn } from '@/lib/utils';

export function BrandMark({ className = 'h-10 w-10', inverted = false }) {
    return (
        <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={cn('shrink-0', className)}
            aria-hidden="true"
        >
            <rect
                width="64"
                height="64"
                rx="16"
                fill={inverted ? '#132E57' : '#0F274A'}
            />
            <rect
                x="3"
                y="3"
                width="58"
                height="58"
                rx="13"
                stroke="#D4A037"
                strokeOpacity={inverted ? '0.6' : '0.4'}
                strokeWidth="1.5"
            />
            <path
                d="M32 12L48 20.5V34.5C48 44.2 41.1 50.6 32 53C22.9 50.6 16 44.2 16 34.5V20.5L32 12Z"
                fill={inverted ? '#0B1D39' : '#16386A'}
                stroke="#D4A037"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <path
                d="M32 20L40.5 41H36.2L34.4 36.2H29.6L27.8 41H23.5L32 20ZM30.8 32.6H33.2L32 29.2L30.8 32.6Z"
                fill="#F8FAFC"
            />
            <circle cx="32" cy="16.5" r="2.2" fill="#E3B341" />
        </svg>
    );
}

export default function ApplicationLogo({
    className = '',
    markClassName = 'h-9 w-9',
    showWordmark = false,
    showSubtitle = false,
    inverted = false,
}) {
    if (!showWordmark) {
        return <BrandMark className={className || markClassName} inverted={inverted} />;
    }

    return (
        <div className={cn('inline-flex items-center gap-3', className)}>
            <BrandMark className={markClassName} inverted={inverted} />
            <div className="flex flex-col leading-none">
                <div className="flex items-center gap-1.5">
                    <span
                        className={cn(
                            'text-lg font-extrabold tracking-tight',
                            inverted ? 'text-white' : 'text-navy-900',
                        )}
                    >
                        {BRAND.name}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                </div>
                {showSubtitle && (
                    <span
                        className={cn(
                            'mt-1 text-[11px] font-medium tracking-wide',
                            inverted ? 'text-navy-200' : 'text-slate-500',
                        )}
                    >
                        {BRAND.subtitle}
                    </span>
                )}
            </div>
        </div>
    );
}
