<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;
use App\Models\Booking;

class BookingRejected extends Notification
{
    use Queueable;

    protected $booking;

    public function __construct(Booking $booking)
    {
        $this->booking = $booking;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
                    ->subject('Your reservation was rejected')
                    ->line('Unfortunately your reservation for "' . ($this->booking->movie->title ?? 'movie') . '" was rejected by the administrator.')
                    ->line('Seats: ' . implode(', ', $this->booking->seats ?? []))
                    ->action('View Reservations', url('/'))
                    ->line('If you believe this is an error, please contact support.');
    }

    public function toArray($notifiable)
    {
        return [
            'booking_id' => $this->booking->id,
            'movie' => $this->booking->movie->title ?? null,
            'seats' => $this->booking->seats ?? [],
            'message' => 'Your reservation for "' . ($this->booking->movie->title ?? 'movie') . '" was rejected.',
        ];
    }
}
