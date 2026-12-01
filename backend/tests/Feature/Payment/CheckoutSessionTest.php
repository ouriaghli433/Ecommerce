<?php

namespace Tests\Feature\Payment;

use App\Models\User;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;
use Mockery;
use App\Models\IdempotencyKey;
use App\Services\IdempotencyService;

class CheckoutSessionTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_a_new_checkout_session(): void
    {
        config([
            'app.frontend_url' => 'http://localhost:3000',
        ]);

        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending_payment',
            'expires_at' => now()->addHour(),
        ]);


        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'test-key-123')
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $this->assertStringStartsWith(
            'https://checkout.stripe.com/',
            $response->json('checkout_url')
        );

        $payment = Payment::where('order_id', $order->id)->firstOrFail();

        $this->assertEquals('pending', $payment->status);
        $this->assertNotEmpty($payment->provider_ref);
        $this->assertStringStartsWith('cs_test_', $payment->provider_ref);

        $this->assertDatabaseHas('idempotency_keys', [
            'user_id' => $user->id,
            'key' => 'test-key-123',
            'status' => 'completed',
        ]);

        
    }
    public function test_it_reuses_an_existing_open_checkout_session(): void
    {
        config([
            'app.frontend_url' => 'http://localhost:3000',
        ]);

        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending_payment',
            'expires_at' => now()->addHour(),
        ]);

        // Create an existing Checkout Session in Stripe Test Mode.
        \Stripe\Stripe::setApiKey(config('services.stripe.secret'));

        $session = \Stripe\Checkout\Session::create([
            'mode' => 'payment',
            'success_url' => 'http://localhost:3000/success',
            'cancel_url' => 'http://localhost:3000/cancel',
            'line_items' => [
                [
                    'price_data' => [
                        'currency' => 'mad',
                        'product_data' => [
                            'name' => 'Test Product',
                        ],
                        'unit_amount' => 10000,
                    ],
                    'quantity' => 1,
                ],
            ],
        ]);

        $payment = Payment::factory()->create([
            'order_id' => $order->id,
            'status' => 'pending',
            'provider' => 'stripe',
            'provider_ref' => $session->id,
        ]);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'reuse-session-test')
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertOk();

        $this->assertEquals(
            $session->url,
            $response->json('checkout_url')
        );

        $this->assertDatabaseCount('payments', 1);

        $this->assertDatabaseHas('payments', [
            'id' => $payment->id,
            'status' => 'pending',
            'provider_ref' => $session->id,
        ]);
    }
    public function test_it_rejects_missing_idempotency_key(): void
    {
        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending_payment',
            'expires_at' => now()->addHour(),
        ]);

        $response = $this->actingAs($user)
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertUnprocessable();

        $this->assertDatabaseCount('payments', 0);

        $this->assertDatabaseCount('idempotency_keys', 0);
    }
    public function test_it_rejects_an_order_belonging_to_another_user(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $otherUser->id,
            'status' => 'pending_payment',
            'expires_at' => now()->addHour(),
        ]);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'other-user-order-test')
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertNotFound();

        $this->assertDatabaseCount('payments', 0);
    }
    public function test_it_rejects_an_already_paid_order(): void
    {
        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'paid',
            'expires_at' => now()->addHour(),
        ]);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'paid-order-test')
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertUnprocessable();

        $response->assertJsonValidationErrors('order');

        $this->assertDatabaseCount('payments', 0);
    }
    public function test_it_rejects_an_expired_order(): void
    {
        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending_payment',
            'expires_at' => now()->subHour(),
        ]);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'expired-order-test')
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertUnprocessable();

        $response->assertJsonValidationErrors('order');

        $this->assertDatabaseCount('payments', 0);
    }
    public function test_it_rejects_a_cancelled_order(): void
    {
        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'cancelled',
            'expires_at' => now()->addHour(),
        ]);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'cancelled-order-test')
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertUnprocessable();

        $response->assertJsonValidationErrors('order');

        $this->assertDatabaseCount('payments', 0);
    }
    public function test_it_rejects_invalid_order_id_format(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', 'invalid-order-id-test')
            ->postJson('/api/payments/checkout', [
                'order_id' => 'invalid-uuid',
            ]);

        $response->assertUnprocessable();

        $response->assertJsonValidationErrors('order_id');

        $this->assertDatabaseCount('payments', 0);
        $this->assertDatabaseCount('idempotency_keys', 0);
    }
    public function test_it_rejects_idempotency_key_longer_than_255_characters(): void
    {
        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending_payment',
            'expires_at' => now()->addHour(),
        ]);

        $longKey = str_repeat('a', 256);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', $longKey)
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertUnprocessable();

        $this->assertDatabaseCount('payments', 0);
        $this->assertDatabaseCount('idempotency_keys', 0);
    }
    public function test_it_returns_saved_response_for_same_idempotency_key(): void
    {
        $user = User::factory()->create();

        $order = Order::factory()->create([
            'user_id' => $user->id,
            'status' => 'pending_payment',
            'expires_at' => now()->addHour(),
        ]);

        $idempotencyKey = 'same-key-test';

        $idempotencyRecord = \App\Models\IdempotencyKey::create([
            'user_id' => $user->id,
            'key' => $idempotencyKey,
            'endpoint' => 'POST:/payments/checkout',
            'request_hash' => app(\App\Services\IdempotencyService::class)
                ->makeRequestHash('POST:/payments/checkout', [
                    'order_id' => $order->id,
                ]),
            'status' => 'completed',
            'response_status' => 201,
            'response_body' => [
                'checkout_url' => 'https://checkout.stripe.com/test',
                'payment_id' => (string) \Illuminate\Support\Str::uuid(),
            ],
            'expires_at' => now()->addDay(),
        ]);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', $idempotencyKey)
            ->postJson('/api/payments/checkout', [
                'order_id' => $order->id,
            ]);

        $response->assertCreated();

        $this->assertEquals(
            $idempotencyRecord->response_body,
            $response->json()
        );

        $this->assertDatabaseCount('payments', 0);
    }
    public function test_it_rejects_same_idempotency_key_with_different_order(): void
    {
        $user = User::factory()->create();

        $order1 = Order::factory()->for($user)->create();
        $order2 = Order::factory()->for($user)->create();

        $key = 'same-idempotency-key';
        $endpoint = 'POST:/payments/checkout';

        $idempotencyRecord = IdempotencyKey::forceCreate([
            'user_id' => $user->id,
            'key' => $key,
            'endpoint' => $endpoint,
            'request_hash' => app(IdempotencyService::class)
                ->makeRequestHash($endpoint, ['order_id' => $order1->id]),
            'status' => 'completed',
            'response_status' => 201,
            'response_body' => ['checkout_url' => 'https://example.com'],
            'expires_at' => now()->addDay(),
        ]);

        $response = $this->actingAs($user)
            ->withHeader('Idempotency-Key', $key)
            ->postJson('/api/payments/checkout', [
                'order_id' => $order2->id,
            ]);

        $response->assertUnprocessable();
    }
}
