export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateImageFile(file) {
    if (!file) {
        return { valid: true, error: null };
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
        return {
            valid: false,
            error: 'Format gambar harus JPG, JPEG, PNG, atau WEBP (file SVG tidak diizinkan).',
        };
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return {
            valid: false,
            error: 'Ukuran gambar maksimal 2 MB.',
        };
    }

    return { valid: true, error: null };
}

export function sumWeights(components = []) {
    const total = components.reduce((acc, row) => {
        const val = Number(row?.weight ?? 0);
        return acc + (Number.isNaN(val) ? 0 : val);
    }, 0);

    return Math.round(total * 100) / 100;
}

export function checkScaleGaps(scales = []) {
    if (scales.length < 2) {
        return 'Minimal harus terdapat 2 rentang skala nilai.';
    }

    const letters = scales.map((s) => String(s?.letter ?? '').trim().toUpperCase());
    if (letters.some((l) => !l)) {
        return 'Setiap baris skala wajib memiliki huruf mutu.';
    }
    if (new Set(letters).size !== letters.length) {
        return 'Huruf mutu tidak boleh duplikat.';
    }

    const sorted = [...scales]
        .map((s) => ({
            letter: String(s.letter).trim().toUpperCase(),
            min: Math.round(Number(s.min_score) * 100) / 100,
            max: Math.round(Number(s.max_score) * 100) / 100,
        }))
        .sort((a, b) => a.min - b.min);

    if (Math.abs(sorted[0].min - 0) > 0.001 || Math.abs(sorted[sorted.length - 1].max - 100) > 0.001) {
        return 'Rentang skala wajib dimulai dari 0.00 hingga 100.00.';
    }

    for (let i = 0; i < sorted.length; i += 1) {
        if (sorted[i].max <= sorted[i].min) {
            return `Batas atas huruf ${sorted[i].letter} harus lebih besar dari batas bawah.`;
        }

        if (i > 0) {
            const expectedMin = Math.round((sorted[i - 1].max + 0.01) * 100) / 100;
            if (Math.abs(sorted[i].min - expectedMin) > 0.001) {
                return `Rentang ${sorted[i - 1].letter} (${sorted[i - 1].max}) dan ${sorted[i].letter} (${sorted[i].min}) harus bersambung selisih 0.01.`;
            }
        }
    }

    return null;
}
