import React, { useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function TransactionsIndex({ bookings }: { bookings?: any }) {
  const PER_PAGE = 5;
  const items = bookings && bookings.data ? bookings.data : bookings ?? [];

  // Determine pagination info. Prefer server-provided meta, fall back to client-side calculation when bookings is a plain array.
  let currentPage = 1;
  let lastPage = 1;
  if (bookings && bookings.meta) {
    currentPage = bookings.meta.current_page || 1;
    lastPage = bookings.meta.last_page || 1;
  } else if (bookings && typeof bookings === 'object' && (bookings.total || bookings.per_page || bookings.current_page)) {
    // Some paginator shapes are passed without `meta` but include totals/limits
    const total = bookings.total || 0;
    const per = bookings.per_page || PER_PAGE;
    currentPage = bookings.current_page || 1;
    lastPage = Math.max(1, Math.ceil(total / per));
  } else if (Array.isArray(bookings)) {
    // Read page from URL query param if present
    try {
      const params = new URLSearchParams(window.location.search);
      currentPage = parseInt(params.get('page') || '1', 10) || 1;
    } catch (e) {
      currentPage = 1;
    }
    lastPage = Math.max(1, Math.ceil(items.length / PER_PAGE));
  }

  useEffect(() => {
    console.debug('Transactions page - bookings prop:', bookings);
    if (bookings && bookings.meta) {
      console.debug('Pagination meta:', bookings.meta);
    }
  }, [bookings]);

  return (
    <AuthenticatedLayout>
      <Head title="Transactions" />

      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold text-white mb-2">
          Transactions & Reservations
        </h1>
        <div className="text-sm text-slate-400 mb-4">Page {currentPage} of {lastPage}</div>

        <div className="space-y-4">
          {items.length === 0 ? (
            <div className="p-6 rounded-lg bg-slate-800/40 border border-slate-700 text-slate-300">
              No transactions or reservations yet.
            </div>
          ) : (
            items.map((b: any) => (
              <div
                key={b.id}
                className="p-4 rounded-lg bg-slate-800/40 border border-slate-700 flex justify-between items-start"
              >
                <div>
                  <div className="text-sm text-slate-300">
                    {b.movie?.title ?? 'Movie'}
                  </div>
                  <div className="text-white font-semibold">
                    Seats: {(b.seats || []).join(', ')}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Showtime: {b.show_time ?? 'N/A'}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm text-slate-300">Status</div>
                  <div
                    className={`mt-1 font-bold ${
                      b.status === 'approved'
                        ? 'text-emerald-400'
                        : b.status === 'pending'
                        ? 'text-yellow-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {b.status}
                  </div>
                  <div className="text-xs text-slate-400 mt-2">
                    Paid:{' '}
                    {b.paid_at
                      ? new Date(b.paid_at).toLocaleString()
                      : 'Not paid'}
                  </div>
                  <div className="text-xs text-slate-400">
                    Amount: PHP{' '}
                    {Number(b.payment_amount ?? b.total_price ?? 0).toFixed(2)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {lastPage > 1 && (
          <nav className="mt-6 flex justify-center items-center gap-2">
            <Link
              href={route('transactions.index', { page: Math.max(1, currentPage - 1) })}
              className={`px-3 py-1 rounded ${currentPage <= 1 ? 'opacity-50 pointer-events-none' : 'bg-slate-800/40'}`}
            >
              Prev
            </Link>

            {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={route('transactions.index', { page: p })}
                className={`px-3 py-1 rounded ${currentPage === p ? 'bg-emerald-500 text-white font-semibold' : 'bg-slate-800/30 text-slate-300'}`}
              >
                {p}
              </Link>
            ))}

            <Link
              href={route('transactions.index', { page: Math.min(lastPage, currentPage + 1) })}
              className={`px-3 py-1 rounded ${currentPage >= lastPage ? 'opacity-50 pointer-events-none' : 'bg-slate-800/40'}`}
            >
              Next
            </Link>
          </nav>
        )}
      </div>
    </AuthenticatedLayout>
  );
}
    