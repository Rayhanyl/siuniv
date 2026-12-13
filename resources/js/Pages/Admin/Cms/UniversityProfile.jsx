import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import ImageUploadField from '@/Components/shared/ImageUploadField';
import PageHeader from '@/Components/shared/PageHeader';
import { FormSkeleton } from '@/Components/shared/PageSkeletons';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Textarea } from '@/Components/ui/textarea';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';

export default function UniversityProfile({ profile }) {
    const {
        data,
        setData,
        post,
        errors,
        setError,
        clearErrors,
        processing,
    } = useForm({
        _method: 'patch',
        university_name: profile?.university_name ?? '',
        tagline: profile?.tagline ?? '',
        accreditation: profile?.accreditation ?? '',
        rector_name: profile?.rector_name ?? '',
        rector_message: profile?.rector_message ?? '',
        history: profile?.history ?? '',
        vision: profile?.vision ?? '',
        mission: profile?.mission ?? '',
        pmb_description: profile?.pmb_description ?? '',
        pmb_schedule: profile?.pmb_schedule ?? '',
        pmb_requirements: profile?.pmb_requirements ?? '',
        logo: null,
        hero_image: null,
        rector_photo: null,
        email: profile?.email ?? '',
        phone: profile?.phone ?? '',
        whatsapp: profile?.whatsapp ?? '',
        service_hours: profile?.service_hours ?? '',
        address: profile?.address ?? '',
        maps_embed_url: profile?.maps_embed_url ?? '',
        instagram_url: profile?.instagram_url ?? '',
        youtube_url: profile?.youtube_url ?? '',
        website_url: profile?.website_url ?? '',
    });

    const handleChange = (field, value) => {
        clearErrors(field);
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();

        post(route('admin.cms.university-profile.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-lg font-bold text-navy-950">
                    Profil Universitas &amp; Info PMB
                </h2>
            }
            skeleton={<FormSkeleton fields={6} />}
        >
            <Head title="Profil Universitas (CMS)" />

            <div className="py-6">
                <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <PageHeader
                        badge="CMS Portal Publik"
                        title="Pengaturan Profil Universitas & Info PMB"
                        description="Kelola identitas kampus, sambutan rektor, visi misi, jadwal PMB, serta informasi kontak publik."
                    />

                    <form
                        onSubmit={submit}
                        className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm"
                    >
                        <Tabs defaultValue="general" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 gap-1 bg-slate-100 p-1 sm:grid-cols-4">
                                <TabsTrigger value="general">Profil Umum</TabsTrigger>
                                <TabsTrigger value="vision">Visi &amp; Sambutan</TabsTrigger>
                                <TabsTrigger value="pmb">Info PMB</TabsTrigger>
                                <TabsTrigger value="contact">Kontak &amp; Maps</TabsTrigger>
                            </TabsList>

                            <TabsContent value="general" className="mt-6 space-y-5">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <InputLabel htmlFor="university_name" value="Nama Universitas" />
                                        <Input
                                            id="university_name"
                                            value={data.university_name}
                                            onChange={(e) => handleChange('university_name', e.target.value)}
                                            className="mt-1.5"
                                            required
                                        />
                                        <InputError message={errors.university_name} className="mt-1.5" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="accreditation" value="Akreditasi Institusi" />
                                        <Input
                                            id="accreditation"
                                            value={data.accreditation}
                                            onChange={(e) => handleChange('accreditation', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.accreditation} className="mt-1.5" />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel htmlFor="tagline" value="Tagline / Slogan Kampus" />
                                    <Input
                                        id="tagline"
                                        value={data.tagline}
                                        onChange={(e) => handleChange('tagline', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.tagline} className="mt-1.5" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="history" value="Sejarah Singkat Universitas" />
                                    <Textarea
                                        id="history"
                                        rows={4}
                                        value={data.history}
                                        onChange={(e) => handleChange('history', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.history} className="mt-1.5" />
                                </div>

                                <div className="grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
                                    <ImageUploadField
                                        id="logo"
                                        label="Logo Universitas"
                                        existingPath={profile?.logo}
                                        value={data.logo}
                                        error={errors.logo}
                                        onChange={(file) => handleChange('logo', file)}
                                        onClientError={(msg) => msg && setError('logo', msg)}
                                    />
                                    <ImageUploadField
                                        id="hero_image"
                                        label="Gambar Hero Beranda"
                                        existingPath={profile?.hero_image}
                                        value={data.hero_image}
                                        error={errors.hero_image}
                                        onChange={(file) => handleChange('hero_image', file)}
                                        onClientError={(msg) => msg && setError('hero_image', msg)}
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value="vision" className="mt-6 space-y-5">
                                <div className="grid gap-6 sm:grid-cols-2">
                                    <div>
                                        <InputLabel htmlFor="rector_name" value="Nama Rektor" />
                                        <Input
                                            id="rector_name"
                                            value={data.rector_name}
                                            onChange={(e) => handleChange('rector_name', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.rector_name} className="mt-1.5" />
                                    </div>
                                    <ImageUploadField
                                        id="rector_photo"
                                        label="Foto Rektor"
                                        existingPath={profile?.rector_photo}
                                        value={data.rector_photo}
                                        error={errors.rector_photo}
                                        onChange={(file) => handleChange('rector_photo', file)}
                                        onClientError={(msg) => msg && setError('rector_photo', msg)}
                                    />
                                </div>

                                <div>
                                    <InputLabel htmlFor="rector_message" value="Sambutan Rektor" />
                                    <Textarea
                                        id="rector_message"
                                        rows={4}
                                        value={data.rector_message}
                                        onChange={(e) => handleChange('rector_message', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.rector_message} className="mt-1.5" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="vision" value="Visi Universitas" />
                                    <Textarea
                                        id="vision"
                                        rows={3}
                                        value={data.vision}
                                        onChange={(e) => handleChange('vision', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.vision} className="mt-1.5" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="mission" value="Misi Universitas (pisahkan per baris)" />
                                    <Textarea
                                        id="mission"
                                        rows={4}
                                        value={data.mission}
                                        onChange={(e) => handleChange('mission', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.mission} className="mt-1.5" />
                                </div>
                            </TabsContent>

                            <TabsContent value="pmb" className="mt-6 space-y-5">
                                <div>
                                    <InputLabel htmlFor="pmb_description" value="Deskripsi Penerimaan Mahasiswa Baru" />
                                    <Textarea
                                        id="pmb_description"
                                        rows={3}
                                        value={data.pmb_description}
                                        onChange={(e) => handleChange('pmb_description', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.pmb_description} className="mt-1.5" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="pmb_schedule" value="Jadwal Gelombang (pisahkan baris atau tanda |)" />
                                    <Textarea
                                        id="pmb_schedule"
                                        rows={3}
                                        value={data.pmb_schedule}
                                        onChange={(e) => handleChange('pmb_schedule', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.pmb_schedule} className="mt-1.5" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="pmb_requirements" value="Syarat Berkas Pendaftaran (pisahkan per baris)" />
                                    <Textarea
                                        id="pmb_requirements"
                                        rows={4}
                                        value={data.pmb_requirements}
                                        onChange={(e) => handleChange('pmb_requirements', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.pmb_requirements} className="mt-1.5" />
                                </div>
                            </TabsContent>

                            <TabsContent value="contact" className="mt-6 space-y-5">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <InputLabel htmlFor="email" value="Email Resmi Kampus" />
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => handleChange('email', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.email} className="mt-1.5" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="phone" value="Nomor Telepon" />
                                        <Input
                                            id="phone"
                                            value={data.phone}
                                            onChange={(e) => handleChange('phone', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.phone} className="mt-1.5" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="whatsapp" value="Nomor WhatsApp PMB (misal 62812...)" />
                                        <Input
                                            id="whatsapp"
                                            value={data.whatsapp}
                                            onChange={(e) => handleChange('whatsapp', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.whatsapp} className="mt-1.5" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="service_hours" value="Jam Layanan" />
                                        <Input
                                            id="service_hours"
                                            value={data.service_hours}
                                            onChange={(e) => handleChange('service_hours', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.service_hours} className="mt-1.5" />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel htmlFor="address" value="Alamat Lengkap Kampus" />
                                    <Textarea
                                        id="address"
                                        rows={2}
                                        value={data.address}
                                        onChange={(e) => handleChange('address', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.address} className="mt-1.5" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="maps_embed_url" value="URL Embed Google Maps (harus diawali https://www.google.com/maps/embed)" />
                                    <Input
                                        id="maps_embed_url"
                                        type="url"
                                        placeholder="https://www.google.com/maps/embed?pb=..."
                                        value={data.maps_embed_url}
                                        onChange={(e) => handleChange('maps_embed_url', e.target.value)}
                                        className="mt-1.5"
                                    />
                                    <InputError message={errors.maps_embed_url} className="mt-1.5" />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-3">
                                    <div>
                                        <InputLabel htmlFor="instagram_url" value="URL Instagram (https://)" />
                                        <Input
                                            id="instagram_url"
                                            type="url"
                                            value={data.instagram_url}
                                            onChange={(e) => handleChange('instagram_url', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.instagram_url} className="mt-1.5" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="youtube_url" value="URL YouTube (https://)" />
                                        <Input
                                            id="youtube_url"
                                            type="url"
                                            value={data.youtube_url}
                                            onChange={(e) => handleChange('youtube_url', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.youtube_url} className="mt-1.5" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="website_url" value="URL Website (https://)" />
                                        <Input
                                            id="website_url"
                                            type="url"
                                            value={data.website_url}
                                            onChange={(e) => handleChange('website_url', e.target.value)}
                                            className="mt-1.5"
                                        />
                                        <InputError message={errors.website_url} className="mt-1.5" />
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>

                        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
                            <Button type="submit" disabled={processing} className="gap-2">
                                <Save className="h-4 w-4" />
                                <span>
                                    {processing ? 'Menyimpan...' : 'Simpan Profil Universitas'}
                                </span>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
