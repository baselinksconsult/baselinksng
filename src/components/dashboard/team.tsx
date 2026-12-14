import Link from 'next/link'
import {Action} from '@/components/forms'
import {Clocks} from './clocks'
import {Empty,Field,Panel,Pick} from './controls'
import {StartForm} from '@/components/start'
import {database} from '@/lib/db'
import {type Actor,clientScope} from '@/lib/access'
import {prices} from '@/lib/policy'
import {dateLabel,day,quarter,money} from '@/lib/rules'
import {questions} from '@/lib/catalog'
export async function Calendar({u}:{u:Actor}){
 const items=await database().appointment.findMany({where:{client:clientScope(u)},orderBy:{startsAt:'asc'},include:{client:{include:{user:true}}}})
 const tz=u.client?.zone||'Africa/Lagos'
 return <Panel title="Appointments"><Clocks/><p>Shown in {tz}</p>{!items.length&&<Empty>Nothing scheduled yet.</Empty>}{items.map(a=><div className="record" key={a.id}><span>{a.title}{u.role!=='CLIENT'&&' · '+a.client.user.name}</span><time>{dateLabel(a.startsAt,tz)}</time></div>)}</Panel>
}
export async function Leads({u}:{u:Actor}){
 const ceo=u.role==='CEO'
 const leads=await database().lead.findMany({where:ceo?{}:{assignments:{some:{staffId:u.staff!.id,endedAt:null}}},include:{assignments:{where:{endedAt:null},include:{staff:{include:{user:true}}}}},orderBy:{createdAt:'desc'},take:100})
 const managers=await database().staff.findMany({where:{isManager:true,user:{active:true}},include:{user:true}})
 return <>
 <details className="panel"><summary>Take an enquiry by phone</summary><StartForm rates={await prices()} staff/></details>
 {!leads.length&&<Empty>No assigned leads.</Empty>}
 {leads.map(l=><Panel title={l.name+' · '+l.package} key={l.id}>
 <div className={'record '+(!l.respondedAt&&l.dueAt<new Date()?'urgent':'')}><div>{l.reference} · {l.assignments[0]?.staff.user.name}<p>{l.respondedAt?'Replied '+dateLabel(l.respondedAt):'Reply by '+dateLabel(l.dueAt)}</p></div><a className="inline-link" href={'https://wa.me/'+l.phone}>WhatsApp +{l.phone}</a></div>
 <p>{(l.answers as number[]).map((a,i)=>questions[i]?.answers[a]).join(' · ')}</p>
 {l.respondedAt?<p>{l.note}</p>:<>
 <Action action="reply" id={l.id} label="Mark answered"><Field name="note" label="Follow-up note"/></Action>
 {ceo&&<Action action="assignLead" id={l.id} label="Reassign"><Pick label="Relationship manager" name="manager" items={managers.map(s=>[s.id,s.user.name])}/></Action>}</>}
 </Panel>)}
 </>
}
export async function Clients({u}:{u:Actor}){
 const ceo=u.role==='CEO',db=database()
 const rows=await db.client.findMany({where:clientScope(u),include:{user:true,brands:true,manager:{include:{user:true}}},orderBy:{user:{name:'asc'}}})
 const managers=ceo?await db.staff.findMany({where:{isManager:true,user:{active:true}},include:{user:true}}):[]
 const options=managers.map(s=>[s.id,s.user.name] as [string,string])
 return <>{ceo&&<details className="panel"><summary>Invite a client or team member</summary>
 <Action action="invite" label="Create account">
 <Pick name="role" label="Account" items={['CLIENT','STAFF']}/><Field name="name" label="Full name"/><Field name="email" label="Email" type="email"/><Field name="phone" label="WhatsApp number"/>
 <Field name="brand" label="Brand (clients)" optional/><Pick name="manager" label="Assigned manager" items={options}/>
 <label className="check"><input name="managerRole" type="checkbox"/>Relationship manager (staff)</label>
 </Action></details>}
 <p>{rows.length} assigned accounts{u.staff?.isManager?' · Minimum 5':''}</p>
 {rows.map(c=><Panel key={c.id} title={c.user.name}>
 <p>{c.tier} · {c.stage.replace('_',' ')} · {c.manager.user.name}</p><p>{c.brands.map(b=>b.name).join(' · ')}</p>
 <div className="actions"><a className="inline-link" href={'https://wa.me/'+c.phone}>WhatsApp</a>
 {ceo&&<Link className="inline-link" prefetch={false} href={'/ceo/preview?client='+c.id}>See as client</Link>}</div>
 {ceo&&<Action action="tier" id={c.id} label="Save assignment"><Pick label="Tier" name="tier" value={c.tier} items={['STANDARD','PREMIUM','PARTNER']}/><Pick label="Stage" name="stage" value={c.stage} items={['FIRST_JOB','RETURNING','RETAINER','PARTNER']}/><Pick name="manager" label="Manager" value={c.managerId} items={options}/></Action>}
 <details><summary>Brands & appointments</summary><Action action="brand" id={c.id} label="Add brand"><Field name="name" label="Brand name"/></Action>
 <Action action="appointment" id={c.id} label="Schedule"><Field name="title" label="Appointment"/><Field type="datetime-local" name="date" label="Starts (UTC)"/></Action></details>
 </Panel>)}
 <Calendar u={u}/></>
}
export async function Attendance({u}:{u:Actor}){
 const rows=await database().attendance.findMany({where:u.staff?{staffId:u.staff.id}:{},include:{staff:{include:{user:true}}},orderBy:{start:'desc'},take:60})
 return <Panel title="Attendance">{u.staff&&<Action action="clock" label={rows.some(r=>!r.end)?'Clock out':'Clock in'}/>}
 {!rows.length&&<Empty>No shifts logged yet.</Empty>}
 {rows.map(r=><div className="record" key={r.id}><span>{r.staff.user.name}</span><span>{dateLabel(r.start)} – {r.end?dateLabel(r.end):'On duty'}</span></div>)}</Panel>
}
export async function Performance({u}:{u:Actor}){
 const rows=await database().staff.findMany({where:u.staff?{id:u.staff.id}:{},include:{user:true,clients:true,targets:{where:{period:quarter()}},rewards:true,commissions:{where:{period:quarter(),payment:{state:'VERIFIED'}},include:{payment:true}}}})
 return <>{rows.map(s=>{
 const target=s.targets[0],sum=s.commissions.reduce((a,c)=>a+c.payment.amount,0n)
 return <Panel key={s.id} title={s.user.name}>
 <p>{s.isManager?'Relationship manager · '+s.clients.length+' / 5 accounts':'Team member'} · {quarter()}</p>
 <p>Verified receipts {money(sum)} · Eligible commission {money(s.commissions.reduce((a,c)=>a+c.amount,0n))}</p>
 {target?<p>Minimum {money(target.minimum)} · Full target {money(target.full)} · {target.basisPoints/100}% · {sum>=target.full?'Bonus eligible':sum>=target.minimum?'Commission unlocked':'Below minimum'}</p>:<p>Quarterly targets awaiting confirmation.</p>}
 <p>Reward milestones · 3, 6 and 12 months from {dateLabel(s.joined)}</p>
 {s.rewards.map(r=><p key={r.id}>{r.reason} · {money(r.amount)}</p>)}
 {u.role==='CEO'&&<>
 <Action action="target" id={s.id} label="Save target"><Field name="minimum" label="Minimum ₦" type="number" value={target?Number(target.minimum)/100:undefined}/><Field name="full" label="Full goal ₦" type="number" value={target?Number(target.full)/100:undefined}/><Field name="basisPoints" label="Basis points (100 = 1%)" type="number" value={target?.basisPoints}/></Action>
 <Action action="message" id={s.userId} label="Send internally"><Field name="subject" label="Subject"/><Field name="body" label="Message"/></Action>
 <Action action="revokeSessions" id={s.userId} label="Sign out all devices"/></>}
 </Panel>
 })}</>
}
export async function Holidays({u}:{u:Actor}){
 const campaigns=await database().campaign.findMany({include:{holiday:true},orderBy:{deadline:'asc'}})
 return <Panel title="Holiday campaigns">
 <p>Prepare campaigns at least 14 days in advance.</p>
 {u.role==='CEO'&&<Action action="holiday" label="Schedule holiday"><Field name="name" label="Holiday"/><Field name="date" type="date" label="Date"/></Action>}
 {campaigns.map(c=><div className="record" key={c.id}><span>{c.holiday.name} · {Math.ceil((+c.holiday.date-Date.now())/day)} days<br/>Prepare by {dateLabel(c.deadline)}</span>{c.preparedAt?'Ready':<Action action="campaign" id={c.id} label="Mark ready"/>}</div>)}
 </Panel>
}
export async function Today({u}:{u:Actor}){
 const tasks=await database().task.findMany({where:{staffId:u.staff!.id,completed:false},orderBy:{dueAt:'asc'}})
 return <><Panel title="Today"><Clocks/>{!tasks.length&&<Empty>No open tasks.</Empty>}{tasks.map(t=><div className="record" key={t.id}><p>{t.title} · {dateLabel(t.dueAt)}</p><Action action="task" label="Complete" id={t.id}/></div>)}</Panel>
 <Attendance u={u}/><Holidays u={u}/></>
}
export function Training(){
 return <Panel title="Internal training · Client care"><p>Keep each client’s work and contact details private. Use company channels. Discuss financial details only on an approved invoice.</p><p>Only the CEO sets discounts. Confirm delivery dates before promising them. Release source files after full payment. Save passwords only in a password manager.</p><p>Agree the next step within seven days after handover. Work towards the internal deadline at 80% of the promised time.</p></Panel>
}
