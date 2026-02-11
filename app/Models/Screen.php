<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Screen extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'rows',
        'columns',
    ];

    protected $casts = [
        'rows' => 'integer',
        'columns' => 'integer',
    ];

    public function showtimes()
    {
        return $this->hasMany(Showtime::class);
    }
}
