import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/Components/Toast';

export default function AdminLogin() {
    const { toasts, addToast, removeToast } = useToast();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(route('admin.login.attempt'), {
            onError: () => {
                addToast('Login failed. Please check your credentials.', 'error');
            }
        });
    }

    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white selection:bg-emerald-500 selection:text-white">
            <Head title="Admin Login" />
            <ToastContainer toasts={toasts} removeToast={removeToast} />

            <div className="absolute top-4 left-4">
                <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Welcome</span>
                </Link>
            </div>

            <div className="w-full sm:max-w-md mt-6 px-6 py-4 bg-slate-800/50 border border-slate-700 shadow-xl overflow-hidden sm:rounded-lg">
                <form onSubmit={submit} className="space-y-4">
                    <div className="mb-6 text-center">
                        <h2 className="text-2xl font-semibold text-white">Admin Login</h2>
                        <p className="text-sm text-slate-400">Restricted area. Authorized personnel only.</p>
                    </div>


                    <div className="mb-4">
                        <label className="block text-sm text-slate-300 mb-1">Email</label>
                        <input
                            type="email"
                            placeholder="johndoe@gmail.com"
                            value={data.email}
                            onChange={e => setData('email', e.target.value)}
                            className="mt-1 block w-full rounded-md bg-slate-900/50 border-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500 placeholder-slate-500"
                            autoComplete="email"
                        />
                        {errors.email && typeof errors.email !== 'string' && <div className="text-red-400 text-sm mt-1">{errors.email}</div>}
                    </div>

                    {/* Show top-level credential error if present */}
                    {errors.email && typeof errors.email === 'string' && (
                        <div className="mb-4 text-sm text-red-400">{errors.email}</div>
                    )}

                    <div className="mb-4">
                        <label className="block text-sm text-slate-300 mb-1">Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={data.password}
                            onChange={e => setData('password', e.target.value)}
                            className="mt-1 block w-full rounded-md bg-slate-900/50 border-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500 placeholder-slate-500"
                            autoComplete="current-password"
                        />
                        {errors.password && <div className="text-red-400 text-sm mt-1">{errors.password}</div>}
                    </div>

                    <div className="flex items-center justify-between mb-4">
                        <label className="flex items-center gap-2 text-sm text-slate-300">
                            <input type="checkbox" checked={data.remember} onChange={e => setData('remember', e.target.checked)} className="border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500 rounded" /> Remember
                        </label>
                        <a href={route('password.request')} className="text-sm text-slate-400 hover:text-emerald-400">Forgot?</a>
                    </div>

                    <div className="flex flex-col gap-4">
                        <button disabled={processing} className="w-full justify-center px-6 py-3 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-all shadow-lg shadow-emerald-500/20">Sign in</button>
                       
                    </div>
                </form>
            </div>
        </div>
    );
}
