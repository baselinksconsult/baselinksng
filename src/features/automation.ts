import {database,transact,audit} from '@/lib/db'
import {notify,alertCEO,tell,deliver} from '@/lib/outbox'
import {day,escalation,deadline,quarter} from '@/lib/rules'
import {demo,previewOnly,paymentEnabled} from '@/lib/env'
import {invoice,verifyPayment,reconcileCommission} from './billing'
import {policy} from '@/lib/policy'

export async function evaluate(now=new Date()){
 const db=database()
 for(const s of await db.subscription.findMany({where:{active:true,nextAt:{lte:now}}})){
 await transact(async tx=>{
 const cycle=s.id+':'+s.nextAt.toISOString().slice(0,7)
 if(await tx.invoice.findUnique({where:{cycle}}))return
 await invoice(tx,s.projectId,'Monthly Protect plan',s.amount,new Date(+s.nextAt+7*day),'NGN',s.id,cycle)
 const next=new Date(s.nextAt);next.setUTCMonth(next.getUTCMonth()+1,1);next.setUTCDate(Math.min(s.nextAt.getUTCDate(),new Date(Date.UTC(next.getUTCFullYear(),next.getUTCMonth()+1,0)).getUTCDate()))
 await tx.subscription.update({where:{id:s.id},data:{nextAt:next}})
 })
 }
 const due=await db.invoice.findMany({where:{paidAt:null,dueAt:{lte:now}},select:{id:true}})
 for(const row of due)await transact(async tx=>{
 const i=await tx.invoice.findUniqueOrThrow({where:{id:row.id},include:{project:{include:{brand:{include:{client:{include:{manager:true}}}}}}}})
 if(i.paidAt)return
 const at=escalation(i.dueAt,now),p=i.project,c=p.brand.client,key='due:'+i.id+':'
 if(at===null)return
 const body=i.reference+' · '+p.name+'. Please check the invoice in your hub.'
 await tell(tx,key+'0',c.userId,'Payment reminder',body)
 await notify(tx,key+'wa',c.userId,'Payment reminder',body,false,'WHATSAPP',c.phone)
 if(at>=3)await tell(tx,key+'3',c.manager.userId,'Follow up on payment',body)
 if(at>=5)await alertCEO(tx,key+'5','Overdue payment',body)
 if(at===10&&p.state!=='PAUSED'&&p.state!=='DELIVERED'){
 await tx.project.update({where:{id:p.id},data:{state:'PAUSED'}})
 await audit(tx,null,'AUTO_PAUSE',p.id)
 await tell(tx,key+'10',c.userId,'Project paused',body)
 }
 })
 const projects=await db.project.findMany({include:{brand:{include:{client:{include:{manager:true}}}},invoices:{where:{received:{gt:0}},include:{payments:{where:{state:'VERIFIED'},orderBy:{verifiedAt:'asc'},take:1}}}}})
 for(const p of projects){
 const key='delivery:'+p.id+':'
 const manager=p.brand.client.manager
 const received=p.invoices.some(i=>i.payments[0]?.verifiedAt&&+i.payments[0].verifiedAt<=+now-2*day)
 if(!p.promisedAt&&received&&!p.deliveredAt)await alertCEO(db,key+'missing','Paid · delivery date missing',p.name)
 if(p.deliveredAt){
 if(+now>=+p.deliveredAt+6*day)await notify(db,'followup:'+p.id,manager.userId,'Follow up after handover',p.name+' · agree the next step with the client.')
 }else if(p.promisedAt&&p.invoices.length){
 if(+deadline(p.createdAt,p.promisedAt)<=+now)await notify(db,key+'internal',manager.userId,'Internal deadline reached',p.name)
 if(+p.promisedAt<=+now)await alertCEO(db,key+'late','Paid work awaiting delivery',p.name)
 }
 }
 for(const l of await db.lead.findMany({where:{respondedAt:null,dueAt:{lte:now}}}))await alertCEO(db,'lead-late:'+l.id,'Lead needs a reply',l.reference+' · '+l.package)
 for(const c of await db.campaign.findMany({where:{preparedAt:null,deadline:{lte:now}},include:{holiday:true}}))await alertCEO(db,'campaign:'+c.id,'Campaign preparation due',c.holiday.name)
 const cfg=await policy(db)
 for(const s of await db.staff.findMany({where:{user:{active:true}}})){
 const period=quarter(now)
 const target=await db.target.findUnique({where:{period_staffId:{period,staffId:s.id}}})
 const receipts=await db.payment.aggregate({where:{state:'VERIFIED',commission:{staffId:s.id,period}},_sum:{amount:true}})
 if(target)await reconcileCommission(db,s.id,period)
 const rewards:[string,number][]=[]
 if(target&&target.full>0n&&(receipts._sum.amount??0n)>=target.full)rewards.push([period,cfg.bonus])
 for(const m of [3,6,12] as const){
 const at=new Date(s.joined);at.setUTCMonth(at.getUTCMonth()+m)
 if(+at<=+now)rewards.push([m+' months',cfg[('month'+m) as 'month3'|'month6'|'month12']])
 }
 for(const [reason,amount] of rewards)if(amount>0)await db.reward.upsert({where:{staffId_reason:{staffId:s.id,reason}},create:{staffId:s.id,reason,amount:BigInt(amount)*100n},update:{}})
 }
 await db.systemSetting.upsert({where:{key:'last-job'},create:{key:'last-job',value:now.toISOString()},update:{value:now.toISOString()}})
}
export async function dispatch(){
 const db=database()
 if(paymentEnabled())for(const p of await db.payment.findMany({where:{state:'PENDING',provider:'PAYSTACK'},take:50})){
 try{await verifyPayment(p.reference)}catch{await audit(db,null,'RECONCILE_RETRY',p.reference)}
 }
 if(!demo&& !previewOnly){
 const queue=await db.notification.findMany({where:{resolvedAt:null,sentAt:null,channel:{not:'INBOX'},attempts:{lt:5},retryAt:{lte:new Date()}},orderBy:{createdAt:'asc'},take:20})
 for(const n of queue){
 const claim=await db.notification.updateMany({where:{id:n.id,sentAt:null,resolvedAt:null,attempts:n.attempts},data:{attempts:{increment:1},retryAt:new Date(Date.now()+60000*2**n.attempts)}})
 if(!claim.count)continue
 try{
 await deliver(n)
 await db.notification.update({where:{id:n.id},data:{sentAt:new Date()}})
 }catch{await audit(db,null,'DELIVERY_RETRY',n.id)}
 }
 }
}
export async function tick(){
 await evaluate()
 await dispatch()
}
