import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function useInertiaLoading({ onlyGet = true } = {}) {
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const offStart = router.on('start', (event) => {
            const visit = event?.detail?.visit;

            if (visit?.prefetch) {
                return;
            }

            if (onlyGet && visit?.method && visit.method !== 'get') {
                return;
            }

            setIsLoading(true);
        });

        const offFinish = router.on('finish', () => {
            setIsLoading(false);
        });

        return () => {
            offStart();
            offFinish();
        };
    }, [onlyGet]);

    return isLoading;
}
