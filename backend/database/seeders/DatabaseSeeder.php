<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the account used to review the administration area.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@veran.me'],
            [
                'first_name' => 'Veran',
                'last_name' => 'Admin',
                'role' => 'admin',
                'email_verified_at' => now(),
                'password' => Hash::make('VeranAdmin2026!'),
            ],
        );
    }
}
