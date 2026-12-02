<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    use HasUuids;

    protected $fillable = [
        'workspace_id',
        'project_id',
        'client_id',
        'title',
        'description',
        'status',
        'priority',
        'assignee',
        'assignee_id',
        'due_date',
        'completed_at',
        'submission_note',
        'submission_disk',
        'submission_path',
        'submission_name',
        'submission_mime',
        'submission_size',
        'submitted_at',
        'reviewer_id',
        'reviewer_note',
        'reviewed_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return ['due_date' => 'date', 'completed_at' => 'datetime'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function assigneeUser(): BelongsTo { return $this->belongsTo(User::class, 'assignee_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
}
