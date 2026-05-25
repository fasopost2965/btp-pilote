<?php

namespace Database\Factories;

use App\Models\Chantier;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class JournalChantierFactory extends Factory
{
    public function definition(): array
    {
        $tenant   = Tenant::factory()->create();
        $chef     = User::factory()->create(['tenant_id' => $tenant->id, 'role' => 'chef_chantier']);
        $chantier = Chantier::factory()->create(['tenant_id' => $tenant->id, 'chef_id' => $chef->id]);

        return [
            'tenant_id'       => $tenant->id,
            'chantier_id'     => $chantier->id,
            'chef_id'         => $chef->id,
            'date'            => today(),
            'status'          => 'draft',
            'idempotency_key' => Str::uuid(),
        ];
    }

    public function open(): static
    {
        return $this->state(['status' => 'open']);
    }

    public function closed(): static
    {
        return $this->state(['status' => 'closed']);
    }

    public function forDate(\Carbon\Carbon $date): static
    {
        return $this->state(['date' => $date->toDateString()]);
    }
}
