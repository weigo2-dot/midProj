import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Play } from 'lucide-react';

export default function Welcome({
    auth,
}: PageProps<{ laravelVersion: string; phpVersion: string }>) {
    return (
        <>
            <Head title="Welcome" />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white selection:bg-emerald-500 selection:text-white">
                <div className="relative flex min-h-screen flex-col items-center justify-center">
                    <div className="relative w-full max-w-2xl px-6 lg:max-w-7xl">
                        <header className="grid grid-cols-2 items-center gap-2 py-10 lg:grid-cols-3">
                            <div className="flex lg:col-start-2 lg:justify-center">
                                <div className="flex items-center gap-2 font-bold text-2xl tracking-wider">
                                    <span>CINE<span className="text-red-500/90">RESERVE</span></span>
                                </div>
                            </div>
                            <nav className="-mx-3 flex flex-1 justify-end">
                                <Link
                                    href={route('login')}
                                    className="rounded-md px-3 py-2 text-slate-300 ring-1 ring-transparent transition hover:text-white focus:outline-none focus-visible:ring-[#FF2D20]"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="rounded-md px-3 py-2 text-slate-300 ring-1 ring-transparent transition hover:text-white focus:outline-none focus-visible:ring-[#FF2D20]"
                                >
                                    Register
                                </Link>
                                <Link
                                    href={route('admin.login')}
                                    className="rounded-md px-3 py-2 text-slate-300 ring-1 ring-transparent transition hover:text-white focus:outline-none focus-visible:ring-[#FF2D20]"
                                >
                                    Admin
                                </Link>
                            </nav>
                        </header>

                        <main className="mt-16 flex flex-col items-center text-center">
                            <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-7xl mb-6">
                                Experience Movies <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Like Never Before</span>
                            </h1>
                            <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto mb-10">
                               Reserve a seat seamlessly, explore the latest blockbusters, and enjoy a premium cinematic experience with our state-of-the-art booking platform.
                            </p>
                            
                            <div className="flex gap-4">
                                <Link href={route('login')} className="px-8 py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-all shadow-lg shadow-emerald-500/30">
                                    Get Started
                                </Link>
                            </div>

                            <div className="mt-20 w-full grid grid-cols-1 md:grid-cols-3 gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                                {/* Feature images in order: missu.jpg, cine.jpg, prog.jpg */}
                                <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-slate-700/50">
                                    <img src="/images/missu.jpg" alt="missu" className="w-full h-full object-cover" />
                                </div>
                                <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-slate-700/50 -mt-10">
                                    <img src="/images/cine.jpg" alt="cine" className="w-full h-full object-cover" />
                                </div>
                                <div className="aspect-[2/3] rounded-2xl overflow-hidden border border-slate-700/50">
                                    <img src="/images/prog.jpg" alt="prog" className="w-full h-full object-cover" />
                                </div>
                            </div>
                        </main>

                        <footer className="py-16 text-center text-sm text-slate-500">
                            &copy; 2024 CineReserve. All rights reserved.
                        </footer>
                    </div>
                </div>
            </div>
        </>
    );
}
