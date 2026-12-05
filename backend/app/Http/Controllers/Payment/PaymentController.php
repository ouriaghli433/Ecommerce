<?php

namespace App\Http\Controllers\Payment;

use App\Services\PaymentServices\CheckoutSessionGate;
use App\Services\PaymentServices\IdempotencyGate;
use App\Services\PaymentServices\PaymentGate;
use App\Http\Controllers\Controller;
use App\Services\PaymentServices\StripeWebhookDispatcher;
use App\Services\PaymentServices\StripeWebhookVerifier;
use App\Services\PaymentServices\WebhookEventService;
use Illuminate\Http\Request;
use Stripe\Stripe;
use Illuminate\Http\JsonResponse;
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
        StripeWebhookVerifier $webhookVerifier,
        WebhookEventService $webhookEventService,
        StripeWebhookDispatcher $stripeWebhookDispatcher
    ) {
        $payload = $request->getContent();
        $signature = $request->header('Stripe-Signature');

        try {
            $event = $webhookVerifier->verify($payload, $signature);
        } catch (UnexpectedValueException | SignatureVerificationException $e) {
            return response()->json([
                'message' => 'Invalid webhook signature or payload.',
            ], 400);
        }

        $webhookEvent = $webhookEventService->register(
            $event,
            $payload
        );
        if ($webhookEventService->isProcessed($webhookEvent)) {
            return response()->json([
                'message' => 'Event already processed.',
            ], 200);
        }

        

        try {
            $stripeWebhookDispatcher->dispatch($event);

            $webhookEventService->markProcessed($webhookEvent);

        } catch (\Throwable $e) {
            $webhookEventService->markFailed($webhookEvent, $e);
            throw $e;
        }

        return response()->json([
            'message' => 'Webhook received.',
        ], 200);
    }

}
