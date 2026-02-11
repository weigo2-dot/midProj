<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Models\Movie;
use App\Models\Showtime;
use App\Models\Screen;
use Carbon\Carbon;

use Illuminate\Support\Facades\Redirect;
use App\Models\Booking;

class MoviesController extends Controller
{
    /**
     * Display a listing of movies (placeholder).
     */
    public function index(Request $request)
    {
        // If the request expects JSON (API call) and it's NOT an Inertia visit, return movies as JSON
        // Inertia requests include the `X-Inertia` header; we must not return plain JSON for those
        if (($request->wantsJson() || $request->ajax()) && ! $request->header('X-Inertia')) {
            $movies = Movie::query()->orderByDesc('showtime')->get();
            return response()->json(['movies' => $movies]);
        }

        // Otherwise render the Inertia page (server-side rendered SPA entry)
        return Inertia::render('Movies/Index', [
            'movies' => Movie::query()->orderByDesc('showtime')->get()->toArray(),
        ]);
    }

    /**
     * Display the admin dashboard with a list of movies.
     */
    public function adminIndex()
    {
        $movies = Movie::query()->orderByDesc('created_at')->paginate(10, ['*'], 'movies_page');
        $bookings = \App\Models\Booking::with(['user','movie'])->where('status', 'pending')->get();
        $cancellations = \App\Models\Booking::with(['user','movie'])->where('status', 'cancellation_requested')->get();
        $users = \App\Models\User::orderByDesc('created_at')->paginate(10, ['*'], 'users_page');
        return Inertia::render('Admin/Dashboard', [
            'movies' => $movies,
            'bookings' => $bookings,
            'cancellations' => $cancellations,
            'users' => $users,
        ]);
    }

    /**
     * Show the booking page for the specified movie.
     */
    public function booking(Request $request, Movie $movie)
    {
        $movie->load(['showtimes.screen']);
        $time = $request->query('time');
        // Normalize and format showtimes so frontend receives predictable shapes
        if ($movie->showtimes->isNotEmpty()) {
            $normalized = $movie->showtimes->map(function ($s) {
                $start = $s->start_time;
                try {
                    $timeStr = $start ? $start->format('H:i') : null;
                    $startFormatted = $start ? $start->format('Y-m-d H:i:s') : null;
                } catch (\Throwable $e) {
                    $startFormatted = $start ? (string)$start : null;
                    // attempt to extract HH:MM
                    preg_match('/(\d{2}:\d{2})/', $startFormatted ?? '', $m);
                    $timeStr = $m[1] ?? $startFormatted;
                }

                return [
                    'id' => $s->id,
                    'movie_id' => $s->movie_id,
                    'screen_id' => $s->screen_id,
                    'start_time' => $startFormatted,
                    'time' => $timeStr,
                    'price' => $s->price,
                    'duration_minutes' => $s->duration_minutes,
                    'screen' => ['name' => $s->screen->name ?? 'Screen 1'],
                ];
            })->sortBy('start_time')->values();

            $movie->setRelation('showtimes', $normalized);
        } else {
            // If there are no explicit showtimes in DB, provide a sensible fallback
            $baseDate = $movie->start_date ? $movie->start_date->format('Y-m-d') : now()->format('Y-m-d');
            $defaultTimes = ['10:00', '12:30', '15:00', '17:30', '20:00', '22:30'];
            $generated = collect();
                foreach ($defaultTimes as $t) {
                    $generated->push([
                        'start_time' => $baseDate.' '.$t.':00',
                        'time' => $t,
                        'screen' => ['name' => 'Screen 1'],
                    ]);
                }
            $movie->setRelation('showtimes', $generated);
        }

        return Inertia::render('MovieBooking', [
            'movie' => $movie,
            'time' => $time,
        ]);
    }

    /**
     * Show the form for creating a new movie.
     */
    public function create()
    {
        return Inertia::render('Admin/Create');
    }

    /**
     * Return distinct genres from movies.
     */
    public function genres()
    {
        $rawGenres = Movie::query()->whereNotNull('genre')->pluck('genre');
        $allGenres = [];
        foreach ($rawGenres as $g) {
            $parts = explode(',', $g);
            foreach ($parts as $p) {
                $trimmed = trim($p);
                if (!empty($trimmed)) {
                    $allGenres[] = $trimmed;
                }
            }
        }
        $genres = array_values(array_unique($allGenres));
        sort($genres);
        return response()->json(['genres' => $genres]);
    }

    /**
     * Store a newly created movie in storage.
     */
    public function store(Request $request)
    {
        $messages = [
            'start_date.after_or_equal' => 'Starting time should not be less than the show time of the movie',
        ];

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'director' => 'required|string|max:255',
            'starring' => 'required|string|max:255',
            'duration' => 'required|string|max:50',
            'poster' => 'nullable|url',
            'price' => 'required|numeric',
            'showtime' => 'nullable|date',
            'genre' => 'required|string|max:255',
            'rating' => 'required|numeric|min:0|max:10',
            'featured' => 'nullable|boolean',
            'start_date' => 'required|date|after_or_equal:showtime',
            'poster' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048', // Changed to file validation
            'end_date' => 'required|date|after_or_equal:start_date',
            'content_rating' => 'nullable|string|max:20',
            'showtimes' => 'required|array',
            'showtimes.*' => 'required|string',
        ], $messages);

        if (empty($data['showtime'])) {
            $data['showtime'] = $data['start_date'] ?? now();
        }

        if ($request->hasFile('poster')) {
            $data['poster'] = $request->file('poster')->store('posters', 'public');
        } else {
            unset($data['poster']); // Don't update poster if no new file and not explicitly null
        }

        $inputShowtimes = $request->input('showtimes', null);

        if (isset($data['showtimes'])) {
            unset($data['showtimes']);
        }

        $movie = Movie::create($data);

        // Persist any provided showtimes to the showtimes table
        if (is_array($inputShowtimes) && count($inputShowtimes) > 0) {
            $screen = Screen::firstOrCreate(['name' => 'Screen 1']);
            foreach ($inputShowtimes as $st) {
                $timeStr = trim((string)$st);
                try {
                    if (preg_match('/^\d{2}:\d{2}$/', $timeStr)) {
                        $datePart = $movie->start_date ? Carbon::parse($movie->start_date)->format('Y-m-d') : Carbon::now()->format('Y-m-d');
                        $startTime = Carbon::parse($datePart.' '.$timeStr);
                    } else {
                        $startTime = Carbon::parse($timeStr);
                    }
                } catch (\Exception $e) {
                    $startTime = Carbon::now();
                }

                Showtime::create([
                    'movie_id' => $movie->id,
                    'screen_id' => $screen->id,
                    'start_time' => $startTime,
                    'price' => $movie->price ?? 0,
                    'duration_minutes' => $movie->duration ? intval(filter_var($movie->duration, FILTER_SANITIZE_NUMBER_INT)) : 120,
                ]);
            }
        }

        return Redirect::route('admin.dashboard')->with('success', 'Movie created successfully.');
    }

    /**
     * Show the form for editing the specified movie.
     */
    public function edit(Movie $movie)
    {
        // Ensure the poster URL is correctly formatted for display if it's a local path
        $movie->load('showtimes');
        return Inertia::render('Admin/Edit', [
            'movie' => $movie,
        ]);
    }

    /**
     * Update the specified movie in storage.
     */
    public function update(Request $request, Movie $movie)
    {
        $messages = [
            'start_date.after_or_equal' => 'Starting time should not be less than the show time of the movie',
        ];

        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'director' => 'nullable|string|max:255',
            'starring' => 'nullable|string|max:255',
            'duration' => 'nullable|string|max:50',
            'poster' => 'nullable|url',
            'price' => 'nullable|numeric',
            'showtime' => 'nullable|date',
            'genre' => 'nullable|string|max:255',
            'rating' => 'nullable|numeric|min:0|max:10',
            'featured' => 'nullable|boolean',
            'start_date' => 'nullable|date|after_or_equal:showtime',
            'poster' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048', // Changed to file validation
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'content_rating' => 'nullable|string|max:20',
            'showtimes' => 'nullable|array',
        ], $messages);

        if (empty($data['showtime'])) {
            $data['showtime'] = $data['start_date'] ?? $movie->showtime;
        }

        if ($request->hasFile('poster')) {
            // Delete old poster if it exists
            if ($movie->poster && \Storage::disk('public')->exists($movie->poster)) {
                \Storage::disk('public')->delete($movie->poster);
            }
            $data['poster'] = $request->file('poster')->store('posters', 'public');
        } elseif ($request->input('poster_cleared')) { // Check for explicit clear signal from frontend
            $data['poster'] = null;
        } else {
            unset($data['poster']); // Don't update poster if no new file and not explicitly cleared
        }

        $inputShowtimes = $request->input('showtimes', null);

        if (isset($data['showtimes'])) {
            unset($data['showtimes']);
        }

        $movie->update($data);

        // If showtimes provided, replace existing showtimes for this movie
        if (is_array($inputShowtimes)) {
            // remove existing showtimes
            $movie->showtimes()->delete();
            if (count($inputShowtimes) > 0) {
                $screen = Screen::firstOrCreate(['name' => 'Screen 1']);
                foreach ($inputShowtimes as $st) {
                    $timeStr = trim((string)$st);
                    try {
                        if (preg_match('/^\d{2}:\d{2}$/', $timeStr)) {
                            $datePart = $movie->start_date ? Carbon::parse($movie->start_date)->format('Y-m-d') : Carbon::now()->format('Y-m-d');
                            $startTime = Carbon::parse($datePart.' '.$timeStr);
                        } else {
                            $startTime = Carbon::parse($timeStr);
                        }
                    } catch (\Exception $e) {
                        $startTime = Carbon::now();
                    }

                    Showtime::create([
                        'movie_id' => $movie->id,
                        'screen_id' => $screen->id,
                        'start_time' => $startTime,
                        'price' => $movie->price ?? 0,
                        'duration_minutes' => $movie->duration ? intval(filter_var($movie->duration, FILTER_SANITIZE_NUMBER_INT)) : 120,
                    ]);
                }
            }
        }

        return Redirect::route('admin.dashboard')->with('success', 'Movie updated successfully.');
    }

    /**
     * Remove the specified movie from storage.
     */
    public function destroy(Movie $movie)
    {
        $movie->delete();
        return Redirect::route('admin.dashboard')->with('success', 'Movie deleted successfully.');
    }

    /**
     * Return reserved seats for a specific movie + showtime string.
     */
    public function reservedSeats(Request $request, Movie $movie, $showtime)
    {
        // Return booking entries for this movie so frontend can determine
        // which seats are reserved for which show_time/date and by whom.
        // Normalize showtime param (expected as "YYYY-MM-DD HH:MM" or similar). Normalize to full datetime string.
        try {
            $requestedShow = Carbon::parse((string)$showtime)->format('Y-m-d H:i:s');
        } catch (\Exception $e) {
            $requestedShow = (string) $showtime;
        }

        $userId = $request->user() ? $request->user()->id : null;

        // Fetch bookings that match the requested show_time first (database-level filter)
        $matching = Booking::where('movie_id', $movie->id)
            ->whereIn('status', ['reserved', 'pending', 'approved', 'cancellation_requested'])
            ->where('show_time', $requestedShow)
            ->get(['id','user_id','status','seats','show_time','created_at','paid_at']);

        // Also fetch other showtimes for the movie (optional, used to show "reserved (other time)")
        $others = Booking::where('movie_id', $movie->id)
            ->whereIn('status', ['reserved', 'pending', 'approved', 'cancellation_requested'])
            ->where(function ($q) use ($requestedShow) {
                $q->whereNull('show_time')->orWhere('show_time', '!=', $requestedShow);
            })
            ->get(['id','user_id','status','seats','show_time','created_at','paid_at']);

        // Build combined bookings list with a `matches` flag and preserve ordering (matching first)
        $combined = $matching->merge($others);

        $bookingsOut = $combined->map(function ($b) use ($userId, $requestedShow) {
            return [
                'id' => $b->id,
                'user_id' => $b->user_id,
                'mine' => $b->user_id === $userId,
                'status' => $b->status,
                'seats' => is_array($b->seats) ? $b->seats : (json_decode($b->seats, true) ?: []),
                'show_time' => $b->show_time ? (is_string($b->show_time) ? $b->show_time : $b->show_time->format('Y-m-d H:i')) : null,
                'matches' => ($b->show_time ? $b->show_time->format('Y-m-d H:i:s') : '') === $requestedShow,
                'created_at' => optional($b->created_at)->toDateTimeString(),
                'paid_at' => $b->paid_at ? optional($b->paid_at)->toDateTimeString() : null,
            ];
        })->values();

        // Build a flattened seat map for quick frontend consumption. Priority rules:
        // - If a seat has an `approved` booking at the requested show_time => status 'taken'
        // - Else if user has a pending booking at requested show_time => 'reserved_by_me'
        // - Else if other user has pending at requested show_time => 'reserved_by_other'
        // - Else if reserved in other show_time => 'reserved_other_time'
        $seatMap = [];

        foreach ($combined as $b) {
            $seats = is_array($b->seats) ? $b->seats : (json_decode($b->seats, true) ?: []);
            $isMine = $b->user_id === $userId;
            $isMatch = (string)$b->show_time === $requestedShow;

            foreach ($seats as $s) {
                if (! isset($seatMap[$s])) $seatMap[$s] = [];
                $seatMap[$s][] = [
                    'booking_id' => $b->id,
                    'user_id' => $b->user_id,
                    'mine' => $isMine,
                    'status' => $b->status,
                    'show_time' => $b->show_time ? (is_string($b->show_time) ? $b->show_time : $b->show_time->format('Y-m-d H:i')) : null,
                    'matches' => $isMatch,
                    'paid_at' => $b->paid_at ? optional($b->paid_at)->toDateTimeString() : null,
                ];
            }
        }

        // Summarize per-seat state
        $seatStates = [];
        foreach ($seatMap as $seat => $entries) {
            $state = ['status' => 'available', 'entries' => $entries];

            // If any entry matches requested show and is approved => taken
            foreach ($entries as $e) {
                if ($e['matches'] && in_array($e['status'], ['approved', 'cancellation_requested'])) {
                    $state = ['status' => 'taken', 'entries' => $entries];
                    break;
                }
            }

            if ($state['status'] !== 'taken') {
                foreach ($entries as $e) {
                    if ($e['matches'] && in_array($e['status'], ['pending', 'reserved']) && $e['mine']) {
                        $state = ['status' => 'reserved_by_me', 'entries' => $entries];
                        break;
                    }
                    if ($e['matches'] && in_array($e['status'], ['pending', 'reserved']) && ! $e['mine']) {
                        $state = ['status' => 'reserved_by_other', 'entries' => $entries];
                        break;
                    }
                }
            }

            if ($state['status'] === 'available') {
                foreach ($entries as $e) {
                    if (! $e['matches']) {
                        $state = ['status' => 'reserved_other_time', 'entries' => $entries];
                        break;
                    }
                }
            }

            $seatStates[$seat] = $state;
        }

        return response()->json(['bookings' => $bookingsOut, 'seat_map' => $seatStates]);
    }
}
