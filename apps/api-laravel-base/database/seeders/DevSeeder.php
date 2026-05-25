<?php

namespace Database\Seeders;

use App\Models\Chantier;
use App\Models\JournalChantier;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DevSeeder extends Seeder
{
    public function run(): void
    {
        // Tenant de démo
        $tenant = Tenant::create([
            'name'      => 'BTP Demo Maroc',
            'slug'      => 'btp-demo-maroc',
            'email'     => 'contact@btp-demo.ma',
            'phone'     => '+212600000000',
            'address'   => '12 Rue Hassan II',
            'city'      => 'Casablanca',
            'is_active' => true,
            'settings'  => [],
        ]);

        // Admin
        User::create([
            'tenant_id' => $tenant->id,
            'name'      => 'Admin BTP',
            'email'     => 'admin@btp-demo.ma',
            'password'  => Hash::make('password'),
            'role'      => 'admin',
            'is_active' => true,
        ]);

        // Directeur
        User::create([
            'tenant_id' => $tenant->id,
            'name'      => 'Directeur Travaux',
            'email'     => 'directeur@btp-demo.ma',
            'password'  => Hash::make('password'),
            'role'      => 'directeur',
            'is_active' => true,
        ]);

        // Chef de chantier
        $chef = User::create([
            'tenant_id' => $tenant->id,
            'name'      => 'Hassan Benali',
            'email'     => 'chef@btp-demo.ma',
            'password'  => Hash::make('password'),
            'role'      => 'chef_chantier',
            'is_active' => true,
        ]);

        // Comptable
        User::create([
            'tenant_id' => $tenant->id,
            'name'      => 'Fatima Comptable',
            'email'     => 'comptable@btp-demo.ma',
            'password'  => Hash::make('password'),
            'role'      => 'comptable',
            'is_active' => true,
        ]);

        // Chantier actif
        $chantier = Chantier::create([
            'tenant_id'       => $tenant->id,
            'chef_id'         => $chef->id,
            'name'            => 'Résidence Al Farah - Bloc A',
            'address'         => '45 Boulevard Mohammed V',
            'city'            => 'Casablanca',
            'client_name'     => 'Promoteur Immobilier SARL',
            'status'          => 'actif',
            'date_debut'      => now()->subDays(15),
            'date_fin_prevue' => now()->addDays(90),
            'budget'          => 2500000,
            'description'     => 'Construction d\'un immeuble R+5, 20 appartements.',
        ]);

        // Journal ouvert du jour
        JournalChantier::create([
            'tenant_id'   => $tenant->id,
            'chantier_id' => $chantier->id,
            'chef_id'     => $chef->id,
            'date'        => today(),
            'status'      => 'open',
        ]);

        $this->command->info('Dev seed OK — chef@btp-demo.ma / password');
    }
}
