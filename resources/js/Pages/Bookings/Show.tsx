import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useModal } from '@/hooks/useModal';
import ConfirmationModal from '@/Components/ConfirmationModal';

export default function Show({ booking }: { booking: any }) {
    const { isOpen, openModal, closeModal, config } = useModal();

    const proceedToPayment = () => {
        // Redirect to centralized payment page (profile/payment) and pass booking id
        router.visit(route('profile.payment', { booking: booking.id }));
    };

    const cancelReservation = () => {
        const message = booking.paid_at 
            ? "Are you sure you want to request a cancellation? This will be sent to the admin for approval."
            : "Are you sure you want to cancel this reservation?";
            
        openModal('Cancel Reservation', message, () => {
            router.post(route('bookings.cancel', booking.id), {}, {
                onFinish: closeModal
            });
        });
    };

    const parsedShow = booking?.show_time ? new Date(booking.show_time) : null;
    const showDate = parsedShow ? parsedShow.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';
    const showTime = parsedShow ? parsedShow.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '';

    return (
        <AuthenticatedLayout>
            <Head title="Reservation" />
            <ConfirmationModal isOpen={isOpen} title={config.title} message={config.message} onConfirm={config.onConfirm} onCancel={closeModal} />

            <div className="min-h-screen bg-gradient-to-b from-gray-900 via-slate-900 flex items-center justify-center p-8">
                <div className="relative w-full max-w-2xl px-4">
                    {/* Main ticket container (white) — stacks on small, row on md+ */}
                    <div className="relative bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 flex flex-col md:flex-row rounded-lg overflow-hidden shadow-lg text-white">
                        {/* Left section with barcode / notches */}
                        <div className="relative w-full md:w-32 flex items-center justify-center border-b-2 md:border-b-0 md:border-r-2 border-dashed border-slate-600 bg-transparent">
                            {/* Left notches */}
                            <div className="absolute -left-3 top-0 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -left-3 top-8 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -left-3 top-16 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -left-3 top-24 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -left-3 top-32 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -left-3 top-40 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -left-3 bottom-0 w-6 h-6 bg-slate-900 rounded-full"></div>

                            {/* Barcode graphic */}
                            <div className="transform -rotate-90 origin-center">
                                <svg width="80" height="40" viewBox="0 0 80 40" className="mx-auto">
                                    <rect x="0" y="0" width="2" height="30" fill="#fff" />
                                    <rect x="3" y="0" width="1" height="30" fill="#fff" />
                                    <rect x="6" y="0" width="3" height="30" fill="#fff" />
                                    <rect x="10" y="0" width="1" height="30" fill="#fff" />
                                    <rect x="13" y="0" width="2" height="30" fill="#fff" />
                                    <rect x="16" y="0" width="1" height="30" fill="#fff" />
                                    <rect x="19" y="0" width="3" height="30" fill="#fff" />
                                    <rect x="24" y="0" width="1" height="30" fill="#fff" />
                                    <rect x="27" y="0" width="2" height="30" fill="#fff" />
                                    <rect x="31" y="0" width="1" height="30" fill="#fff" />
                                    <rect x="34" y="0" width="3" height="30" fill="#fff" />
                                    <rect x="38" y="0" width="2" height="30" fill="#fff" />
                                    <rect x="42" y="0" width="1" height="30" fill="#fff" />
                                    <rect x="45" y="0" width="2" height="30" fill="#fff" />
                                    <rect x="49" y="0" width="3" height="30" fill="#fff" />
                                    <rect x="53" y="0" width="1" height="30" fill="#fff" />
                                    <rect x="56" y="0" width="2" height="30" fill="#fff" />
                                    <text x="40" y="38" textAnchor="middle" fontSize="6" fill="#fff">0123456789</text>
                                </svg>
                            </div>
                        </div>

                        {/* Right section (main ticket area) */}
                        <div className="flex-1 p-6 md:p-8 relative bg-transparent">
                            {/* Right notches */}
                            <div className="absolute -right-3 top-0 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -right-3 top-8 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -right-3 top-16 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -right-3 top-24 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -right-3 top-32 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -right-3 top-40 w-6 h-6 bg-slate-900 rounded-full"></div>
                            <div className="absolute -right-3 bottom-0 w-6 h-6 bg-slate-900 rounded-full"></div>

                            {/* Ticket content */}
                            <div className="flex flex-col h-full justify-between">
                                <div>
                                    <h3 className="text-2xl font-bold text-white">{booking.movie?.title}</h3>
                                    <div className="mt-2 text-sm text-slate-300">{booking.movie?.description}</div>

                                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-200">
                                        <div>
                                            <div className="text-xs text-slate-400">Seats</div>
                                            <div className="font-semibold text-white">{(booking.seats || []).join(', ')}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-slate-400">Date</div>
                                            <div className="font-semibold text-white">{showDate}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-slate-400">Time</div>
                                            <div className="font-semibold text-white">{showTime || 'N/A'}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-slate-400">Amount</div>
                                            <div className="font-semibold text-white">PHP {Number(booking.total_price).toFixed(2)}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-slate-400">Status</div>
                                            <div className="font-semibold uppercase text-white">{booking.status}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center justify-between">
                                    <div className="text-xs text-slate-400">Reservation ID</div>
                                    <div className="font-mono font-semibold text-white">{String(booking.id)}</div>
                                </div>

                                <div className="mt-6 flex gap-3">
                                    {!booking.paid_at && booking.status !== 'cancelled' && (
                                        <button onClick={proceedToPayment} className="px-4 py-2 bg-emerald-600 rounded text-white">Proceed to Payment</button>
                                    )}
                                    
                                    {booking.status !== 'cancelled' && booking.status !== 'cancellation_requested' && (
                                        <button onClick={cancelReservation} className="px-4 py-2 bg-red-600/80 hover:bg-red-600 rounded text-white">Cancel</button>
                                    )}

                                    <a href={route('movies.booking', booking.movie?.id)} className="px-4 py-2 bg-slate-700 rounded text-slate-200">Back to Booking</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
