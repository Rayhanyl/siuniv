import ErrorPageView from './Partials/ErrorPageView';

export default function NotFound() {
    return (
        <ErrorPageView
            code="404"
            title="Halaman Tidak Ditemukan"
            description="Halaman yang Anda cari tidak tersedia, telah dipindahkan, atau sudah dinonaktifkan."
        />
    );
}
