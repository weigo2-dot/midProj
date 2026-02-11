import React, { useEffect, useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm, router, Link } from '@inertiajs/react';
import { useToast } from '@/hooks/useToast';
import { useModal } from '@/hooks/useModal';
import { ToastContainer } from '@/Components/Toast';
import ConfirmationModal from '@/Components/ConfirmationModal';

export default function Edit({ movie }: any) {
    const { toasts, addToast, removeToast } = useToast();
    const { isOpen, openModal, closeModal, config } = useModal();

    const { data, setData, patch, processing, errors } = useForm({
        title: movie.title || '',
        description: movie.description || '',
        director: movie.director || '',
        starring: movie.starring || '',
        duration: movie.duration || '',
        poster: '' as string | File | null,
        poster_cleared: false, // ✅ ADD THIS
        _method: 'put', // Inertia requires _method for file uploads with post/patch
        price: movie.price || '',
        genre: movie.genre || '',
        featured: movie.featured ? Boolean(movie.featured) : false,
        rating: movie.rating || '',
        start_date: movie.start_date || '',
        end_date: movie.end_date || '',
        showtimes: movie.showtimes ? movie.showtimes.map((s: any) => {
            const val = s.start_time || s;
            const m = String(val).match(/(\d{2}:\d{2})/);
            return m ? m[1] : val;
        }) : [''],
    });

    const [imagePreview, setImagePreview] = useState<string | null>(null);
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
        // Also set a flag if the user explicitly cleared the input
        setData('poster_cleared', !file && !!movie.poster);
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

    function submit(e: React.FormEvent) {
        e.preventDefault();
        patch(route('admin.movies.update', movie.id), {
            onError: (errors: Record<string, any>) => {
                Object.values(errors).forEach((error: any) => {
                    addToast(String(error), 'error');
                });
            }
        });
    }

    function destroy(e: React.FormEvent) {
        e.preventDefault();
        openModal(
            'Delete Movie',
            'Are you sure you want to delete this movie? This action cannot be undone.',
            () => {
                router.delete(route('admin.movies.destroy', movie.id), {
                    onSuccess: () => addToast('Movie deleted successfully.', 'success'),
                    onFinish: () => {
                        closeModal();
                    }
                });
            }
        );
    }

    return (
        <AdminLayout header={<h2 className="font-semibold text-xl text-gray-200 leading-tight">Edit Movie</h2>}>
            <Head title="Edit Movie" />
            <ToastContainer toasts={toasts} removeToast={removeToast} />
            <ConfirmationModal isOpen={isOpen} title={config.title} message={config.message} onConfirm={config.onConfirm} onCancel={closeModal} />

            <div className="max-w-3xl mx-auto py-8">
                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-white">Title</label>
                        <input value={data.title} onChange={e => setData('title', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                        {errors.title && <div className="text-red-400 text-sm mt-1">{errors.title}</div>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white">Description</label>
                        <textarea value={data.description} onChange={e => setData('description', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                        {errors.description && <div className="text-red-400 text-sm mt-1">{errors.description}</div>}
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white">Director</label>
                            <input value={data.director} onChange={e => setData('director', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                            {errors.director && <div className="text-red-400 text-sm mt-1">{errors.director}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">Starring</label>
                            <input value={data.starring} onChange={e => setData('starring', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                            {errors.starring && <div className="text-red-400 text-sm mt-1">{errors.starring}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">Duration</label>
                            <input value={data.duration} onChange={e => setData('duration', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                            {errors.duration && <div className="text-red-400 text-sm mt-1">{errors.duration}</div>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white">Poster Image</label>
                        <input type="file" onChange={handlePosterChange} className="mt-1 block w-full text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100" />
                        {imagePreview && (
                            <div className="mt-4">
                                <img src={imagePreview} alt="Poster Preview" className="max-w-xs h-auto rounded-md" />
                                <button type="button" onClick={() => { setData('poster', null); setImagePreview(null); setData('poster_cleared', true); }} className="mt-2 text-sm text-red-400 hover:text-red-300">Remove Image</button>
                            </div>
                        )}
                        {!imagePreview && movie.poster && !data.poster_cleared && (
                            <div className="mt-4">
                                <img src={movie.poster} alt="Current Poster" className="max-w-xs h-auto rounded-md" />
                                <button type="button" onClick={() => { setData('poster', null); setData('poster_cleared', true); }} className="mt-2 text-sm text-red-400 hover:text-red-300">Remove Current Image</button>
                            </div>
                        )}
                        {errors.poster && <div className="text-red-400 text-sm mt-1">{errors.poster}</div>}
                        {/* Hidden input to signal if poster was explicitly cleared */}
                        {data.poster_cleared && <input type="hidden" name="poster_cleared" value="1" />}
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
                                    <select value="" onChange={e => { if (e.target.value) toggleGenre(e.target.value); }} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white placeholder-white">
                                        <option value="">— Select genre —</option>
                                        {genres.filter(g => !selectedGenres.includes(g)).map((g) => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                    <button type="button" onClick={() => setAddingGenre(true)} className="px-3 py-1 rounded-md bg-emerald-600">Add</button>
                                </div>
                            )}
                            {errors.genre && <div className="text-red-400 text-sm mt-1">{errors.genre}</div>}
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
                                            className="block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white placeholder-white"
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
                            <input type="date" value={data.start_date} onChange={e => setData('start_date', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                            {errors.start_date && <div className="text-red-400 text-sm mt-1">{errors.start_date}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">End Date</label>
                            <input type="date" value={data.end_date} onChange={e => setData('end_date', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 placeholder-white text-white" />
                            {errors.end_date && <div className="text-red-400 text-sm mt-1">{errors.end_date}</div>}
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3">
                        <Link href={route('admin.dashboard')} className="px-4 py-2 rounded-full bg-slate-700 text-white">Cancel</Link>
                        <button type="button" onClick={destroy} className="px-4 py-2 rounded-full bg-red-600 text-white">Delete</button>
                        <button disabled={processing} className="px-6 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white">Save</button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}