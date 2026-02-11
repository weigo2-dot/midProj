import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm } from '@inertiajs/react';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/Components/Toast';

export default function Create() {
    const { toasts, addToast, removeToast } = useToast();
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        rows: 10,
        columns: 10,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(route('admin.screens.store'), {
            onSuccess: () => addToast('Screen created.', 'success'),
            onError: (errs: Record<string, any>) => Object.values(errs).forEach((m: any) => addToast(String(m), 'error'))
        });
    }

    return (
        <AdminLayout header={<h2 className="font-semibold text-xl text-gray-200 leading-tight">Create Screen</h2>}>
            <Head title="Create Screen" />
            <ToastContainer toasts={toasts} removeToast={removeToast} />

            <div className="max-w-2xl mx-auto py-8">
                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-white">Name</label>
                        <input value={data.name} onChange={e => setData('name', e.target.value)} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white placeholder-white" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-white">Rows</label>
                            <input type="number" value={data.rows} onChange={e => setData('rows', Number(e.target.value))} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white placeholder-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white">Columns</label>
                            <input type="number" value={data.columns} onChange={e => setData('columns', Number(e.target.value))} className="mt-1 block w-full rounded-md bg-slate-800 border-transparent focus:border-slate-600 focus:ring-0 text-white placeholder-white" />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3">
                        <a href={route('admin.screens.index')} className="px-4 py-2 rounded-full bg-slate-700 text-white">Cancel</a>
                        <button disabled={processing} className="px-6 py-2 rounded-full bg-emerald-500 text-white">Create</button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
