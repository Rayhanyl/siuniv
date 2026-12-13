export default function InputLabel({
    value,
    className = '',
    children,
    ...props
}) {
    return (
        <label
            {...props}
            className={
                `block text-sm font-semibold text-navy-900 ` + className
            }
        >
            {value ? value : children}
        </label>
    );
}
