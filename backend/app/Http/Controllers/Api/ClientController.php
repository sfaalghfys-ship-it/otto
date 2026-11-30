<?php

namespace App\Http\Controllers\Api;

use App\Models\Client;
use App\Models\ClientMemory;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Http;

class ClientController extends ApiController
{


    public function analysisStatus()
    {
        $key=(string)config('services.openai.key');
        $configured=str_starts_with($key,'sk-') && !str_contains($key,'placeholder') && !str_contains($key,'your_');
        return response()->json(['provider'=>'openai','configured'=>$configured,'model'=>config('services.openai.model')]);
    }

    public function analyze(Request $request)
    {
        $data=$request->validate([
            'name'=>'required|string|max:190','industry'=>'nullable|string|max:120','website'=>'nullable|string|max:255',
            'location'=>'nullable|string|max:190','description'=>'nullable|string','audience'=>'nullable|string',
            'goals'=>'nullable|string','competitors'=>'nullable|string','budget'=>'nullable|string|max:50',
            'services'=>'nullable|array','services.*'=>'string|max:100'
        ]);
        $key=(string)config('services.openai.key');
        if(!str_starts_with($key,'sk-')||str_contains($key,'placeholder'))return response()->json(['error'=>'مفتاح OpenAI غير مهيأ في backend/.env.'],503);
        $prompt="Create a careful first-draft marketing profile for this Saudi business. Use only supplied facts; do not fabricate competitor research, market sizes, customer demographics, performance results, or external verification. Clearly identify assumptions and missing information. Return valid JSON only with keys positioning (string), audience (string), opportunities (array of 3 strings), priorities (array of 3 strings). Business profile: ".json_encode($data,JSON_UNESCAPED_UNICODE);
        try{
            $response=Http::timeout((int)config('services.openai.timeout',60))->withToken($key)->acceptJson()->post('https://api.openai.com/v1/chat/completions',[
                'model'=>config('services.openai.model','gpt-4o-mini'),'temperature'=>0.25,'response_format'=>['type'=>'json_object'],
                'messages'=>[['role'=>'system','content'=>'You are OTTO, a careful Saudi marketing strategist. Never claim live research unless evidence is supplied.'],['role'=>'user','content'=>$prompt]],
            ]);
            if(!$response->successful())return response()->json(['error'=>$response->json('error.message')??'تعذر إجراء التحليل.','provider_status'=>$response->status()],$response->status()===429?429:502);
            $content=$response->json('choices.0.message.content');$analysis=is_string($content)?json_decode($content,true):null;
            if(!is_array($analysis)||!is_string($analysis['positioning']??null)||!is_string($analysis['audience']??null)||!is_array($analysis['opportunities']??null)||!is_array($analysis['priorities']??null))return response()->json(['error'=>'استجابة التحليل لم تطابق التنسيق المطلوب.'],502);
            return response()->json(['analysis'=>['positioning'=>$analysis['positioning'],'audience'=>$analysis['audience'],'opportunities'=>$analysis['opportunities'],'priorities'=>$analysis['priorities'],'source'=>'ai']]);
        }catch(\Throwable $e){report($e);return response()->json(['error'=>'تعذر الاتصال بمزود الذكاء الاصطناعي.'],500);}
    }

    public function index(Request $request)
    {
        $clients = Client::query()->where('workspace_id',$this->workspaceId($request))
            ->withCount('projects')->orderByDesc('created_at')->get();
        return response()->json(['data'=>$clients->map(fn($client)=>$this->present($client))]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'=>'required|string|max:190','industry'=>'nullable|string|max:120','website'=>'nullable|string|max:255',
            'email'=>'nullable|email|max:190','phone'=>'nullable|string|max:40','location'=>'nullable|string|max:190',
            'contactName'=>'nullable|string|max:190','contact_name'=>'nullable|string|max:190','description'=>'nullable|string',
            'audience'=>'nullable|string','goals'=>'nullable|string','competitors'=>'nullable|string',
            'budget'=>'nullable|string|max:50','monthly_budget'=>'nullable|numeric|min:0','services'=>'nullable|array','services.*'=>'string|max:100',
            'status'=>['nullable',Rule::in(['Active','Onboarding','Paused'])],'notes'=>'nullable|string','ai_profile'=>'nullable|array',
        ]);
        $data['workspace_id']=$this->workspaceId($request);
        $data['created_by']=$request->user()->id;
        $data['contact_name']=$data['contact_name']??$data['contactName']??null;
        $data['monthly_budget']=$data['monthly_budget']??$this->parseMoney($data['budget']??null);
        unset($data['contactName'],$data['budget']);
        $client=Client::create($data);
        $this->audit($request,'client.created','client',$client->id);
        return response()->json(['data'=>$this->present($client->loadCount('projects'))],201);
    }

    public function show(Request $request, string $client)
    {
        $client=$this->findClient($request,$client);
        return response()->json(['data'=>$this->present($client->loadCount('projects'))]);
    }

    public function update(Request $request, string $client)
    {
        $client=$this->findClient($request,$client);
        $data=$request->validate([
            'name'=>'sometimes|required|string|max:190','industry'=>'nullable|string|max:120','website'=>'nullable|string|max:255',
            'email'=>'nullable|email|max:190','phone'=>'nullable|string|max:40','location'=>'nullable|string|max:190',
            'contactName'=>'nullable|string|max:190','contact_name'=>'nullable|string|max:190','description'=>'nullable|string',
            'audience'=>'nullable|string','goals'=>'nullable|string','competitors'=>'nullable|string','monthly_budget'=>'nullable|numeric|min:0',
            'services'=>'nullable|array','services.*'=>'string|max:100','status'=>['nullable',Rule::in(['Active','Onboarding','Paused'])],'notes'=>'nullable|string','ai_profile'=>'nullable|array'
        ]);
        if(isset($data['contactName'])){$data['contact_name']=$data['contactName'];unset($data['contactName']);}
        $client->update($data);
        $this->audit($request,'client.updated','client',$client->id);
        return response()->json(['data'=>$this->present($client->fresh()->loadCount('projects'))]);
    }

    public function destroy(Request $request, string $client)
    {
        $client=$this->findClient($request,$client);
        $id=$client->id;$client->delete();$this->audit($request,'client.deleted','client',$id);
        return response()->json(['message'=>'تم حذف العميل.']);
    }

    public function memory(Request $request, string $client)
    {
        $client=$this->findClient($request,$client);
        $memory=ClientMemory::where('workspace_id',$this->workspaceId($request))->where('client_id',$client->id)->where('memory_type','marketing_notes')->latest('updated_at')->first();
        return response()->json(['data'=>$memory?['id'=>$memory->id,'content'=>$memory->content,'updated_at'=>$memory->updated_at]:['id'=>null,'content'=>'','updated_at'=>null]]);
    }

    public function saveMemory(Request $request, string $client)
    {
        $client=$this->findClient($request,$client);
        $data=$request->validate(['content'=>'required|string|max:30000','source'=>'nullable|string|max:80']);
        $memory=ClientMemory::updateOrCreate(
            ['workspace_id'=>$this->workspaceId($request),'client_id'=>$client->id,'memory_type'=>'marketing_notes'],
            ['content'=>$data['content'],'source'=>$data['source']??'user','updated_by'=>$request->user()->id]
        );
        $this->audit($request,'client.memory.updated','client',$client->id);
        return response()->json(['data'=>['id'=>$memory->id,'content'=>$memory->content,'updated_at'=>$memory->updated_at]]);
    }

    private function findClient(Request $request,string $id): Client
    {
        return Client::where('workspace_id',$this->workspaceId($request))->where('id',$id)->firstOrFail();
    }

    private function parseMoney(?string $value): ?float
    {
        if(!$value)return null;$number=preg_replace('/[^0-9.]/','',$value);return $number!==''?(float)$number:null;
    }

    private function present(Client $client): array
    {
        return [
            'id'=>$client->id,'name'=>$client->name,'industry'=>$client->industry,'website'=>$client->website,'email'=>$client->email,'phone'=>$client->phone,
            'location'=>$client->location,'contactName'=>$client->contact_name,'description'=>$client->description,'audience'=>$client->audience,'goals'=>$client->goals,
            'competitors'=>$client->competitors,'budget'=>$client->monthly_budget!==null?(string)$client->monthly_budget:null,'monthly_budget'=>$client->monthly_budget,
            'services'=>$client->services??[],'status'=>$client->status,'notes'=>$client->notes,'aiAnalysis'=>$client->ai_profile,
            'projects'=>$client->projects_count??0,'createdAt'=>$client->created_at?->toISOString(),
            'initials'=>collect(preg_split('/\s+/',trim($client->name)))->take(2)->map(fn($part)=>mb_substr($part,0,1))->implode(''),
            'color'=>'lavender'
        ];
    }
}
