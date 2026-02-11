import { useState, useEffect, useMemo } from 'react';
import { TrendingUp, Sparkles } from 'lucide-react';

export function useDashboard() {
    const [activeCategory, setActiveCategory] = useState('trending');
    const [movies, setMovies] = useState<any[]>([]);
    const [featuredMovies, setFeaturedMovies] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([
        { id: 'trending', name: 'Trending', icon: TrendingUp },
    ]);

    useEffect(() => {
        fetch(route('movies.index'), {
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Accept': 'application/json',
            },
        })
            .then((r) => r.json())
            .then((d) => {
                const list = d.movies || [];
                const mapped = list.map((m: any) => ({
                    id: m.id,
                    title: m.title,
                    description: m.description,
                    image: m.poster || m.image || '/images/placeholder.svg',
                    rating: m.rating ?? null,
                    year: m.year ?? (m.showtime ? new Date(m.showtime).getFullYear() : ''),
                    genre: m.genre ?? '',
                    gradient: m.gradient ?? null,
                }));

                setMovies(mapped);
                setFeaturedMovies(mapped.slice(0, 2));

                const uniqueGenres = Array.from(new Set(mapped.map((m: any) => m.genre).filter(Boolean))).sort();
                const genreCategories = uniqueGenres.map((g: any) => ({
                    id: String(g).toLowerCase(),
                    name: g,
                    icon: Sparkles
                }));

                setCategories([{ id: 'trending', name: 'Trending', icon: TrendingUp }, ...genreCategories]);
            })
            .catch(() => {
                setMovies([]);
                setFeaturedMovies([]);
            });
    }, []);

    const displayMovies = useMemo(() => {
        if (!movies || movies.length === 0) return [];
        if (activeCategory === 'trending') {
            return [...movies].sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }
        if (activeCategory === 'special') {
            return movies.filter((m) => (m.rating || 0) >= 4.7);
        }
        return movies.filter((m) => (m.genre || '').toLowerCase() === activeCategory.toLowerCase());
    }, [movies, activeCategory]);

    const currentCategoryName = useMemo(() => {
        return categories.find(c => c.id === activeCategory)?.name || 'Movies';
    }, [categories, activeCategory]);

    return {
        activeCategory,
        setActiveCategory,
        movies,
        featuredMovies,
        categories,
        displayMovies,
        currentCategoryName
    };
}