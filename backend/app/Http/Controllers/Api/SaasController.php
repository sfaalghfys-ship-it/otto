<?php

namespace App\Http\Controllers\Api;

use App\Models\AuditLog;
use App\Models\Subscription;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class SaasController extends ApiController
{
    public function plans()
    {
        return response()->json(['data'=>[
            ['id'=>'starter','name'=>'Starter','currency'=>'SAR','monthly_price'=>149,'limits'=>['members'=>2,'clients'=>10,'monthly_ai_tokens'=>20000,'storage_mb'=>1024]],
            ['id'=>'growth','name'=>'Growth','currency'=>'SAR','monthly_price'=>399,'limits'=>['members'=>5,'clients'=>50,'monthly_ai_tokens'=>100000,'storage_mb'=>5120]],
            ['id'=>'business','name'=>'Business','currency'=>'SAR','monthly_price'=>null,'limits'=>['members'=>25,'clients'=>null,'monthly_ai_tokens'=>500000,'storage_mb'=>51200]],
        ],'checkout_enabled'=>false,'note'=>'الأسعار المعروضة تعريفية حتى يتم اعتمادها وربط مزود دفع.']);
    }

    public function register(Request $request)
    {
        abort_unless((bool)config('services.otto.public_signup',false), 403, 'التسجيل العام متوقف حتى تفعيل إعداداته والتحقق من البريد الإلكتروني.');
        $data=$request->validate([
            'workspace_name'=>'required|string|max:150',
            'name'=>'required|string|max:150',
            'email'=>'required|email|max:190|unique:users,email',
            'password'=>['required','confirmed',Password::min(10)->letters()->numbers()],
            'plan'=>'nullable|in:starter,growth,business',
            'accept_terms'=>'accepted',
        ]);

        $result=DB::transaction(function () use ($data,$request) {
            $slug=Str::slug($data['workspace_name']) ?: 'workspace';
            $base=$slug;$counter=2;
            while(Workspace::where('slug',$slug)->exists()){$slug=$base.'-'.$counter++;}
            $workspace=Workspace::create(['name'=>$data['workspace_name'],'slug'=>$slug,'timezone'=>'Asia/Riyadh','currency'=>'SAR','settings'=>['locale'=>'ar','theme'=>'mixed']]);
            $user=User::create(['name'=>$data['name'],'email'=>$data['email'],'password'=>Hash::make($data['password']),'role'=>'owner','current_workspace_id'=>$workspace->id,'is_active'=>true]);
            $workspace->users()->attach($user->id,['role'=>'owner','client_id'=>null]);
            $plan=$data['plan']??'starter';
            $limits=match($plan){'growth'=>['members'=>5,'clients'=>50,'monthly_ai_tokens'=>100000,'storage_mb'=>5120],'business'=>['members'=>25,'clients'=>null,'monthly_ai_tokens'=>500000,'storage_mb'=>51200],default=>['members'=>2,'clients'=>10,'monthly_ai_tokens'=>20000,'storage_mb'=>1024]};
            Subscription::create(['workspace_id'=>$workspace->id,'plan'=>$plan,'status'=>'trial','limits'=>$limits,'starts_at'=>now()]);
            AuditLog::create(['workspace_id'=>$workspace->id,'user_id'=>$user->id,'action'=>'saas.workspace.registered','entity_type'=>'workspace','entity_id'=>$workspace->id,'metadata'=>['plan'=>$plan],'ip_address'=>$request->ip()]);
            return [$workspace,$user];
        });

        [$workspace,$user]=$result;
        $token=$user->createToken('otto-saas-signup',['*'],now()->addDays(30))->plainTextToken;
        return response()->json(['token'=>$token,'user'=>['id'=>$user->id,'name'=>$user->name,'email'=>$user->email,'role'=>'owner'],'workspace'=>['id'=>$workspace->id,'name'=>$workspace->name,'slug'=>$workspace->slug]],201);
    }
}
