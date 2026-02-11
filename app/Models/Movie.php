<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Movie extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'director',
        'starring',
        'duration',
        'poster',
        'price',
        'showtime',
        'genre',
        'rating',
        'featured',
        'start_date',
        'end_date',
    ];

    protected $appends = ['image'];

    protected $casts = [
        'showtime' => 'datetime',
        'price' => 'decimal:2',
        'start_date' => 'date',
        'end_date' => 'date',
        'featured' => 'boolean',
    ];

    public function getImageAttribute()
    {
        if ($this->poster && \Str::startsWith($this->poster, 'posters/')) {
            return \Storage::url($this->poster);
        }
        return $this->poster ?: '/images/empty.jpg'; // Fallback for external URLs or default
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function showtimes()
    {
        return $this->hasMany(Showtime::class);
    }
}