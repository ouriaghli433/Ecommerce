<?php

namespace App\Http\Controllers\Payment;

use App\Models\Inventory;
use App\Services\InventoryService;
use App\Services\PaymentServices\CheckoutSessionGate;
use App\Services\PaymentServices\IdempotencyGate;
use App\Services\PaymentServices\PaymentGate;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\WebhookEvent;
use Illuminate\Http\Request;
use Stripe\Stripe;
use Illuminate\Support\Facades\DB;
use Stripe\Webhook;
use Illuminate\Http\JsonResponse;
use App\Services\RefundService;
use Stripe\Exception\SignatureVerificationException;
use UnexpectedValueException;


class PaymentController extends Controller
{
    public function createCheckoutSession(
        Request $request,
        IdempotencyGate $idempotencyGate,
        PaymentGate $paymentGate,
        CheckoutSessionGate $checkoutSessionGate
    ) {

        $validated = $request->validate([
            'order_id' => ['required', 'uuid'],
        ]);

        $user = $request->user();

        $idempotencyKey = $request->header('Idempotency-Key');

        $result = $idempotencyGate->check(
            $user,
            $idempotencyKey,
            $validated
        );

        if ($result instanceof JsonResponse) {
            return $result;
        }
        
        
        
        $idempotencyRecord = $result;
        

        Stripe::setApiKey(config('services.stripe.secret'));

        $payment = $paymentGate->getPaymentAttempt($user, $validated, $idempotencyRecord);
        
        if ($payment->provider_ref) {
            return $checkoutSessionGate->getExistingSession(
                $payment,
                $idempotencyRecord
            );
        }
        
        return $checkoutSessionGate->createSession($payment, $idempotencyRecord);
    }   
    
    public function handleWebhook(
        Request $request,
        InventoryService $inventoryService,
        RefundService $refundService
    ) {
        $payload = $request->getContent();
        $signature = $request->header('Stripe-Signature');
        $webhookSecret = config('services.stripe.webhook_secret');

        try {
            $event = Webhook::constructEvent(
                $payload,
                $signature,
                $webhookSecret
            );
        } catch (UnexpectedValueException | SignatureVerificationException $e) {
            return response()->json([
                'message' => 'Invalid webhook signature or payload.',
            ], 400);
        }
        // get or create record on database 
        $webhookEvent = WebhookEvent::firstOrCreate(
            ['event_id' => $event->id],
            [
                'provider' => 'stripe',
                'status' => 'pending',
                'payload' => json_decode($payload, true),
            ]
        );

        if ($webhookEvent->status === 'processed') {
            return response()->json([
                'message' => 'Event already processed.',
            ], 200);
        }

        try {
            if (in_array($event->type, [
                'checkout.session.completed',
                'checkout.session.async_payment_succeeded',
            ], true)) {
                $session = $event->data->object;

                if ($session->payment_status !== 'paid') {
                    $webhookEvent->update([
                        'status' => 'processed',
                        'processed_at' => now(),
                        'error_message' => null,
                    ]);

                    return response()->json([
                        'message' => 'Checkout completed, payment not confirmed yet.',
                    ], 200);
                }

                [$payment, $refundReason] = DB::transaction(
                    function () use ($session, $inventoryService) {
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

                        // Determine whether this payment requires a refund.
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
                            // Release reservation only if the order is still pending.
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

                                    $inventoryService->recordMovement(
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

                            $inventoryService->recordMovement(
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
                    $refund = $refundService->create(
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
            } elseif ($event->type === 'checkout.session.expired') {
                $session = $event->data->object;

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
            } elseif ($event->type === 'checkout.session.async_payment_failed') {
                $session = $event->data->object;

                DB::transaction(function () use ($session) {
                    $payment = Payment::where('provider', 'stripe')
                        ->where('provider_ref', $session->id)
                        ->lockForUpdate()
                        ->first();

                    if (! $payment) {
                        throw new \RuntimeException(
                            'No local payment found for failed Stripe Checkout Session.'
                        );
                    }

                    if ($payment->status === 'succeeded') {
                        return;
                    }

                    $payment->update([
                        'status' => 'failed',
                        'failure_reason' => 'Stripe reported asynchronous payment failure.',
                    ]);
                });
            }

            $webhookEvent->update([
                'status' => 'processed',
                'processed_at' => now(),
                'error_message' => null,
            ]);

        } catch (\Throwable $e) {
            $webhookEvent->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }

        return response()->json([
            'message' => 'Webhook received.',
        ], 200);
    }

}
