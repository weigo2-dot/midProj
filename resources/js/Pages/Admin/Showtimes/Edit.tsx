import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm } from '@inertiajs/react';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/Components/Toast';

export default function Edit({ showtime, movies, screens }: { showtime: any, movies: any, screens: any }) {
    const { toasts, addToast, removeToast } = useToast();

    const { data, setData, put, processing, errors } = useForm({
        movie_id: showtime.movie_id,
        screen_id: showtime.screen_id,
        start_time: showtime.start_time,
        price: showtime.price,
        duration_minutes: showtime.duration_minutes,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(route('admin.showtimes.update', showtime.id), {
            onSuccess: () => addToast('Showtime updated.', 'success'),
            onError: (errs: Record<string, any>) => Object.values(errs).forEach((m: any) => addToast(String(m), 'error'))
        });
    }

    return (
        <AdminLayout header={<h2 className="font-semibold text-xl text-gray-200 leading-tight">Edit Showtime</h2>}>
            <Head title="Edit Showtime" />
            <ToastContainer toasts={toasts} removeToast={removeToast} />

            <div className="max-w-3xl mx-auto py-8">
                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-white">Movie</label>
                        <select value={data.movie_id} onChange={e => setData('movie_id', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800">
                            <option value="">— Select movie —</option>
                            {movies.map((m: any) => <option key={m.id} value={m.id}>{m.title}</option>)}
                        </select>
                        {errors.movie_id && <div className="text-red-400 text-sm mt-1">{errors.movie_id}</div>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white">Screen</label>
                        <select value={data.screen_id} onChange={e => setData('screen_id', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800">
                            <option value="">— Select screen —</option>
                            {screens.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                        {errors.screen_id && <div className="text-red-400 text-sm mt-1">{errors.screen_id}</div>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white">Start Time</label>
                            <input type="datetime-local" value={data.start_time} onChange={e => setData('start_time', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800" />
                            {errors.start_time && <div className="text-red-400 text-sm mt-1">{errors.start_time}</div>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">Price</label>
                            <input value={data.price} onChange={e => setData('price', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800" />
                            {errors.price && <div className="text-red-400 text-sm mt-1">{errors.price}</div>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white">Duration (minutes)</label>
                        <input type="number" value={data.duration_minutes} onChange={e => setData('duration_minutes', Number(e.target.value))} className="mt-1 block w-full rounded-md bg-slate-800" />
                        {errors.duration_minutes && <div className="text-red-400 text-sm mt-1">{errors.duration_minutes}</div>}
                    </div>

                    <div className="flex items-center justify-end gap-3">
                        <a href={route('admin.showtimes.index')} className="px-4 py-2 rounded-full bg-slate-700 text-white">Cancel</a>
                        <button disabled={processing} className="px-6 py-2 rounded-full bg-emerald-500 text-white">Save</button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
