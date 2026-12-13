export function formatRupiah(amount) {
    const numeric = Number(amount ?? 0);
    if (Number.isNaN(numeric)) {
        return 'Rp 0';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(numeric);
}

export function formatNumberID(value) {
    const numeric = Number(value ?? 0);
    if (Number.isNaN(numeric)) {
        return '0';
    }

    return new Intl.NumberFormat('id-ID').format(numeric);
}

export function formatDateID(dateValue) {
    if (!dateValue) {
        return '-';
    }

    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(parsed);
}

export function formatTime(timeValue) {
    if (!timeValue) {
        return '-';
    }

    return String(timeValue).slice(0, 5);
}

export function formatGPA(value) {
    const numeric = Number(value ?? 0);
    if (Number.isNaN(numeric)) {
        return '0.00';
    }

    return numeric.toFixed(2);
}

export function storageUrl(path) {
    if (!path) {
        return null;
    }

    const trimmed = String(path).trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
        return trimmed;
    }

    return `/storage/${trimmed.replace(/^\/+/, '')}`;
}

export function isSafeHttpsUrl(url) {
    if (!url || typeof url !== 'string') {
        return false;
    }

    try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

export function isValidGoogleMapsEmbedUrl(url) {
    if (!isSafeHttpsUrl(url)) {
        return false;
    }

    return url.startsWith('https://www.google.com/maps/embed');
}

export function getInitials(name = '') {
    return (
        String(name)
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join('') || 'AK'
    );
}
