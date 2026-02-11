import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useModal } from '@/hooks/useModal';
import { useToast } from '@/hooks/useToast';
import ConfirmationModal from '@/Components/ConfirmationModal';
import { ToastContainer } from '@/Components/Toast';

export default function Index({ screens }: { screens: any }) {
    const { isOpen, openModal, closeModal, config } = useModal();
    const { toasts, addToast, removeToast } = useToast();

    const handleDelete = (id: number) => {
        openModal('Delete Screen', 'Are you sure you want to delete this screen? This action cannot be undone.', () => {
            router.delete(route('admin.screens.destroy', id), {
                onSuccess: () => addToast('Screen deleted successfully.', 'success'),
                onFinish: closeModal,
            });
        });
    };
    return (
        <AdminLayout header={<h2 className="font-semibold text-xl text-gray-200 leading-tight">Screens</h2>}>
            <Head title="Screens" />

            <div className="py-6">
                <div className="flex justify-end mb-4">
                    <Link href={route('admin.screens.create')} className="px-4 py-2 bg-emerald-600 text-white rounded">Create Screen</Link>
                </div>

                <div className="bg-slate-800 rounded p-4">
                    <table className="w-full table-auto">
                        <thead>
                            <tr className="text-left text-gray-300">
                                <th>Name</th>
                                <th>Rows</th>
                                <th>Columns</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {screens.data?.map((s: any) => (
                                <tr key={s.id} className="border-t border-slate-700">
                                    <td className="py-2">{s.name}</td>
                                    <td className="py-2">{s.rows}</td>
                                    <td className="py-2">{s.columns}</td>
                                    <td className="py-2 text-right">
                                        <Link href={route('admin.screens.edit', s.id)} className="px-3 py-1 bg-slate-700 rounded mr-2">Edit</Link>
                                        <button type="button" onClick={() => handleDelete(s.id)} className="px-3 py-1 bg-red-600 rounded">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
            <ConfirmationModal isOpen={isOpen} title={config.title} message={config.message} onConfirm={config.onConfirm} onCancel={closeModal} />
            <ToastContainer toasts={toasts} removeToast={removeToast} />
    );
}
