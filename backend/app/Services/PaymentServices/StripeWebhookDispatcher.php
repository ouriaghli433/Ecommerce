<?php

namespace App\Services\PaymentServices;

use Stripe\Event;

class StripeWebhookDispatcher
{
    public function __construct(
        private CheckoutCompletedHandler $completedHandler,
        private CheckoutExpiredHandler $expiredHandler,
        private CheckoutFailedHandler $failedHandler,
    ) {}

    public function dispatch(Event $event): void
    {
        $session = $event->data->object;

        match ($event->type) {
            'checkout.session.completed',
            'checkout.session.async_payment_succeeded'
                => $this->completedHandler->handle($session),

            'checkout.session.expired'
                => $this->expiredHandler->handle($session),

            'checkout.session.async_payment_failed'
                => $this->failedHandler->handle($session),

            default => null,
        };
    }
}
