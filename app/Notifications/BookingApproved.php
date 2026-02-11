<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;
use App\Models\Booking;

class BookingApproved extends Notification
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
                    ->subject('Your reservation is approved')
                    ->line('Your reservation for "' . ($this->booking->movie->title ?? 'movie') . '" has been approved.')
                    ->line('Seats: ' . implode(', ', $this->booking->seats ?? []))
                    ->line('Amount: PHP ' . number_format($this->booking->total_price, 2))
                    ->action('View Reservation', url('/'))
                    ->line('Thank you for using our service.');
    }

    public function toArray($notifiable)
    {
        return [
            'booking_id' => $this->booking->id,
            'movie' => $this->booking->movie->title ?? null,
            'seats' => $this->booking->seats ?? [],
            'message' => 'Your reservation for "' . ($this->booking->movie->title ?? 'movie') . '" has been approved.',
            'amount' => number_format($this->booking->total_price, 2),
        ];
    }
}
