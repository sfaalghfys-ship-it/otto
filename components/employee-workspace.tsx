'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock3, AlertTriangle, ListTodo, LogOut, RefreshCw, CalendarDays, FolderKanban, Upload, Send } from 'lucide-react';
import { ottoApi } from '@/lib/otto-api';
import type { AuthUser } from './app-shell';

type EmployeeTask = {
  id: string;
  project_id: string;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
  due_date?: string | null;
  completed_at?: string | null;
  submission_note?: string | null;
  submission_name?: string | null;
  reviewer_note?: string | null;
  submitted_at?: string | null;
  project?: { id: string; title: string } | null;
  client?: { id: string; name: string } | null;
};

type FilterKey = 'all' | 'new' | 'progress' | 'completed' | 'urgent';

const isCompleted = (status: string) => ['completed', 'done'].includes((status || '').toLowerCase());
const isProgress = (status: string) => ['in progress', 'in_progress', 'working'].includes((status || '').toLowerCase());
const isOverdue = (task: EmployeeTask) => !!task.due_date && !isCompleted(task.status) && new Date(`${String(task.due_date).slice(0, 10)}T23:59:59`) < new Date();
const isUrgent = (task: EmployeeTask) => ['urgent', 'high'].includes((task.priority || '').toLowerCase()) || isOverdue(task);

export function EmployeeWorkspace({ user, lang, onLanguageChange, onLogout }: { user: AuthUser; lang: 'ar' | 'en'; onLanguageChange: () => void; onLogout: () => void }) {
  const ar = lang === 'ar';
  const [tasks, setTasks] = useState<EmployeeTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [savingId, setSavingId] = useState('');
  const [submissionTask, setSubmissionTask] = useState<EmployeeTask | null>(null);
  const [submissionNote, setSubmissionNote] = useState('');
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const roleLabel: Record<string, string> = {
    marketing: ar ? 'مسوّق' : 'Marketing',
    designer: ar ? 'مصمم' : 'Designer',
    analyst: ar ? 'محلل' : 'Analyst',
  };

  const loadTasks = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const result = await ottoApi<{ data: EmployeeTask[] }>('/my/tasks');
      setTasks(result.data || []);
    } catch (err) {
      setError(err instanceof TypeError ? (ar ? 'تعذر الاتصال بخادم OTTO. تحققي من اتصال الإنترنت وإعدادات اتصال الواجهة بالخادم، ثم أعيدي المحاولة.' : 'Could not reach the OTTO server. Check the connection and try again.') : err instanceof Error ? err.message : (ar ? 'تعذر تحميل مهامك.' : 'Could not load your tasks.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [ar]);

  useEffect(() => { void loadTasks(); }, [loadTasks]);

  const counts = useMemo(() => ({
    all: tasks.length,
    new: tasks.filter(task => !isCompleted(task.status) && !isProgress(task.status)).length,
    progress: tasks.filter(task => isProgress(task.status)).length,
    completed: tasks.filter(task => isCompleted(task.status)).length,
    urgent: tasks.filter(task => !isCompleted(task.status) && isUrgent(task)).length,
  }), [tasks]);

  const visibleTasks = useMemo(() => tasks.filter(task => {
    if (filter === 'new') return !isCompleted(task.status) && !isProgress(task.status);
    if (filter === 'progress') return isProgress(task.status);
    if (filter === 'completed') return isCompleted(task.status);
    if (filter === 'urgent') return !isCompleted(task.status) && isUrgent(task);
    return true;
  }), [tasks, filter]);

  const updateStatus = async (task: EmployeeTask, status: string) => {
    setSavingId(task.id);
    setError('');
    try {
      const result = await ottoApi<{ data: EmployeeTask }>(`/projects/${task.project_id}/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setTasks(current => current.map(item => item.id === task.id ? { ...item, ...result.data } : item));
    } catch (err) {
      setError(err instanceof TypeError ? (ar ? 'انقطع الاتصال بالخادم أثناء تحديث المهمة. أعيدي المحاولة.' : 'Connection lost while updating the task. Please retry.') : err instanceof Error ? err.message : (ar ? 'تعذر تحديث حالة المهمة.' : 'Could not update task status.'));
    } finally {
      setSavingId('');
    }
  };

  const submitWork = async () => {
    if (!submissionTask || (!submissionFile && !submissionNote.trim())) return;
    const form = new FormData();
    if (submissionFile) form.append('file', submissionFile);
    form.append('submission_note', submissionNote);
    setSavingId(submissionTask.id);
    setError('');
    try {
      const result = await ottoApi<{ data: EmployeeTask }>(`/projects/${submissionTask.project_id}/tasks/${submissionTask.id}/submit`, { method: 'POST', body: form });
      setTasks(current => current.map(item => item.id === submissionTask.id ? { ...item, ...result.data } : item));
      setSubmissionTask(null); setSubmissionNote(''); setSubmissionFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : (ar ? 'تعذر إرسال العمل للمراجعة.' : 'Could not submit work for review.'));
    } finally { setSavingId(''); }
  };

  const filters: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: ar ? 'كل المهام' : 'All tasks', count: counts.all },
    { key: 'new', label: ar ? 'جديدة' : 'New', count: counts.new },
    { key: 'progress', label: ar ? 'قيد التنفيذ' : 'In progress', count: counts.progress },
    { key: 'completed', label: ar ? 'مكتملة' : 'Completed', count: counts.completed },
    { key: 'urgent', label: ar ? 'عاجلة / متأخرة' : 'Urgent / overdue', count: counts.urgent },
  ];

  return <div className="employee-workspace">
    <header className="employee-topbar">
      <div className="employee-brand"><span className="brand-mark">o<span>.</span></span><div><b>OTTO</b><small>{ar ? 'مساحة عمل الموظف' : 'EMPLOYEE WORKSPACE'}</small></div></div>
      <div className="employee-account"><span className="employee-avatar">{user.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span><span><b>{user.name}</b><small>{roleLabel[user.role] || user.role}</small></span><button className="btn btn-secondary employee-language" onClick={onLanguageChange}>{lang.toUpperCase()}</button><button className="btn btn-secondary" onClick={onLogout}><LogOut size={15}/>{ar ? 'تسجيل الخروج' : 'Sign out'}</button></div>
    </header>

    <main className="employee-main">
      <div className="employee-welcome"><div><div className="eyebrow">OTTO · MY WORK</div><h1>{ar ? `أهلًا ${user.name}` : `Welcome, ${user.name}`}</h1><p>{ar ? 'هنا تتابع المهام التي أسندها لك المدير وتحدّث تقدمها.' : 'Track the tasks assigned to you and keep their progress up to date.'}</p></div><button className="btn btn-secondary" onClick={() => void loadTasks(true)} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'employee-spin' : ''}/>{ar ? 'تحديث المهام' : 'Refresh tasks'}</button></div>

      <section className="employee-stats">
        <div className="employee-stat"><span><ListTodo size={18}/></span><small>{ar ? 'إجمالي المهام' : 'Assigned tasks'}</small><b>{counts.all}</b></div>
        <div className="employee-stat"><span><Clock3 size={18}/></span><small>{ar ? 'جديدة' : 'New'}</small><b>{counts.new}</b></div>
        <div className="employee-stat"><span><RefreshCw size={18}/></span><small>{ar ? 'قيد التنفيذ' : 'In progress'}</small><b>{counts.progress}</b></div>
        <div className="employee-stat"><span><CheckCircle2 size={18}/></span><small>{ar ? 'مكتملة' : 'Completed'}</small><b>{counts.completed}</b></div>
        <div className="employee-stat urgent"><span><AlertTriangle size={18}/></span><small>{ar ? 'عاجلة أو متأخرة' : 'Urgent / overdue'}</small><b>{counts.urgent}</b></div>
      </section>

      <section className="employee-task-panel">
        <div className="employee-task-head"><div><h2>{ar ? 'المهام المسندة إليك' : 'Tasks assigned to you'}</h2><p>{ar ? 'لا تظهر هنا إلا المهام المرتبطة بحسابك.' : 'Only tasks assigned to your account appear here.'}</p></div><span className="count-chip">{visibleTasks.length}</span></div>
        <div className="employee-filters">{filters.map(item => <button key={item.key} className={filter === item.key ? 'selected' : ''} onClick={() => setFilter(item.key)}>{item.label}<b>{item.count}</b></button>)}</div>
        {error && <div className="employee-error" role="alert">{error}</div>}
        {loading ? <div className="employee-empty">{ar ? 'جارٍ تحميل المهام...' : 'Loading your tasks…'}</div> : visibleTasks.length ? <div className="employee-task-list">{visibleTasks.map(task => {
          const overdue = isOverdue(task);
          const statusValue = task.status === 'Review' ? 'Review' : isCompleted(task.status) ? 'Completed' : isProgress(task.status) ? 'In progress' : 'Planning';
          return <article className="employee-task-card" key={task.id}>
            <div className="employee-task-icon"><FolderKanban size={18}/></div>
            <div className="employee-task-content"><div className="employee-task-title"><h3>{task.title}</h3>{isUrgent(task) && !isCompleted(task.status) && <span className={`employee-priority ${overdue ? 'overdue' : ''}`}>{overdue ? (ar ? 'متأخرة' : 'Overdue') : (ar ? 'عاجلة' : 'Urgent')}</span>}</div>
              <p>{task.description || (ar ? 'لا يوجد وصف إضافي للمهمة.' : 'No additional description.')}</p>
              <div className="employee-task-meta"><span>{task.project?.title || (ar ? 'مشروع' : 'Project')}</span>{task.client?.name && <span>{task.client.name}</span>}{task.due_date && <span><CalendarDays size={13}/>{new Date(`${String(task.due_date).slice(0, 10)}T00:00:00`).toLocaleDateString(ar ? 'ar-SA' : 'en-US')}</span>}<span className={`employee-priority priority-${(task.priority || 'normal').toLowerCase()}`}>{ar ? ({ low: 'منخفضة', normal: 'عادية', high: 'عالية', urgent: 'عاجلة' } as Record<string, string>)[(task.priority || 'normal').toLowerCase()] : task.priority}</span></div>
            </div>
            <div className="employee-task-status"><label><small>{ar ? 'حالة المهمة' : 'Task status'}</small><select value={statusValue} disabled={savingId === task.id} onChange={event => void updateStatus(task, event.target.value)}><option value="Planning">{ar ? 'جديدة' : 'New'}</option><option value="In progress">{ar ? 'قيد التنفيذ' : 'In progress'}</option><option value="Review" disabled>{ar ? 'بانتظار المراجعة' : 'Pending review'}</option><option value="Completed" disabled>{ar ? 'مكتملة بعد الاعتماد' : 'Completed after approval'}</option></select></label>{task.status === 'Review' ? <div className="employee-submission-state">{ar ? 'تم إرسال العمل وينتظر اعتماد المدير' : 'Submitted and waiting for manager approval'}{task.submission_name && <small>{task.submission_name}</small>}</div> : task.status !== 'Completed' ? <button className="btn btn-primary" onClick={() => { setSubmissionTask(task); setSubmissionNote(''); setSubmissionFile(null); }} disabled={savingId === task.id}><Upload size={14}/>{ar ? 'تسليم العمل' : 'Submit work'}</button> : <div className="employee-submission-state">{ar ? 'تم اعتماد العمل' : 'Work approved'}</div>}{task.reviewer_note && <small className="employee-review-note">{ar ? 'ملاحظة المدير: ' : 'Manager note: '}{task.reviewer_note}</small>}</div>
          </article>;
        })}</div> : <div className="employee-empty"><span><ListTodo size={25}/></span><b>{ar ? (filter === 'all' ? 'ما عندك مهام مسندة حتى الآن' : 'لا توجد مهام في هذا التصنيف') : (filter === 'all' ? 'No tasks assigned yet' : 'No tasks in this category')}</b><p>{ar ? 'عندما يسند لك المدير مهمة، ستظهر هنا تلقائيًا.' : 'Tasks assigned by your manager will appear here automatically.'}</p></div>}
      </section>
      {submissionTask && <div className="employee-submit-overlay"><div className="employee-submit-modal"><h2>{ar ? 'تسليم العمل للمراجعة' : 'Submit work for review'}</h2><p>{submissionTask.title}</p><label>{ar ? 'ملاحظات التسليم' : 'Submission note'}<textarea value={submissionNote} onChange={event => setSubmissionNote(event.target.value)} /></label><label className="employee-file-input"><Upload size={16}/>{ar ? 'إرفاق ملف' : 'Attach file'}<input type="file" onChange={event => setSubmissionFile(event.target.files?.[0] || null)} /></label>{submissionFile && <small>{submissionFile.name}</small>}<div><button className="btn btn-secondary" onClick={() => setSubmissionTask(null)}>{ar ? 'إلغاء' : 'Cancel'}</button><button className="btn btn-primary" onClick={() => void submitWork()} disabled={savingId === submissionTask.id || (!submissionFile && !submissionNote.trim())}><Send size={14}/>{ar ? 'إرسال للمراجعة' : 'Send for review'}</button></div></div></div>}
    </main>
  </div>;
}
