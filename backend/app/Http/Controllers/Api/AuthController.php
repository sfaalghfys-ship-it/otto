<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends ApiController
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
            'account_type' => 'nullable|in:manager,employee,client',
        ]);

        $user = \App\Models\User::where('email', $credentials['email'])->first();
        if (!$user || !Hash::check($credentials['password'], $user->password) || !$user->is_active) {
            throw ValidationException::withMessages(['email' => ['بيانات الدخول غير صحيحة أو الحساب غير نشط.']]);
        }

        if (!$user->current_workspace_id) {
            return response()->json(['error' => 'الحساب غير مرتبط بمساحة عمل.'], 403);
        }

        $membership = $user->workspaces()
            ->where('workspaces.id', $user->current_workspace_id)
            ->first();
        if (!$membership) {
            return response()->json(['error' => 'تعذر التحقق من عضوية مساحة العمل لهذا الحساب.'], 403);
        }

        $workspaceRole = $membership->pivot->role;
        $accountType = $credentials['account_type'] ?? null;
        $roleMatches = match ($accountType) {
            'manager' => in_array($workspaceRole, ['owner', 'admin', 'manager'], true),
            'employee' => in_array($workspaceRole, ['marketing', 'designer', 'analyst'], true),
            'client' => $workspaceRole === 'client',
            default => true,
        };

        if (!$roleMatches) {
            return response()->json(['error' => 'نوع الدخول المحدد لا يتوافق مع صلاحية هذا الحساب. اختاري نوع الحساب الصحيح.'], 403);
        }

        $token = $user->createToken('otto-web', ['*'], now()->addDays(30))->plainTextToken;
        $this->auditLogin($request, $user);

        return response()->json([
            'token' => $token,
            'user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'role' => $workspaceRole],
            'workspace' => $user->currentWorkspace()->first(['id', 'name', 'slug', 'currency']),
        ]);
    }

    private function auditLogin(Request $request, $user): void
    {
        \App\Models\AuditLog::create([
            'workspace_id' => $user->current_workspace_id,
            'user_id' => $user->id,
            'action' => 'auth.login',
            'entity_type' => 'user',
            'entity_id' => (string) $user->id,
            'metadata' => [],
            'ip_address' => $request->ip(),
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user()->load('currentWorkspace');
        $workspaceRole = $user->workspaces()
            ->where('workspaces.id', $user->current_workspace_id)
            ->first()?->pivot?->role ?? $user->role;

        return response()->json([
            'user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'role' => $workspaceRole],
            'workspace' => $user->currentWorkspace,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'تم تسجيل الخروج.']);
    }
}
