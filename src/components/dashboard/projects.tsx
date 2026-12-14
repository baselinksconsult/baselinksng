import {database} from '@/lib/db'
import {type Actor,clientScope,projectScope} from '@/lib/access'
import {demo,paymentEnabled} from '@/lib/env'
import {dateLabel,paidInFull,deadline,money} from '@/lib/rules'
import {requiredNow} from '@/features/billing'
import {Panel,Pick,Field,Empty} from './controls'
import {Action,Upload} from '@/components/forms'
import Link from 'next/link'
type Props={u:Actor;preview?:boolean;page?:number}
export async function Projects({u,page=1,preview=false}:{u:Actor;page?:number;preview?:boolean}){
 const db=database()
 const team=u.role!=='CLIENT'
 const projects=await db.project.findMany({where:projectScope(u),include:{brand:true,milestones:true,files:{where:{archived:false,category:{in:['BEFORE','AFTER']}},include:{versions:{orderBy:{createdAt:'desc'},take:1}}},invoices:true},orderBy:{createdAt:'desc'},skip:(page-1)*20,take:21})
 const brands=team?await db.brand.findMany({where:{client:clientScope(u)}}):[]
 const staff=u.role==='CEO'?await db.staff.findMany({include:{user:true}}):[]
 const zone=u.client?.zone
 return <>
 {team&&<Panel title="New project">{brands.length?<Action action="createProject" label="Create project">
 <Pick name="brand" label="Brand" items={brands.map(b=>[b.id,b.name])}/><Field name="name" label="Project name"/><Field name="date" label="Delivery date" type="date" optional/>
 {u.role==='CEO'&&<label className="check"><input type="checkbox" name="loyalty"/>Approved loyalty discount · full upfront payment</label>}</Action>:<Empty>No assigned brands yet.</Empty>}</Panel>}
 {!projects.length&&<Empty>No projects here yet.</Empty>}
 {projects.slice(0,20).map(p=><article key={p.id} className="panel">
 <div className="record"><div><p className="label">{p.brand.name}</p><h3>{p.name}</h3></div><span className="status">{p.state==='DEPOSIT'?'Awaiting deposit':p.state}</span></div>
 <div className="progress"><progress value={p.progress} max={100} aria-label="Project progress"/>{p.progress}%</div>
 <p>Next step · {p.nextStep||'Awaiting brief'}</p>
 <p>Delivery · {dateLabel(p.promisedAt,zone)}</p>
 {team&&p.promisedAt&&<p>Internal deadline · {dateLabel(deadline(p.createdAt,p.promisedAt))}</p>}
 {p.milestones.map(m=><div className="record" key={m.id}><span>{m.completed?'✓ ':''}{m.title} · {dateLabel(m.dueAt,zone)}</span>
 {team&&!m.completed&&p.state==='ACTIVE'&&<Action action="complete" id={p.id} label="Complete milestone"><input type="hidden" name="milestone" value={m.id}/></Action>}</div>)}
 {!!p.files.length&&<div className="comparison">{p.files.map(f=><div key={f.id}><p>{f.category}</p>{!preview&&f.versions[0]?<a className="inline-link" href={'/api/files/'+f.versions[0].id}>{f.name}</a>:f.name}</div>)}</div>}
 {team&&<>
 {p.state!=='DELIVERED'&&<details><summary>Update project</summary><Action action="updateProject" id={p.id} label="Save update"><Field name="progress" label="Progress (%)" type="number" max={100} value={p.progress}/><Field name="date" type="date" optional label="Promised delivery" value={p.promisedAt?.toISOString().slice(0,10)}/><Field name="nextStep" label="Next step" value={p.nextStep||''}/></Action>
 <Action action="milestone" id={p.id} label="Add milestone"><Field name="title" label="Milestone"/><Field name="date" type="date" label="Due"/></Action>
 <Action action="taskNew" id={p.id} label="Add task">{staff.length>0&&<Pick name="staff" label="Owner" items={staff.map(s=>[s.id,s.user.name])}/>}<Field name="title" label="Task"/><Field name="date" type="date" label="Due"/></Action>
 </details>}
 {u.role==='CEO'&&<details><summary>Invoice & monthly Protect</summary>
 <Action action="invoice" id={p.id} label="Create invoice"><Field name="label" label="Description" value={p.name}/><Field name="amount" type="number" label="Amount before VAT"/><Pick label="Currency" name="currency" items={['NGN','USD']}/><Field name="date" type="date" label="Payment due"/></Action>
 <Action action="protect" id={p.id} label="Start monthly billing"><Field name="amount" type="number" label="Protect monthly fee (₦ before VAT)"/><Field name="date" type="date" label="First invoice"/></Action></details>}
 <details><summary>Upload a file or new version</summary><p>Use the same filename and category to keep an earlier edition.</p><Upload id={p.id}/></details>
 <details><summary>Submit case study</summary><p>Use only information authorised for publication. Files stay private.</p>
 <Action action="case" id={p.id} label="Request approval">{['title','industry','challenge','direction','solution','deliverables','results'].map(n=><Field key={n} name={n} label={n[0].toUpperCase()+n.slice(1)}/>)}</Action></details>
 </>}
 </article>)}
 <div className="actions">{page>1&&<Link href={'?page='+(page-1)}>Previous page</Link>}{projects.length>20&&<Link href={'?page='+(page+1)}>Next page</Link>}</div>
 </>
}
export async function Invoices({u,preview=false,page=1}:Props){
 const items=await database().invoice.findMany({where:{project:projectScope(u)},include:{project:true,items:true,payments:true},orderBy:{issuedAt:'desc'},take:21,skip:(page-1)*20})
 if(!items.length)return <Empty>No invoices yet.</Empty>
 return <>{items.slice(0,20).map(i=>{
 const due=requiredNow(i,i.project.loyalty)
 const pending=i.payments.some(p=>p.state==='PENDING')
 return <Panel key={i.id} title={i.items.map(l=>l.label).join(', ')}>
 <div className="record"><small>{i.reference} · Due {dateLabel(i.dueAt,u.client?.zone)}</small><span className="status">{i.paidAt?'Paid':pending?'Pending':i.dueAt<new Date()?'Overdue':'Open'}</span></div>
 <p>Subtotal {money(i.subtotal,i.currency)} · VAT 7.5% {money(i.vat,i.currency)}</p>
 <p>Total {money(i.total,i.currency)} · Received {money(i.received,i.currency)}</p>
 <h4>Outstanding {money(i.total-i.received,i.currency)}</h4>
 {!preview&&<a className="inline-link" href={'/api/invoice/'+i.id}>Download invoice</a>}
 {i.payments.map(p=><div className="record" key={p.id}><span>{p.reference} · {p.state}</span><span>{money(p.amount,p.currency)}</span>{p.state==='PENDING'&&u.role==='CEO'&&<Action action="reconcile" label="Check transfer" id={p.reference}/>}</div>)}
 {!preview&&due>0n&&!pending&&u.role==='CLIENT'&&((demo||paymentEnabled())?<Action action="pay" id={i.id} label={(demo?'Simulate ':'Pay ')+(due===i.total?'full amount':i.received===0n?'deposit':'balance')+' · '+money(due,i.currency)}><input type="hidden" name="received" value={String(i.received)}/></Action>:<p>Online payment is awaiting approval. Contact your relationship manager.</p>)}
 </Panel>})}<div className="actions">{page>1&&<Link href={'?page='+(page-1)}>Previous invoices</Link>}{items.length>20&&<Link href={'?page='+(page+1)}>More invoices</Link>}</div></>
}
export async function Files({u,preview=false}:Props){
 const team=u.role!=='CLIENT'
 const files=await database().fileAsset.findMany({where:{project:projectScope(u),...(team?{}:{archived:false,category:{not:'INTERNAL'}})},include:{project:{include:{invoices:true}},versions:{orderBy:{createdAt:'desc'}}},orderBy:{name:'asc'}})
 return <Panel title={team?'File versions & before archive':'Your files'}>
 {!files.length&&<Empty>Files appear here when your team uploads them.</Empty>}
 {files.map(f=>{
 const locked=!team&&f.category==='SOURCE'&&!paidInFull(f.project.invoices)
 return <div key={f.id} className="record"><div><p>{f.name} · {f.project.name}</p><small>{f.category} {f.archived?'· Archived':''}</small></div>
 {locked?<p>Locked until full payment</p>:!preview&&f.versions.map((v,i)=><a key={v.id} className="inline-link" href={'/api/files/'+v.id}>Download v{f.versions.length-i}</a>)}
 {team&&!f.archived&&<Action action="archive" id={f.projectId} label="Archive"><input type="hidden" name="asset" value={f.id}/></Action>}</div>})}
 </Panel>
}
