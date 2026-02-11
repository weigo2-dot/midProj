<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class BookingRefunded extends Notification
{
    use Queueable;

    public $booking;

    public function __construct($booking)
    {
        $this->booking = $booking;
    }

    public function via($notifiable)
    {
        return ['database'];
    }

    public function toArray($notifiable)
    {
        return [
            'title' => 'Payment Refunded',
            'message' => 'Your payment for canceled reservation has been refunded amount: PHP ' . number_format($this->booking->payment_amount, 2),
            'booking_id' => $this->booking->id,
            'type' => 'refund'
        ];
    }
}