<?php

namespace App\Http\Controllers\Api;

use App\Models\Asset;
use App\Models\Client;
use App\Models\ContentApproval;
use App\Models\Project;
use App\Models\WorkspaceRecord;
use Illuminate\Http\Request;

class PortalController extends ApiController
{
    public function overview(Request $request)
    {
        $client = $this->clientFor($request);
        $workspaceId = $this->workspaceId($request);
        $projects = Project::where('workspace_id', $workspaceId)->where('client_id', $client->id)->latest()->limit(10)->get();
        $content = WorkspaceRecord::where('workspace_id', $workspaceId)->where('client_id', $client->id)->where('module', 'content')->latest()->limit(10)->get();
        $campaigns = WorkspaceRecord::where('workspace_id', $workspaceId)->where('client_id', $client->id)->where('module', 'campaigns')->latest()->limit(10)->get();
        $pendingApprovals = ContentApproval::where('workspace_id', $workspaceId)->where('client_id', $client->id)->where('status', 'pending')->count();

        return response()->json(['data' => [
            'client' => ['id'=>$client->id,'name'=>$client->name,'industry'=>$client->industry,'website'=>$client->website,'location'=>$client->location,'status'=>$client->status],
            'stats' => [
                'projects' => Project::where('workspace_id',$workspaceId)->where('client_id',$client->id)->count(),
                'content_items' => WorkspaceRecord::where('workspace_id',$workspaceId)->where('client_id',$client->id)->where('module','content')->count(),
                'campaigns' => WorkspaceRecord::where('workspace_id',$workspaceId)->where('client_id',$client->id)->where('module','campaigns')->count(),
                'pending_approvals' => $pendingApprovals,
                'files' => Asset::where('workspace_id',$workspaceId)->where('client_id',$client->id)->count(),
            ],
            'projects' => $projects,
            'content' => $content,
            'campaigns' => $campaigns,
        ]]);
    }

    public function approvals(Request $request)
    {
        $client = $this->clientFor($request);
        $rows = ContentApproval::where('workspace_id',$this->workspaceId($request))
            ->where('client_id',$client->id)->with('requester:id,name')->latest()->get();
        return response()->json(['data'=>$rows]);
    }

    public function respondToApproval(Request $request, string $approval)
    {
        $client = $this->clientFor($request);
        $data = $request->validate(['decision'=>'required|in:approved,changes_requested','note'=>'nullable|string|max:3000']);
        $row = ContentApproval::where('workspace_id',$this->workspaceId($request))
            ->where('client_id',$client->id)->where('id',$approval)->firstOrFail();
        abort_unless($row->status === 'pending', 422, 'تم الرد على هذا الطلب مسبقاً.');
        $row->update([
            'status'=>$data['decision'],
            'reviewer_id'=>$request->user()->id,
            'reviewer_note'=>$data['note']??null,
            'responded_at'=>now(),
        ]);
        $this->audit($request,'portal.approval.responded','approval',$row->id,['decision'=>$data['decision']]);
        return response()->json(['data'=>$row->fresh()]);
    }

    public function files(Request $request)
    {
        $client = $this->clientFor($request);
        $rows = Asset::where('workspace_id',$this->workspaceId($request))->where('client_id',$client->id)->latest()->get();
        return response()->json(['data'=>$rows->map(fn($a)=>[
            'id'=>$a->id,'name'=>$a->original_name,'mime_type'=>$a->mime_type,'size_bytes'=>$a->size_bytes,
            'category'=>$a->category,'download_url'=>'/portal/files/'.$a->id.'/download?client_id='.$client->id,'created_at'=>$a->created_at?->toISOString(),
        ])]);
    }


    public function downloadFile(Request $request, string $asset)
    {
        $client = $this->clientFor($request);
        $row = Asset::where('workspace_id',$this->workspaceId($request))->where('client_id',$client->id)->where('id',$asset)->firstOrFail();
        abort_unless(\Illuminate\Support\Facades\Storage::disk($row->disk)->exists($row->path), 404);
        return \Illuminate\Support\Facades\Storage::disk($row->disk)->download($row->path,$row->original_name,['Content-Type'=>$row->mime_type??'application/octet-stream']);
    }

    private function clientFor(Request $request): Client
    {
        $membership = $request->user()->workspaces()->where('workspaces.id',$this->workspaceId($request))->first();
        $role = $membership?->pivot?->role ?? $request->user()->role;
        $clientId = $role === 'client' ? $membership?->pivot?->client_id : $request->query('client_id');
        abort_unless($clientId, 422, 'حددي العميل المراد معاينة بوابته.');
        return Client::where('workspace_id',$this->workspaceId($request))->where('id',$clientId)->firstOrFail();
    }
}
