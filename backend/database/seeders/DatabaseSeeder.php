<?php

namespace Database\\Seeders;

use App\\Models\\Client;
use App\\Models\\Project;
use App\\Models\\Subscription;
use App\\Models\\User;
use App\\Models\\Workspace;
use Illuminate\\Database\\Seeder;
use Illuminate\\Support\\Facades\\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $workspace = Workspace::firstOrCreate(
            ['slug' => 'otto-studio'],
            ['name' => env('OTTO_DEFAULT_WORKSPACE', 'Otto Studio'), 'timezone' => 'Asia/Riyadh', 'currency' => env('OTTO_CURRENCY', 'SAR'), 'settings' => ['locale' => 'ar', 'theme' => 'mixed']]
        );

        $adminPassword = (string) env('OTTO_SEED_ADMIN_PASSWORD', '');
        if ($adminPassword === '') {
            $this->command?->warn('OTTO_SEED_ADMIN_PASSWORD is empty; skipping OTTO admin account creation.');
            return;
        }

        $email = env('OTTO_SEED_ADMIN_EMAIL', 'admin@otto.local');
        $user = User::firstOrCreate(
            ['email' => $email],
            ['name' => env('OTTO_SEED_ADMIN_NAME', 'OTTO Owner'), 'password' => Hash::make($adminPassword), 'role' => 'owner', 'current_workspace_id' => $workspace->id, 'is_active' => true]
        );

        if (!$user->current_workspace_id) {
            $user->forceFill(['current_workspace_id' => $workspace->id])->save();
        }

        $workspace->users()->syncWithoutDetaching([$user->id => ['role' => 'owner', 'client_id' => null]]);

        Subscription::firstOrCreate(
            ['workspace_id' => $workspace->id],
            ['plan' => 'agency', 'status' => 'internal', 'limits' => ['monthly_ai_tokens' => 100000, 'storage_mb' => 5120, 'members' => 10]]
        );

        $demo = [
            ['name' => 'Namaa Properties', 'industry' => 'Real Estate', 'location' => 'Qassim, Saudi Arabia', 'status' => 'Active', 'services' => ['Social Media', 'Design & Editing', 'Paid Ads', 'Real Estate Marketing'], 'description' => 'Real estate marketing client profile.'],
            ['name' => 'Serein Medical', 'industry' => 'Healthcare', 'location' => 'Saudi Arabia', 'status' => 'Active', 'services' => ['Social Media', 'Paid Ads'], 'description' => 'Healthcare marketing client profile.'],
            ['name' => 'Northline Group', 'industry' => 'Corporate', 'location' => 'Saudi Arabia', 'status' => 'Onboarding', 'services' => ['Websites & Stores', 'Strategy'], 'description' => 'Corporate client profile.'],
            ['name' => 'Misk Café', 'industry' => 'Food & Beverage', 'location' => 'Qassim, Saudi Arabia', 'status' => 'Active', 'services' => ['Social Media', 'Photo & Video'], 'description' => 'Cafe marketing client profile.'],
            ['name' => 'Riwaq Living', 'industry' => 'Retail', 'location' => 'Saudi Arabia', 'status' => 'Paused', 'services' => ['Websites & Stores', 'Content'], 'description' => 'Retail client profile.'],
        ];

        foreach ($demo as $row) {
            Client::firstOrCreate(['workspace_id' => $workspace->id, 'name' => $row['name']], $row + ['created_by' => $user->id]);
        }

        $namaa = Client::where('workspace_id', $workspace->id)->where('name', 'Namaa Properties')->first();
        if ($namaa) {
            Project::firstOrCreate(
                ['workspace_id' => $workspace->id, 'title' => 'Q4 Brand Awareness'],
                ['client_id' => $namaa->id, 'type' => 'Campaign', 'status' => 'In progress', 'progress' => 78, 'owner' => $user->name, 'notes' => 'Seeded starter project.', 'created_by' => $user->id]
            );
        }
    }
}
