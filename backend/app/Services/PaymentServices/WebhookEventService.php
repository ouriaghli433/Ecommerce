<?php

namespace App\Services\PaymentServices;

use App\Models\WebhookEvent;
use Stripe\Event;
use Throwable;

class WebhookEventService
{
    public function register(Event $event, string $payload): WebhookEvent
    {
        return WebhookEvent::firstOrCreate(
            ['event_id' => $event->id],
            [
                'provider' => 'stripe',
                'status' => 'pending',
                'payload' => json_decode($payload, true),
            ]
        );
    }

    public function isProcessed(WebhookEvent $webhookEvent): bool
    {
        return $webhookEvent->status === 'processed';
    }

    public function markProcessed(WebhookEvent $webhookEvent): void
    {
        $webhookEvent->update([
            'status' => 'processed',
            'processed_at' => now(),
            'error_message' => null,
        ]);
    }

    public function markFailed(
        WebhookEvent $webhookEvent,
        Throwable $exception
    ): void {
        $webhookEvent->update([
            'status' => 'failed',
            'error_message' => $exception->getMessage(),
        ]);
    }
}
