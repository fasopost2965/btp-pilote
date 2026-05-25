<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\JournalChantier;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PolicyTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;
    private User $admin;
    private User $directeur;
    private User $chef;
    private User $comptable;
    private Chantier $chantier;
    private JournalChantier $journal;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tenant    = Tenant::factory()->create();
        $this->admin     = User::factory()->admin()->create(['tenant_id' => $this->tenant->id]);
        $this->directeur = User::factory()->directeur()->create(['tenant_id' => $this->tenant->id]);
        $this->chef      = User::factory()->chef()->create(['tenant_id' => $this->tenant->id]);
        $this->comptable = User::factory()->comptable()->create(['tenant_id' => $this->tenant->id]);

        $this->chantier = Chantier::factory()->create([
            'tenant_id' => $this->tenant->id,
            'chef_id'   => $this->chef->id,
        ]);

        $this->journal = JournalChantier::factory()->open()->create([
            'tenant_id'   => $this->tenant->id,
            'chantier_id' => $this->chantier->id,
            'chef_id'     => $this->chef->id,
        ]);
    }

    // ─── Chef de chantier ────────────────────────────────────────────────────

    public function test_chef_peut_voir_son_journal(): void
    {
        $this->actingAs($this->chef)
            ->getJson("/api/journals/{$this->journal->id}")
            ->assertStatus(200);
    }

    public function test_chef_peut_ajouter_pointage_son_journal(): void
    {
        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$this->journal->id}/attendance", [
                'ouvrier_name' => 'Youssef Fassi',
            ])
            ->assertStatus(201);
    }

    public function test_chef_ne_peut_pas_cloturer_journal_autre_chef(): void
    {
        $autreChef    = User::factory()->chef()->create(['tenant_id' => $this->tenant->id]);
        $autreChantier = Chantier::factory()->create(['tenant_id' => $this->tenant->id, 'chef_id' => $autreChef->id]);
        $autreJournal = JournalChantier::factory()->open()->create([
            'tenant_id'   => $this->tenant->id,
            'chantier_id' => $autreChantier->id,
            'chef_id'     => $autreChef->id,
        ]);

        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$autreJournal->id}/close")
            ->assertStatus(403);
    }

    // ─── Directeur ───────────────────────────────────────────────────────────

    public function test_directeur_peut_voir_tous_les_journaux_du_tenant(): void
    {
        $this->actingAs($this->directeur)
            ->getJson("/api/journals/{$this->journal->id}")
            ->assertStatus(200);
    }

    public function test_directeur_ne_peut_pas_ajouter_pointage(): void
    {
        $this->actingAs($this->directeur)
            ->postJson("/api/journals/{$this->journal->id}/attendance", [
                'ouvrier_name' => 'Test Directeur',
            ])
            ->assertStatus(403);
    }

    public function test_directeur_ne_peut_pas_cloturer_journal(): void
    {
        $this->actingAs($this->directeur)
            ->postJson("/api/journals/{$this->journal->id}/close")
            ->assertStatus(403);
    }

    // ─── Admin ───────────────────────────────────────────────────────────────

    public function test_admin_peut_voir_tous_les_journaux(): void
    {
        $this->actingAs($this->admin)
            ->getJson("/api/journals/{$this->journal->id}")
            ->assertStatus(200);
    }

    public function test_admin_peut_cloturer_nimporte_quel_journal(): void
    {
        $this->actingAs($this->admin)
            ->postJson("/api/journals/{$this->journal->id}/close", [
                'resume_journee' => 'Clôture admin.',
            ])
            ->assertStatus(200);
    }

    // ─── Comptable ───────────────────────────────────────────────────────────

    public function test_comptable_peut_voir_rapport(): void
    {
        $this->actingAs($this->comptable)
            ->getJson("/api/journals/{$this->journal->id}/report")
            ->assertStatus(200);
    }

    public function test_comptable_ne_peut_pas_ajouter_pointage(): void
    {
        $this->actingAs($this->comptable)
            ->postJson("/api/journals/{$this->journal->id}/attendance", [
                'ouvrier_name' => 'Test Comptable',
            ])
            ->assertStatus(403);
    }

    // ─── DirecteurPolicy ─────────────────────────────────────────────────────

    public function test_directeur_peut_acceder_dashboard(): void
    {
        $this->actingAs($this->directeur)
            ->getJson('/api/dashboard')
            ->assertStatus(200);
    }

    public function test_admin_peut_acceder_dashboard(): void
    {
        $this->actingAs($this->admin)
            ->getJson('/api/dashboard')
            ->assertStatus(200);
    }

    public function test_chef_ne_peut_pas_acceder_dashboard(): void
    {
        $this->actingAs($this->chef)
            ->getJson('/api/dashboard')
            ->assertStatus(403);
    }

    public function test_comptable_ne_peut_pas_acceder_dashboard(): void
    {
        $this->actingAs($this->comptable)
            ->getJson('/api/dashboard')
            ->assertStatus(403);
    }

    // ─── AdminPolicy ──────────────────────────────────────────────────────────

    public function test_admin_peut_gerer_les_utilisateurs(): void
    {
        $this->assertTrue($this->admin->can('manage-users'));
    }

    public function test_admin_peut_gerer_le_tenant(): void
    {
        $this->assertTrue($this->admin->can('manage-tenant'));
    }

    public function test_directeur_ne_peut_pas_gerer_les_utilisateurs(): void
    {
        $this->assertFalse($this->directeur->can('manage-users'));
    }

    public function test_directeur_ne_peut_pas_gerer_le_tenant(): void
    {
        $this->assertFalse($this->directeur->can('manage-tenant'));
    }

    public function test_directeur_peut_gerer_les_chantiers(): void
    {
        $this->assertTrue($this->directeur->can('manage-chantiers'));
    }

    public function test_chef_ne_peut_pas_gerer_les_chantiers(): void
    {
        $this->assertFalse($this->chef->can('manage-chantiers'));
    }

    // ─── Isolation cross-tenant ──────────────────────────────────────────────

    public function test_admin_tenant_a_ne_peut_pas_voir_journal_tenant_b(): void
    {
        $tenantB  = Tenant::factory()->create();
        $chefB    = User::factory()->chef()->create(['tenant_id' => $tenantB->id]);
        $chantierB = Chantier::factory()->create(['tenant_id' => $tenantB->id, 'chef_id' => $chefB->id]);
        $journalB = JournalChantier::factory()->open()->create([
            'tenant_id'   => $tenantB->id,
            'chantier_id' => $chantierB->id,
            'chef_id'     => $chefB->id,
        ]);

        $this->actingAs($this->admin)
            ->getJson("/api/journals/{$journalB->id}")
            ->assertStatus(403);
    }
}
