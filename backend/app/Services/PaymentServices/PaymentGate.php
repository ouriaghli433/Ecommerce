<?php

namespace App\Services\PaymentServices;

use App\Models\IdempotencyKey;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentGate
{
    public function getPaymentAttempt(User $user, array $validated, IdempotencyKey $idempotencyRecord): Payment
    {
        return DB::transaction(function () use (
            $user,
            $validated,
            $idempotencyRecord
        ) {
            // get user's order 
            $order = Order::where('user_id', $user->id)
                ->where('id', $validated['order_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ($order->status !== 'pending_payment') {
                throw ValidationException::withMessages([
                    'order' => 'This order cannot be paid.',
                ]);
            }

            if ($order->expires_at && $order->expires_at->isPast()) {
                throw ValidationException::withMessages([
                    'order' => 'This order has expired.',
                ]);
            }

            $record = IdempotencyKey::whereKey($idempotencyRecord->id)
                ->lockForUpdate()
                ->firstOrFail();

            // This idempotency record already points to a Payment.
            // Reuse that attempt for retries.
            if ($record->payment_id) {
                $payment = Payment::whereKey($record->payment_id)
                    ->lockForUpdate()
                    ->firstOrFail();
                if ($payment->status === 'pending') {
                    return $payment;
                }
            }


            $payment = Payment::where('order_id', $order->id)
                ->where('provider', 'stripe')
                ->where('status', 'pending')
                ->latest()
                ->lockForUpdate()
                ->first();

            // Otherwise, create a new Payment attempt.
            if (!$payment) {
                $payment = Payment::create([
                    'order_id' => $order->id,
                    'status' => 'pending',
                    'amount' => $order->total_amount,
                    'currency' => strtolower($order->currency),
                    'provider' => 'stripe',
                    'provider_ref' => null,
                    'checkout_expires_at' => null,
                ]);
            }

            // link the idempotency record to this Payment.
            $record->update([
                'payment_id' => $payment->id,
            ]);

            return $payment;
        });
    }

}
