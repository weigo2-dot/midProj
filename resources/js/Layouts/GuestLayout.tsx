import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link href="/">
                    <ApplicationLogo className="h-20 w-20 fill-current text-emerald-500" />
                </Link>
            </div>

            <div className="mt-6 w-full overflow-hidden bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 px-6 py-8 shadow-xl sm:max-w-md sm:rounded-2xl">
                {children}
            </div>
        </div>
    );
}
