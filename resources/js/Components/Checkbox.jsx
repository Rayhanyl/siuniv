export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'h-4 w-4 rounded border-slate-300 text-navy-900 shadow-sm focus:ring-gold-500 ' +
                className
            }
        />
    );
}
