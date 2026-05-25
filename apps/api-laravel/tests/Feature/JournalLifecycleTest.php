<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\JournalChantier;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JournalLifecycleTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;
    private User $chef;
    private Chantier $chantier;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tenant = Tenant::factory()->create();
        $this->chef = User::factory()->create([
            'tenant_id' => $this->tenant->id,
            'role'      => 'chef_chantier',
        ]);
        $this->chantier = Chantier::factory()->create([
            'tenant_id' => $this->tenant->id,
            'chef_id'   => $this->chef->id,
        ]);
    }

    public function test_chef_peut_ouvrir_journal_du_jour(): void
    {
        $response = $this->actingAs($this->chef)
            ->postJson("/api/chantiers/{$this->chantier->id}/journals/open");

        $response->assertStatus(201);
        $response->assertJsonPath('status', 'open');
        $response->assertJsonPath('chantier_id', $this->chantier->id);
    }

    public function test_ouvrir_journal_deux_fois_est_idempotent(): void
    {
        $this->actingAs($this->chef)
            ->postJson("/api/chantiers/{$this->chantier->id}/journals/open")
            ->assertStatus(201);

        // Deuxième appel : retourne le même journal, pas d'erreur
        $this->actingAs($this->chef)
            ->postJson("/api/chantiers/{$this->chantier->id}/journals/open")
            ->assertStatus(201);

        $this->assertEquals(1, JournalChantier::where('chantier_id', $this->chantier->id)->count());
    }

    public function test_chef_peut_enregistrer_pointage(): void
    {
        $journal = JournalChantier::factory()->open()->create([
            'tenant_id'  => $this->tenant->id,
            'chantier_id' => $this->chantier->id,
            'chef_id'    => $this->chef->id,
        ]);

        $response = $this->actingAs($this->chef)
            ->postJson("/api/journals/{$journal->id}/attendance", [
                'ouvrier_name'  => 'Hassan Benali',
                'heure_arrivee' => '08:00',
            ]);

        $response->assertStatus(201);
        $response->assertJsonPath('ouvrier_name', 'Hassan Benali');
    }

    public function test_chef_peut_signaler_incident(): void
    {
        $journal = JournalChantier::factory()->open()->create([
            'tenant_id'  => $this->tenant->id,
            'chantier_id' => $this->chantier->id,
            'chef_id'    => $this->chef->id,
        ]);

        $response = $this->actingAs($this->chef)
            ->postJson("/api/journals/{$journal->id}/incidents", [
                'titre'   => 'Manque de béton',
                'priorite' => 'high',
            ]);

        $response->assertStatus(201);
        $response->assertJsonPath('priorite', 'high');
        $response->assertJsonPath('status', 'ouvert');
    }

    public function test_chef_peut_cloturer_journal(): void
    {
        $journal = JournalChantier::factory()->open()->create([
            'tenant_id'  => $this->tenant->id,
            'chantier_id' => $this->chantier->id,
            'chef_id'    => $this->chef->id,
        ]);

        $response = $this->actingAs($this->chef)
            ->postJson("/api/journals/{$journal->id}/close", [
                'resume_journee' => 'Bonne journée, coulage terminé.',
            ]);

        $response->assertStatus(200);
        $response->assertJsonPath('journal.status', 'closed');
    }

    public function test_journal_cloture_ne_peut_plus_etre_modifie(): void
    {
        $journal = JournalChantier::factory()->closed()->create([
            'tenant_id'  => $this->tenant->id,
            'chantier_id' => $this->chantier->id,
            'chef_id'    => $this->chef->id,
        ]);

        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$journal->id}/attendance", [
                'ouvrier_name' => 'Test',
            ])
            ->assertStatus(422);
    }
}
