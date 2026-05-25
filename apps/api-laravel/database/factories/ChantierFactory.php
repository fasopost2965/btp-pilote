<?php

namespace Database\Factories;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ChantierFactory extends Factory
{
    public function definition(): array
    {
        $tenant = Tenant::factory()->create();

        return [
            'tenant_id'       => $tenant->id,
            'chef_id'         => User::factory()->create(['tenant_id' => $tenant->id, 'role' => 'chef_chantier'])->id,
            'name'            => 'Chantier ' . fake()->words(2, true),
            'address'         => fake()->streetAddress(),
            'city'            => fake()->randomElement(['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger']),
            'client_name'     => fake()->company(),
            'status'          => 'actif',
            'date_debut'      => now()->subDays(fake()->numberBetween(1, 30)),
            'date_fin_prevue' => now()->addDays(fake()->numberBetween(30, 180)),
            'budget'          => fake()->numberBetween(50000, 5000000),
            'description'     => fake()->sentence(),
        ];
    }

    public function actif(): static
    {
        return $this->state(['status' => 'actif']);
    }

    public function termine(): static
    {
        return $this->state(['status' => 'termine']);
    }
}
