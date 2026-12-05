<?php

namespace App\Services\PaymentServices;

use App\Models\Inventory;
use App\Models\Order;
use App\Models\Payment;
use App\Services\InventoryService;
use App\Services\RefundService;
use Illuminate\Support\Facades\DB;
use Stripe\Checkout\Session;

class CheckoutCompletedHandler
{
    public function __construct(
        private InventoryService $inventoryService,
        private RefundService $refundService,
    ) {}

    public function handle(Session $session): void
    {
        if ($session->payment_status !== 'paid') {
            return;
        }

        [$payment, $refundReason] = DB::transaction(
            function () use ($session) {
                $payment = Payment::where('provider', 'stripe')
                    ->where('provider_ref', $session->id)
                    ->lockForUpdate()
                    ->first();

                if (! $payment) {
                    throw new \RuntimeException(
                        'No local payment found for Stripe Checkout Session.'
                    );
                }

                $order = Order::whereKey($payment->order_id)
                    ->lockForUpdate()
                    ->first();

                if (! $order) {
                    throw new \RuntimeException(
                        'No local order found for Stripe payment.'
                    );
                }

                if (
                    $session->amount_total !== $payment->amount ||
                    strtolower($session->currency) !== strtolower($payment->currency)
                ) {
                    throw new \RuntimeException(
                        'Stripe payment amount or currency mismatch.'
                    );
                }

                $refundReason = null;

                if ($order->status === 'cancelled') {
                    $refundReason = 'order_cancelled';
                } elseif (
                    $order->status === 'expired' ||
                    (
                        $order->status === 'pending_payment' &&
                        $order->expires_at &&
                        $order->expires_at->isPast()
                    )
                ) {
                    $refundReason = 'late_payment';
                }

                // Payment was already successful.
                if ($payment->status === 'succeeded') {
                    return [$payment, $refundReason];
                }

                // Record successful payment.
                $payment->update([
                    'status' => 'succeeded',
                    'succeeded_at' => now(),
                ]);

                // Cancelled or expired orders must be refunded.
                if ($refundReason !== null) {

                    // Release reservation only if order is still pending.
                    if ($order->status === 'pending_payment') {
                        foreach ($order->orderLines as $orderLine) {
                            $inventory = Inventory::where(
                                'product_id',
                                $orderLine->product_id
                            )
                                ->lockForUpdate()
                                ->first();

                            if (! $inventory) {
                                throw new \RuntimeException(
                                    "No inventory found for product {$orderLine->product_id}."
                                );
                            }

                            $this->inventoryService->recordMovement(
                                inventory: $inventory,
                                type: 'release',
                                quantity: $orderLine->quantity,
                                reason: 'Late payment - reservation released',
                                referenceType: 'order',
                                referenceId: $order->id,
                            );
                        }

                        $order->update([
                            'status' => 'expired',
                        ]);
                    }

                    return [$payment, $refundReason];
                }

                if ($order->status === 'paid') {
                    return [$payment, null];
                }

                if ($order->status !== 'pending_payment') {
                    throw new \RuntimeException(
                        'Order is not in a payable status.'
                    );
                }

                // Convert reserved inventory into sales.
                foreach ($order->orderLines as $orderLine) {
                    $inventory = Inventory::where(
                        'product_id',
                        $orderLine->product_id
                    )
                        ->lockForUpdate()
                        ->first();

                    if (! $inventory) {
                        throw new \RuntimeException(
                            "No inventory found for product {$orderLine->product_id}."
                        );
                    }

                    $this->inventoryService->recordMovement(
                        inventory: $inventory,
                        type: 'sale',
                        quantity: $orderLine->quantity,
                        reason: 'Paid order',
                        referenceType: 'order',
                        referenceId: $order->id,
                    );
                }

                $order->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                ]);

                return [$payment, null];
            }
        );

        // Process refunds outside the database transaction.
        if ($refundReason !== null) {
            $refund = $this->refundService->create(
                $payment,
                null,
                $refundReason
            );

            if ($refund->status === 'failed') {
                throw new \RuntimeException(
                    'Payment refund failed and requires manual review.'
                );
            }
        }
    }
}
