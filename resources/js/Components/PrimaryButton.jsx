export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center justify-center gap-2 rounded-lg border border-transparent bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-150 ease-in-out hover:bg-navy-800 focus:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2 active:bg-navy-950 disabled:cursor-not-allowed disabled:opacity-50 ${
                    className
                }`
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
