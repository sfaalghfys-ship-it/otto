<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AiUsageLog extends Model
{
    protected $fillable = ['workspace_id','client_id','conversation_id','user_id','provider','model','agent','input_tokens','output_tokens','total_tokens','estimated_cost','status'];
    protected function casts(): array { return ['estimated_cost'=>'decimal:8','input_tokens'=>'integer','output_tokens'=>'integer','total_tokens'=>'integer']; }
}
