import { InertiaLinkProps, Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}: InertiaLinkProps & { active?: boolean }) {
    return (
        <Link
            {...props}
            className={`flex w-full items-start border-l-4 py-2 pe-4 ps-3 ${
                active
                    ? 'border-emerald-400 bg-slate-800 text-white focus:border-emerald-400 focus:bg-slate-800 focus:text-white'
                    : 'border-transparent text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white focus:border-slate-700 focus:bg-slate-800 focus:text-white'
            } text-base font-medium transition duration-150 ease-in-out focus:outline-none ${className}`}
        >
            {children}
        </Link>
    );
}
