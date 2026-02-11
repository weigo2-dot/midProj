import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { FormEventHandler } from 'react';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/Components/Toast';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { toasts, addToast, removeToast } = useToast();
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
            onError: () => addToast('Invalid credentials. Please try again.', 'error'),
        });
    };

    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white selection:bg-emerald-500 selection:text-white">
            <Head title="Log in" />
            <ToastContainer toasts={toasts} removeToast={removeToast} />

            <div className="absolute top-4 left-4">
                <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Welcome</span>
                </Link>
            </div>

            <div className="w-full sm:max-w-md mt-6 px-6 py-4 bg-slate-800/50 border border-slate-700 shadow-xl overflow-hidden sm:rounded-lg">
                <div className="mb-6 text-center">
                    <h2 className="text-2xl font-semibold text-white">Log in</h2>
                    <p className="text-sm text-slate-400">Welcome back — please sign in to your account.</p>
                </div>

                {status && (
                    <div className="mb-4 text-sm font-medium text-emerald-500">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel htmlFor="email" value="Email" className="text-slate-300" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full bg-slate-900/50 border-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500 placeholder-slate-500"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" className="text-slate-300" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full bg-slate-900/50 border-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500 placeholder-slate-500"
                        autoComplete="current-password"
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4 block">
                    <label className="flex items-center">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData(
                                    'remember',
                                    (e.target.checked || false) as false,
                                )
                            }
                            className="text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                        />
                        <span className="ms-2 text-sm text-slate-400">
                            Remember me
                        </span>
                    </label>
                </div>

                <div className="mt-4">
                    <div className="flex items-center justify-between mb-4">
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-sm text-slate-400 hover:text-emerald-400 transition-colors"
                            >
                                Forgot password?
                            </Link>
                        )}
                    </div>

                    <PrimaryButton className="w-full justify-center bg-emerald-500 hover:bg-emerald-600 text-white" disabled={processing}>
                        Log in
                    </PrimaryButton>

                    <div className="mt-4 text-center text-sm text-slate-400">
                        Don't have an account?{' '}
                        <Link href={route('register')} className="text-emerald-400 hover:text-emerald-300 font-medium">
                            Register
                        </Link>
                    </div>
                </div>
            </form>
            </div>
        </div>
    );
}
