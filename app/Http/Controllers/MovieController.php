<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Illuminate\Http\Request;

class MovieController extends Controller
{
    /**
     * Show the movie booking page.
     */
    public function booking(Request $request, \App\Models\Movie $movie)
    {
        return Inertia::render('MovieBooking', [
            'movie' => $movie,
        ]);
    }
}
