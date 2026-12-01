<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Project;
use App\Models\Subscription;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $workspace = Workspace::firstOrCreate(
            ['slug' => 'otto-studio'],
            ['name' => env('OTTO_DEFAULT_WORKSPACE', 'Otto Studio'), 'timezone' => 'Asia/Riyadh', 'currency' => env('OTTO_CURRENCY', 'SAR'), 'settings' => ['locale' => 'ar', 'theme' => 'mixed']]
        );

        $adminPassword = (string) env('OTTO_SEED_ADMIN_PASSWORD', '');
        if ($adminPassword !== '') {
            $adminEmail = env('OTTO_SEED_ADMIN_EMAIL', 'admin@otto.local');
            $admin = User::firstOrCreate(
                ['email' => $adminEmail],
                ['name' => env('OTTO_SEED_ADMIN_NAME', 'OTTO Owner'), 'password' => Hash::make($adminPassword), 'role' => 'owner', 'current_workspace_id' => $workspace->id, 'is_active' => true]
            );
            if (!$admin->current_workspace_id) {
                $admin->forceFill(['current_workspace_id' => $workspace->id])->save();
            }
            $workspace->users()->syncWithoutDetaching([$admin->id => ['role' => 'owner', 'client_id' => null]]);

            Subscription::firstOrCreate(
                ['workspace_id' => $workspace->id],
                ['plan' => 'agency', 'status' => 'internal', 'limits' => ['monthly_ai_tokens' => 100000, 'storage_mb' => 5120, 'members' => 10]]
            );

            $demo = [
                ['name' => 'Namaa Properties', 'industry' => 'Real Estate', 'location' => 'Qassim, Saudi Arabia', 'status' => 'Active', 'services' => ['Social Media', 'Design & Editing', 'Paid Ads', 'Real Estate Marketing'], 'description' => 'Real estate marketing client profile.'],
                ['name' => 'Serein Medical', 'industry' => 'Healthcare', 'location' => 'Saudi Arabia', 'status' => 'Active', 'services' => ['Social Media', 'Paid Ads'], 'description' => 'Healthcare marketing client profile.'],
                ['name' => 'Northline Group', 'industry' => 'Corporate', 'location' => 'Saudi Arabia', 'status' => 'Onboarding', 'services' => ['Websites & Stores', 'Strategy'], 'description' => 'Corporate marketing client profile.'],
                ['name' => 'Misk Café', 'industry' => 'Food & Beverage', 'location' => 'Qassim, Saudi Arabia', 'status' => 'Active', 'services' => ['Social Media', 'Photo & Video'], 'description' => 'Cafe marketing client profile.'],
                ['name' => 'Riwaq Living', 'industry' => 'Retail', 'location' => 'Saudi Arabia', 'status' => 'Paused', 'services' => ['Websites & Stores', 'Content'], 'description' => 'Retail marketing client profile.'],
            ];

            foreach ($demo as $row) {
                Client::firstOrCreate(['workspace_id' => $workspace->id, 'name' => $row['name']], $row + ['created_by' => $admin->id]);
            }

            $namaa = Client::where('workspace_id', $workspace->id)->where('name', 'Namaa Properties')->first();
            if ($namaa) {
                Project::firstOrCreate(
                    ['workspace_id' => $workspace->id, 'title' => 'Q4 Brand Awareness'],
                    ['client_id' => $namaa->id, 'type' => 'Campaign', 'status' => 'In progress', 'progress' => 78, 'owner' => $admin->name, 'notes' => 'Seeded starter project.', 'created_by' => $admin->id]
                );
            }
        } else {
            $this->command?->warn('OTTO_SEED_ADMIN_PASSWORD is empty; skipping admin and demo seed.');
        }

        $monaPassword = (string) env('OTTO_SEED_MONA_PASSWORD', '');
        $monaEmail = (string) env('OTTO_SEED_MONA_EMAIL', '');
        if ($monaPassword !== '' && $monaEmail !== '') {
            $mona = User::firstOrCreate(
                ['email' => $monaEmail],
                ['name' => env('OTTO_SEED_MONA_NAME', 'Mona Abdulrhman'), 'password' => Hash::make($monaPassword), 'role' => 'marketing', 'current_workspace_id' => $workspace->id, 'is_active' => true]
            );
            if (!$mona->current_workspace_id) {
                $mona->forceFill(['current_workspace_id' => $workspace->id])->save();
            }
            $workspace->users()->syncWithoutDetaching([$mona->id => ['role' => 'marketing', 'client_id' => null]]);
        } elseif ($monaPassword !== '' || $monaEmail !== '') {
            $this->command?->warn('Set both OTTO_SEED_MONA_EMAIL and OTTO_SEED_MONA_PASSWORD to create Mona account.');
        }

        $employees = [
            ['name' => 'Norah Mohammed', 'email' => env('OTTO_SEED_NORAH_EMAIL', 'norah.mohammed@otto.local'), 'password' => env('OTTO_SEED_NORAH_PASSWORD', ''), 'role' => 'marketing'],
            ['name' => 'Faisal Saleh', 'email' => env('OTTO_SEED_FAISAL_EMAIL', 'faisal.saleh@otto.local'), 'password' => env('OTTO_SEED_FAISAL_PASSWORD', ''), 'role' => 'analyst'],
            ['name' => 'Abdulaziz Ali', 'email' => env('OTTO_SEED_ABDULAZIZ_EMAIL', 'abdulaziz.ali@otto.local'), 'password' => env('OTTO_SEED_ABDULAZIZ_PASSWORD', ''), 'role' => 'designer'],
            ['name' => 'Sara Naseer', 'email' => env('OTTO_SEED_SARA_EMAIL', 'sara.naseer@otto.local'), 'password' => env('OTTO_SEED_SARA_PASSWORD', ''), 'role' => 'analyst'],
        ];

        foreach ($employees as $employeeData) {
            $email = (string) $employeeData['email'];
            $password = (string) $employeeData['password'];

            if ($password === '') {
                $this->command?->warn("Skipping {$employeeData['name']}: set the matching OTTO_SEED_*_PASSWORD variable.");
                continue;
            }

            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $this->command?->warn("Skipping {$employeeData['name']}: invalid email configured.");
                continue;
            }

            $employee = User::where('email', $email)->first();

            if ($employee && $employee->current_workspace_id && (string) $employee->current_workspace_id !== (string) $workspace->id) {
                $this->command?->warn("Skipping {$employeeData['name']}: this email is already assigned to another workspace.");
                continue;
            }

            if (!$employee) {
                $employee = User::create([
                    'name' => $employeeData['name'],
                    'email' => $email,
                    'password' => Hash::make($password),
                    'role' => $employeeData['role'],
                    'current_workspace_id' => $workspace->id,
                    'is_active' => true,
                ]);
            } elseif (!$employee->current_workspace_id) {
                $employee->forceFill(['current_workspace_id' => $workspace->id])->save();
            }

            $workspace->users()->syncWithoutDetaching([
                $employee->id => ['role' => $employeeData['role'], 'client_id' => null],
            ]);

            $this->command?->info("Ensured team member: {$employeeData['name']} ({$employeeData['role']}).");
        }
    }
}
