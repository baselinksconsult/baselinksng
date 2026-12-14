import type {Role} from '@prisma/client'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {Logo} from '@/components/navigation'
import {Logout} from '@/components/forms'
import {database} from '@/lib/db'
import {pageUser,portal,type Actor} from '@/lib/access'
import {Inbox,Profile,Panel} from './controls'
import {Invoices,Projects,Files} from './projects'
import {Calendar,Today,Clients,Leads,Holidays,Attendance,Performance,Training} from './team'
import {Settings,Finance,Alerts,Approvals,Reports,Preview,Cards} from './management'

const sections:Record<Role,string[]>={
 CLIENT:['overview','projects','payments','calendar','files','notifications','profile'],
 STAFF:['today','clients','leads','projects','attendance','targets','holidays','inbox','archive','rewards','cards','training','profile'],
 CEO:['alerts','finance','team','clients','projects','leads','approvals','cards','reports','settings','inbox','archive','profile']
}
export type HubProps={params:Promise<{section?:string[]}>;searchParams:Promise<{client?:string;page?:string}>}
async function Overview({u}:{u:Actor}){
 const brands=await database().brand.findMany({where:{client:{userId:u.id}}})
 const card=await database().nFCCard.findFirst({where:{ownerId:u.id,revokedAt:null}})
 return <>
 <Panel title="Your brand, at a glance."><p>{brands.map(b=>b.name).join(' · ')}</p><p>Card · {card?'Tap '+(card.level==='TAP'?'':'+ '+card.level)+' active':'No active card'}</p><div className="actions"><Link className="inline-link" href="/client/payments">Check payments</Link><Link className="inline-link" href="/client/files">Your files</Link></div></Panel>
 <Projects u={u}/><Calendar u={u}/><Inbox u={u}/></>
}
function Section({u,name,page,client}:{u:Actor;name:string;page:number;client:string}){
 switch(name){
 case 'overview':return <Overview u={u}/>
 case 'alerts':return <><Alerts/><Inbox u={u} alerts/><Holidays u={u}/><Finance/></>
 case 'today':return <Today u={u}/>
 case 'projects':return <Projects u={u} page={page}/>
 case 'payments':return <Invoices u={u} page={page}/>
 case 'finance':return <><Finance/><Invoices u={u} page={page}/></>
 case 'calendar':return <Calendar u={u}/>
 case 'files':case 'archive':return <Files u={u}/>
 case 'profile':return <Profile u={u}/>
 case 'notifications':case 'inbox':return <Inbox u={u}/>
 case 'clients':return <Clients u={u}/>
 case 'leads':return <Leads u={u}/>
 case 'team':return <><Performance u={u}/><Attendance u={u}/></>
 case 'targets':case 'rewards':return <Performance u={u}/>
 case 'holidays':return <Holidays u={u}/>
 case 'training':return <Training/>
 case 'attendance':return <Attendance u={u}/>
 case 'cards':return <Cards u={u}/>
 case 'reports':return <><Finance/><Reports page={page}/></>
 case 'approvals':return <Approvals/>
 case 'settings':return <Settings/>
 case 'preview':return <Preview u={u} id={client}/>
 default:notFound()
 }
}
export async function Hub({role,params,searchParams}:HubProps&{role:Role}){
 const u=await pageUser(role)
 const {section=[]}=await params,query=await searchParams
 const menu=sections[role].filter(x=>role!=='STAFF'||!!u.staff?.isManager||!['cards'].includes(x))
 const name=section[0]||menu[0]
 if(section.length>1||(!menu.includes(name)&&!(role==='CEO'&&name==='preview')))notFound()
 const page=Math.min(10000,Math.max(1,parseInt(query.page||'1')||1))
 const title=role==='CEO'?'CEO':role==='STAFF'?'Team':'Client'
 return <div className="portal">
 <header className="hub-top"><div className="wrap"><Logo/><span>{title} Hub</span><Logout/></div></header>
 <div className="wrap hub-grid">
 <nav aria-label={title+' hub'}>
 {menu.map((x,i)=><Link key={x} aria-current={x===name?'page':undefined} href={portal(role)+(i?'/'+x:'')}>{x}</Link>)}</nav>
 <main><div className="hub-page"><p className="label">Welcome, {u.name}</p><h1>{name==='overview'?'Your workspace.':name[0].toUpperCase()+name.slice(1)}</h1>
 <Section u={u} name={name} page={page} client={query.client||''}/>
 </div></main></div>
 </div>
}
