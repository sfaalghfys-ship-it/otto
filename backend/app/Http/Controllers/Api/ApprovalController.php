<?php

namespace App\Http\Controllers\Api;

use App\Models\Client;
use App\Models\ContentApproval;
use App\Models\WorkspaceRecord;
use Illuminate\Http\Request;

class ApprovalController extends ApiController
{
    public function index(Request $request)
    {
        $rows = ContentApproval::where('workspace_id',$this->workspaceId($request))
            ->with(['client:id,name','requester:id,name','reviewer:id,name'])->latest()->get();
        return response()->json(['data'=>$rows]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'client_id'=>'required|uuid','record_id'=>'nullable|uuid','title'=>'required|string|max:190',
            'request_note'=>'nullable|string|max:3000','due_at'=>'nullable|date',
        ]);
        Client::where('workspace_id',$this->workspaceId($request))->where('id',$data['client_id'])->firstOrFail();
        if(!empty($data['record_id'])) WorkspaceRecord::where('workspace_id',$this->workspaceId($request))->where('client_id',$data['client_id'])->where('id',$data['record_id'])->firstOrFail();
        $row=ContentApproval::create([
            'workspace_id'=>$this->workspaceId($request),'client_id'=>$data['client_id'],'workspace_record_id'=>$data['record_id']??null,
            'title'=>$data['title'],'request_note'=>$data['request_note']??null,'requested_by'=>$request->user()->id,
            'due_at'=>$data['due_at']??null,'status'=>'pending',
        ]);
        $this->audit($request,'approval.created','approval',$row->id);
        return response()->json(['data'=>$row->load('client:id,name','requester:id,name')],201);
    }

    public function updateStatus(Request $request,string $approval)
    {
        $data=$request->validate(['status'=>'required|in:pending,approved,changes_requested,cancelled','reviewer_note'=>'nullable|string|max:3000']);
        $row=ContentApproval::where('workspace_id',$this->workspaceId($request))->where('id',$approval)->firstOrFail();
        $row->update($data+['reviewer_id'=>$request->user()->id,'responded_at'=>in_array($data['status'],['approved','changes_requested'],true)?now():null]);
        $this->audit($request,'approval.status.updated','approval',$row->id,['status'=>$data['status']]);
        return response()->json(['data'=>$row->fresh()]);
    }
}
