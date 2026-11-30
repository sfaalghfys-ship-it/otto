<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AiConversation extends Model
{
    use HasUuids;
    protected $fillable = ['workspace_id','client_id','user_id','title','agent','status','last_message_at'];
    protected function casts(): array { return ['last_message_at'=>'datetime']; }
    public function messages(): HasMany { return $this->hasMany(AiMessage::class, 'conversation_id'); }
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
