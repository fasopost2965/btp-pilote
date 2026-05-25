<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\JournalChantier;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_chef_ne_peut_pas_voir_journal_autre_tenant(): void
    {
        $tenantA = Tenant::factory()->create();
        $tenantB = Tenant::factory()->create();

        $chefA = User::factory()->create(['tenant_id' => $tenantA->id, 'role' => 'chef_chantier']);
        $chefB = User::factory()->create(['tenant_id' => $tenantB->id, 'role' => 'chef_chantier']);

        $chantierB = Chantier::factory()->create(['tenant_id' => $tenantB->id, 'chef_id' => $chefB->id]);
        $journalB = JournalChantier::factory()->open()->create([
            'tenant_id'  => $tenantB->id,
            'chantier_id' => $chantierB->id,
            'chef_id'    => $chefB->id,
        ]);

        // chefA ne doit pas pouvoir accéder au journal de tenantB
        $this->actingAs($chefA)
            ->getJson("/api/journals/{$journalB->id}")
            ->assertStatus(403);
    }

    public function test_chef_ne_peut_pas_ajouter_pointage_journal_autre_tenant(): void
    {
        $tenantA = Tenant::factory()->create();
        $tenantB = Tenant::factory()->create();

        $chefA = User::factory()->create(['tenant_id' => $tenantA->id, 'role' => 'chef_chantier']);
        $chefB = User::factory()->create(['tenant_id' => $tenantB->id, 'role' => 'chef_chantier']);

        $chantierB = Chantier::factory()->create(['tenant_id' => $tenantB->id, 'chef_id' => $chefB->id]);
        $journalB = JournalChantier::factory()->open()->create([
            'tenant_id'  => $tenantB->id,
            'chantier_id' => $chantierB->id,
            'chef_id'    => $chefB->id,
        ]);

        $this->actingAs($chefA)
            ->postJson("/api/journals/{$journalB->id}/attendance", [
                'ouvrier_name' => 'Test Intrus',
            ])
            ->assertStatus(403);
    }

    public function test_directeur_voit_seulement_chantiers_son_tenant(): void
    {
        $tenantA = Tenant::factory()->create();
        $tenantB = Tenant::factory()->create();

        $directeurA = User::factory()->create(['tenant_id' => $tenantA->id, 'role' => 'directeur']);

        Chantier::factory()->count(3)->create(['tenant_id' => $tenantA->id]);
        Chantier::factory()->count(5)->create(['tenant_id' => $tenantB->id]);

        // Le GlobalScope doit filtrer automatiquement sur tenant_id
        $this->actingAs($directeurA);

        $chantiers = Chantier::all();

        $this->assertEquals(3, $chantiers->count());
        $this->assertTrue($chantiers->every(fn($c) => $c->tenant_id === $tenantA->id));
    }
}
