import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useTableFilters({ routeName, routeParams = {}, initialFilters = {} }) {
    const [filters, setFilters] = useState({
        search: initialFilters.search ?? '',
        sort: initialFilters.sort ?? '',
        direction: initialFilters.direction ?? 'desc',
        per_page: String(initialFilters.per_page ?? 10),
        ...initialFilters,
    });

    const isFirstRender = useRef(true);
    const debounceRef = useRef(null);

    const visitWithFilters = useCallback(
        (nextFilters) => {
            const cleanParams = Object.entries(nextFilters).reduce((acc, [key, value]) => {
                if (value !== '' && value !== null && value !== undefined && value !== 'all') {
                    acc[key] = value;
                }
                return acc;
            }, {});

            router.get(route(routeName, routeParams), cleanParams, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [routeName, routeParams],
    );

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            visitWithFilters({ ...filters, page: 1 });
        }, 300);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [filters.search]); // eslint-disable-line react-hooks/exhaustive-deps

    const updateFilter = useCallback(
        (key, value) => {
            setFilters((prev) => {
                const updated = { ...prev, [key]: value, page: 1 };
                if (key !== 'search') {
                    visitWithFilters(updated);
                }
                return updated;
            });
        },
        [visitWithFilters],
    );

    const toggleSort = useCallback(
        (column) => {
            setFilters((prev) => {
                const isSame = prev.sort === column;
                const nextDirection =
                    isSame && prev.direction === 'asc' ? 'desc' : 'asc';
                const updated = {
                    ...prev,
                    sort: column,
                    direction: nextDirection,
                    page: 1,
                };
                visitWithFilters(updated);
                return updated;
            });
        },
        [visitWithFilters],
    );

    const resetFilters = useCallback(() => {
        const cleared = Object.keys(filters).reduce((acc, key) => {
            if (key === 'per_page') {
                acc[key] = '10';
            } else if (key === 'direction') {
                acc[key] = 'desc';
            } else {
                acc[key] = '';
            }
            return acc;
        }, {});

        setFilters(cleared);
        visitWithFilters(cleared);
    }, [filters, visitWithFilters]);

    return {
        filters,
        updateFilter,
        toggleSort,
        resetFilters,
    };
}
