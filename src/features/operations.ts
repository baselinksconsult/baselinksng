import {z} from 'zod'
import {audit,database,transact} from '@/lib/db'
import {check,clientScope,projectScope, type Actor} from '@/lib/access'
import {day,defaultPolicy,minor,phone,name,quarter,deposit} from '@/lib/rules'
import {packages} from '@/lib/catalog'
import {changeCard} from './nfc'
import {invoice,startPayment,verifyPayment,reconcileCommission} from './billing'
import {tell,notify} from '@/lib/outbox'
import {demo,local} from '@/lib/env'
import {evaluate} from './automation'
import {hashPassword} from 'better-auth/crypto'
import {randomBytes} from 'node:crypto'
import {auth} from '@/lib/auth'

export type Result={message:string;url?:string;card?:string}
export async function operate(u:Actor,f:FormData):Promise<Result>{
 const db=database()
 const raw=(key:string)=>String(f.get(key)??'').trim()
 const get=(key:string)=>z.string().trim().min(1).max(400).parse(raw(key))
 const date=(k:string)=>z.coerce.date().parse(get(k))
 const num=(k:string,max=1e10)=>z.coerce.number().int().min(0).max(max).parse(get(k))
 const id=raw('id'), action=get('action')
 const ceo=u.role==='CEO'
 const team=u.role==='STAFF'||ceo
 const manager=ceo||!!u.staff?.isManager
 const ok={message:'Saved.'}
 const log=async (record=id)=>audit(db,u.id,action,record)
 if(action==='pay'){
 check(u.role==='CLIENT')
 const url=await startPayment(u.id,id,BigInt(z.string().regex(/^\d+$/).parse(get('received'))))
 return {message:'Payment verified.',url}
 }
 if(action==='reconcile'){
 check(ceo)
 await verifyPayment(id)
 return {message:'Provider status checked.'}
 }
 if(action==='profile'){
 const displayName=name.parse(get('displayName'))
 const contact=phone.parse(get('phone'))
 const destination=raw('destination')||null
 if(destination)check(z.url({protocol:/^https$/}).safeParse(destination).success,'Enter an HTTPS portfolio link',400)
 const data={displayName,phone:contact,bio:raw('bio').slice(0,250),instagram:z.string().regex(/^[a-zA-Z0-9_.]{0,30}$/).parse(raw('instagram')),destination}
 await transact(async tx=>{
 await tx.digitalProfile.upsert({where:{userId:u.id},update:data,create:{...data,userId:u.id}})
 if(u.client){
 const zone=get('zone')
 new Intl.DateTimeFormat('en',{timeZone:zone})
 await tx.client.update({where:{userId:u.id},data:{phone:contact,zone}})
 }
 await tx.user.update({where:{id:u.id},data:{name:displayName}})
 await audit(tx,u.id,action,u.id)
 })
 return ok
 }
 if(action==='read'){await db.notification.updateMany({where:{userId:u.id,channel:'INBOX'},data:{readAt:new Date()}});return ok}
 check(team)
 if(action==='clock'){
 check(u.staff)
 const open=await db.attendance.findUnique({where:{openKey:u.staff.id}})
 if(open)await db.attendance.updateMany({where:{id:open.id,end:null},data:{end:new Date(),openKey:null}})
 else await db.attendance.create({data:{staffId:u.staff.id,openKey:u.staff.id}})
 await log(u.staff.id);return ok
 }
 if(action==='task'){
 check(u.staff);await db.task.updateMany({where:{id,staffId:u.staff.id},data:{completed:true}})
 return ok
 }
 if(action==='campaign'){
 await db.campaign.update({where:{id},data:{preparedAt:new Date()}})
 await db.notification.updateMany({where:{key:{startsWith:'campaign:'+id+':'}},data:{resolvedAt:new Date()}})
 await log();return ok
 }
 if(action==='reply'||action==='assignLead'){
 check(manager)
 await transact(async tx=>{
 const lead=await tx.lead.findFirst({where:{id,respondedAt:null,assignments:{some:{endedAt:null,...(!ceo?{staffId:u.staff!.id}:{})}}}})
 check(lead)
 if(action==='reply'){
 await tx.lead.update({where:{id},data:{respondedAt:new Date(),note:get('note')}})
 await tx.notification.updateMany({where:{key:{startsWith:'lead-late:'+id+':'}},data:{resolvedAt:new Date()}})
 }else{
 check(ceo)
 const staff=await tx.staff.findFirstOrThrow({where:{id:get('manager'),isManager:true,user:{active:true}}})
 await tx.leadAssignment.updateMany({where:{leadId:id,endedAt:null},data:{endedAt:new Date()}})
 const row=await tx.leadAssignment.create({data:{leadId:id,staffId:staff.id}})
 await tell(tx,'assignment:'+row.id,staff.userId,'Lead assigned',lead.reference)
 }
 await audit(tx,u.id,action,id)
 })
 return ok
 }
 if(action==='createProject'){
 const brand=await db.brand.findFirst({where:{id:get('brand'),client:clientScope(u)}})
 check(brand)
 const loyalty=ceo&&f.has('loyalty')
 const created=await db.project.create({data:{brandId:brand.id,name:name.parse(get('name')),promisedAt:raw('date')?date('date'):null,loyalty}})
 await log(created.id);return ok
 }
 if(action==='appointment'||action==='brand'){
 const customer=await db.client.findFirst({where:{id,...clientScope(u)}})
 check(customer)
 if(action==='brand')await db.brand.create({data:{clientId:id,name:name.parse(get('name'))}})
 else{
 const startsAt=date('date')
 const a=await db.appointment.create({data:{clientId:id,title:get('title'),startsAt}})
 await tell(db,'appointment:'+a.id,customer.userId,'New appointment',a.title+' · '+startsAt.toUTCString())
 }
 await log();return ok
 }
 if(['updateProject','milestone','complete','archive','taskNew','case','invoice','protect'].includes(action)){
 await transact(async tx=>{
 const project=await tx.project.findFirst({where:{id,...projectScope(u)},include:{brand:{include:{client:true}},invoices:true}})
 check(project)
 const customer=project.brand.client
 if(action==='invoice'||action==='protect'){
 check(ceo)
 const amount=minor(get('amount'))
 check(amount>0n,'Enter a positive amount.',400)
 if(action==='invoice')await invoice(tx,id,get('label'),amount,date('date'),get('currency'))
 else await tx.subscription.create({data:{projectId:id,clientId:customer.id,amount,nextAt:date('date')}})
 }else if(action==='case'){
 await tx.caseStudy.upsert({where:{projectId:id},create:{projectId:id,title:get('title'),industry:get('industry'),direction:get('direction'),challenge:get('challenge'),solution:get('solution'),results:get('results'),deliverables:get('deliverables')},update:{title:get('title'),industry:get('industry'),direction:get('direction'),challenge:get('challenge'),solution:get('solution'),results:get('results'),deliverables:get('deliverables'),approvedAt:null}})
 }else if(action==='archive'){
 await tx.fileAsset.updateMany({where:{id:get('asset'),projectId:id},data:{archived:true}})
 }else if(action==='milestone'){
 await tx.projectMilestone.create({data:{projectId:id,title:get('title'),dueAt:date('date')}})
 }else if(action==='taskNew'){
 const staffId=ceo?get('staff'):u.staff!.id
 check(staffId===customer.managerId||ceo)
 await tx.task.create({data:{staffId,projectId:id,title:get('title'),dueAt:date('date')}})
 }else{
 const canWork=project.state==='ACTIVE'&&project.invoices.some(i=>!i.subscriptionId)&&project.invoices.filter(i=>!i.subscriptionId).every(i=>i.received>=deposit(i.total,project.loyalty))
 if(action==='complete'){
 check(canWork,'Work requires a verified deposit and an active project.',409)
 await tx.projectMilestone.updateMany({where:{id:get('milestone'),projectId:id},data:{completed:true}})
 }else{
 const progress=num('progress',100)
 check(project.state!=='DELIVERED'&&(canWork||progress===project.progress),'Verify the required payment before starting or continuing work.',409)
 const promisedAt=raw('date')?date('date'):project.promisedAt
 if(promisedAt)check(+promisedAt>+project.createdAt,'Choose a date after project creation.',400)
 const nextStep=get('nextStep')
 await tx.project.update({where:{id},data:{progress,nextStep,promisedAt,...(progress===100?{state:'DELIVERED',deliveredAt:new Date()}:{})}})
 if(promisedAt||progress===100)await tx.notification.updateMany({where:{key:{startsWith:'delivery:'+id+':'}},data:{resolvedAt:new Date()}})
 await tell(tx,'project:'+crypto.randomUUID(),customer.userId,project.name+' · '+progress+'%',nextStep)
 }
 }
 await audit(tx,u.id,action,id)
 })
 return ok
 }
 if(action==='issue'||action==='revoke'){
 const card=await changeCard(u,id,z.enum(['TAP','PROFILE','HUB']).parse(get('level')),action==='revoke')
 return {message:card?'Card issued. Save this link now.':'Card revoked.',card:card||undefined}
 }
 check(ceo)
 if(action==='simulation'){
 check(local&&demo)
 await evaluate(new Date(Date.now()+num('offset',14)*day))
 return {message:'Local workflow run complete.'}
 }
 if(action==='approve'||action==='withdraw'){
 await db.caseStudy.update({where:{id},data:{approvedAt:action==='approve'?new Date():null}})
 }else if(action==='tier'){
 const manager=await db.staff.findFirstOrThrow({where:{id:get('manager'),isManager:true,user:{active:true}}})
 await db.client.update({where:{id},data:{managerId:manager.id,tier:z.enum(['PREMIUM','PARTNER','STANDARD']).parse(get('tier')),stage:z.enum(['FIRST_JOB','RETURNING','RETAINER','PARTNER']).parse(get('stage'))}})
 }else if(action==='holiday'){
 const at=date('date')
 await db.holiday.create({data:{name:get('name'),date:at,campaign:{create:{deadline:new Date(+at-day*14)}}}})
 }else if(action==='pricing'){
 const value=packages.map((_,i)=>num('price'+i))
 check(value.every(p=>p>0),'Set a positive price.',400)
 await db.systemSetting.upsert({where:{key:'pricing'},update:{value},create:{key:'pricing',value}})
 }else if(action==='target'){
 const data={minimum:minor(get('minimum')),full:minor(get('full')),basisPoints:num('basisPoints',10000)}
 check(data.minimum>0n&&data.full>=data.minimum,'Check your quarterly targets.',400)
 const period=quarter()
 await transact(async tx=>{
 await tx.target.upsert({where:{period_staffId:{period,staffId:id}},create:{...data,staffId:id,period},update:data})
 await tx.commission.updateMany({where:{period,staffId:id},data:{amount:0n}})
 await reconcileCommission(tx,id,period)
 })
 }else if(action==='settings'){
 const value={...defaultPolicy,open:num('open',22),close:num('close',23),smallLimit:num('smallLimit'),weekGoal:num('weekGoal'),monthGoal:num('monthGoal'),quarterGoal:num('quarterGoal'),month3:num('month3'),month6:num('month6'),month12:num('month12'),bonus:num('bonus'),officer:raw('officer').slice(0,150)}
 check(value.open<value.close&& !/\d{10}/.test(value.officer),'Check office hours. Do not include account numbers.',400)
 await db.systemSetting.upsert({where:{key:'policy'},create:{key:'policy',value},update:{value}})
 }else if(action==='invite'){
 const email=z.email().parse(get('email')).toLowerCase()
 const role=z.enum(['CLIENT','STAFF']).parse(get('role'))
 const password=await hashPassword(randomBytes(36).toString('base64url'))
 const phoneNumber=phone.parse(get('phone'))
 const created=await transact(async tx=>{
 const userId=crypto.randomUUID()
 const user=await tx.user.create({data:{id:userId,email,name:name.parse(get('name')),role,emailVerified:demo,accounts:{create:{id:crypto.randomUUID(),providerId:'credential',accountId:userId,password}}}})
 if(role==='CLIENT'){
 const m=await tx.staff.findFirstOrThrow({where:{isManager:true,id:get('manager'),user:{active:true}}})
 await tx.client.create({data:{userId,phone:phoneNumber,managerId:m.id,brands:{create:{name:get('brand')}}}})
 }else await tx.staff.create({data:{userId,isManager:f.has('managerRole'),phone:phoneNumber}})
 await audit(tx,u.id,action,user.id)
 return user
 })
 await auth().api.requestPasswordReset({body:{email:created.email,redirectTo:'/reset-password'}})
 return {message:'Account created. Check the password setup email queue.'}
 }else if(action==='message'){
 const recipient=await db.user.findUniqueOrThrow({where:{id}})
 await notify(db,'internal:'+crypto.randomUUID(),recipient.id,get('subject'),get('body'))
 }else if(action==='revokeSessions'){
 await db.session.deleteMany({where:{userId:id}})
 }else check(false)
 await log();return ok
}
