'use client';

import { useEffect, useState } from 'react';
import { useApp } from './app-shell';
import { ottoApi, OTTO_API_BASE, getOttoToken } from '@/lib/otto-api';
import { CheckCircle2, Clock3, Download, FileText, FolderKanban, RefreshCw, Sparkles } from 'lucide-react';

type PortalOverview = {
  client: { id:string; name:string; industry?:string; website?:string; location?:string; status?:string };
  stats: { projects:number; content_items:number; campaigns:number; pending_approvals:number; files:number };
  projects: Array<{id:string;title:string;status:string;progress:number;due_date?:string|null}>;
  content: Array<{id:string;title:string;status:string;due_date?:string|null;notes?:string|null}>;
  campaigns: Array<{id:string;title:string;status:string;due_date?:string|null;notes?:string|null}>;
};
type Approval = { id:string; title:string; request_note?:string; status:string; due_at?:string|null; reviewer_note?:string|null; requester?:{name:string} };
type Asset = {id:string;name:string;mime_type?:string;size_bytes:number;category:string;download_url:string};
type ClientOption = {id:string;name:string;industry?:string};

export function ClientPortal(){
  const {lang}=useApp(); const ar=lang==='ar';
  const [overview,setOverview]=useState<PortalOverview|null>(null); const [approvals,setApprovals]=useState<Approval[]>([]); const [files,setFiles]=useState<Asset[]>([]);
  const [clients,setClients]=useState<ClientOption[]>([]); const [selectedClient,setSelectedClient]=useState(''); const [isClientLogin,setIsClientLogin]=useState(false);
  const [busy,setBusy]=useState(true); const [error,setError]=useState(''); const [notice,setNotice]=useState('');

  async function load(clientId?:string){
    setBusy(true);setError('');
    try{
      const me=await ottoApi<{user:{role:string}}>('/auth/me');
      const clientRole=me.user?.role==='client';setIsClientLogin(clientRole);
      let query='';
      if(!clientRole){
        let available=clients;
        if(!available.length){const result=await ottoApi<{data:ClientOption[]}>('/clients');available=result.data||[];setClients(available);}
        const chosen=clientId||selectedClient||available[0]?.id||'';
        if(!chosen){setOverview(null);setApprovals([]);setFiles([]);setBusy(false);return;}
        setSelectedClient(chosen);query=`?client_id=${encodeURIComponent(chosen)}`;
      }
      const [o,a,f]=await Promise.all([
        ottoApi<{data:PortalOverview}>(`/portal/overview${query}`),
        ottoApi<{data:Approval[]}>(`/portal/approvals${query}`),
        ottoApi<{data:Asset[]}>(`/portal/files${query}`),
      ]);
      setOverview(o.data);setApprovals(a.data||[]);setFiles(f.data||[]);
    }catch(e){setError(e instanceof Error?e.message:'تعذر تحميل بوابة العميل.');}
    finally{setBusy(false);}
  }
  useEffect(()=>{void load();},[]);
  async function decide(id:string,decision:'approved'|'changes_requested'){
    const reviewerNote=decision==='changes_requested'?window.prompt(ar?'ما التعديل المطلوب؟':'What needs to change?')||'':'تم الاعتماد';
    try{await ottoApi(`/portal/approvals/${id}`,{method:'PATCH',body:JSON.stringify({decision,note:reviewerNote})});setNotice(ar?'تم تسجيل ردك.':'Your response was saved.');await load();}catch(e){setError(e instanceof Error?e.message:'تعذر حفظ الرد.');}
  }
  async function download(file:Asset){
    try{const token=getOttoToken();const r=await fetch(`${OTTO_API_BASE}${file.download_url}`,{headers:{Authorization:`Bearer ${token}`}});if(!r.ok)throw new Error('تعذر تنزيل الملف');const blob=await r.blob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=file.name;a.click();URL.revokeObjectURL(url);}catch(e){setError(e instanceof Error?e.message:'تعذر تنزيل الملف.');}
  }
  const card=(label:string,value:number,icon:React.ReactNode)=><div className="client-summary-card"><span>{icon}</span><small>{label}</small><b>{value}</b></div>;
  return <div className="dashboard-page module-page">
    <div className="welcome-row"><div><div className="eyebrow">OTTO CLIENT PORTAL</div><h1>{ar?'بوابة العميل':'Client Portal'}</h1><p>{ar?'تابعي مشاريعك ومحتواك وطلبات الاعتماد وملفاتك من مكان واحد.':'Follow projects, content, approvals, and files in one place.'}</p></div><button className="btn btn-secondary" onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/>{ar?'تحديث':'Refresh'}</button></div>
    {!isClientLogin&&clients.length>0&&<div className="panel" style={{padding:14,marginBottom:16}}><label className="wizard-field"><span>{ar?'معاينة بوابة العميل':'Preview client portal'}</span><select value={selectedClient} onChange={e=>void load(e.target.value)}><option value="">{ar?'اختاري عميلاً':'Select a client'}</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}{c.industry?` · ${c.industry}`:''}</option>)}</select></label></div>}
    {busy&&!overview&&<div className="panel" style={{padding:24}}>{ar?'جارٍ تحميل بيانات العميل…':'Loading client workspace…'}</div>}
    {error&&<div className="otto-error" role="alert"><b>{ar?'تعذر تحميل البوابة':'Portal error'}</b><p>{error}</p></div>}
    {!busy&&!overview&&!error&&<div className="panel" style={{padding:24}}>{ar?'أضيفي عميلاً أولاً لمعاينة البوابة.':'Add a client before previewing the portal.'}</div>}
    {overview&&<>
      <div className="panel" style={{padding:20,marginBottom:18}}><div className="eyebrow">{ar?'مساحة العميل':'CLIENT WORKSPACE'}</div><h2 style={{fontSize:24,margin:'8px 0'}}>{overview.client.name}</h2><p className="muted-note">{[overview.client.industry,overview.client.location,overview.client.website].filter(Boolean).join(' · ')}</p></div>
      <section className="stats-grid">
        {card(ar?'المشاريع':'Projects',overview.stats.projects,<FolderKanban size={18}/>)}
        {card(ar?'المحتوى':'Content',overview.stats.content_items,<FileText size={18}/>)}
        {card(ar?'الحملات':'Campaigns',overview.stats.campaigns,<Sparkles size={18}/>)}
        {card(ar?'طلبات الاعتماد':'Pending approvals',overview.stats.pending_approvals,<Clock3 size={18}/>)}
      </section>
      <div className="overview-grid">
        <section className="panel" style={{padding:18}}><div className="panel-heading"><div><h2>{ar?'المشاريع':'Projects'}</h2><p>{ar?'حالة تقدم المشاريع':'Project progress'}</p></div></div>{overview.projects.length?overview.projects.map(p=><div key={p.id} className="client-directory-row"><div className="directory-client-main"><b>{p.title}</b><small>{p.status} · {p.progress||0}%</small></div></div>):<p className="muted-note">{ar?'لا توجد مشاريع بعد.':'No projects yet.'}</p>}</section>
        <section className="panel" style={{padding:18}}><div className="panel-heading"><div><h2>{ar?'المحتوى القادم':'Content'}</h2><p>{ar?'المحتوى وحالته':'Content items and status'}</p></div></div>{overview.content.length?overview.content.map(p=><div key={p.id} className="client-directory-row"><div className="directory-client-main"><b>{p.title}</b><small>{p.status}</small></div></div>):<p className="muted-note">{ar?'لا يوجد محتوى مسجل.':'No content has been added.'}</p>}</section>
      </div>
      <section className="panel" style={{padding:18,marginTop:18}}><div className="panel-heading"><div><h2>{ar?'طلبات الاعتماد':'Approval requests'}</h2><p>{ar?'راجعي الأعمال وارسلي قرارك':'Review work and submit your decision'}</p></div></div>{approvals.length?approvals.map(a=><div className="client-directory-row" key={a.id}><div className="directory-client-main"><b>{a.title}</b><small>{a.request_note||a.requester?.name||'OTTO'} · {a.status}</small>{a.reviewer_note&&<small>{a.reviewer_note}</small>}</div>{isClientLogin&&a.status==='pending'&&<span className="row-actions"><button className="btn btn-primary" onClick={()=>void decide(a.id,'approved')}><CheckCircle2 size={14}/>{ar?'اعتماد':'Approve'}</button><button className="btn btn-secondary" onClick={()=>void decide(a.id,'changes_requested')}>{ar?'طلب تعديل':'Request changes'}</button></span>}</div>):<p className="muted-note">{ar?'لا توجد طلبات اعتماد.':'No approval requests.'}</p>}</section>
      <section className="panel" style={{padding:18,marginTop:18}}><div className="panel-heading"><div><h2>{ar?'ملفات العميل':'Client files'}</h2><p>{ar?'ملفات خاصة بحساب شركتك':'Private files for your workspace'}</p></div></div>{files.length?files.map(f=><div key={f.id} className="client-directory-row"><span className="client-avatar lavender"><FileText size={17}/></span><span className="directory-client-main"><b>{f.name}</b><small>{f.category} · {Math.max(1,Math.round(f.size_bytes/1024))} KB</small></span><button className="icon-button tiny" onClick={()=>void download(f)}><Download size={15}/></button></div>):<p className="muted-note">{ar?'لا توجد ملفات مشتركة بعد.':'No files have been shared yet.'}</p>}</section>
    </>}
    {notice&&<div className="toast"><CheckCircle2 size={16}/>{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </div>;
}
