import {leadInput,workingDeadline} from '@/lib/rules'
import {recommendation} from '@/lib/catalog'
import {check,hash} from '@/lib/access'
import {transact,audit} from '@/lib/db'
import {notify,tell} from '@/lib/outbox'
import {policy} from '@/lib/policy'
import {ref} from './billing'
export async function captureLead(input:unknown,operator?:string){
 const values=leadInput.parse(input)
 const now=new Date()
 const fingerprint=hash([values.phone,values.answers.join(','),now.toISOString().slice(0,10)].join('|'))
 return transact(async tx=>{
 const settings=await policy(tx)
 const existing=await tx.lead.findUnique({where:{fingerprint}})
 check(!existing,'These details were already received today.',409)
 const managers=await tx.staff.findMany({where:{isManager:true,user:{active:true,role:'STAFF'}},orderBy:{id:'asc'}})
 check(managers.length,'No manager is available. Please contact us on WhatsApp.',503)
 const rotation=await tx.systemSetting.upsert({where:{key:'lead-rotation'},create:{key:'lead-rotation',counter:1,value:{}},update:{counter:{increment:1}}})
 const manager=managers[(rotation.counter-1)%managers.length]
 const holidays=await tx.holiday.findMany({where:{date:{gte:new Date(+now-86400000)}}})
 const dueAt=workingDeadline(now,holidays.map(h=>h.date.toISOString().slice(0,10)),settings.open,settings.close)
 const lead=await tx.lead.create({data:{...values,reference:ref('LEAD'),package:recommendation(values.answers).name,fingerprint,dueAt,assignments:{create:{staffId:manager.id}}}})
 const message='New lead '+lead.reference+' · '+lead.package+'. Please follow up in your hub.'
 await tell(tx,'lead:'+lead.id,manager.userId,'New enquiry',message)
 if(manager.phone)await notify(tx,'lead-wa:'+lead.id,manager.userId,'New enquiry',message,false,'WHATSAPP',manager.phone)
 await audit(tx,operator||null,'LEAD_ASSIGNED',lead.id)
 return {reference:lead.reference,dueAt}
 })
}
