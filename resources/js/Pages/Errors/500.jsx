import ErrorPageView from './Partials/ErrorPageView';

export default function ServerError() {
    return (
        <ErrorPageView
            code="500"
            title="Terjadi Gangguan Sistem"
            description="Sistem sedang mengalami kendala teknis sementara. Silakan coba beberapa saat lagi atau hubungi admin akademik."
        />
    );
}
