<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Showtime extends Model
{
    use HasFactory;

    protected $fillable = [
        'movie_id',
        'screen_id',
        'start_time',
        'price',
        'duration_minutes',
    ];

    protected $casts = [
        'start_time' => 'datetime',
        'price' => 'decimal:2',
        'duration_minutes' => 'integer',
    ];

    public function movie()
    {
        return $this->belongsTo(Movie::class);
    }

    public function screen()
    {
        return $this->belongsTo(Screen::class);
    }
}
