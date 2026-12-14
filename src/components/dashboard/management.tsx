import Link from 'next/link'
import {database,audit} from '@/lib/db'
import {clientScope,type Actor} from '@/lib/access'
import {policy,prices} from '@/lib/policy'
import {packages} from '@/lib/catalog'
import {dateLabel,day,money} from '@/lib/rules'
import {demo,local} from '@/lib/env'
import {Action} from '@/components/forms'
import {Field,Pick,Panel,Empty} from './controls'
import {notFound} from 'next/navigation'
import {Projects,Invoices,Files} from './projects'
import {Calendar} from './team'

export async function Cards({u}:{u:Actor}){
 const users=await database().user.findMany({where:{active:true,...(u.role==='CEO'?{}:{client:clientScope(u)})},include:{profile:true,cards:{orderBy:{issuedAt:'desc'},include:{_count:{select:{taps:true}}}}},orderBy:{name:'asc'}})
 return <><p>Reissuing a card revokes the previous link immediately. Tap + Hub always requires sign-in.</p>
 {users.map(user=>{
 const card=user.cards.find(c=>!c.revokedAt)
 return <Panel key={user.id} title={user.name}><p>{card?card.level+' · '+card._count.taps+' taps · Issued '+dateLabel(card.issuedAt):'No active card'}</p>
 {!user.profile&&<small>A digital profile is required to share public contact details.</small>}
 <Action action="issue" id={user.id} label={card?'Replace card':'Issue card'}><Pick name="level" label="Card level" items={user.profile?[['TAP','Tap'],['PROFILE','Tap + Profile'],['HUB','Tap + Hub']]:[['HUB','Tap + Hub']]}/></Action>
 {card&&<Action action="revoke" id={user.id} label="Revoke card"><input name="level" type="hidden" value={card.level}/></Action>}
 </Panel>
 })}</>
}
export async function Finance(){
 const db=database(),cfg=await policy()
 const now=new Date(Date.now()+3600000)
 const y=now.getUTCFullYear(),m=now.getUTCMonth(),d=now.getUTCDate()
 const week=new Date(Date.UTC(y,m,d-((now.getUTCDay()+6)%7))-3600000)
 const month=new Date(Date.UTC(y,m,1)-3600000)
 const quarter=new Date(Date.UTC(y,m-m%3,1)-3600000)
 const invoices=await db.invoice.findMany({where:{paidAt:null}})
 const goals:[string,Date,number][]=[['Weekly',week,cfg.weekGoal],['Monthly',month,cfg.monthGoal],['Quarterly',quarter,cfg.quarterGoal]]
 const totals=await Promise.all(goals.map(async ([title,start,goal])=>({title,goal,received:(await db.payment.aggregate({where:{currency:'NGN',state:'VERIFIED',verifiedAt:{gte:start}},_sum:{amount:true}}))._sum.amount||0n})))
 const dollars=(await db.payment.aggregate({where:{currency:'USD',state:'VERIFIED'},_sum:{amount:true}}))._sum.amount||0n
 return <Panel title="Verified revenue"><div className="metrics">{totals.map(t=><div key={t.title}><small>{t.title} · Lagos</small><strong>{money(t.received)}</strong><span>{t.goal?'Goal '+money(BigInt(t.goal)*100n):'Goal unset'}</span></div>)}</div>
 <p>USD received · All time {money(dollars,'USD')}</p>
 {['NGN','USD'].map(c=><p key={c}>Outstanding {money(invoices.filter(i=>i.currency===c).reduce((a,i)=>a+i.total-i.received,0n),c)}</p>)}
 </Panel>
}
export async function Alerts(){
 const db=database()
 const late=await db.invoice.count({where:{paidAt:null,dueAt:{lte:new Date()}}})
 const unanswered=await db.lead.count({where:{respondedAt:null,dueAt:{lt:new Date()}}})
 const projects=await db.project.findMany({where:{state:{not:'DELIVERED'},OR:[{promisedAt:null},{invoices:{some:{received:{gt:0}}}}]},include:{brand:true,invoices:{include:{payments:true}}}})
 return <Panel title="Action queue">
 <div className="metrics"><Link href="/ceo/finance"><small>Overdue payments</small><strong>{late}</strong></Link>
 <Link href="/ceo/leads"><small>Overdue leads</small><strong>{unanswered}</strong></Link>
 <Link href="/ceo/projects"><small>Missing dates</small><strong>{projects.filter(p=>!p.promisedAt).length}</strong></Link></div>
 {projects.map(p=>{
 const overdue=p.invoices.some(i=>i.payments.some(a=>a.state==='VERIFIED'&&a.verifiedAt&&+a.verifiedAt<Date.now()-2*day))
 return <Link className={'record '+((!p.promisedAt&&overdue)||(p.promisedAt&&+p.promisedAt<Date.now())?'urgent':'')} href="/ceo/projects" key={p.id}><span>{p.brand.name} · {p.name}</span><small>{!p.promisedAt?'Set delivery date':'Payment received · deliver by '+dateLabel(p.promisedAt)}</small></Link>
 })}
 </Panel>
}
export async function Approvals(){
 const db=database()
 const submissions=await db.caseStudy.findMany({orderBy:{approvedAt:'asc'}})
 const requests=await db.communityRequest.findMany({take:40,orderBy:{createdAt:'desc'}})
 return <><Panel title="Public case studies"><p>Confirm the client’s written permission before publishing. Approval releases this text only.</p>
 {!submissions.length&&<Empty>No case studies submitted yet.</Empty>}
 {submissions.map(s=><details key={s.id}><summary>{s.title} · {s.approvedAt?'Published':'Awaiting approval'}</summary><p>{s.industry} · {s.challenge}</p><p>{s.direction}</p><p>{s.solution}</p><p>{s.deliverables}</p><p>{s.results}</p><Action action={s.approvedAt?'withdraw':'approve'} label={s.approvedAt?'Withdraw':'Approve publication'} id={s.id}/></details>)}</Panel>
 <Panel title="Community requests">{requests.map(r=><div className="record" key={r.id}><p>{r.name} · {r.email}</p><p>{r.message}</p></div>)}</Panel></>
}
export async function Settings(){
 const cfg=await policy(),rates=await prices()
 return <><Panel title="Business rules"><p>Lagos hours, Monday to Friday. Enter amounts in naira. Zero means not configured.</p>
 <Action action="settings" label="Save rules">
 {([['open','Opens (hour)'],['close','Closes (hour)'],['smallLimit','Small transaction threshold'],['weekGoal','Weekly goal'],['monthGoal','Monthly goal'],['quarterGoal','Quarterly goal'],['month3','3-month reward'],['month6','6-month reward'],['month12','12-month reward'],['bonus','Quarterly bonus']] as const).map(([k,l])=><Field name={k} key={k} type="number" label={l} value={cfg[k]}/>)}
 <Field name="officer" label="Bank officer contact email" type="email" optional value={cfg.officer}/>
 </Action></Panel>
 <Panel title="Starting prices"><p>All prices exclude 7.5% VAT. Update the PDF rate card separately after sign-off.</p><Action action="pricing" label="Save prices">{packages.map((p,i)=><Field key={p.name} type="number" name={'price'+i} value={rates[i]} label={p.name}/>)}</Action></Panel>
 {local&&demo&&<Link className="inline-link" href="/dev">Local message previews & deadline testing</Link>}</>
}
export async function Reports({page}:{page:number}){
 const db=database()
 const items=await db.auditLog.findMany({orderBy:{createdAt:'desc'},take:41,skip:(page-1)*40,include:{user:true}})
 const lists=await db.newsletterSubscriber.groupBy({by:['list'],_count:true})
 const run=await db.systemSetting.findUnique({where:{key:'last-job'}})
 return <><Panel title="Operations"><p>Last deadline check · {run?dateLabel(new Date(String(run.value))):'No runs yet'}</p>
 <p>Failed notification attempts · {await db.notification.count({where:{attempts:{gte:5},sentAt:null}})}</p>
 {lists.map(l=><p key={l.list}>{l.list} · {l._count} subscriptions</p>)}</Panel>
 <Panel title="Audit history">{items.slice(0,40).map(i=><div className="record" key={i.id}><div>{i.user?.name||'System'} · {i.action}<small className="block">{i.record}</small></div><small>{dateLabel(i.createdAt)}</small></div>)}
 <div className="actions">{page>1&&<Link href={'?page='+(page-1)}>Previous</Link>}{items.length>40&&<Link href={'?page='+(page+1)}>Next</Link>}</div></Panel></>
}
export async function Preview({u,id}:{u:Actor;id:string}){
 if(u.role!=='CEO'||!id)notFound()
 const customer=await database().user.findFirst({where:{role:'CLIENT',client:{id}},include:{staff:true,client:true}})
 if(!customer)notFound()
 await audit(database(),u.id,'VIEW_AS_CLIENT',id)
 return <><div className="preview-banner">Read-only client preview · {customer.name} <Link href="/ceo/clients">Exit preview</Link></div>
 <Projects u={customer} preview/><Invoices u={customer} preview/><Calendar u={customer}/><Files u={customer} preview/></>
}
