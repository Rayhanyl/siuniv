import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export default function FaqAccordion({ faqs = [] }) {
    const [openId, setOpenId] = useState(faqs[0]?.id ?? null);

    if (!faqs.length) {
        return (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                Belum ada daftar pertanyaan umum yang tersedia.
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {faqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                    <div
                        key={faq.id}
                        className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:border-gold-300"
                    >
                        <button
                            type="button"
                            onClick={() => setOpenId(isOpen ? null : faq.id)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 shrink-0 rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-bold text-navy-800">
                                    {faq.category}
                                </span>
                                <span className="text-sm font-bold text-navy-950">
                                    {faq.question}
                                </span>
                            </div>
                            <ChevronDown
                                className={cn(
                                    'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
                                    isOpen && 'rotate-180 text-navy-900',
                                )}
                            />
                        </button>
                        {isOpen && (
                            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-sm leading-relaxed text-slate-600">
                                {faq.answer}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
