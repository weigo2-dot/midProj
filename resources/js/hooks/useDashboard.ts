import { useState, useMemo, ComponentType, useEffect } from 'react';

type Category = {
    id: string;
    name: string;
    icon: ComponentType<{ className?: string }>;
};

export function useDashboard(movies: any[]) {
    const [activeCategory, setActiveCategory] = useState('trending');

    // Pick two random movies from the available list for the top featured slots
    const featuredMovies = useMemo(() => {
        if (!movies || movies.length === 0) return [];
        const pool = [...movies];
        // Fisher-Yates shuffle
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = pool[i];
            pool[i] = pool[j];
            pool[j] = tmp;
        }
        return pool.slice(0, 2);
    }, [movies]);

    const [categories, setCategories] = useState<Category[]>([
        { id: 'trending', name: 'All', icon: ((() => null) as ComponentType<{ className?: string }> ) },
    ]);

    useEffect(() => {
        fetch(route('genres.list'))
            .then(r => r.json())
            .then(d => {
                const gens: Category[] = (d.genres || []).map((g: string) => ({ id: String(g).toLowerCase(), name: g, icon: ((() => null) as ComponentType<{ className?: string }> ) }));
                setCategories([{ id: 'trending', name: 'All', icon: ((() => null) as ComponentType<{ className?: string }> ) }, ...gens]);
            })
            .catch(() => {});
    }, []);

    const displayMovies = useMemo(() => {
        if (!movies || movies.length === 0) return [];
        if (activeCategory === 'trending') return [...movies].sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0));
        if (activeCategory === 'special') return movies.filter((m: any) => (m.rating || 0) >= 4.7);
        return movies.filter((m: any) => {
            const movieGenres = (m.genre || '').toLowerCase().split(',').map((g: string) => g.trim());
            return movieGenres.includes(String(activeCategory).toLowerCase());
        });
    }, [movies, activeCategory]);

    const currentCategoryName = useMemo(() => {
        const cat = categories.find((c) => c.id === activeCategory);
        return cat ? cat.name : 'All Movies';
    }, [categories, activeCategory]);

    return { activeCategory, setActiveCategory, featuredMovies, categories, displayMovies, currentCategoryName };
}

export default useDashboard;
