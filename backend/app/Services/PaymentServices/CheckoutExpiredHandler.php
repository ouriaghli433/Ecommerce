<?php

namespace App\Services\PaymentServices;

use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Stripe\Checkout\Session;

class CheckoutExpiredHandler
{
    public function handle(Session $session): void
    {
        DB::transaction(function () use ($session) {
            $payment = Payment::where('provider', 'stripe')
                ->where('provider_ref', $session->id)
                ->lockForUpdate()
                ->first();

            if (! $payment) {
                throw new \RuntimeException(
                    'No local payment found for expired Stripe Checkout Session.'
                );
            }

            if ($payment->status === 'succeeded') {
                return;
            }

            $payment->update([
                'status' => 'expired',
                'failure_reason' => 'Stripe Checkout Session expired.',
            ]);
        });
    }
}
