<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClientMemory extends Model
{
    use HasUuids;
    protected $fillable = ['workspace_id','client_id','memory_type','content','source','updated_by'];
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
}
