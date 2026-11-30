<?php

namespace App\Http\Controllers\Api;

use App\Models\AiConversation;
use App\Models\Client;
use Illuminate\Http\Request;

class AiConversationController extends ApiController
{
    public function index(Request $request)
    {
        $rows=AiConversation::where('workspace_id',$this->workspaceId($request))->where('user_id',$request->user()->id)->with(['messages'=>fn($q)=>$q->latest()->limit(30)])->latest('last_message_at')->get();
        return response()->json(['data'=>$rows->map(fn($c)=>$this->present($c))]);
    }
    public function store(Request $request)
    {
        $data=$request->validate(['title'=>'nullable|string|max:190','agent'=>'nullable|string|max:50','client_id'=>'nullable|uuid']);
        $clientId=$data['client_id']??null;
        if($clientId)Client::where('workspace_id',$this->workspaceId($request))->where('id',$clientId)->firstOrFail();
        $c=AiConversation::create(['workspace_id'=>$this->workspaceId($request),'user_id'=>$request->user()->id,'client_id'=>$clientId,'title'=>$data['title']??'محادثة جديدة','agent'=>$data['agent']??'general']);
        return response()->json(['data'=>$this->present($c->load('messages'))],201);
    }
    public function show(Request $request,string $conversation)
    {
        $c=$this->find($request,$conversation)->load('messages');return response()->json(['data'=>$this->present($c)]);
    }
    public function destroy(Request $request,string $conversation)
    {
        $c=$this->find($request,$conversation);$id=$c->id;$c->delete();$this->audit($request,'ai.conversation.deleted','conversation',$id);return response()->json(['message'=>'تم حذف المحادثة.']);
    }
    private function find(Request $r,string $id):AiConversation{return AiConversation::where('workspace_id',$this->workspaceId($r))->where('user_id',$r->user()->id)->where('id',$id)->firstOrFail();}
    private function present(AiConversation $c):array{return ['id'=>$c->id,'title'=>$c->title,'agent'=>$c->agent,'clientId'=>$c->client_id??'','updatedAt'=>$c->last_message_at?->toISOString()??$c->updated_at?->toISOString(),'messages'=>$c->messages->sortBy('created_at')->map(fn($m)=>['id'=>$m->id,'role'=>$m->role,'content'=>$m->content,'createdAt'=>$m->created_at?->toISOString()])->values()];}
}
