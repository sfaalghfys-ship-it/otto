export type Client = { id: string; name: string; industry: string; initials: string; color: string; status: 'Active'|'Onboarding'|'Paused'; services: string[]; projects: number; due: string };
export type Project = { id: string; title: string; client: string; type: string; progress: number; status: 'In progress'|'Review'|'Planning'; due: string };
export const initialClients: Client[] = [
  {id:'CL-001',name:'Namaa Properties',industry:'Real Estate',initials:'NP',color:'lavender',status:'Active',services:['Social Media','Video'],projects:3,due:'Today'},
  {id:'CL-002',name:'Serein Medical',industry:'Healthcare',initials:'SM',color:'mint',status:'Active',services:['Branding','Campaigns'],projects:2,due:'Tomorrow'},
  {id:'CL-003',name:'Northline Group',industry:'Corporate',initials:'NG',color:'peach',status:'Onboarding',services:['Website','Strategy'],projects:1,due:'Nov 30'},
  {id:'CL-004',name:'Misk Café',industry:'Food & Beverage',initials:'MC',color:'blue',status:'Active',services:['Social Media','Ads'],projects:4,due:'Dec 02'},
  {id:'CL-005',name:'Riwaq Living',industry:'Retail',initials:'RL',color:'pink',status:'Paused',services:['E-commerce','Content'],projects:0,due:'—'},
];
export const initialProjects: Project[] = [
  {id:'PR-108',title:'Q4 Brand Awareness',client:'Namaa Properties',type:'Campaign',progress:78,status:'In progress',due:'Nov 28'},
  {id:'PR-109',title:'Website Experience Refresh',client:'Northline Group',type:'Website',progress:42,status:'In progress',due:'Dec 04'},
  {id:'PR-110',title:'November Content Plan',client:'Serein Medical',type:'Social media',progress:100,status:'Review',due:'Today'},
  {id:'PR-111',title:'Winter Launch Video',client:'Misk Café',type:'Production',progress:25,status:'Planning',due:'Dec 08'},
];
export const weeklyActivity = [
  {day:'Sat',value:34},{day:'Sun',value:48},{day:'Mon',value:39},{day:'Tue',value:66},{day:'Wed',value:53},{day:'Thu',value:82},{day:'Fri',value:61}
];
