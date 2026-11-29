'use client';
import { useEffect, useState } from 'react';
import { ArrowRight, Bell, CalendarDays, Check, ChevronDown, CircleArrowUp, Clock3, FileText, MoreHorizontal, Plus, Sparkles, Users, Wallet, Zap } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { type Client } from '@/lib/data';
import { useApp } from './app-shell';
import { ClientWorkspace } from './client-workspace';
import { OperationsWorkspace } from './operations-workspace';
import { ClientPortal } from './client-portal';
import { fromApiClient, getOttoToken, ottoApi } from '@/lib/otto-api';
import RealEstatePage from "./otto-reference/RealEstatePage";
import WebsitesPage from "./otto-reference/WebsitesPage";
import LeadsPage from "./otto-reference/LeadsPage";
import ReportsPage from "./otto-reference/ReportsPage";
import FinancePage from "./otto-reference/FinancePage";
import SaaSPage from "./otto-reference/SaaSPage";
import './otto-reference/otto-demo-pages.css';
export function Dashboard({initialPath='/'}:{initialPath?:string}){
 const {t,lang}=useApp();
 type UpcomingTask={id:string;title:string;client:string;due_date:string|null;status:string;priority:string};
 type DashboardStats={active_clients:number;active_projects:number;clients:number;projects:number;ai_tokens:number;open_tasks:number;monthly_revenue:number|null;can_view_finance:boolean;weekly_activity:{day:string;date:string;value:number}[];tasks_completed_this_week:number;upcoming_tasks:UpcomingTask[]};
 const [activePage,setActivePage]=useState(initialPath);
 const [clients,setClients]=useState<Client[]>([]);
 const [liveStats,setLiveStats]=useState<DashboardStats>({active_clients:0,active_projects:0,clients:0,projects:0,ai_tokens:0,open_tasks:0,monthly_revenue:null,can_view_finance:false,weekly_activity:[],tasks_completed_this_week:0,upcoming_tasks:[]});
 const [showAdd,setShowAdd]=useState(false); const [newName,setNewName]=useState(''); const [activeTab,setActiveTab]=useState('All'); const [toast,setToast]=useState('');
 useEffect(()=>{let alive=true;const load=async()=>{if(!getOttoToken())return;try{const [result,stats]=await Promise.all([ottoApi<{data:any[]}>('/clients'),ottoApi<{data:typeof liveStats}>('/dashboard')]);if(alive){setClients(result.data.map(fromApiClient) as Client[]);setLiveStats(stats.data);}}catch(error){console.error('Could not load OTTO clients from Laravel:',error);}};void load();const h=()=>setToast(t('Search is available from the workspace modules.','يمكن استخدام البحث من وحدات مساحة العمل.'));const n=(e:Event)=>setActivePage((e as CustomEvent<string>).detail);window.addEventListener('otto:search',h);window.addEventListener('otto:navigate',n);return()=>{alive=false;window.removeEventListener('otto:search',h);window.removeEventListener('otto:navigate',n)}},[t]);
 const addClient=async()=>{if(!newName.trim())return;try{const result=await ottoApi<{data:any}>('/clients',{method:'POST',body:JSON.stringify({name:newName.trim(),industry:'Other',status:'Onboarding',services:['Strategy']})});const next=[fromApiClient(result.data) as Client,...clients];setClients(next);setNewName('');setShowAdd(false);setToast(t('Client saved to the OTTO database','تم حفظ العميل في قاعدة بيانات OTTO'));setTimeout(()=>setToast(''),2800);}catch(error){setToast(error instanceof Error?error.message:'Could not save client.');}};
 const tabs=['All','Active','Onboarding','Paused'];
 if(activePage!=='/') return <ModulePage path={activePage} clients={clients} onClientsChange={(next)=>{setClients(next);}} t={t}/>;
 return <div className="dashboard-page">
  <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> OTTO WORKSPACE</div><h1>{t('Welcome to your workspace','مرحباً بك في مساحة عملك')} <span className="wave">✳</span></h1><p>{t('Here’s what’s happening across your workspace today.','إليكِ ملخص ما يحدث في مساحة عملك اليوم.')}</p></div><div className="welcome-actions"><button className="btn btn-secondary"><CalendarDays size={16}/>{t('Last 30 days','آخر 30 يوماً')}<ChevronDown size={14}/></button><button className="btn btn-primary" onClick={()=>setShowAdd(true)}><Plus size={17}/>{t('New client','عميل جديد')}</button></div></div>
  <section className="stats-grid">
   <Stat icon={<Users size={18}/>} label={t('Active clients','العملاء النشطون')} value={String(liveStats.active_clients)} detail={t('Live MySQL data','بيانات MySQL الفعلية')} tone="violet"/>
   <Stat icon={<FolderIcon/>} label={t('Active projects','المشاريع النشطة')} value={String(liveStats.active_projects)} detail={t('Live MySQL data','بيانات MySQL الفعلية')} tone="blue"/>
   {liveStats.can_view_finance&&<Stat icon={<Wallet size={18}/>} label={t('Monthly net revenue','صافي الإيرادات الشهرية')} value={liveStats.monthly_revenue===null?'—':`SAR ${Number(liveStats.monthly_revenue).toLocaleString()}`} detail={t('Income less expenses this month','الإيرادات ناقص المصروفات هذا الشهر')} tone="mint"/>}
   <Stat icon={<Zap size={18}/>} label={t('AI tokens used','رموز الذكاء الاصطناعي')} value={liveStats.ai_tokens.toLocaleString()} detail={t('Recorded provider usage','استهلاك المزود المسجل')} tone="peach"/>
  </section>
  <section className="overview-grid">
   <div className="panel performance-panel"><div className="panel-heading"><div><h2>{t('Workspace performance','أداء مساحة العمل')}</h2><p>{t('Completed tasks recorded over the past 7 days','المهام المكتملة المسجلة خلال آخر 7 أيام')}</p></div><button className="icon-button subtle"><MoreHorizontal size={19}/></button></div><div className="chart-legend"><span><i className="legend-dot violet-dot"/>{t('Completed tasks','المهام المكتملة')}</span><small>{t('Live data','بيانات فعلية')}</small></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={liveStats.weekly_activity} margin={{top:10,right:4,left:-24,bottom:0}}><defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8878F5" stopOpacity={0.22}/><stop offset="95%" stopColor="#8878F5" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--line)"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:'var(--muted)',fontSize:11}} dy={10}/><Tooltip contentStyle={{background:'var(--panel)',border:'1px solid var(--line)',borderRadius:12,color:'var(--text)'}}/><Area type="monotone" dataKey="value" stroke="#8878F5" strokeWidth={2.5} fill="url(#areaFill)"/></AreaChart></ResponsiveContainer></div><div className="chart-footer"><span>{t('Tasks completed','المهام المكتملة')}</span><b>{liveStats.tasks_completed_this_week.toLocaleString()} <small>{t('this week','هذا الأسبوع')}</small></b></div></div>
   <div className="panel ai-panel"><div className="ai-glow"/><div className="panel-heading"><div className="ai-heading"><span className="ai-icon"><Sparkles size={17}/></span><div><h2>OTTO Intelligence</h2><p>{t('Your AI operations brief','ملخص عملياتك الذكي')}</p></div></div><span className="online-pill"><i/> {t('Online','متصل')}</span></div><div className="ai-insight"><div className="insight-tag"><Sparkles size={13}/>{t('INTELLIGENCE WORKSPACE','مساحة التحليل الذكي')}</div><h3>{t('Your client opportunities will appear here','ستظهر فرص عملائك هنا')}</h3><p>{t('OTTO will identify opportunities from saved client profiles, content records, and campaign results. No live opportunity is shown until workspace data is available.','سيستخرج OTTO الفرص من ملفات العملاء وسجلات المحتوى ونتائج الحملات. لن تظهر فرصة فعلية قبل توفر بيانات مساحة العمل.')}</p><button className="text-action" onClick={()=>window.dispatchEvent(new CustomEvent('otto:navigate',{detail:'/ai'}))}>{t('Open AI Workspace','فتح مساحة الذكاء الاصطناعي')} <ArrowRight size={15}/></button></div><div className="ai-foot"><span><span className="sparkle-small">✦</span> {t('OTTO Intelligence','ذكاء OTTO')}</span><span>{t('Waiting for connected data','بانتظار البيانات المتصلة')}</span></div></div>
  </section>
  <section className="lower-grid"><div className="panel clients-panel"><div className="panel-heading"><div><h2>{t('Your clients','عملاؤك')}</h2><p>{t('A quick look at your client portfolio','نظرة سريعة على قائمة العملاء')}</p></div><button className="text-action" onClick={()=>window.dispatchEvent(new CustomEvent('otto:navigate',{detail:'/clients'}))}>{t('View all','عرض الكل')} <ArrowRight size={15}/></button></div><div className="tabs">{tabs.map(tab=><button key={tab} className={activeTab===tab?'selected':''} onClick={()=>setActiveTab(tab)}>{t(tab,tab==='All'?'الكل':tab==='Active'?'نشط':tab==='Onboarding'?'قيد التهيئة':'متوقف')}</button>)}</div><div className="client-list">{clients.filter(c=>activeTab==='All'||c.status===activeTab).slice(0,4).map(c=><div className="client-row" key={c.id}><div className={`client-avatar ${c.color}`}>{c.initials}</div><div className="client-info"><b>{c.name}</b><small>{c.industry}</small></div><div className="client-projects"><b>{c.projects}</b><small>{t('Projects','مشاريع')}</small></div><Status status={c.status}/><button className="icon-button tiny"><MoreHorizontal size={17}/></button></div>)}</div></div>
   <div className="panel tasks-panel"><div className="panel-heading"><div><h2>{t('Upcoming tasks','المهام القادمة')}</h2><p>{t('Tasks saved in the OTTO database','المهام المحفوظة في قاعدة بيانات OTTO')}</p></div><button className="icon-button subtle"><MoreHorizontal size={19}/></button></div><div className="task-list">{liveStats.upcoming_tasks.length?liveStats.upcoming_tasks.map((task,index)=><Task key={task.id} color={index%3===0?'violet':index%3===1?'mint':'peach'} title={task.title} client={task.client||t('General workspace','مساحة العمل العامة')} time={task.due_date?new Date(`${task.due_date}T00:00:00`).toLocaleDateString(lang==='ar'?'ar-SA':'en-US') : t('No due date','بلا تاريخ')}/>):<p className="muted-note">{t('No upcoming tasks have been saved yet. Add a task to a project to see it here.','لا توجد مهام قادمة محفوظة بعد. أضيفي مهمة إلى مشروع لتظهر هنا.')}</p>}</div><button className="all-tasks" onClick={()=>window.dispatchEvent(new CustomEvent('otto:navigate',{detail:'/projects'}))}>{t('View projects','عرض المشاريع')} <ArrowRight size={15}/></button></div></section>
  {showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-title"><div><h2>{t('Add a new client','إضافة عميل جديد')}</h2><p>{t('Create a client profile in your OTTO workspace.','أنشئي ملف عميل في مساحة عمل OTTO.')}</p></div><button className="icon-button" onClick={()=>setShowAdd(false)}><span>×</span></button></div><label>{t('Client or company name','اسم العميل أو الشركة')}</label><input autoFocus value={newName} onChange={e=>setNewName(e.target.value)} placeholder={t('e.g. Bright Studio','مثال: Bright Studio')} onKeyDown={e=>e.key==='Enter'&&addClient()}/><div className="modal-actions"><button className="btn btn-secondary" onClick={()=>setShowAdd(false)}>{t('Cancel','إلغاء')}</button><button className="btn btn-primary" onClick={addClient}><Plus size={16}/>{t('Add client','إضافة العميل')}</button></div></div></div>}
  {toast&&<div className="toast"><Check size={16}/>{toast}<button onClick={()=>setToast('')}>×</button></div>}
 </div>
}
function FolderIcon(){return <FileText size={18}/>}
function Stat({icon,label,value,detail,tone}:{icon:React.ReactNode;label:string;value:string;detail:string;tone:string}){return <div className="stat-card"><div className="stat-top"><span className={`stat-icon ${tone}`}>{icon}</span><button className="icon-button tiny"><MoreHorizontal size={16}/></button></div><div className="stat-label">{label}</div><div className="stat-bottom"><strong>{value}</strong></div><small className="stat-detail">{detail}</small></div>}
function Status({status}:{status:Client['status']}){const map={Active:'active',Onboarding:'onboarding',Paused:'paused'};return <span className={`status-pill ${map[status]}`}><i/>{status}</span>}
function Task({color,title,client,time}:{color:string;title:string;client:string;time:string}){return <div className="task-row"><span className={`task-check ${color}`}><span/></span><div className="task-copy"><b>{title}</b><small>{client}</small><small className="task-time"><Clock3 size={12}/>{time}</small></div><button className="icon-button tiny"><MoreHorizontal size={16}/></button></div>}
function ModulePage({path,clients,onClientsChange,t}:{path:string;clients:Client[];onClientsChange:(clients:Client[])=>void;t:any}) {
  if(path==="/clients") return <ClientWorkspace clients={clients} onClientsChange={onClientsChange}/>;
  if(path==="/portal") return <ClientPortal/>;

  if(path==="/real-estate") return <RealEstatePage/>;
  if(path==="/websites") return <WebsitesPage/>;
  if(path==="/leads") return <LeadsPage/>;
  if(path==="/reports") return <ReportsPage/>;
  if(path==="/finance") return <FinancePage/>;
  if(path==="/saas") return <SaaSPage/>;

  return <OperationsWorkspace path={path} clients={clients}/>;

}
function ShieldCheckIcon(){return <Check/>}
