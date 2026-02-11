<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Showtime;
use App\Models\Movie;
use App\Models\Screen;
use Illuminate\Support\Facades\Redirect;

class ShowtimeController extends Controller
{
    public function index()
    {
        $showtimes = Showtime::with(['movie', 'screen'])->orderBy('start_time', 'desc')->paginate(20);
        return Inertia::render('Admin/Showtimes/Index', ['showtimes' => $showtimes]);
    }

    public function create()
    {
        $movies = Movie::orderBy('title')->get();
        $screens = Screen::orderBy('name')->get();
        return Inertia::render('Admin/Showtimes/Create', [
            'movies' => $movies,
            'screens' => $screens,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'movie_id' => 'required|exists:movies,id',
            'screen_id' => 'required|exists:screens,id',
            'start_time' => 'required|date',
            'price' => 'nullable|numeric',
            'duration_minutes' => 'nullable|integer',
        ]);

        Showtime::create($data);

        return Redirect::route('admin.showtimes.index');
    }

    public function edit(Showtime $showtime)
    {
        $movies = Movie::orderBy('title')->get();
        $screens = Screen::orderBy('name')->get();
        return Inertia::render('Admin/Showtimes/Edit', [
            'showtime' => $showtime->load(['movie','screen']),
            'movies' => $movies,
            'screens' => $screens,
        ]);
    }

    public function update(Request $request, Showtime $showtime)
    {
        $data = $request->validate([
            'movie_id' => 'required|exists:movies,id',
            'screen_id' => 'required|exists:screens,id',
            'start_time' => 'required|date',
            'price' => 'nullable|numeric',
            'duration_minutes' => 'nullable|integer',
        ]);

        $showtime->update($data);

        return Redirect::route('admin.showtimes.index');
    }

    public function destroy(Showtime $showtime)
    {
        $showtime->delete();
        return Redirect::route('admin.showtimes.index');
    }
}
