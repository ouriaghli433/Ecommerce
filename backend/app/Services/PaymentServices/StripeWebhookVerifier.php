<?php

namespace App\Services\PaymentServices;

use Stripe\Event;
use Stripe\Webhook;

class StripeWebhookVerifier
{
    public function verify(
        string $payload,
        ?string $signature
    ): Event {
        return Webhook::constructEvent(
            $payload,
            $signature,
            config('services.stripe.webhook_secret')
        );
    }
}
