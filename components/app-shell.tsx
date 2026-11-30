'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Activity, Bell, Bot, Building2, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleHelp, Command, CreditCard, FileImage, FolderKanban, Globe2, LayoutDashboard, LifeBuoy, LogOut, Menu, MessageSquareText, Moon, PanelLeftClose, Plus, Search, Settings, ShieldCheck, Sparkles, Sun, Users, X, Zap } from 'lucide-react';
import { OTTO_API_BASE, setOttoToken } from '@/lib/otto-api';
import { EmployeeWorkspace } from './employee-workspace';

type Lang = 'en'|'ar';
type Theme = 'light'|'dark';
export type AuthUser = {id:number;name:string;email:string;role:string};
type AppContextType = {lang:Lang; setLang:(v:Lang)=>void; theme:Theme; setTheme:(v:Theme)=>void; t:(en:string,ar:string)=>string; authUser:AuthUser|null};
const AppContext = createContext<AppContextType | null>(null);
const fallbackAppContext:AppContextType={lang:'en',setLang:()=>{},theme:'light',setTheme:()=>{},t:(en)=>en,authUser:null};
export function useApp(){return useContext(AppContext) ?? fallbackAppContext;}
const nav = [
 {group:'WORKSPACE',ar:'مساحة العمل',items:[['Overview','نظرة عامة','/',LayoutDashboard],['Clients','العملاء','/clients',Users],['Projects','المشاريع','/projects',FolderKanban],['AI Workspace','مساحة الذكاء الاصطناعي','/ai',Bot],['Content Studio','استوديو المحتوى','/content',FileImage],['Campaigns','الحملات','/campaigns',Zap],['Leads & CRM','العملاء المحتملون','/leads',Users],['Real Estate','التسويق العقاري','/real-estate',Building2],['Websites','المواقع والمتاجر','/websites',Globe2]]},
 {group:'MANAGEMENT',ar:'الإدارة',items:[['Team','الفريق','/team',Users],['Reports','التقارير','/reports',ChartNoAxesCombined],['Finance','المالية','/finance',CreditCard]]},
 {group:'PRODUCT',ar:'المنتج',items:[['Client Portal','بوابة العميل','/portal',MessageSquareText],['SaaS Platform','منصة الاشتراكات','/saas',Globe2]]},
 {group:'PREFERENCES',ar:'التفضيلات',items:[['Settings','الإعدادات','/settings',Settings]]},
] as const;

export function AppShell({children}:{children:React.ReactNode}){
 const [lang,setLang]=useState<Lang>('en'); const [theme,setTheme]=useState<Theme>('light'); const [mobileOpen,setMobileOpen]=useState(false); const [collapsed,setCollapsed]=useState(false); const [path,setPath]=useState('/'); const [usageTokens,setUsageTokens]=useState(0);
 const [authReady,setAuthReady]=useState(false); const [authenticated,setAuthenticated]=useState(false); const [loginMode,setLoginMode]=useState<'manager'|'employee'|'client'>('manager'); const [authUser,setAuthUser]=useState<AuthUser|null>(null); const [authEmail,setAuthEmail]=useState('admin@otto.local'); const [authPassword,setAuthPassword]=useState(''); const [authBusy,setAuthBusy]=useState(false); const [authError,setAuthError]=useState('');
 useEffect(()=>{
  const sync=()=>{const current=window.location.pathname;setPath(current);window.dispatchEvent(new CustomEvent('otto:navigate',{detail:current}));};
  sync();window.addEventListener('popstate',sync);
  const saved=window.localStorage.getItem('otto-api-token');
  const verify=async()=>{
   if(!saved){setAuthReady(true);return;}
   try{const res=await fetch(`${OTTO_API_BASE}/auth/me`,{headers:{Authorization:`Bearer ${saved}`,Accept:'application/json'},cache:'no-store'});if(!res.ok)throw new Error('Session expired');const data=await res.json();setAuthUser(data.user);setAuthenticated(true);if(data.user?.role==='client'){window.history.replaceState({},'', '/portal');setPath('/portal');window.dispatchEvent(new CustomEvent('otto:navigate',{detail:'/portal'}));}}catch{setOttoToken(null);setAuthenticated(false);}finally{setAuthReady(true);}
  };
  void verify();
  const expired=()=>{setOttoToken(null);setAuthenticated(false);setAuthUser(null);setAuthError('انتهت الجلسة. سجلي الدخول مرة أخرى.');};
  window.addEventListener('otto:auth-expired',expired);
  return()=>{window.removeEventListener('popstate',sync);window.removeEventListener('otto:auth-expired',expired);};
 },[]);
 const login=async()=>{
  setAuthBusy(true);setAuthError('');
  try{const res=await fetch(`${OTTO_API_BASE}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({email:authEmail,password:authPassword,account_type:loginMode})});const data=await res.json();if(!res.ok)throw new Error(data.message||data.errors?.email?.[0]||data.error||'تعذر تسجيل الدخول.');setOttoToken(data.token);setAuthUser(data.user);setAuthenticated(true);if(data.user?.role==='client'){window.history.replaceState({},'', '/portal');setPath('/portal');window.dispatchEvent(new CustomEvent('otto:navigate',{detail:'/portal'}));}setAuthPassword('');}
  catch(error){setAuthError(error instanceof Error?error.message:'تعذر الاتصال بخادم OTTO. تأكدي من تشغيل Laravel.');}
  finally{setAuthBusy(false);}
 };
 const logout=async()=>{try{const token=window.localStorage.getItem('otto-api-token');await fetch(`${OTTO_API_BASE}/auth/logout`,{method:'POST',headers:{Authorization:`Bearer ${token}`,Accept:'application/json'}});}catch{}setOttoToken(null);setAuthenticated(false);setAuthUser(null);};
 useEffect(()=>{if(!authenticated)return;const readUsage=async()=>{try{const token=window.localStorage.getItem('otto-api-token');const response=await fetch(`${OTTO_API_BASE}/ai/usage`,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},cache:'no-store'});if(response.ok){const data=await response.json();setUsageTokens(Number(data.totals?.total_tokens)||0);}}catch{}};void readUsage();window.addEventListener('otto:usage-updated',readUsage);return()=>window.removeEventListener('otto:usage-updated',readUsage);},[authenticated]);
 const managerialRole = ['owner','admin','manager'].includes(authUser?.role || '');
 const ownerRole = ['owner','admin'].includes(authUser?.role || '');
 const visibleNav = authUser?.role === 'client'
  ? [{group:'PORTAL',ar:'بوابة العميل',items:[['Client Portal','بوابة العميل','/portal',MessageSquareText] as const]}]
  : nav.map(section => ({...section, items:section.items.filter((item) => {
      const href = item[2];
      if (href === '/team' || href === '/finance') return managerialRole;
      if (href === '/saas') return ownerRole;
      return true;
    })})).filter(section => section.items.length > 0);
 const t=(en:string,ar:string)=>lang==='ar'?ar:en;
 const ctx=useMemo(()=>({lang,setLang,theme,setTheme,t,authUser}),[lang,theme,authUser]);
 const navigate=(p:string)=>{setPath(p);setMobileOpen(false);window.history.pushState({},'',p);window.dispatchEvent(new CustomEvent('otto:navigate',{detail:p}));};
 return <AppContext.Provider value={ctx}>{!authReady?<div className="otto-auth-screen"><div className="otto-auth-card"><div className="brand-mark">o<span>.</span></div><h1>OTTO</h1><p>Connecting to your secure workspace…</p></div></div>:!authenticated?<div className="otto-auth-screen"><div className="otto-auth-card" dir="auto"><div className="brand-mark">o<span>.</span></div><div className="eyebrow">MARKETING INTELLIGENCE</div><h1>OTTO Studio</h1><p>سجلي الدخول إلى مساحة العمل الخاصة بك</p><div className="otto-login-modes" role="group" aria-label="نوع الحساب"><button type="button" className={loginMode==='manager'?'selected':''} onClick={()=>setLoginMode('manager')}>مدير</button><button type="button" className={loginMode==='employee'?'selected':''} onClick={()=>setLoginMode('employee')}>موظف</button><button type="button" className={loginMode==='client'?'selected':''} onClick={()=>setLoginMode('client')}>عميل</button></div><label>البريد الإلكتروني<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} autoComplete="username"/></label><label>كلمة المرور<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} autoComplete="current-password" onKeyDown={e=>e.key==='Enter'&&login()}/></label>{authError&&<div className="otto-auth-error">{authError}</div>}<button className="btn btn-primary" onClick={login} disabled={authBusy||!authEmail||!authPassword}>{authBusy?'جارٍ تسجيل الدخول…':'تسجيل الدخول'}</button><small>يتطلب تشغيل Laravel API وMySQL أولاً. عنوان API: {OTTO_API_BASE}</small></div></div>:authUser && ['marketing','designer','analyst'].includes(authUser.role)?<div className={`app-root ${theme}`} dir={lang==='ar'?'rtl':'ltr'}><EmployeeWorkspace user={authUser} lang={lang} onLanguageChange={()=>setLang(lang==='ar'?'en':'ar')} onLogout={logout}/></div>:<div className={`app-root ${theme}`} dir={lang==='ar'?'rtl':'ltr'}>
  {mobileOpen&&<button className="mobile-scrim" onClick={()=>setMobileOpen(false)} aria-label="Close menu"/>}
  <aside className={`sidebar ${collapsed?'collapsed':''} ${mobileOpen?'mobile-open':''}`}>
   <div className="brand-row"><div className="brand-mark">o<span>.</span></div>{!collapsed&&<div className="brand-copy"><b>OTTO</b><small>MARKETING INTELLIGENCE</small></div>}<button className="icon-button collapse-btn" onClick={()=>setCollapsed(!collapsed)} title="Toggle sidebar"><PanelLeftClose size={17}/></button></div>
   <button className="workspace-switch"><div className="workspace-avatar">O</div>{!collapsed&&<><span><b>Otto Studio</b><small>Agency workspace</small></span><ChevronDown size={15}/></>}</button>
   <div className="nav-scroll">{visibleNav.map(section=><div className="nav-section" key={section.group}><div className="nav-label">{!collapsed?t(section.group,section.ar):'···'}</div>{section.items.map(([en,ar,href,Icon])=><button key={href} onClick={()=>navigate(href)} className={`nav-item ${path===href?'active':''}`} title={t(en,ar)}><Icon size={18}/>{!collapsed&&<span>{t(en,ar)}</span>}{!collapsed&&href==='/ai'&&<span className="nav-new">AI</span>}</button>)}</div>)}</div>
   {!collapsed&&<div className="sidebar-bottom"><div className="usage-card"><div className="usage-top"><span>{t('AI usage · tokens','استهلاك AI · رموز')}</span><Sparkles size={15}/></div><b>{usageTokens.toLocaleString()}</b><div className="usage-track"><i style={{width:usageTokens>0?'100%':'0%'}}/></div><small>{t('Stored in the workspace database','محفوظة في قاعدة بيانات مساحة العمل')}</small></div><button className="nav-item"><CircleHelp size={18}/><span>{t('Help center','مركز المساعدة')}</span></button><div className="profile-row"><div className="user-avatar">{(authUser?.name||'OT').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</div><span><b>{authUser?.name||'OTTO User'}</b><small>{authUser?.role||'Workspace member'}</small></span><button className="icon-button tiny" onClick={logout} title="Sign out"><LogOut size={15}/></button></div></div>}
  </aside>
  <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={()=>setMobileOpen(true)}><Menu size={19}/></button><div className="breadcrumb">{t('Workspace','مساحة العمل')} <span>/</span> <b>{path==='/'?t('Overview','نظرة عامة'):path.slice(1).replace('-',' ')}</b></div></div><div className="topbar-actions"><button className="search-trigger" onClick={()=>window.dispatchEvent(new CustomEvent('otto:search'))}><Search size={16}/><span>{t('Search anything...','ابحث عن أي شيء...')}</span><kbd>⌘ K</kbd></button><button className="icon-button" title="Language" onClick={()=>setLang(lang==='en'?'ar':'en')}><Globe2 size={18}/><small>{lang.toUpperCase()}</small></button><button className="icon-button" title="Theme" onClick={()=>setTheme(theme==='light'?'dark':'light')}>{theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button><button className="icon-button notification-button" title="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">{(authUser?.name||'OT').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</div></div></header><div className="page-content">{children}</div></main>
 </div>}</AppContext.Provider>
}
