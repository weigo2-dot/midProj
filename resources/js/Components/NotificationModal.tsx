import React, { useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';

export default function NotificationModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setLoading(true);
        fetch('/notifications', { headers: { 'Accept': 'application/json' } })
            .then((r) => r.ok ? r.json() : null)
            .then((data) => {
                const list = (data && data.notifications) || [];
                // Ensure newest -> oldest ordering on client as a fallback
                list.sort((a: any, b: any) => {
                    const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
                    const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
                    return tb - ta;
                });
                setNotifications(list);
            })
            .catch((e) => console.error(e))
            .finally(() => setLoading(false));
    }, [isOpen]);

    return (
        <Transition show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
                    <div className="fixed inset-0 bg-black/60" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
                            <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-gray-800 p-6 text-left align-middle shadow-xl border border-gray-700">
                                <Dialog.Title className="text-lg font-medium text-white">Notifications</Dialog.Title>
                                <div className="mt-3">
                                    {loading ? (
                                        <div className="text-sm text-gray-300">Loading…</div>
                                    ) : notifications.length === 0 ? (
                                        <div className="text-sm text-gray-300">No notifications.</div>
                                    ) : (
                                        <ul className="space-y-3">
                                            {notifications.map((n: any) => (
                                                <li key={n.id} className="bg-gray-700/40 p-3 rounded">
                                                    <div className="text-sm text-gray-200">{n.data?.message ?? JSON.stringify(n.data)}</div>
                                                    <div className="text-xs text-gray-400 mt-1">{n.created_at}</div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="mt-4 flex justify-end">
                                    <button onClick={onClose} className="px-4 py-2 bg-gray-700 rounded text-gray-200">Close</button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
