import React, { useEffect, useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm } from '@inertiajs/react';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/Components/Toast';

export interface MovieFormProps {
    movie?: any;
}

export default function Create({ movie }: MovieFormProps) {
    const { toasts, addToast, removeToast } = useToast();

    const { data, setData, post, processing, errors } = useForm({
        title: movie?.title || '',
        description: movie?.description || '',
        director: movie?.director || '',
        starring: movie?.starring || '',
        duration: movie?.duration || '',
        poster: null as File | null,
        price: movie?.price || '',
        _method: 'post', // Inertia requires _method for file uploads with post/patch
        genre: movie?.genre || '',
        featured: movie?.featured ? Boolean(movie.featured) : false,
        rating: movie?.rating || '',
        start_date: movie?.start_date || '',
        end_date: movie?.end_date || '',
        showtimes: movie?.showtimes ? movie.showtimes.map((s: any) => {
            const val = s.start_time || s;
            const m = String(val).match(/(\d{2}:\d{2})/);
            return m ? m[1] : val;
        }) : [''],
    });

    const [imagePreview, setImagePreview] = useState<string | null>(null);

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(route('admin.movies.store'), {
            onError: (errors: Record<string, any>) => {
                Object.values(errors).forEach((error: any) => addToast(String(error), 'error'));
            }
        });
    }

    const defaultGenres = [
        'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy', 'Film-Noir', 'History', 'Horror', 'Musical', 'Mystery', 'Romance', 'Science Fiction', 'Sport', 'Thriller', 'War', 'Western'
    ];

    const [genres, setGenres] = useState<string[]>(defaultGenres.slice());
    const [addingGenre, setAddingGenre] = useState(false);

    const [selectedGenres, setSelectedGenres] = useState<string[]>(
        data.genre ? data.genre.split(',').map((g: string) => g.trim()).filter(Boolean) : []
    );

    useEffect(() => {
        setData('genre', selectedGenres.join(', '));
    }, [selectedGenres]);

    useEffect(() => {
        fetch(route('genres.list'))
            .then(r => r.json())
            .then(d => {
                const fetched: string[] = (d.genres || []).filter(Boolean).map((g: string) => String(g));
                const merged = Array.from(new Set([...defaultGenres, ...fetched]));
                setGenres(merged);
            })
            .catch(() => setGenres(defaultGenres.slice()));
    }, []);

    const handleShowtimeChange = (index: number, value: string) => {
        const newShowtimes = [...data.showtimes];
        newShowtimes[index] = value;
        setData('showtimes', newShowtimes);
    };

    const handlePosterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        setData('poster', file);
        if (file) {
            setImagePreview(URL.createObjectURL(file));
        } else {
            setImagePreview(null);
        }
    };

    const addShowtime = () => {
        setData('showtimes', [...data.showtimes, '']);
    };

    const removeShowtime = (index: number) => {
        const newShowtimes = data.showtimes.filter((_: string, i: number) => i !== index);
        setData('showtimes', newShowtimes);
    };

    const toggleGenre = (g: string) => {
        if (selectedGenres.includes(g)) {
            setSelectedGenres(selectedGenres.filter(sg => sg !== g));
        } else {
            setSelectedGenres([...selectedGenres, g]);
        }
    };

    return (
        <AdminLayout header={<h2 className="font-semibold text-xl text-gray-200 leading-tight">Create Movie</h2>}>
            <Head title="Create Movie" />
            <ToastContainer toasts={toasts} removeToast={removeToast} />

            <div className="max-w-3xl mx-auto py-8">
                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-white">Title</label>
                        <input value={data.title} onChange={e => setData('title', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white">Description</label>
                        <textarea value={data.description} onChange={e => setData('description', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white">Director</label>
                            <input value={data.director} onChange={e => setData('director', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">Starring</label>
                            <input value={data.starring} onChange={e => setData('starring', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">Duration</label>
                            <input value={data.duration} onChange={e => setData('duration', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white">Poster Image</label>
                        <input type="file" onChange={handlePosterChange} className="mt-1 block w-full text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100" />
                        {imagePreview && (
                            <div className="mt-4">
                                <img src={imagePreview} alt="Poster Preview" className="max-w-xs h-auto rounded-md" />
                                <button type="button" onClick={() => { setData('poster', null); setImagePreview(null); }} className="mt-2 text-sm text-red-400 hover:text-red-300">Remove Image</button>
                            </div>
                        )}
                        {!imagePreview && data.poster && typeof data.poster === 'string' && (
                            <div className="mt-4">
                                <img src={data.poster} alt="Current Poster" className="max-w-xs h-auto rounded-md" />
                            </div>
                        )}
                    </div>

                    <div>
                        <div>
                            <label className="block text-sm font-medium text-white">Genre</label>
                            <div className="flex flex-wrap gap-2 mb-2">
                                {selectedGenres.map(g => (
                                    <span key={g} className="px-2 py-1 bg-emerald-600 text-white text-xs rounded-full flex items-center gap-1">
                                        {g}
                                        <button type="button" onClick={() => toggleGenre(g)} className="hover:text-red-200 font-bold">&times;</button>
                                    </span>
                                ))}
                            </div>
                            {addingGenre ? (
                                <div className="flex gap-2">
                                    <input onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const val = e.currentTarget.value.trim(); if (val) { toggleGenre(val); setAddingGenre(false); } } }} placeholder="Type genre and press Enter" className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white placeholder-white" autoFocus />
                                    <button type="button" onClick={() => setAddingGenre(false)} className="px-3 py-1 rounded-md bg-gray-700">Cancel</button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <select value="" onChange={e => { if (e.target.value) toggleGenre(e.target.value); }} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white">
                                        <option value="">— Select genre —</option>
                                        {genres.filter(g => !selectedGenres.includes(g)).map((g) => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                    <button type="button" onClick={() => setAddingGenre(true)} className="px-3 py-1 rounded-md bg-emerald-600">Add</button>
                                </div>
                            )}
                        </div>
                    </div>
                    

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white">Price</label>
                            <input value={data.price} onChange={e => setData('price', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-white mb-1">Showtimes</label>
                            <div className="space-y-2">
                                {data.showtimes.map((time: string, index: number) => (
                                    <div key={index} className="flex gap-2">
                                        <input
                                            type="time"
                                            value={time}
                                            onChange={(e) => handleShowtimeChange(index, e.target.value)}
                                            className="block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white"
                                        />
                                        <button type="button" onClick={() => removeShowtime(index)} className="px-2 py-1 text-sm text-red-400 hover:text-red-300">
                                            Remove
                                        </button>
                                    </div>
                                ))}
                                <button type="button" onClick={addShowtime} className="text-sm text-emerald-400 hover:text-emerald-300">+ Add Time</button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-white">Rating</label>
                            <input value={data.rating} onChange={e => setData('rating', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white">Start Date</label>
                            <input type="date" value={data.start_date} onChange={e => setData('start_date', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">End Date</label>
                            <input type="date" value={data.end_date} onChange={e => setData('end_date', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white" />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3">
                        <a href={route('admin.dashboard')} className="px-4 py-2 rounded-full bg-slate-700 text-white">Cancel</a>
                        <button disabled={processing} className="px-6 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white">Create</button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
