<?php

namespace App\Services\PaymentServices;

use App\Models\IdempotencyKey;
use App\Models\Payment;
use App\Services\IdempotencyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;
use Stripe\Checkout\Session;
use Stripe\Exception\IdempotencyException;
use Stripe\Exception\InvalidRequestException;
use Stripe\Exception\AuthenticationException;
use Stripe\Exception\PermissionException;
use Stripe\Exception\ApiConnectionException;
use Stripe\Exception\RateLimitException;
use Stripe\Exception\ApiErrorException;
class CheckoutSessionGate
{
    /**
     * Create a new class instance.
     */
    public function __construct(private IdempotencyService $idempotencyService)
    {
        //
    }
    public function getExistingSession(Payment $payment, IdempotencyKey $idempotencyRecord): JsonResponse
    {
        try {
            $existingSession = Session::retrieve(
                $payment->provider_ref
            );
        } catch (
            IdempotencyException |
            InvalidRequestException |
            AuthenticationException |
            PermissionException $e
        ) {

            $payment->update([
                'status' => 'failed',
                'failure_reason' => 'Unable to retrieve the Stripe checkout session.',
            ]);

            $this->idempotencyService->fail($idempotencyRecord);

            report($e);

            return response()->json([
                'message' => 'Unable to start payment checkout. Use a new Idempotency-Key after the issue is corrected.',
            ], 502);

        } catch (ApiConnectionException | RateLimitException $e) {

            report($e);

            return response()->json([
                'message' => 'Payment provider is temporarily unavailable. Retry with the same Idempotency-Key.',
            ], 503);

        } catch (ApiErrorException $e) {

            report($e);

            return response()->json([
                'message' => 'Payment provider is temporarily unavailable. Retry with the same Idempotency-Key.',
            ], 503);

        }
        if (
            $existingSession->status === 'open' &&
            $existingSession->url
        ) {

            $body = [
                'checkout_url' => $existingSession->url,
                'payment_id' => $payment->id,
            ];

            $this->idempotencyService->complete(
                $idempotencyRecord,
                200,
                $body
            );

            return response()->json($body, 200);
        }
        if ($existingSession->status === 'complete') {
            return response()->json([
                'message' => 'Checkout session is already completed. Payment confirmation is pending.',
            ], 409);
        }
        /*
        * The previous Checkout Session is no longer open.
        * Mark the Payment attempt expired.
        */
        $payment->update([
            'status' => 'expired',
        ]);

        $this->idempotencyService->fail($idempotencyRecord);

        return response()->json([
            'message' => 'This checkout session has expired. Start a new checkout with a new Idempotency-Key.',
        ], 409);
        
    }

    public function createSession(Payment $payment, IdempotencyKey $idempotencyRecord): JsonResponse
    {
        try {
            $session = Session::create([

                'line_items' => [
                    [
                        'price_data' => [
                            'currency' => strtolower($payment->currency),
                            'unit_amount' => $payment->amount,
                            'product_data' => [
                                'name' => 'Order ' . $payment->order_id,
                            ],
                        ],
                        'quantity' => 1,
                    ],
                ],

                'mode' => 'payment',

                'success_url' => config('app.frontend_url')
                    . '/checkout/success?session_id={CHECKOUT_SESSION_ID}',

                'cancel_url' => config('app.frontend_url')
                    . '/checkout/cancel',

                'metadata' => [
                    'order_id' => $payment->order_id,
                    'payment_id' => $payment->id,
                ],
            ], [
                'idempotency_key' => 'checkout-session:' . $payment->id,
            ]);
        } catch (IdempotencyException | InvalidRequestException | AuthenticationException | PermissionException $e) {
            // Permanent: invalid Stripe payload, invalid key, or bad permissions.
            $payment->update([
                'status' => 'failed',
                'failure_reason' => 'Stripe checkout configuration failed.',
            ]);

            $this->idempotencyService->fail($idempotencyRecord);

            report($e);

            return response()->json([
                'message' => 'Unable to start payment checkout. Please use a new idempotency key after the issue is corrected.',
            ], 502);
        } catch (ApiConnectionException | RateLimitException $e) {
            // Transient: Stripe might still have created the session.
            // Keep payment pending and idempotency status as processing.
            // Client must retry using the SAME key.
            report($e);

            return response()->json([
                'message' => 'Payment provider is temporarily unavailable. Retry with the same Idempotency-Key.',
            ], 503);
        }catch (ApiErrorException $e) {
            report($e);

            return response()->json([
                'message' => 'Payment provider is temporarily unavailable. Retry with the same Idempotency-Key.',
            ], 503);
        }
        /*
        * Save the Stripe Session reference and expiry.
        */
        $payment->update([
            'provider_ref' => $session->id,
            'checkout_expires_at' => Carbon::createFromTimestamp(
                $session->expires_at
            ),
        ]);

        /*
        * Save the response for future retries with the same key.
        */
        $body = [
            'checkout_url' => $session->url,
            'payment_id' => $payment->id,
        ];

        $this->idempotencyService->complete(
            $idempotencyRecord,
            201,
            $body
        );

        return response()->json($body, 201);
    
    }
}
