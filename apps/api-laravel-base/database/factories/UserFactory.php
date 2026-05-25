<?php

namespace Database\Factories;

use App\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            'tenant_id' => Tenant::factory(),
            'name'      => fake()->name(),
            'email'     => fake()->unique()->safeEmail(),
            'phone'     => '+212' . fake()->numerify('#########'),
            'password'  => Hash::make('password'),
            'role'      => 'chef_chantier',
            'is_active' => true,
        ];
    }

    public function admin(): static
    {
        return $this->state(['role' => 'admin']);
    }

    public function directeur(): static
    {
        return $this->state(['role' => 'directeur']);
    }

    public function chef(): static
    {
        return $this->state(['role' => 'chef_chantier']);
    }

    public function comptable(): static
    {
        return $this->state(['role' => 'comptable']);
    }
}
