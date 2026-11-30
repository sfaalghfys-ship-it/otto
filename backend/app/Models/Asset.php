<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Asset extends Model
{
    use HasUuids;
    protected $fillable = ['workspace_id','client_id','disk','path','original_name','mime_type','size_bytes','category','uploaded_by'];
    protected function casts(): array { return ['size_bytes'=>'integer']; }
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
}
