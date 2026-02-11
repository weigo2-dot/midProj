<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'movie_id',
        'seats',
        'total_price',
        'show_time',
        'status',
        'payment_amount',
        'paid_at',
    ];

    protected $casts = [
        'seats' => 'array',
        'total_price' => 'decimal:2',
        'show_time' => 'datetime',
        'payment_amount' => 'decimal:2',
        'paid_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function movie()
    {
        return $this->belongsTo(Movie::class);
    }
}