import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { FormEventHandler } from 'react';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/Components/Toast';

export default function Register() {
    const { toasts, addToast, removeToast } = useToast();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
            onError: () => addToast('Registration failed. Please check your inputs.', 'error'),
        });
    };

    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white selection:bg-emerald-500 selection:text-white">
            <Head title="Register" />
            <ToastContainer toasts={toasts} removeToast={removeToast} />

            <div className="absolute top-4 left-4">
                <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to Welcome</span>
                </Link>
            </div>

            <div className="w-full sm:max-w-md mt-6 px-6 py-4 bg-slate-800/50 border border-slate-700 shadow-xl overflow-hidden sm:rounded-lg">
                <div className="mb-6 text-center">
                    <h2 className="text-2xl font-semibold text-white">Create an account</h2>
                    <p className="text-sm text-slate-400">Start your account — it's quick and easy.</p>
                </div>

                <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel htmlFor="name" value="Name" className="text-slate-300" />

                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full bg-slate-900/50 border-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500 placeholder-slate-500"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />

                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="email" value="Email" className="text-slate-300" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full bg-slate-900/50 border-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500 placeholder-slate-500"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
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
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                        className="text-slate-300"
                    />

                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full bg-slate-900/50 border-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500 placeholder-slate-500"
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <div className="mt-4">
                    <PrimaryButton className="w-full mt-3 justify-center bg-emerald-500 hover:bg-emerald-600 text-white" disabled={processing}>
                        Register
                    </PrimaryButton>

                    <div className="mt-4 text-center text-sm text-slate-400">
                        Already have an account?{' '}
                        <Link href={route('login')} className="text-emerald-400 hover:text-emerald-300 font-medium">
                            Log in
                        </Link>
                    </div>
                </div>
            </form>
            </div>
        </div>
    );
}
