import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { ToastContainer } from '@/Components/Toast';
import { useToast } from '@/hooks/useToast';

type Method = 'card' | 'paypal' | 'crypto';

export default function PaymentPage({ booking }: { booking?: any }) {
  const [selectedMethod, setSelectedMethod] = useState<Method>('card');
  const [paypalAmount, setPaypalAmount] = useState<string>('');
  const { toasts, addToast, removeToast } = useToast();

  const total = Number(booking?.total_price ?? 0);

  const submitPayment = () => {
    if (!booking) return addToast('No booking found', 'error');

    if (selectedMethod === 'paypal') {
      const entered = Number(paypalAmount || 0);
      if (isNaN(entered) || entered !== total) {
        addToast(`Please pay the exact amount: PHP ${total.toFixed(2)}`, 'error');
        return;
      }
      router.post(route('bookings.pay', booking.id), {
        amount: entered,
        method: 'paypal',
      }, {
        onSuccess: () => addToast('Payment successful!', 'success'),
        onError: () => addToast('Payment failed. Please try again.', 'error'),
      });
      return;
    }

    router.post(route('bookings.pay', booking.id), {
      amount: total,
      method: selectedMethod,
    }, {
      onSuccess: () => addToast('Payment successful!', 'success'),
      onError: () => addToast('Payment failed. Please try again.', 'error'),
    });
  };

  return (
    <AuthenticatedLayout>
      <Head title="Payment" />

      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-slate-900 text-gray-100 p-6 flex items-center justify-center">
        <ToastContainer toasts={toasts} removeToast={removeToast} />

        <div className="w-full max-w-4xl grid lg:grid-cols-2 gap-6">
          {/* LEFT – Payment options */}
          <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold mb-2">Payment</h2>
            <p className="text-sm text-gray-400 mb-4">
              Pay for your reservation — {booking?.movie?.title ?? 'Movie'}
            </p>

            <div className="space-y-3">
              <div
                className={`p-3 rounded-lg cursor-pointer ${
                  selectedMethod === 'card'
                    ? 'bg-white/5 border border-white/6'
                    : 'bg-gray-700'
                }`}
                onClick={() => setSelectedMethod('card')}
              >
                <div className="flex justify-between items-center">
                  <div className="font-medium">Card</div>
                  <div className="text-sm text-gray-300">
                    PHP {total.toFixed(2)}
                  </div>
                </div>
              </div>

              <div
                className={`p-3 rounded-lg cursor-pointer ${
                  selectedMethod === 'paypal'
                    ? 'bg-white/5 border border-white/6'
                    : 'bg-gray-700'
                }`}
                onClick={() => setSelectedMethod('paypal')}
              >
                <div className="flex justify-between items-center">
                  <div className="font-medium">PayPal</div>
                  <div className="text-sm text-gray-300">
                    PHP {total.toFixed(2)}
                  </div>
                </div>

                {selectedMethod === 'paypal' && (
                  <div className="mt-3">
                    <input
                      type="number"
                      step="0.01"
                      value={paypalAmount}
                      onChange={(e) => setPaypalAmount(e.target.value)}
                      placeholder={`PHP ${total.toFixed(2)}`}
                      className="w-full p-2 bg-transparent border border-gray-600 rounded text-white"
                    />
                    <p className="text-xs text-gray-400 mt-2">
                      Enter the exact amount to proceed.
                    </p>
                  </div>
                )}
              </div>

              <div
                className={`p-3 rounded-lg cursor-pointer ${
                  selectedMethod === 'crypto'
                    ? 'bg-white/5 border border-white/6'
                    : 'bg-gray-700'
                }`}
                onClick={() => setSelectedMethod('crypto')}
              >
                <div className="flex justify-between items-center">
                  <div className="font-medium">Crypto</div>
                  <div className="text-sm text-gray-300">
                    PHP {total.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={submitPayment}
                className="w-full bg-emerald-600 hover:bg-emerald-700 py-3 rounded-lg font-semibold"
              >
                Pay PHP {total.toFixed(2)}
              </button>
            </div>
          </div>

          {/* RIGHT – Visual summary */}
          <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 text-white shadow-lg flex flex-col justify-between">
            <div>
              <h3 className="text-base font-semibold">Summary</h3>
              <div className="mt-3 text-sm text-gray-300">
                {booking?.movie?.title}
              </div>
              <div className="mt-2 text-sm text-gray-300">
                Seats: {(booking?.seats || []).join(', ')}
              </div>
            </div>

            <div className="mt-6">
              <div className="text-xs text-gray-400">Payment method</div>
              <div className="mt-2 font-medium">
                {selectedMethod.toUpperCase()}
              </div>
              <div className="mt-4 text-2xl font-bold">
                PHP {total.toFixed(2)}
              </div>
            </div>

            <div className="mt-6">
              {selectedMethod === 'card' && (
                <div className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-4 rounded-xl">
                  <div className="text-sm opacity-80">Card Preview</div>
                  <div className="mt-3 font-mono tracking-wider">
                    XXXX •••• ••••{' '}
                    {String(booking?.id ?? '0000').slice(-4)}
                  </div>
                </div>
              )}

              {selectedMethod === 'paypal' && (
                <div className="bg-gradient-to-br from-yellow-500 to-yellow-400 text-slate-900 p-4 rounded-xl">
                  <div className="text-sm opacity-80">PayPal</div>
                  <div className="mt-2">
                    Amount: PHP {total.toFixed(2)}
                  </div>
                </div>
              )}

              {selectedMethod === 'crypto' && (
                <div className="bg-gradient-to-br from-violet-600 to-violet-500 text-white p-4 rounded-xl">
                  <div className="text-sm opacity-80">Crypto</div>
                  <div className="mt-2">
                    Amount: PHP {total.toFixed(2)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
