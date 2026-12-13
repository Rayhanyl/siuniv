import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ArticleForm from '@/Pages/Admin/Cms/Articles/Partials/ArticleForm';
import { Head } from '@inertiajs/react';

export default function Edit({ article, categories, statuses }) {
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-lg font-bold text-navy-950">
                    Edit Artikel
                </h2>
            }
            skeleton={<FormSkeleton fields={5} />}
        >
            <Head title={`Edit: ${article.title}`} />

            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="CMS Artikel"
                        title="Perbarui Artikel / Pengumuman"
                        description="Ubah konten, kategori, thumbnail, atau status publikasi artikel."
                    />

                    <ArticleForm
                        article={article}
                        categories={categories}
                        statuses={statuses}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
