import ErrorPageView from './Partials/ErrorPageView';

export default function Forbidden({ message }) {
    return (
        <ErrorPageView
            code="403"
            title="Akses Ditolak"
            description={
                message ||
                'Maaf, Anda tidak memiliki izin untuk mengakses halaman atau sumber daya ini.'
            }
        />
    );
}
