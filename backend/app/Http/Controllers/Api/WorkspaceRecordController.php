<?php

namespace App\Http\Controllers\Api;

use App\Models\Client;
use App\Models\WorkspaceRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WorkspaceRecordController extends ApiController
{
    private const MODULES=['content','campaigns','leads','real-estate','websites','team','finance'];
    public function index(Request $request,string $module)
    {
        $this->guardModule($module, $request);
        $rows=WorkspaceRecord::where('workspace_id',$this->workspaceId($request))->where('module',$module)->with('client:id,name')->latest()->get();
        return response()->json(['data'=>$rows->map(fn($row)=>$this->present($row))]);
    }
    public function store(Request $request,string $module)
    {
        $this->guardModule($module, $request);$data=$this->validated($request);
        $clientId=$this->resolveClient($request,$data);
        $row=WorkspaceRecord::create(['workspace_id'=>$this->workspaceId($request),'module'=>$module,'client_id'=>$clientId,'title'=>$data['title'],'status'=>$data['status']??'Draft','owner'=>$data['owner']??null,'due_date'=>$data['due']??$data['due_date']??null,'notes'=>$data['notes']??null,'amount'=>$data['amount']??0,'payload'=>$data['payload']??$this->extraPayload($data),'created_by'=>$request->user()->id]);
        $this->audit($request,'record.created',$module,$row->id);
        return response()->json(['data'=>$this->present($row->load('client'))],201);
    }
    public function update(Request $request,string $module,string $record)
    {
        $this->guardModule($module, $request);$row=$this->find($request,$module,$record);$data=$this->validated($request,true);
        if(array_key_exists('client',$data)||array_key_exists('client_id',$data))$data['client_id']=$this->resolveClient($request,$data);
        $map=['title'=>'title','status'=>'status','owner'=>'owner','due'=>'due_date','due_date'=>'due_date','notes'=>'notes','amount'=>'amount','payload'=>'payload','client_id'=>'client_id'];
        $update=[];foreach($map as $in=>$out)if(array_key_exists($in,$data))$update[$out]=$data[$in];
        if(array_key_exists('payload',$data))$update['payload']=$data['payload'];
        else { $extra=$this->extraPayload($data); if($extra)$update['payload']=array_merge($row->payload??[],$extra); }
        $row->update($update);$this->audit($request,'record.updated',$module,$row->id);
        return response()->json(['data'=>$this->present($row->fresh()->load('client'))]);
    }
    public function destroy(Request $request,string $module,string $record)
    {
        $this->guardModule($module, $request);$row=$this->find($request,$module,$record);$id=$row->id;$row->delete();$this->audit($request,'record.deleted',$module,$id);return response()->json(['message'=>'تم حذف السجل.']);
    }
    private function validated(Request $r,bool $partial=false):array
    {
        return $r->validate([
            'title'=>($partial?'sometimes|required':'required').'|string|max:190','client'=>'nullable|string|max:190','client_id'=>'nullable|uuid',
            'status'=>'nullable|string|max:60','owner'=>'nullable|string|max:190','due'=>'nullable|date','due_date'=>'nullable|date',
            'notes'=>'nullable|string','amount'=>'nullable|numeric|min:0','payload'=>'nullable|array'
        ]);
    }
    private function resolveClient(Request $r,array $data):?string
    {
        $id=$data['client_id']??null;
        if(!$id&&isset($data['client'])&&$data['client']!=='')$id=Client::where('workspace_id',$this->workspaceId($r))->where('name',$data['client'])->value('id');
        if($id&&!Client::where('workspace_id',$this->workspaceId($r))->where('id',$id)->exists())abort(422,'العميل المحدد غير موجود في مساحة العمل.');
        return $id;
    }
    private function extraPayload(array $data):array
    {
        return array_diff_key($data,array_flip(['title','status','owner','due','due_date','notes','amount','client','client_id','payload']));
    }
    private function find(Request $r,string $module,string $id):WorkspaceRecord{return WorkspaceRecord::where('workspace_id',$this->workspaceId($r))->where('module',$module)->where('id',$id)->firstOrFail();}
    private function guardModule(string $module, Request $request):void{if(!in_array($module,self::MODULES,true))abort(404,'Module not found.');if($module==='finance'){$membership=$request->user()->workspaces()->where('workspaces.id',$this->workspaceId($request))->first();$role=$membership?->pivot?->role??$request->user()->role;abort_unless(in_array($role,['owner','admin','manager'],true),403,'ليست لديك صلاحية لعرض السجلات المالية.');}}
    private function present(WorkspaceRecord $r):array{return ['id'=>$r->id,'title'=>$r->title,'client'=>$r->client?->name??($r->payload['client']??''),'client_id'=>$r->client_id,'status'=>$r->status,'owner'=>$r->owner,'due'=>$r->due_date?->format('Y-m-d')??'','notes'=>$r->notes,'amount'=>(float)$r->amount,'createdAt'=>$r->created_at?->toISOString(),'payload'=>$r->payload??[]];}
}
