<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Workspace extends Model
{
    use HasUuids;
    protected $fillable = ['name','slug','timezone','currency','settings'];
    protected $casts = ['settings'=>'array'];
    public function users(): BelongsToMany { return $this->belongsToMany(User::class, 'workspace_user')->withPivot('role','client_id')->withTimestamps(); }
    public function clients(): HasMany { return $this->hasMany(Client::class); }
    public function projects(): HasMany { return $this->hasMany(Project::class); }
}
