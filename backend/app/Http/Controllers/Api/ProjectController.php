<?php

namespace App\Http\Controllers\Api;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProjectController extends ApiController
{
    public function index(Request $request)
    {
        $this->requireManager($request);
        $rows = Project::where('workspace_id', $this->workspaceId($request))
            ->with('client:id,name')
            ->withCount('tasks')
            ->latest()
            ->get();

        return response()->json(['data' => $rows->map(fn ($p) => $this->present($p))]);
    }

    public function store(Request $request)
    {
        $this->requireManager($request);
        $data = $request->validate([
            'title' => 'required|string|max:190',
            'client_id' => 'nullable|uuid',
            'client' => 'nullable|string|max:190',
            'type' => 'nullable|string|max:100',
            'status' => 'nullable|string|max:60',
            'progress' => 'nullable|integer|min:0|max:100',
            'owner' => 'nullable|string|max:190',
            'due' => 'nullable|date',
            'due_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $clientId = $data['client_id'] ?? null;
        if (!$clientId && isset($data['client'])) {
            $clientId = \App\Models\Client::where('workspace_id', $this->workspaceId($request))
                ->where('name', $data['client'])->value('id');
        }
        if ($clientId && !\App\Models\Client::where('workspace_id', $this->workspaceId($request))->where('id', $clientId)->exists()) {
            return response()->json(['error' => 'العميل المحدد غير موجود في مساحة العمل.'], 422);
        }

        $project = Project::create([
            'workspace_id' => $this->workspaceId($request),
            'client_id' => $clientId,
            'title' => $data['title'],
            'type' => $data['type'] ?? null,
            'status' => $data['status'] ?? 'Planning',
            'progress' => $data['progress'] ?? 0,
            'owner' => $data['owner'] ?? null,
            'due_date' => $data['due_date'] ?? $data['due'] ?? null,
            'notes' => $data['notes'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        $this->audit($request, 'project.created', 'project', $project->id);
        return response()->json(['data' => $this->present($project->load('client')->loadCount('tasks'))], 201);
    }

    public function show(Request $request, string $project)
    {
        $this->requireManager($request);
        $row = $this->find($request, $project);
        $tasks = $this->taskQueryForUser($request, $row)->get();
        return response()->json([
            'data' => $this->present($row->load('client')->loadCount('tasks')),
            'tasks' => $tasks,
        ]);
    }

    public function update(Request $request, string $project)
    {
        $this->requireManager($request);
        $row = $this->find($request, $project);
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:190',
            'client_id' => 'nullable|uuid',
            'client' => 'nullable|string|max:190',
            'type' => 'nullable|string|max:100',
            'status' => 'nullable|string|max:60',
            'progress' => 'nullable|integer|min:0|max:100',
            'owner' => 'nullable|string|max:190',
            'due' => 'nullable|date',
            'due_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        if (array_key_exists('client', $data) && !array_key_exists('client_id', $data)) {
            $data['client_id'] = $data['client'] !== ''
                ? \App\Models\Client::where('workspace_id', $this->workspaceId($request))->where('name', $data['client'])->value('id')
                : null;
        }
        unset($data['client']);
        if (array_key_exists('client_id', $data) && $data['client_id'] !== null) {
            \App\Models\Client::where('workspace_id', $this->workspaceId($request))->where('id', $data['client_id'])->firstOrFail();
        }
        if (isset($data['due'])) {
            $data['due_date'] = $data['due'];
            unset($data['due']);
        }

        $row->update($data);
        $this->audit($request, 'project.updated', 'project', $row->id);
        return response()->json(['data' => $this->present($row->fresh()->load('client')->loadCount('tasks'))]);
    }

    public function destroy(Request $request, string $project)
    {
        $this->requireManager($request);
        $row = $this->find($request, $project);
        $id = $row->id;
        $row->delete();
        $this->audit($request, 'project.deleted', 'project', $id);
        return response()->json(['message' => 'تم حذف المشروع.']);
    }

    public function tasks(Request $request, string $project)
    {
        $row = $this->find($request, $project);
        return response()->json(['data' => $this->taskQueryForUser($request, $row)->get()]);
    }

    public function createTask(Request $request, string $project)
    {
        $this->requireManager($request);
        $projectRow = $this->find($request, $project);
        $data = $request->validate([
            'title' => 'required|string|max:190',
            'description' => 'nullable|string',
            'status' => 'nullable|in:Planning,In progress,Completed,Review',
            'priority' => 'nullable|in:Low,Normal,High,Urgent',
            'assignee_id' => 'nullable|integer|exists:users,id',
            'due_date' => 'nullable|date',
        ]);

        $assignee = null;
        if (!empty($data['assignee_id'])) {
            $assignee = $this->findAssignableMember($request, (int) $data['assignee_id']);
            if (!$assignee) {
                return response()->json(['error' => 'الموظف المحدد غير نشط أو لا ينتمي إلى مساحة العمل.'], 422);
            }
        }

        $task = $projectRow->tasks()->create([
            'workspace_id' => $projectRow->workspace_id,
            'client_id' => $projectRow->client_id,
            'created_by' => $request->user()->id,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'status' => $data['status'] ?? 'Planning',
            'priority' => $data['priority'] ?? 'Normal',
            'assignee_id' => $assignee?->id,
            'assignee' => $assignee?->name,
            'due_date' => $data['due_date'] ?? null,
        ]);

        $this->audit($request, 'task.created', 'task', $task->id, ['assignee_id' => $task->assignee_id]);
        return response()->json(['data' => $task->load('assigneeUser:id,name,email')], 201);
    }

    public function submitTask(Request $request, string $project, string $task)
    {
        $projectRow = $this->find($request, $project);
        $row = Task::where('workspace_id', $this->workspaceId($request))->where('project_id', $projectRow->id)->where('id', $task)->firstOrFail();
        abort_unless((int) $row->assignee_id === (int) $request->user()->id, 403, 'هذه المهمة غير مسندة إلى حسابك.');
        abort_if($row->status === 'Completed', 422, 'المهمة معتمدة ومكتملة بالفعل.');
        $data = $request->validate([
            'submission_note' => 'nullable|string|max:5000',
            'file' => 'nullable|file|max:51200|mimes:jpg,jpeg,png,webp,gif,mp4,mov,webm,pdf,doc,docx,xls,xlsx,ppt,pptx,txt,csv,zip',
        ]);
        abort_unless($request->hasFile('file') || !empty($data['submission_note']), 422, 'أرفق ملفًا أو أضف ملاحظة قبل إرسال العمل للمراجعة.');
        $disk = config('filesystems.default');
        $file = $request->file('file');
        $path = $file?->store('otto/'.$this->workspaceId($request).'/tasks/'.$row->id, $disk);
        if ($file && !$path) {
            return response()->json(['error' => 'تعذر حفظ الملف المرفق.'], 500);
        }
        $row->forceFill([
            'status' => 'Review',
            'submission_note' => $data['submission_note'] ?? null,
            'submission_disk' => $file ? $disk : null,
            'submission_path' => $path,
            'submission_name' => $file?->getClientOriginalName(),
            'submission_mime' => $file?->getMimeType(),
            'submission_size' => $file?->getSize(),
            'submitted_at' => now(),
            'reviewer_id' => null,
            'reviewer_note' => null,
            'reviewed_at' => null,
        ])->save();
        $this->audit($request, 'task.submitted_for_review', 'task', $row->id);
        return response()->json(['data' => $row->fresh()->load('assigneeUser:id,name,email')]);
    }

    public function reviewTask(Request $request, string $project, string $task)
    {
        $this->requireManager($request);
        $projectRow = $this->find($request, $project);
        $row = Task::where('workspace_id', $this->workspaceId($request))->where('project_id', $projectRow->id)->where('id', $task)->firstOrFail();
        abort_unless($row->status === 'Review', 422, 'المهمة ليست بانتظار المراجعة.');
        $data = $request->validate([
            'decision' => 'required|in:approved,changes_requested,rejected',
            'reviewer_note' => 'nullable|string|max:5000',
        ]);
        if ($data['decision'] === 'changes_requested') {
            abort_if(empty($data['reviewer_note']), 422, 'يرجى كتابة الملاحظات المطلوبة قبل إعادة المهمة للموظف.');
        }
        $row->forceFill([
            'status' => $data['decision'] === 'approved' ? 'Completed' : 'In progress',
            'completed_at' => $data['decision'] === 'approved' ? now() : null,
            'reviewer_id' => $request->user()->id,
            'reviewer_note' => $data['reviewer_note'] ?? null,
            'reviewed_at' => now(),
        ])->save();
        $this->audit($request, 'task.reviewed', 'task', $row->id, ['decision' => $data['decision']]);
        return response()->json(['data' => $row->fresh()->load('assigneeUser:id,name,email')]);
    }

    public function taskSubmissionDownload(Request $request, string $project, string $task)
    {
        $projectRow = $this->find($request, $project);
        $row = Task::where('workspace_id', $this->workspaceId($request))->where('project_id', $projectRow->id)->where('id', $task)->firstOrFail();
        abort_unless($this->isManager($request) || (int) $row->assignee_id === (int) $request->user()->id, 403);
        abort_unless($row->submission_disk && $row->submission_path, 404);
        $storage = \Illuminate\Support\Facades\Storage::disk($row->submission_disk);
        abort_unless($storage->exists($row->submission_path), 404);
        return $storage->download($row->submission_path, $row->submission_name ?: basename($row->submission_path), ['Content-Type' => $row->submission_mime ?: 'application/octet-stream']);
    }

    public function updateTask(Request $request, string $project, string $task)
    {
        $projectRow = $this->find($request, $project);
        $row = Task::where('workspace_id', $this->workspaceId($request))
            ->where('project_id', $projectRow->id)
            ->where('id', $task)
            ->firstOrFail();

        if ($this->isManager($request)) {
            $data = $request->validate([
                'title' => 'sometimes|required|string|max:190',
                'description' => 'sometimes|nullable|string',
                'status' => 'sometimes|required|in:Planning,In progress,Completed,Review',
                'priority' => 'sometimes|nullable|in:Low,Normal,High,Urgent',
                'assignee_id' => 'sometimes|nullable|integer|exists:users,id',
                'due_date' => 'sometimes|nullable|date',
            ]);
            if (array_key_exists('assignee_id', $data)) {
                $assignee = null;
                if ($data['assignee_id'] !== null) {
                    $assignee = $this->findAssignableMember($request, (int) $data['assignee_id']);
                    if (!$assignee) {
                        return response()->json(['error' => 'الموظف المحدد غير نشط أو لا ينتمي إلى مساحة العمل.'], 422);
                    }
                }
                $data['assignee'] = $assignee?->name;
            }
        } else {
            abort_unless((int) $row->assignee_id === (int) $request->user()->id, 403, 'هذه المهمة غير مسندة إلى حسابك.');
            $data = $request->validate([
                'status' => 'required|in:Planning,In progress',
            ]);
            abort_if($row->status === 'Review', 422, 'تم تسليم المهمة وهي بانتظار مراجعة المدير.');
            abort_if($row->status === 'Completed', 422, 'المهمة مكتملة ومعتمدة بالفعل.');
        }

        if ($this->isManager($request) && isset($data['status'])) {
            abort_if($data['status'] === 'Completed' && $row->status !== 'Review', 422, 'لا يمكن إكمال المهمة إلا بعد اعتماد التسليم.');
            $data['completed_at'] = $data['status'] === 'Completed' ? ($row->completed_at ?? now()) : null;
        }
        $row->update($data);
        $this->audit($request, 'task.updated', 'task', $row->id, ['status' => $row->status]);
        return response()->json(['data' => $row->fresh()->load('assigneeUser:id,name,email')]);
    }

    public function destroyTask(Request $request, string $project, string $task)
    {
        $this->requireManager($request);
        $projectRow = $this->find($request, $project);
        $row = Task::where('workspace_id', $this->workspaceId($request))
            ->where('project_id', $projectRow->id)
            ->where('id', $task)
            ->firstOrFail();
        $id = $row->id;
        $row->delete();
        $this->audit($request, 'task.deleted', 'task', $id);
        return response()->json(['message' => 'تم حذف المهمة.']);
    }

    public function myTasks(Request $request)
    {
        $user = $request->user();
        $workspaceId = $user->current_workspace_id;

        if (!$workspaceId || !$user->workspaces()->where('workspaces.id', $workspaceId)->exists()) {
            $workspaceId = $user->workspaces()->value('workspaces.id');
        }

        if (!$workspaceId) {
            return response()->json(['data' => []]);
        }

        $rows = Task::where('workspace_id', $workspaceId)
            ->where('assignee_id', $user->id)
            ->with(['project:id,title', 'client:id,name', 'creator:id,name'])
            ->latest()
            ->get();

        return response()->json(['data' => $rows]);
    }

    private function taskQueryForUser(Request $request, Project $project)
    {
        $query = $project->tasks()->with(['assigneeUser:id,name,email'])->latest();
        if (!$this->isManager($request)) {
            $query->where('assignee_id', $request->user()->id);
        }
        return $query;
    }

    private function isManager(Request $request): bool
    {
        $role = DB::table('workspace_user')
            ->where('workspace_id', $this->workspaceId($request))
            ->where('user_id', $request->user()->id)
            ->value('role');
        return in_array($role, ['owner', 'admin', 'manager'], true);
    }

    private function requireManager(Request $request): void
    {
        abort_unless($this->isManager($request), 403, 'هذه العملية متاحة للمدير فقط.');
    }

    private function findAssignableMember(Request $request, int $userId): ?User
    {
        $role = DB::table('workspace_user')
            ->where('workspace_id', $this->workspaceId($request))
            ->where('user_id', $userId)
            ->value('role');

        if (!in_array($role, ['marketing', 'designer', 'analyst'], true)) {
            return null;
        }

        return User::where('id', $userId)->where('is_active', true)->first();
    }

    private function find(Request $request, string $id): Project
    {
        return Project::where('workspace_id', $this->workspaceId($request))->where('id', $id)->firstOrFail();
    }

    private function present(Project $project): array
    {
        return [
            'id' => $project->id,
            'title' => $project->title,
            'client' => $project->client?->name ?? '',
            'client_id' => $project->client_id,
            'type' => $project->type,
            'status' => $project->status,
            'progress' => $project->progress,
            'owner' => $project->owner,
            'due' => $project->due_date?->format('Y-m-d') ?? '',
            'notes' => $project->notes,
            'tasks' => $project->tasks_count ?? 0,
            'createdAt' => $project->created_at?->toISOString(),
        ];
    }
}
