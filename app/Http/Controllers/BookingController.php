<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use App\Models\Booking;
use App\Models\Movie;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Illuminate\Support\Facades\Redirect;
use App\Notifications\BookingApproved;
use App\Notifications\BookingRefunded;

class BookingController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'movie_id' => 'required|exists:movies,id',
            'seats' => 'required|array|min:1',
            'seats.*' => 'string',
            'total_price' => 'required|numeric',
            'show_time' => 'nullable|string',
        ]);

        $user = Auth::user();

        // Prepare payload base
        $payload = [
            'user_id' => $user->id,
            'movie_id' => $data['movie_id'],
            'seats' => $data['seats'],
            'total_price' => $data['total_price'],
            'status' => 'reserved',
        ];

        // Only include show_time if the bookings table has the column (migration may not have been run yet)
        $hasShowTime = Schema::hasColumn('bookings', 'show_time');
        if ($hasShowTime && ! empty($data['show_time'])) {
            try {
                $dt = Carbon::parse($data['show_time']);
                $payload['show_time'] = $dt->format('Y-m-d H:i:s');
            } catch (\Exception $e) {
                // fallback to raw value if parse fails
                $payload['show_time'] = $data['show_time'];
            }
        } elseif ($hasShowTime) {
            $payload['show_time'] = null;
        }

        // Use a transaction and row locking to prevent race conditions when reserving seats
        try {
            $booking = DB::transaction(function () use ($payload, $hasShowTime, $data, $user) {
                // Lock relevant existing bookings for this movie (+ show_time when available)
                $query = Booking::where('movie_id', $payload['movie_id'])
                    ->whereIn('status', ['reserved', 'pending', 'approved', 'cancellation_requested']);

                if ($hasShowTime) {
                    $query->where('show_time', $data['show_time'] ?? null);
                } else {
                    // If show_time not present, only consider bookings without show_time
                    $query->whereNull('show_time');
                }

                $existing = $query->lockForUpdate()->get();

                // Collect existing seats
                $existingSeats = [];
                foreach ($existing as $r) {
                    $s = $r->seats;
                    if (is_array($s)) {
                        foreach ($s as $seat) $existingSeats[] = $seat;
                    } else {
                        $decoded = json_decode($s, true);
                        if (is_array($decoded)) {
                            foreach ($decoded as $seat) $existingSeats[] = $seat;
                        }
                    }
                }

                // Check for conflicts
                $conflicts = array_values(array_intersect($existingSeats, $data['seats']));
                if (!empty($conflicts)) {
                    throw new \RuntimeException('Some seats have just been reserved: ' . implode(', ', $conflicts));
                }

                // No conflicts, create booking
                return Booking::create($payload);
            });
        } catch (\RuntimeException $e) {
            return Redirect::back()->withInput()->with('error', $e->getMessage());
        } catch (\Exception $e) {
            return Redirect::back()->withInput()->with('error', 'Failed to create reservation. Please try again.');
        }

        return Redirect::route('bookings.show', $booking->id)->with('success', 'Reservation saved. Please proceed to payment.');
    }

    public function show(Booking $booking)
    {
        $booking->load(['movie','user']);
        return Inertia::render('Bookings/Show', [
            'booking' => $booking,
        ]);
    }

    /**
     * List bookings (transactions) for the authenticated user.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $perPage = 5;
        $bookings = Booking::with('movie')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->paginate($perPage)
            ->appends($request->query());

        return Inertia::render('Transactions/Index', [
            'bookings' => $bookings,
        ]);
    }

    public function pay(Request $request, Booking $booking)
    {
        $data = $request->validate([
            'amount' => 'required|numeric',
            'method' => 'nullable|string'
        ]);

        $booking->payment_amount = $data['amount'];
        $booking->paid_at = now();
        $booking->status = 'pending';
        $booking->save();

        return Redirect::route('bookings.show', $booking->id)->with('success', 'Payment recorded. Awaiting admin approval.');
    }

    public function cancel(Request $request, Booking $booking)
    {
        if ($booking->user_id !== $request->user()->id) {
            abort(403);
        }

        if ($booking->status === 'cancelled') {
            return Redirect::back();
        }

        // If not paid, cancel immediately
        if (!$booking->paid_at) {
            $booking->status = 'cancelled';
            $booking->save();
            return Redirect::back()->with('success', 'Reservation cancelled.');
        }

        // If paid, request cancellation from admin
        $booking->status = 'cancellation_requested';
        $booking->save();
        return Redirect::back()->with('success', 'Cancellation requested. Waiting for admin approval.');
    }

    public function update(Request $request, Booking $booking)
    {
        // Only admin routes call this method (middleware ensures authorization)

        $data = $request->validate([
            'status' => 'required|in:pending,approved,rejected,cancelled',
        ]);

        $booking->status = $data['status'];
        $booking->save();

        if ($data['status'] === 'approved') {
            // notify user of approval
            try {
                $booking->user->notify(new BookingApproved($booking));
            } catch (\Exception $e) {
                // ignore notification failures for now
            }
        } elseif ($data['status'] === 'cancelled') {
            // notify user of cancellation approval and refund
            try {
                $booking->user->notify(new BookingRefunded($booking));
            } catch (\Exception $e) {
                // ignore notification failures for now
            }
        } elseif ($data['status'] === 'rejected') {
            // notify user of rejection
            try {
                // lazy-load class to avoid adding unused import at top
                // $booking->user->notify(new \App\Notifications\BookingRejected($booking));
            } catch (\Exception $e) {
                // ignore notification failures for now
            }
        }

        return Redirect::back()->with('success', 'Booking status updated successfully.');
    }
}
