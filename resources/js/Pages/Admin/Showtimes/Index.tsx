import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ showtimes }: { showtimes: any }) {
    return (
        <AdminLayout header={<h2 className="font-semibold text-xl text-gray-200 leading-tight">Showtimes</h2>}>
            <Head title="Showtimes" />

            <div className="py-6">
                <div className="flex justify-end mb-4">
                    <Link href={route('admin.showtimes.create')} className="px-4 py-2 bg-emerald-600 text-white rounded">Create Showtime</Link>
                </div>

                <div className="bg-slate-800 rounded p-4">
                    <table className="w-full table-auto">
                        <thead>
                            <tr className="text-left text-gray-300">
                                <th>Movie</th>
                                <th>Screen</th>
                                <th>Start Time</th>
                                <th>Price</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {showtimes.data?.map((s: any) => (
                                <tr key={s.id} className="border-t border-slate-700">
                                    <td className="py-2">{s.movie?.title}</td>
                                    <td className="py-2">{s.screen?.name}</td>
                                    <td className="py-2">{new Date(s.start_time).toLocaleString()}</td>
                                    <td className="py-2">{s.price ?? '—'}</td>
                                    <td className="py-2 text-right">
                                        <Link href={route('admin.showtimes.edit', s.id)} className="px-3 py-1 bg-slate-700 rounded mr-2">Edit</Link>
                                        <form action={route('admin.showtimes.destroy', s.id)} method="post" className="inline">
                                            <input type="hidden" name="_method" value="delete" />
                                            <input type="hidden" name="_token" value="" />
                                            <button type="submit" className="px-3 py-1 bg-red-600 rounded">Delete</button>
                                        </form>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
