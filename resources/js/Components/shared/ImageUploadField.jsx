import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import { storageUrl } from '@/lib/formatters';
import { validateImageFile } from '@/lib/validators';
import { ImagePlus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function ImageUploadField({
    id,
    label,
    existingPath = null,
    value = null,
    error = null,
    helperText = 'Format JPG, JPEG, PNG, atau WEBP. Maksimal 2 MB.',
    onChange,
    onClientError,
    previewClassName = 'h-24 w-24 rounded-xl',
}) {
    const inputRef = useRef(null);
    const [objectUrl, setObjectUrl] = useState(null);

    useEffect(() => {
        if (!value) {
            setObjectUrl(null);
            return;
        }

        const nextUrl = URL.createObjectURL(value);
        setObjectUrl(nextUrl);

        return () => {
            URL.revokeObjectURL(nextUrl);
        };
    }, [value]);

    const previewSrc = objectUrl || storageUrl(existingPath);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] ?? null;

        if (!file) {
            onChange?.(null);
            return;
        }

        const { valid, error: validationError } = validateImageFile(file);
        if (!valid) {
            onClientError?.(validationError);
            if (inputRef.current) {
                inputRef.current.value = '';
            }
            return;
        }

        onClientError?.(null);
        onChange?.(file);
    };

    const handleClearSelected = () => {
        onChange?.(null);
        onClientError?.(null);
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    return (
        <div>
            {label && <InputLabel htmlFor={id} value={label} />}

            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div
                    className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-slate-50 text-slate-400 ${previewClassName}`}
                >
                    {previewSrc ? (
                        <img
                            src={previewSrc}
                            alt={label || 'Pratinjau gambar'}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <ImagePlus className="h-6 w-6" />
                    )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                        <input
                            ref={inputRef}
                            id={id}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFileChange}
                            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-navy-900 hover:file:bg-navy-100"
                        />
                        {value && (
                            <button
                                type="button"
                                onClick={handleClearSelected}
                                title="Batalkan pilihan gambar"
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                    <p className="text-xs text-slate-500">{helperText}</p>
                </div>
            </div>

            <InputError message={error} className="mt-2" />
        </div>
    );
}
