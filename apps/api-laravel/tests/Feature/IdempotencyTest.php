<?php

namespace Tests\Feature;

use App\Models\Chantier;
use App\Models\JournalChantier;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IdempotencyTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;
    private User $chef;
    private Chantier $chantier;
    private JournalChantier $journal;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tenant   = Tenant::factory()->create();
        $this->chef     = User::factory()->create(['tenant_id' => $this->tenant->id, 'role' => 'chef_chantier']);
        $this->chantier = Chantier::factory()->create(['tenant_id' => $this->tenant->id, 'chef_id' => $this->chef->id]);
        $this->journal  = JournalChantier::factory()->open()->create([
            'tenant_id'   => $this->tenant->id,
            'chantier_id' => $this->chantier->id,
            'chef_id'     => $this->chef->id,
        ]);
    }

    public function test_meme_idempotency_key_ne_cree_pas_deux_pointages(): void
    {
        $key     = 'idem-test-' . uniqid();
        $payload = ['ouvrier_name' => 'Ali Tazi', 'heure_arrivee' => '08:00'];

        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$this->journal->id}/attendance", $payload, ['Idempotency-Key' => $key])
            ->assertStatus(201);

        // Deuxième envoi avec la même clé — doit retourner 200/201 sans créer de doublon
        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$this->journal->id}/attendance", $payload, ['Idempotency-Key' => $key])
            ->assertSuccessful();

        $this->assertEquals(
            1,
            $this->journal->attendances()->where('ouvrier_name', 'Ali Tazi')->count(),
            'Un seul pointage doit exister malgré deux envois avec le même Idempotency-Key'
        );
    }

    public function test_cles_differentes_creent_deux_pointages(): void
    {
        $payload = ['ouvrier_name' => 'Omar Idrissi', 'heure_arrivee' => '07:30'];

        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$this->journal->id}/attendance", $payload, ['Idempotency-Key' => 'key-A'])
            ->assertStatus(201);

        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$this->journal->id}/attendance", $payload, ['Idempotency-Key' => 'key-B'])
            ->assertStatus(201);

        $this->assertEquals(
            2,
            $this->journal->attendances()->where('ouvrier_name', 'Omar Idrissi')->count()
        );
    }

    public function test_sync_offline_echoue_si_journal_cloture(): void
    {
        $closedJournal = JournalChantier::factory()->closed()->create([
            'tenant_id'   => $this->tenant->id,
            'chantier_id' => $this->chantier->id,
            'chef_id'     => $this->chef->id,
        ]);

        // Une action en queue qui arrive après la clôture doit être rejetée
        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$closedJournal->id}/attendance", [
                'ouvrier_name' => 'Test Offline',
            ])
            ->assertStatus(422);
    }

    public function test_incident_avec_idempotency_key_est_idempotent(): void
    {
        $key = 'incident-idem-' . uniqid();

        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$this->journal->id}/incidents", [
                'titre'   => 'Béton manquant',
                'priorite' => 'high',
            ], ['Idempotency-Key' => $key])
            ->assertStatus(201);

        $this->actingAs($this->chef)
            ->postJson("/api/journals/{$this->journal->id}/incidents", [
                'titre'   => 'Béton manquant',
                'priorite' => 'high',
            ], ['Idempotency-Key' => $key])
            ->assertSuccessful();

        $this->assertEquals(
            1,
            $this->journal->incidents()->where('titre', 'Béton manquant')->count()
        );
    }
}
