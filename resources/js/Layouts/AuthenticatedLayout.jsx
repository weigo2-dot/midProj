import { useState } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import NotificationModal from '@/Components/NotificationModal';

export default function Authenticated({ header, children }) {
    const user = usePage().props.auth.user;

    const [open, setOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-100">
            <header className="bg-gray-900 border-b border-gray-800">
                <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Top navigation">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center gap-6">
                            <Link href="/" aria-label="Home" className="flex items-center">
                                <ApplicationLogo className="block h-9 w-auto fill-current text-gray-200" />
                            </Link>

                            <div className="hidden sm:flex sm:items-center sm:space-x-8">
                                <NavLink href={route('dashboard')} active={route().current('dashboard')} className="text-gray-300 hover:text-white focus:text-white">
                                    Dashboard
                                </NavLink>
                                <NavLink href={route('transactions.index')} active={route().current('transactions.*')} className="text-gray-300 hover:text-white focus:text-white">
                                    Transactions
                                </NavLink>
                            </div>
                        </div>

                        <div className="flex items-center">
                            <div className="hidden sm:flex sm:items-center sm:ms-6">
                                <button onClick={() => setNotifOpen(true)} className="me-3 inline-flex items-center p-2 rounded-md text-gray-400 hover:text-gray-200 hover:bg-gray-800 focus:outline-none" aria-label="Notifications">
                                    <Bell className="w-5 h-5" />
                                </button>
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <button
                                            type="button"
                                            className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-300 bg-gray-900 hover:text-white focus:outline-none"
                                            aria-haspopup="true"
                                            aria-expanded="false"
                                        >
                                            <span className="truncate max-w-xs">{user?.name}</span>
                                            <svg className="ms-2 -me-0.5 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content contentClasses="py-1 bg-white border border-gray-200">
                                        <Dropdown.Link href={route('profile.edit')} className="text-gray-800 hover:bg-gray-100 hover:text-gray-900">Profile</Dropdown.Link>
                                        <Dropdown.Link href={route('logout')} method="post" as="button" className="text-gray-800 hover:bg-gray-100 hover:text-gray-900">Log Out</Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>

                            <NotificationModal isOpen={notifOpen} onClose={() => setNotifOpen(false)} />

                            <div className="sm:hidden">
                                <button
                                    onClick={() => setOpen((s) => !s)}
                                    aria-label="Toggle menu"
                                    aria-expanded={open}
                                    className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-200 hover:bg-gray-800 focus:outline-none"
                                >
                                    <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                                        <path className={!open ? 'inline-flex' : 'hidden'} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                        <path className={open ? 'inline-flex' : 'hidden'} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className={`${open ? 'block' : 'hidden'} sm:hidden bg-gray-900 border-t border-gray-800`}>
                        <div className="pt-2 pb-3 space-y-1">
                            <ResponsiveNavLink href={route('dashboard')} active={route().current('dashboard')} className="text-gray-300 hover:bg-gray-800 hover:text-white">Dashboard</ResponsiveNavLink>
                            <ResponsiveNavLink href={route('transactions.index')} active={route().current('transactions.*')} className="text-gray-300 hover:bg-gray-800 hover:text-white">Transactions</ResponsiveNavLink>
                        </div>
                    </div>
                </nav>
            </header>

            <main>
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">{children}</div>
            </main>
        </div>
    );
}