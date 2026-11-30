"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, BriefcaseBusiness, CheckCircle2, ChevronDown,
  CircleDashed, ClipboardList, FolderKanban, LayoutDashboard, Plus, Search,
  Settings2, Sparkles, Users, X, Clock3, MoreHorizontal, Menu
} from "lucide-react";

type Client = { id: number; name: string; industry: string; status: string; contact: string };
type Project = { id: number; name: string; client: string; status: string; progress: number; due: string };
type Task = { id: number; title: string; project: string; assignee: string; status: string; due: string; priority: string };
type Section = "overview" | "clients" | "projects" | "tasks" | "team";

const seedClients: Client[] = [
  { id: 1, name: "نماء ريزيدنس", industry: "التطوير العقاري", status: "نشط", contact: "مها العتيبي" },
  { id: 2, name: "سيرين الطبية", industry: "الرعاية الصحية", status: "نشط", contact: "نورة السالم" },
  { id: 3, name: "مقهى مِسك", industry: "الأغذية والمشروبات", status: "تحت الإعداد", contact: "خالد الحربي" },
];
const seedProjects: Project[] = [
  { id: 1, name: "حملة الوعي – الربع الرابع", client: "نماء ريزيدنس", status: "قيد التنفيذ", progress: 72, due: "2026-12-08" },
  { id: 2, name: "خطة محتوى نوفمبر", client: "سيرين الطبية", status: "مراجعة", progress: 90, due: "2026-12-03" },
  { id: 3, name: "إطلاق الهوية الشتوية", client: "مقهى مِسك", status: "تخطيط", progress: 25, due: "2026-12-15" },
];
const seedTasks: Task[] = [
  { id: 1, title: "تصميم منشورات إنستغرام", project: "حملة الوعي – الربع الرابع", assignee: "منى عبدالرحمن", status: "قيد التنفيذ", due: "2026-12-02", priority: "عالية" },
  { id: 2, title: "كتابة محتوى سناب شات", project: "حملة الوعي – الربع الرابع", assignee: "عبدالعزيز علي", status: "جديدة", due: "2026-12-04", priority: "متوسطة" },
  { id: 3, title: "مراجعة التقويم التحريري", project: "خطة محتوى نوفمبر", assignee: "منى عبدالرحمن", status: "مراجعة", due: "2026-12-01", priority: "عالية" },
  { id: 4, title: "تجهيز لوحة الإلهام", project: "إطلاق الهوية الشتوية", assignee: "سارة محمد", status: "مكتملة", due: "2026-11-29", priority: "منخفضة" },
];
const seedTeam = ["صفاء الغفيص", "منى عبدالرحمن", "عبدالعزيز علي", "سارة محمد"];

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = window.localStorage.getItem("otto-demo-" + key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}

export function DemoWorkspace() {
  const [section, setSection] = useState<Section>("overview");
  const [clients, setClients] = useState<Client[]>(seedClients);
  const [projects, setProjects] = useState<Project[]>(seedProjects);
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [team, setTeam] = useState<string[]>(seedTeam);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"client" | "project" | "task" | "member">("task");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ title: "", client: "", project: "", assignee: "", due: "", industry: "خدمات تسويقية", priority: "متوسطة" });

  useEffect(() => {
    setClients(readStore("clients", seedClients));
    setProjects(readStore("projects", seedProjects));
    setTasks(readStore("tasks", seedTasks));
    setTeam(readStore("team", seedTeam));
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) window.localStorage.setItem("otto-demo-clients", JSON.stringify(clients)); }, [clients, loaded]);
  useEffect(() => { if (loaded) window.localStorage.setItem("otto-demo-projects", JSON.stringify(projects)); }, [projects, loaded]);
  useEffect(() => { if (loaded) window.localStorage.setItem("otto-demo-tasks", JSON.stringify(tasks)); }, [tasks, loaded]);
  useEffect(() => { if (loaded) window.localStorage.setItem("otto-demo-team", JSON.stringify(team)); }, [team, loaded]);

  const allTasks = tasks.length;
  const completed = tasks.filter(t => t.status === "مكتملة").length;
  const filteredClients = useMemo(() => clients.filter(c => (c.name + c.industry).toLowerCase().includes(query.toLowerCase())), [clients, query]);
  const filteredProjects = useMemo(() => projects.filter(p => (p.name + p.client).toLowerCase().includes(query.toLowerCase())), [projects, query]);
  const filteredTasks = useMemo(() => tasks.filter(t => (t.title + t.project + t.assignee).toLowerCase().includes(query.toLowerCase())), [tasks, query]);

  const openModal = (type: typeof modalType) => {
    setModalType(type);
    setForm({ title: "", client: clients[0]?.name || "", project: projects[0]?.name || "", assignee: team[0] || "", due: "", industry: "خدمات تسويقية", priority: "متوسطة" });
    setShowModal(true);
  };
  const submit = () => {
    const id = Date.now();
    if (modalType === "client" && form.title.trim()) setClients(v => [...v, { id, name: form.title.trim(), industry: form.industry, status: "نشط", contact: "—" }]);
    if (modalType === "project" && form.title.trim()) setProjects(v => [...v, { id, name: form.title.trim(), client: form.client, status: "تخطيط", progress: 0, due: form.due || "—" }]);
    if (modalType === "task" && form.title.trim()) setTasks(v => [...v, { id, title: form.title.trim(), project: form.project, assignee: form.assignee, status: "جديدة", due: form.due || "—", priority: form.priority }]);
    if (modalType === "member" && form.title.trim()) setTeam(v => [...v, form.title.trim()]);
    setShowModal(false);
    setNotice("تمت الإضافة بنجاح");
    window.setTimeout(() => setNotice(""), 2500);
  };
  const updateTask = (id: number, status: string) => setTasks(v => v.map(t => t.id === id ? { ...t, status } : t));
  const removeTask = (id: number) => setTasks(v => v.filter(t => t.id !== id));
  const reset = () => { setClients(seedClients); setProjects(seedProjects); setTasks(seedTasks); setTeam(seedTeam); setQuery(""); setNotice("تمت استعادة بيانات العرض الأصلية"); window.setTimeout(() => setNotice(""), 2500); };

  const nav: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
    { id: "clients", label: "العملاء", icon: Users },
    { id: "projects", label: "المشاريع", icon: FolderKanban },
    { id: "tasks", label: "المهام", icon: ClipboardList },
    { id: "team", label: "الفريق", icon: BriefcaseBusiness },
  ];
  const heading = nav.find(n => n.id === section)?.label || "نظرة عامة";

  return <main className="demo-root" dir="rtl">
    <aside className="demo-sidebar">
      <div className="demo-brand"><div className="demo-logo">o<span>.</span></div><div><b>OTTO</b><small>MARKETING INTELLIGENCE</small></div></div>
      <div className="demo-workspace"><div className="demo-workspace-icon">O</div><div><b>مساحة عمل OTTO</b><small>النموذج التفاعلي</small></div><ChevronDown size={16}/></div>
      <div className="demo-nav-label">مساحة العمل</div>
      {nav.map(item => { const Icon = item.icon; return <button key={item.id} className={"demo-nav-item " + (section === item.id ? "active" : "")} onClick={() => { setSection(item.id); setQuery(""); }}><Icon size={18}/><span>{item.label}</span></button>; })}
      <div className="demo-sidebar-bottom"><div className="demo-online"><i/> وضع العرض المباشر</div><button className="demo-reset" onClick={reset}><Settings2 size={16}/> استعادة بيانات العرض</button><small>التغييرات محفوظة على هذا المتصفح فقط</small></div>
    </aside>
    <section className="demo-main">
      <header className="demo-topbar"><div><span>مساحة العمل</span><b>/ {heading}</b></div><div className="demo-top-actions"><label className="demo-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث في OTTO..." /></label><button className="demo-icon-btn" aria-label="الإشعارات"><Bell size={18}/></button><div className="demo-user"><div>ص</div><span><b>صفاء الغفيص</b><small>مدير النظام</small></span></div></div></header>
      <div className="demo-content">
        <div className="demo-page-heading"><div><div className="demo-eyebrow"><Sparkles size={14}/> OTTO WORKSPACE</div><h1>{heading}</h1><p>إدارة أعمالك التسويقية من مكان واحد.</p></div>{section !== "overview" && section !== "team" && <button className="demo-primary" onClick={() => openModal(section === "clients" ? "client" : section === "projects" ? "project" : "task")}><Plus size={17}/> إضافة {section === "clients" ? "عميل" : section === "projects" ? "مشروع" : "مهمة"}</button>}{section === "team" && <button className="demo-primary" onClick={() => openModal("member")}><Plus size={17}/> إضافة عضو</button>}</div>

        {section === "overview" && <>
          <div className="demo-welcome"><div><span>مرحبًا بك في OTTO</span><h2>كل تفاصيل عملك، في لوحة واحدة.</h2><p>تابعي العملاء والمشاريع والمهام، وجرّبي التحديثات مباشرة.</p></div><div className="demo-welcome-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-core">o<span>.</span></div></div></div>
          <div className="demo-stats">
            <article><div className="stat-icon purple"><Users size={19}/></div><span>إجمالي العملاء</span><strong>{clients.length}</strong><small>العملاء المسجلون</small></article>
            <article><div className="stat-icon blue"><FolderKanban size={19}/></div><span>المشاريع النشطة</span><strong>{projects.filter(p => p.status !== "مكتمل").length}</strong><small>مشاريع قيد العمل</small></article>
            <article><div className="stat-icon orange"><ClipboardList size={19}/></div><span>إجمالي المهام</span><strong>{allTasks}</strong><small>مهام الفريق</small></article>
            <article><div className="stat-icon green"><CheckCircle2 size={19}/></div><span>المهام المكتملة</span><strong>{completed}</strong><small>{allTasks ? Math.round(completed / allTasks * 100) : 0}% من إجمالي المهام</small></article>
          </div>
          <div className="demo-grid-two"><section className="demo-panel"><div className="demo-panel-head"><div><h3>أحدث المهام</h3><p>متابعة آخر تحديثات الفريق</p></div><button className="demo-link" onClick={() => setSection("tasks")}>عرض الكل <ArrowUpRight size={14}/></button></div><TaskTable tasks={tasks.slice(0, 4)} onUpdate={updateTask} onDelete={removeTask}/></section><section className="demo-panel"><div className="demo-panel-head"><div><h3>المشاريع</h3><p>تقدم العمل في المشاريع الحالية</p></div><button className="demo-link" onClick={() => setSection("projects")}>عرض الكل <ArrowUpRight size={14}/></button></div><div className="demo-project-list">{projects.slice(0, 4).map(p => <div className="demo-project-row" key={p.id}><div className="demo-project-symbol"><FolderKanban size={17}/></div><div className="demo-project-info"><b>{p.name}</b><small>{p.client}</small><div className="demo-progress"><i style={{width: p.progress + "%"}}/></div></div><strong>{p.progress}%</strong></div>)}</div></section></div>
        </>}
        {section === "clients" && <section className="demo-panel"><div className="demo-panel-head"><div><h3>قائمة العملاء</h3><p>{clients.length} عملاء في مساحة العمل</p></div></div><div className="demo-table-wrap"><table><thead><tr><th>العميل</th><th>القطاع</th><th>جهة التواصل</th><th>الحالة</th></tr></thead><tbody>{filteredClients.map(c => <tr key={c.id}><td><div className="demo-cell-main"><div className="demo-client-avatar">{c.name.slice(0,1)}</div><b>{c.name}</b></div></td><td>{c.industry}</td><td>{c.contact}</td><td><span className="demo-status status-green">{c.status}</span></td></tr>)}</tbody></table>{!filteredClients.length && <Empty/>}</div></section>}
        {section === "projects" && <section className="demo-panel"><div className="demo-panel-head"><div><h3>إدارة المشاريع</h3><p>خطط وتابعي تقدم المشاريع</p></div></div><div className="demo-table-wrap"><table><thead><tr><th>المشروع</th><th>العميل</th><th>التقدم</th><th>الحالة</th><th>تاريخ التسليم</th></tr></thead><tbody>{filteredProjects.map(p => <tr key={p.id}><td><b>{p.name}</b></td><td>{p.client}</td><td><div className="demo-progress-cell"><div className="demo-progress"><i style={{width:p.progress+"%"}}/></div>{p.progress}%</div></td><td><span className="demo-status status-blue">{p.status}</span></td><td>{p.due}</td></tr>)}</tbody></table>{!filteredProjects.length && <Empty/>}</div></section>}
        {section === "tasks" && <section className="demo-panel"><div className="demo-panel-head"><div><h3>لوحة المهام</h3><p>غيّري حالة المهمة مباشرة لمتابعة سير العمل</p></div><span className="demo-count">{tasks.length} مهام</span></div><TaskTable tasks={filteredTasks} onUpdate={updateTask} onDelete={removeTask}/></section>}
        {section === "team" && <section className="demo-panel"><div className="demo-panel-head"><div><h3>أعضاء الفريق</h3><p>الفريق المسؤول عن تنفيذ الأعمال</p></div></div><div className="demo-team-grid">{team.map((member,i)=><article key={member}><div className="demo-team-avatar">{member.trim().slice(0,1)}</div><b>{member}</b><span>{i===0?"مدير النظام":i===1?"مسوّقة":i===2?"إدارة حسابات":"مصممة"}</span><small><i/> متاح</small></article>)}</div></section>}
      </div>
      <footer className="demo-footer"><span>OTTO © 2026</span><span><i/> نسخة تفاعلية مفتوحة — بيانات محلية تجريبية</span></footer>
    </section>
    {showModal && <div className="demo-modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowModal(false); }}><section className="demo-modal"><div className="demo-modal-head"><div><h3>{modalType==="client"?"إضافة عميل جديد":modalType==="project"?"إنشاء مشروع":modalType==="task"?"إضافة مهمة للفريق":"إضافة عضو للفريق"}</h3><p>أدخلي التفاصيل ثم احفظي التغييرات</p></div><button onClick={() => setShowModal(false)}><X size={18}/></button></div><label>{modalType==="client"?"اسم العميل":modalType==="project"?"اسم المشروع":modalType==="task"?"عنوان المهمة":"اسم العضو"}<input autoFocus value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="اكتبي الاسم هنا"/></label>{modalType==="client"&&<label>القطاع<input value={form.industry} onChange={e=>setForm({...form,industry:e.target.value})}/></label>}{modalType==="project"&&<label>العميل<select value={form.client} onChange={e=>setForm({...form,client:e.target.value})}>{clients.map(c=><option key={c.id}>{c.name}</option>)}</select></label>}{modalType==="task"&&<><label>المشروع<select value={form.project} onChange={e=>setForm({...form,project:e.target.value})}>{projects.map(p=><option key={p.id}>{p.name}</option>)}</select></label><label>إسناد إلى<select value={form.assignee} onChange={e=>setForm({...form,assignee:e.target.value})}>{team.map(m=><option key={m}>{m}</option>)}</select></label><label>الأولوية<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>منخفضة</option><option>متوسطة</option><option>عالية</option></select></label></>}{(modalType==="task"||modalType==="project")&&<label>تاريخ التسليم<input type="date" value={form.due} onChange={e=>setForm({...form,due:e.target.value})}/></label>}<div className="demo-modal-actions"><button className="demo-secondary" onClick={()=>setShowModal(false)}>إلغاء</button><button className="demo-primary" disabled={!form.title.trim()} onClick={submit}><Plus size={16}/> حفظ</button></div></section></div>}
    {notice && <div className="demo-toast"><CheckCircle2 size={17}/>{notice}</div>}
  </main>;
}

function TaskTable({ tasks, onUpdate, onDelete }: { tasks: Task[]; onUpdate: (id:number,status:string)=>void; onDelete:(id:number)=>void }) {
  return <div className="demo-table-wrap"><table><thead><tr><th>المهمة</th><th>المسؤول</th><th>الأولوية</th><th>الحالة</th><th>التسليم</th><th></th></tr></thead><tbody>{tasks.map(t=><tr key={t.id}><td><div className="demo-task-title"><b>{t.title}</b><small>{t.project}</small></div></td><td>{t.assignee}</td><td><span className={"demo-priority " + (t.priority==="عالية"?"priority-high":t.priority==="منخفضة"?"priority-low":"")}>{t.priority}</span></td><td><select className="demo-status-select" value={t.status} onChange={e=>onUpdate(t.id,e.target.value)}><option>جديدة</option><option>قيد التنفيذ</option><option>مراجعة</option><option>مكتملة</option></select></td><td>{t.due}</td><td><button className="demo-delete" title="حذف المهمة" onClick={()=>onDelete(t.id)}><X size={15}/></button></td></tr>)}</tbody></table>{!tasks.length&&<Empty/>}</div>;
}
function Empty(){return <div className="demo-empty"><CircleDashed size={25}/><span>لا توجد نتائج مطابقة</span></div>}
