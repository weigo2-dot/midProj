import React, { useEffect, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useDashboard } from '@/hooks/useDashboard';
import { Play, Star } from 'lucide-react';

export default function Dashboard({ auth, movies, featuredMovies: featuredFromProps, filters }: { auth: any, movies: any, featuredMovies?: any[], filters?: any }) {
    // Support both server-paginated `movies` (with .data and .links)
    const movieDataArray = Array.isArray(movies) ? movies : (movies?.data ?? []);
    const serverMovieLinks = movies?.links ?? [];

    const {
        activeCategory,
        setActiveCategory,
        featuredMovies,
        categories,
        displayMovies,
        currentCategoryName
    } = useDashboard(movieDataArray);

    const [expandedCategories, setExpandedCategories] = useState(false);

    // Client-side pagination (used when no server links provided)
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 12;

    useEffect(() => {
        setCurrentPage(1);
    }, [activeCategory]);

    const getShowTimes = (movie: any) => {
        if (Array.isArray(movie?.showtimes) && movie.showtimes.length > 0) return movie.showtimes;
        if (movie?.showtime) return [new Date(movie.showtime).toTimeString().slice(0,5)];
        return ['20:00'];
    };

    const formatTimeRange = (showtime?: string | null) => {
        if (!showtime) return null;
        try {
            const start = new Date(showtime);
            if (isNaN(start.getTime())) return null;
            const end = new Date(start.getTime() + 150 * 60 * 1000); // +2h30m = 150 minutes
            const fmt = (d: Date) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
            return `${fmt(start)} — ${fmt(end)}`;
        } catch (e) {
            return null;
        }
    };

    const validFeaturedMovies = featuredFromProps ?? featuredMovies ?? [];

    // Decide which movies to render: if server pagination is present use the server page
    // otherwise use client-side pagination over `displayMovies`.
    const clientTotal = displayMovies.length;
    const totalPages = Math.max(1, Math.ceil(clientTotal / PAGE_SIZE));
    const clientPagedMovies = displayMovies.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const moviesToRender = (Array.isArray(movieDataArray) && serverMovieLinks && serverMovieLinks.length > 0)
        ? displayMovies // server provides current page in movieDataArray, use it directly
        : clientPagedMovies;

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Dashboard</h2>}
        >
            <Head title="Dashboard" />

            <div className="py-12 bg-gradient-to-b from-gray-900 via-slate-900 min-h-screen text-gray-100">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-10">
                    
                    {/* Featured Section */}
                    {validFeaturedMovies.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {validFeaturedMovies.map((movie) => (
                                <article key={movie.id} className="relative overflow-hidden rounded-2xl h-64 md:h-80 bg-gradient-to-br from-slate-800/40 to-gray-800/30 border border-gray-700">
                                    {/* background image */}
                                    <img src={movie.image || '/images/placeholder.svg'} alt={movie.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent" />
                                    <div className="relative z-10 p-8 flex flex-col justify-end h-full">
                                        <h3 className="text-3xl font-semibold mb-1">{movie.title}</h3>
                                        <p className="text-gray-300 line-clamp-2 mb-3 text-sm">{movie.description}</p>
                                        <Link 
                                            href={route('movies.booking', movie.id)}
                                            className="inline-flex items-center gap-2 bg-emerald-500 text-black px-5 py-2 rounded-full font-semibold hover:bg-emerald-600 transition"
                                        >
                                            <Play className="w-4 h-4" fill="currentColor" />
                                            Book Now
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Categories */}
                    <div className="pb-4">
                        <div className={`flex gap-3 ${expandedCategories ? 'flex-wrap' : 'overflow-x-auto'} items-center`}> 
                            {categories.map((category) => {
                                const Icon = category.icon;
                                return (
                                    <button
                                        key={category.id}
                                        onClick={() => setActiveCategory(category.id)}
                                        className={`flex items-center gap-2 px-6 py-3 rounded-full whitespace-nowrap transition ${
                                            activeCategory === category.id
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4 text-emerald-400" />
                                        <span className="text-sm font-medium">{category.name}</span>
                                    </button>
                                );
                            })}

                            {categories.length > 6 && (
                                <button
                                    onClick={() => setExpandedCategories(!expandedCategories)}
                                    className="flex-shrink-0 px-4 py-2 rounded-full bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
                                >
                                    {expandedCategories ? 'Collapse' : 'View All'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Movies Grid */}
                    <div>
                        <h3 className="text-2xl font-bold mb-6">{currentCategoryName}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {moviesToRender.map((movie: any) => (
                                <Link 
                                    key={movie.id} 
                                    href={route('movies.booking', movie.id)}
                                    className="group bg-gradient-to-b from-slate-800/60 to-gray-800/60 rounded-xl overflow-hidden hover:shadow-xl transition-shadow"
                                >
                                    <div className="aspect-[2/3] relative">
                                        <img 
                                            src={movie.image || 'https://via.placeholder.com/300x450'} 
                                            alt={movie.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                        />
                                        <div className="absolute top-2 right-2 bg-black/40 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1 text-sm font-medium">
                                            <Star className="w-3 h-3 text-yellow-400" fill="currentColor" />
                                            {movie.rating}
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <h4 className="font-semibold truncate">{movie.title}</h4>
                                        <div className="flex justify-between items-center mt-2 text-sm text-gray-300">
                                            <span className="text-xs px-2 py-1 rounded bg-slate-700/50">{movie.genre}</span>
                                            {movie.content_rating && (
                                                <span className="text-xs font-bold border border-slate-600 px-2 py-0.5 rounded">{movie.content_rating}</span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                        {displayMovies.length === 0 && (
                            <div className="text-center py-12 text-gray-500">
                                No movies found in this category.
                            </div>
                        )}

                        {/* Pagination: prefer server links when present, otherwise client-side pagination */}
                        {serverMovieLinks && serverMovieLinks.length > 0 ? (
                            <div className="mt-8 flex justify-center">
                                {serverMovieLinks.map((link: any) => (
                                    link.url ? (
                                        <Link
                                            key={link.label}
                                            href={link.url}
                                            className={`px-3 py-1 mx-1 rounded text-sm ${link.active ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            preserveScroll
                                        />
                                    ) : (
                                        <span
                                            key={link.label}
                                            className="px-3 py-1 mx-1 rounded text-sm text-gray-500 cursor-not-allowed"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    )
                                ))}
                            </div>
                        ) : (
                            <div className="mt-8 flex items-center justify-center gap-2">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="px-3 py-1 rounded bg-gray-800 text-gray-200 disabled:opacity-50"
                                >Prev</button>
                                <div className="text-sm text-gray-300">Page {currentPage} / {totalPages}</div>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-1 rounded bg-gray-800 text-gray-200 disabled:opacity-50"
                                >Next</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}