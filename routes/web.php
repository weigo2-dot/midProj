<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\MoviesController;
use Illuminate\Foundation\Application;
use App\Models\Movie;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'movies' => Movie::query()->orderByDesc('created_at')->take(4)->get(),
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard', [
        'movies' => Movie::query()->orderByDesc('created_at')->get()
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::get('/movies', [MoviesController::class, 'index'])->middleware('auth')->name('movies.index');

// Public genres list (used by dashboard and admin form)
Route::get('/genres', [MoviesController::class, 'genres'])->name('genres.list');

// Booking view for users (per-movie)
Route::get('/movies/{movie}/booking', [MoviesController::class, 'booking'])->middleware('auth')->name('movies.booking');

// Reserved seats for a specific movie showtime (used by frontend to mark taken seats)
Route::get('/movies/{movie}/showtimes/{showtime}/reserved-seats', [MoviesController::class, 'reservedSeats'])->middleware('auth')->name('movies.showtime.reserved_seats');

// Bookings
Route::post('/bookings', [\App\Http\Controllers\BookingController::class, 'store'])->middleware('auth')->name('bookings.store');
Route::get('/bookings/{booking}', [\App\Http\Controllers\BookingController::class, 'show'])->middleware('auth')->name('bookings.show');
Route::post('/bookings/{booking}/pay', [\App\Http\Controllers\BookingController::class, 'pay'])->middleware('auth')->name('bookings.pay');
Route::post('/bookings/{booking}/cancel', [\App\Http\Controllers\BookingController::class, 'cancel'])->middleware('auth')->name('bookings.cancel');

// Transactions (user-facing list of their bookings)
Route::get('/transactions', [\App\Http\Controllers\BookingController::class, 'index'])->middleware('auth')->name('transactions.index');

// Notifications (simple JSON endpoint for frontend notification modal)
Route::get('/notifications', function (\Illuminate\Http\Request $request) {
    $user = $request->user();
    if (! $user) return response()->json(['notifications' => []]);

    // Return all notifications (read and unread) ordered newest -> oldest
    $notifications = $user->notifications()->orderByDesc('created_at')->get()->map(function ($n) {
        return [
            'id' => $n->id,
            'data' => $n->data,
            'created_at' => optional($n->created_at)->toDateTimeString(),
            'read_at' => optional($n->read_at)->toDateTimeString(),
        ];
    })->values();

    return response()->json(['notifications' => $notifications]);
})->middleware('auth')->name('notifications.index');

// Admin login
Route::get('/admin/login', [\App\Http\Controllers\AdminAuthController::class, 'showLogin'])->name('admin.login');
Route::post('/admin/login', [\App\Http\Controllers\AdminAuthController::class, 'login'])->name('admin.login.attempt');
Route::post('/admin/logout', [\App\Http\Controllers\AdminAuthController::class, 'logout'])->name('admin.logout');

// Admin CRUD for movies
use App\Http\Middleware\EnsureUserIsAdmin;

Route::middleware(['auth', EnsureUserIsAdmin::class])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [MoviesController::class, 'adminIndex'])->name('dashboard');
    Route::get('/movies/create', [MoviesController::class, 'create'])->name('movies.create');
    Route::post('/movies', [MoviesController::class, 'store'])->name('movies.store');
    Route::get('/movies/{movie}/edit', [MoviesController::class, 'edit'])->name('movies.edit');
    Route::patch('/movies/{movie}', [MoviesController::class, 'update'])->name('movies.update');
    Route::delete('/movies/{movie}', [MoviesController::class, 'destroy'])->name('movies.destroy');
    Route::patch('/bookings/{booking}', [\App\Http\Controllers\BookingController::class, 'update'])->name('bookings.update');
    Route::post('/bookings/{booking}/pay', [\App\Http\Controllers\BookingController::class, 'pay'])->name('bookings.pay');
    
    
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::get('/profile/payment', [ProfileController::class, 'payment'])->name('profile.payment');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
