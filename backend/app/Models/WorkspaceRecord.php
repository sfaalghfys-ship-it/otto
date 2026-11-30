<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkspaceRecord extends Model
{
    use HasUuids;
    protected $fillable = ['workspace_id','client_id','module','title','status','owner','due_date','notes','amount','payload','created_by'];
    protected function casts(): array { return ['due_date'=>'date','amount'=>'decimal:2','payload'=>'array']; }
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
}
