<?php

namespace App\Services\PaymentServices;

use App\Models\IdempotencyKey;
use App\Models\User;
use App\Services\IdempotencyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class IdempotencyGate
{
    /**
     * Create a new class instance.
     */
    
    public function __construct(private IdempotencyService $idempotencyService)
    {
        
    }

    public function check(User $user, ?string $idempotencyKey, array $validated): JsonResponse|IdempotencyKey
    {
        if (empty($idempotencyKey)) {
            throw ValidationException::withMessages([
                'message' => 'The Idempotency-Key header is required.',
            ]);
        }

        if (
            !is_string($idempotencyKey) ||
            trim($idempotencyKey) === ''
        ) {
            throw ValidationException::withMessages([
                'Idempotency-Key' => [
                    'The Idempotency-Key header is required.',
                ],
            ]);
        }

        if (strlen($idempotencyKey) > 255) {
            throw ValidationException::withMessages([
                'Idempotency-Key' => [
                    'The Idempotency-Key must not exceed 255 characters.',
                ],
            ]);
        }

        $idempotencyKey = trim($idempotencyKey);

        $endpoint = 'POST:/payments/checkout';

        $requestHash = $this->idempotencyService->makeRequestHash(
            $endpoint,
            $validated // order_id
        );

        $idempotencyRecord = $this->idempotencyService->findOrCreate(
            $user->id,
            $idempotencyKey,
            $endpoint,
            $requestHash
        );

        
        // Return the saved response for a completed request.
        if ($idempotencyRecord->status === 'completed') {
            return response()->json(
                $idempotencyRecord->response_body,
                $idempotencyRecord->response_status
            );
        }

        // Do not reuse a failed key
        if ($idempotencyRecord->status === 'failed') {
            return response()->json([
                'message' => 'This idempotency request has failed. Use a new key.',
            ], 409);
        }
        return $idempotencyRecord;
    }
}
