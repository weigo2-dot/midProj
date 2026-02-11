import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function Guest({ children }) {
    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gray-950 text-white selection:bg-red-500 selection:text-white">
            <div className="mb-6">
                <Link href="/">
                    <ApplicationLogo className="text-4xl" />
                </Link>
            </div>

            <div className="w-full sm:max-w-md mt-6 px-8 py-8 bg-gray-900 shadow-2xl overflow-hidden sm:rounded-2xl border border-gray-800">
                {children}
            </div>
        </div>
    );
}