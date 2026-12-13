import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ArticleForm from '@/Pages/Admin/Cms/Articles/Partials/ArticleForm';
import { Head } from '@inertiajs/react';

export default function Create({ categories, statuses }) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-lg font-bold text-navy-950">
                    Tambah Artikel Baru
                </h2>
            }
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title="Tambah Artikel" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="CMS Artikel"
                        title="Tulis Artikel / Pengumuman"
                        description="Publikasikan berita kampus, pengumuman KRS/UKT, prestasi, atau informasi beasiswa."
                    />

                    <ArticleForm categories={categories} statuses={statuses} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
