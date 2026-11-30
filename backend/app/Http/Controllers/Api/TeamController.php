<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class TeamController extends ApiController
{
    public function index(Request $request)
    {
        $workspace=$request->user()->currentWorkspace;
        $users=$workspace->users()->get()->map(fn($u)=>['id'=>$u->id,'name'=>$u->name,'email'=>$u->email,'role'=>$u->pivot->role,'is_active'=>$u->is_active,'client_id'=>$u->pivot->client_id,'client_name'=>$u->pivot->client_id?\App\Models\Client::where('id',$u->pivot->client_id)->value('name'):null]);
        return response()->json(['data'=>$users]);
    }

    public function store(Request $request)
    {
        $membership = $request->user()->workspaces()
            ->where('workspaces.id', $this->workspaceId($request))
            ->first();
        $actorRole = $membership?->pivot?->role;
        $allowedRoles = in_array($actorRole, ['owner', 'admin'], true)
            ? ['admin', 'manager', 'marketing', 'designer', 'analyst', 'client']
            : ['marketing', 'designer', 'analyst'];

        $data=$request->validate(['name'=>'required|string|max:190','email'=>'required|email|max:190|unique:users,email','role'=>['required',Rule::in($allowedRoles)],'password'=>'nullable|string|min:10','client_id'=>'nullable|uuid']);
        if($data['role']==='client'&&empty($data['client_id']))return response()->json(['error'=>'يجب ربط حساب العميل بملف شركة.'],422);
        if(!empty($data['client_id']))\App\Models\Client::where('workspace_id',$this->workspaceId($request))->where('id',$data['client_id'])->firstOrFail();
        $temporaryPassword=$data['password']??Str::password(16);
        $user=User::create(['name'=>$data['name'],'email'=>$data['email'],'password'=>Hash::make($temporaryPassword),'role'=>$data['role'],'current_workspace_id'=>$this->workspaceId($request),'is_active'=>true]);
        $request->user()->currentWorkspace->users()->attach($user->id,['role'=>$data['role'],'client_id'=>$data['client_id']??null]);
        $this->audit($request,'team.member.added','user',(string)$user->id,['role'=>$data['role']]);
        return response()->json(['data'=>['id'=>$user->id,'name'=>$user->name,'email'=>$user->email,'role'=>$data['role'],'is_active'=>$user->is_active],'temporary_password'=>$user->wasRecentlyCreated?$temporaryPassword:null],201);
    }

    public function update(Request $request,string $userId)
    {
        $data=$request->validate(['role'=>['sometimes',Rule::in(['admin','manager','marketing','designer','analyst','client'])],'is_active'=>'sometimes|boolean','client_id'=>'nullable|uuid']);
        if(!empty($data['client_id']))\App\Models\Client::where('workspace_id',$this->workspaceId($request))->where('id',$data['client_id'])->firstOrFail();
        $workspace=$request->user()->currentWorkspace;$user=$workspace->users()->where('users.id',$userId)->firstOrFail();
        if ((string)$user->id === (string)$request->user()->id && isset($data['role']) && $data['role'] !== 'owner') return response()->json(['error'=>'لا يمكن تغيير دور حساب المالك الحالي.'],422);
        if ((string)$user->id === (string)$request->user()->id && array_key_exists('is_active', $data) && $data['is_active'] === false) return response()->json(['error'=>'لا يمكن تعطيل حسابك الحالي.'],422);
        $effectiveRole = $data['role'] ?? $user->pivot->role;
        $effectiveClientId = array_key_exists('client_id', $data) ? $data['client_id'] : $user->pivot->client_id;
        if ($effectiveRole === 'client' && empty($effectiveClientId)) return response()->json(['error'=>'يجب ربط حساب العميل بملف شركة.'],422);
        $pivotUpdates = [];
        if (array_key_exists('role', $data)) $pivotUpdates['role'] = $data['role'];
        if (array_key_exists('client_id', $data)) $pivotUpdates['client_id'] = $data['client_id'];
        if ($pivotUpdates) $workspace->users()->updateExistingPivot($user->id, $pivotUpdates);
        if(array_key_exists('is_active',$data)){$user->is_active=$data['is_active'];$user->save();if(!$user->is_active)$user->tokens()->delete();}
        $this->audit($request,'team.member.updated','user',(string)$user->id,$data);
        return response()->json(['data'=>['id'=>$user->id,'name'=>$user->name,'email'=>$user->email,'role'=>$data['role']??$user->pivot->role,'is_active'=>$user->is_active]]);
    }

    public function destroy(Request $request,string $userId)
    {
        abort_if((string)$request->user()->id===(string)$userId,422,'لا يمكن إزالة حسابك من مساحة العمل بنفسك.');
        $workspace=$request->user()->currentWorkspace;$user=$workspace->users()->where('users.id',$userId)->firstOrFail();
        $workspace->users()->detach($user->id);$this->audit($request,'team.member.removed','user',(string)$user->id);
        return response()->json(['message'=>'تمت إزالة العضو من مساحة العمل.']);
    }
}
