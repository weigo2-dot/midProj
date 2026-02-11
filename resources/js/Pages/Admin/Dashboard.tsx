import React, { useEffect } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { useModal } from '@/hooks/useModal';
import ConfirmationModal from '@/Components/ConfirmationModal';
import { ToastContainer } from '@/Components/Toast';
import { useToast } from '@/hooks/useToast';

export default function Dashboard({ movies, bookings, cancellations, users }: { movies: any, bookings?: any[], cancellations?: any[], users: any }) {
    const { data: movieData, links: movieLinks } = movies;
    const { isOpen, openModal, closeModal, config } = useModal();
    const { data: userData, links: userLinks } = users;
    const { toasts, addToast, removeToast } = useToast();
    const { flash } = usePage().props as any;

    useEffect(() => {
        if (flash?.success) {
            addToast(flash.success, 'success');
        }
    }, [flash]);

    const handleDelete = (id: number) => {
        openModal('Delete Movie', 'Are you sure you want to delete this movie?', () => {
            router.delete(route('admin.movies.destroy', id), { 
                onSuccess: () => addToast('Movie deleted successfully.', 'success'),
                onFinish: closeModal 
            });
        });
    };

    return (
        <AdminLayout
            header={<h2 className="font-semibold text-xl text-gray-200 leading-tight">Admin Dashboard</h2>}
        >
            <Head title="Admin Dashboard" />
            <ConfirmationModal isOpen={isOpen} title={config.title} message={config.message} onConfirm={config.onConfirm} onCancel={closeModal} />
            <ToastContainer toasts={toasts} removeToast={removeToast} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">
                    {/* Pending bookings */}
                    <div className="bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-100">
                            <h4 className="text-lg font-medium text-gray-200 mb-3">Pending Bookings</h4>
                            <div className="overflow-x-auto">
                                { (bookings && bookings.length > 0) ? (
                                    <table className="w-full text-left text-sm text-gray-200 mb-2">
                                        <thead className="text-xs text-gray-400 uppercase">
                                            <tr>
                                                <th className="px-3 py-2">User</th>
                                                <th className="px-3 py-2">Movie</th>
                                                <th className="px-3 py-2">Seats</th>
                                                <th className="px-3 py-2">Total</th>
                                                <th className="px-3 py-2">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bookings.map((b: any) => (
                                                <tr key={b.id} className="border-t border-gray-600">
                                                    <td className="px-3 py-2">{b.user?.name}</td>
                                                    <td className="px-3 py-2">{b.movie?.title}</td>
                                                    <td className="px-3 py-2">{(b.seats || []).join(', ')}</td>
                                                    <td className="px-3 py-2">PHP {b.total_price}</td>
                                                    <td className="px-3 py-2">
                                                        <button onClick={() => openModal('Approve Reservation', `Approve reservation for ${b.user?.name} (${(b.seats||[]).join(', ')})?`, () => { router.patch(route('admin.bookings.update', b.id), { status: 'approved' }, { onSuccess: () => addToast('Booking approved.', 'success'), onFinish: closeModal }); })} className="px-2 py-1 bg-emerald-600 rounded mr-2">Approve</button>
                                                        <button onClick={() => openModal('Reject Reservation', `Reject reservation for ${b.user?.name} (${(b.seats||[]).join(', ')})?`, () => { router.patch(route('admin.bookings.update', b.id), { status: 'rejected' }, { onSuccess: () => addToast('Booking rejected.', 'success'), onFinish: closeModal }); })} className="px-2 py-1 bg-red-600 rounded">Reject</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="text-sm text-gray-400">No pending bookings.</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Cancellation Requests */}
                    <div className="bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-100">
                            <h4 className="text-lg font-medium text-gray-200 mb-3">Cancellation Requests</h4>
                            <div className="overflow-x-auto">
                                { (cancellations && cancellations.length > 0) ? (
                                    <table className="w-full text-left text-sm text-gray-200 mb-2">
                                        <thead className="text-xs text-gray-400 uppercase">
                                            <tr>
                                                <th className="px-3 py-2">User</th>
                                                <th className="px-3 py-2">Movie</th>
                                                <th className="px-3 py-2">Seats</th>
                                                <th className="px-3 py-2">Paid Amount</th>
                                                <th className="px-3 py-2">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {cancellations.map((b: any) => (
                                                <tr key={b.id} className="border-t border-gray-600">
                                                    <td className="px-3 py-2">{b.user?.name}</td>
                                                    <td className="px-3 py-2">{b.movie?.title}</td>
                                                    <td className="px-3 py-2">{(b.seats || []).join(', ')}</td>
                                                    <td className="px-3 py-2">PHP {b.payment_amount || b.total_price}</td>
                                                    <td className="px-3 py-2">
                                                        <button onClick={() => openModal('Approve Cancellation', `Approve cancellation for ${b.user?.name}? This will free up the seats.`, () => { router.patch(route('admin.bookings.update', b.id), { status: 'cancelled' }, { onSuccess: () => addToast('Cancellation approved.', 'success'), onFinish: closeModal }); })} className="px-2 py-1 bg-red-600 rounded mr-2">Approve</button>
                                                        <button onClick={() => openModal('Reject Cancellation', `Reject cancellation for ${b.user?.name}? The booking will remain active.`, () => { router.patch(route('admin.bookings.update', b.id), { status: 'approved' }, { onSuccess: () => addToast('Cancellation rejected.', 'success'), onFinish: closeModal }); })} className="px-2 py-1 bg-gray-600 rounded">Reject</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="text-sm text-gray-400">No cancellation requests.</div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-medium">Manage Movies</h3>
                                <Link
                                    href={route('admin.movies.create')}
                                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md transition"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add Movie
                                </Link>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm text-gray-400">
                                    <thead className="bg-gray-700 text-gray-200 uppercase">
                                        <tr>
                                            <th className="px-6 py-3">Title</th>
                                            <th className="px-6 py-3">Genre</th>
                                            <th className="px-6 py-3">Duration</th>
                                            <th className="px-6 py-3">Price</th>
                                            <th className="px-6 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {movieData.map((movie: any) => (
                                            <tr key={movie.id} className="hover:bg-gray-700/50">
                                                <td className="px-6 py-4 font-medium text-white">{movie.title}</td>
                                                <td className="px-6 py-4">{movie.genre}</td>
                                                <td className="px-6 py-4">{movie.duration}</td>
                                                <td className="px-6 py-4">PHP {movie.price}</td>
                                                <td className="px-6 py-4 text-right flex justify-end gap-3">
                                                    <Link
                                                        href={route('admin.movies.edit', movie.id)}
                                                        className="text-blue-400 hover:text-blue-300"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(movie.id)}
                                                        className="text-red-400 hover:text-red-300"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {movieData.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-4 text-center">No movies found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>

                                <div className="mt-6 flex justify-center">
                                    {movieLinks.map((link: any) => (
                                        link.url ? (
                                            <Link
                                                key={link.label}
                                                href={link.url}
                                                className={`px-3 py-1 mx-1 rounded text-sm ${link.active ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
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
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-100">
                            <h3 className="text-lg font-medium">Registered Users</h3>
                            <div className="overflow-x-auto mt-6">
                                <table className="w-full text-left text-sm text-gray-400">
                                    <thead className="bg-gray-700 text-gray-200 uppercase">
                                        <tr>
                                            <th className="px-6 py-3">Name</th>
                                            <th className="px-6 py-3">Email</th>
                                            <th className="px-6 py-3">Registered At</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {userData.map((user: any) => (
                                            <tr key={user.id} className="hover:bg-gray-700/50">
                                                <td className="px-6 py-4 font-medium text-white">{user.name}</td>
                                                <td className="px-6 py-4">{user.email}</td>
                                                <td className="px-6 py-4">{new Date(user.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                        {userData.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-6 py-4 text-center">No users found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>

                                <div className="mt-6 flex justify-center">
                                    {userLinks.map((link: any) => (
                                        link.url ? (
                                            <Link
                                                key={link.label}
                                                href={link.url}
                                                className={`px-3 py-1 mx-1 rounded text-sm ${link.active ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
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
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}