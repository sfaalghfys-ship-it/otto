<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasUuids;
    protected $fillable = ['workspace_id','client_id','title','type','status','progress','owner','due_date','notes','created_by'];
    protected function casts(): array { return ['due_date'=>'date','progress'=>'integer']; }
    public function workspace(): BelongsTo { return $this->belongsTo(Workspace::class); }
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function tasks(): HasMany { return $this->hasMany(Task::class); }
}
