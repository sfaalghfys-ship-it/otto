<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    use HasUuids;
    protected $fillable = ['workspace_id','name','industry','website','email','phone','location','contact_name','description','audience','goals','competitors','monthly_budget','services','status','notes','ai_profile','created_by'];
    protected function casts(): array { return ['services'=>'array','ai_profile'=>'array','monthly_budget'=>'decimal:2']; }
    public function workspace(): BelongsTo { return $this->belongsTo(Workspace::class); }
    public function memories(): HasMany { return $this->hasMany(ClientMemory::class); }
    public function projects(): HasMany { return $this->hasMany(Project::class); }
    public function conversations(): HasMany { return $this->hasMany(AiConversation::class); }
    public function assets(): HasMany { return $this->hasMany(Asset::class); }
}
