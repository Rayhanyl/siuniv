import ErrorPageView from './Partials/ErrorPageView';

export default function Forbidden() {
    return (
        <ErrorPageView
            code="403"
            title="Akses Ditolak"
            description="Maaf, Anda tidak memiliki izin untuk mengakses halaman atau sumber daya ini."
        />
    );
}
