<?php

namespace App\Http\Controllers\Api;

use App\Models\Asset;
use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AssetController extends ApiController
{
    public function index(Request $request)
    {
        $q=Asset::where('workspace_id',$this->workspaceId($request));
        if($request->filled('client_id'))$q->where('client_id',$request->input('client_id'));
        return response()->json(['data'=>$q->latest()->get()->map(fn($a)=>$this->present($a))]);
    }
    public function store(Request $request)
    {
        $data=$request->validate(['file'=>'required|file|max:51200|mimes:jpg,jpeg,png,webp,gif,mp4,mov,webm,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip','client_id'=>'nullable|uuid','category'=>'nullable|string|max:80']);
        if(!empty($data['client_id']))Client::where('workspace_id',$this->workspaceId($request))->where('id',$data['client_id'])->firstOrFail();
        $file=$request->file('file');$path=$file->store('otto/'.$this->workspaceId($request).'/'.($data['client_id']??'general'),'local');
        $asset=Asset::create(['workspace_id'=>$this->workspaceId($request),'client_id'=>$data['client_id']??null,'disk'=>'local','path'=>$path,'original_name'=>$file->getClientOriginalName(),'mime_type'=>$file->getMimeType(),'size_bytes'=>$file->getSize(),'category'=>$data['category']??'general','uploaded_by'=>$request->user()->id]);
        $this->audit($request,'asset.uploaded','asset',$asset->id);
        return response()->json(['data'=>$this->present($asset)],201);
    }
    public function download(Request $request,string $asset)
    {
        $asset=Asset::where('workspace_id',$this->workspaceId($request))->where('id',$asset)->firstOrFail();
        abort_unless(Storage::disk($asset->disk)->exists($asset->path),404);
        return Storage::disk($asset->disk)->download($asset->path,$asset->original_name,['Content-Type'=>$asset->mime_type??'application/octet-stream']);
    }
    public function destroy(Request $request,string $asset)
    {
        $asset=Asset::where('workspace_id',$this->workspaceId($request))->where('id',$asset)->firstOrFail();
        Storage::disk($asset->disk)->delete($asset->path);$id=$asset->id;$asset->delete();$this->audit($request,'asset.deleted','asset',$id);
        return response()->json(['message'=>'تم حذف الملف.']);
    }
    private function present(Asset $a):array{return ['id'=>$a->id,'client_id'=>$a->client_id,'name'=>$a->original_name,'mime_type'=>$a->mime_type,'size_bytes'=>$a->size_bytes,'category'=>$a->category,'download_url'=>'/files/'.$a->id.'/download','created_at'=>$a->created_at?->toISOString()];}
}
