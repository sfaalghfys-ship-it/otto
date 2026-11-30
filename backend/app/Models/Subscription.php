<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    use HasUuids;
    protected $fillable=['workspace_id','plan','status','billing_provider','external_reference','starts_at','ends_at','limits'];
    protected function casts():array{return ['starts_at'=>'datetime','ends_at'=>'datetime','limits'=>'array'];}
}
