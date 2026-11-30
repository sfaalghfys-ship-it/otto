<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContentApproval extends Model
{
    use HasUuids;

    protected $fillable = ['workspace_id','client_id','workspace_record_id','title','request_note','requested_by','reviewer_id','reviewer_note','status','due_at','responded_at'];
    protected function casts(): array { return ['due_at'=>'datetime','responded_at'=>'datetime']; }
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function requester(): BelongsTo { return $this->belongsTo(User::class,'requested_by'); }
    public function reviewer(): BelongsTo { return $this->belongsTo(User::class,'reviewer_id'); }
    public function record(): BelongsTo { return $this->belongsTo(WorkspaceRecord::class,'workspace_record_id'); }
}
