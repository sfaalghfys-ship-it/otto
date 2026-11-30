<?php

namespace App\Http\Controllers\Api;

use App\Models\Subscription;
use Illuminate\Http\Request;

class SubscriptionController extends ApiController
{
    public function show(Request $request)
    {
        $subscription=Subscription::where('workspace_id',$this->workspaceId($request))->latest()->first();
        return response()->json(['data'=>$subscription]);
    }
}
