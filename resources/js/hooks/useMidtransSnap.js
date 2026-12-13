import { useCallback, useEffect, useState } from 'react';

export function useMidtransSnap({ snapUrl, clientKey, enabled = false }) {
    const [ready, setReady] = useState(() => {
        return typeof window !== 'undefined' && Boolean(window.snap);
    });

    useEffect(() => {
        if (!enabled || !snapUrl || !clientKey || typeof document === 'undefined') {
            return;
        }

        if (window.snap) {
            setReady(true);
            return;
        }

        const existing = document.querySelector(`script[src="${snapUrl}"]`);
        if (existing) {
            const onLoad = () => setReady(Boolean(window.snap));
            existing.addEventListener('load', onLoad);
            return () => existing.removeEventListener('load', onLoad);
        }

        const script = document.createElement('script');
        script.src = snapUrl;
        script.setAttribute('data-client-key', clientKey);
        script.async = true;
        script.onload = () => setReady(Boolean(window.snap));

        document.body.appendChild(script);
    }, [enabled, snapUrl, clientKey]);

    const openSnap = useCallback((snapToken, handlers = {}) => {
        if (typeof window === 'undefined' || !window.snap || !snapToken) {
            return false;
        }

        window.snap.pay(snapToken, {
            onSuccess: (result) => handlers.onSuccess?.(result),
            onPending: (result) => handlers.onPending?.(result),
            onError: (result) => handlers.onError?.(result),
            onClose: () => handlers.onClose?.(),
        });

        return true;
    }, []);

    return { ready, openSnap };
}
