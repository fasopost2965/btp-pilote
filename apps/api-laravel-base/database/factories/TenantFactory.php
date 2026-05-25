<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class TenantFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->company();

        return [
            'name'      => $name,
            'slug'      => Str::slug($name) . '-' . fake()->unique()->numberBetween(100, 999),
            'email'     => fake()->companyEmail(),
            'phone'     => '+212' . fake()->numerify('#########'),
            'address'   => fake()->streetAddress(),
            'city'      => fake()->randomElement(['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir']),
            'is_active' => true,
            'settings'  => [],
        ];
    }
}
