import {randomUUID,createHmac,timingSafeEqual} from 'node:crypto'
import {type Tx,transact,audit,database} from '@/lib/db'
import {check,Fault} from '@/lib/access'
import {commission,deposit,vat,quarter} from '@/lib/rules'
import {policy} from '@/lib/policy'
import {tell,alertCEO} from '@/lib/outbox'
import {demo,paymentEnabled,required} from '@/lib/env'
import type {Invoice,Payment} from '@prisma/client'

export const ref=(prefix:string)=>prefix+'-'+randomUUID().replaceAll('-','').slice(0,16).toUpperCase()
export async function invoice(tx:Tx,projectId:string,label:string,subtotal:bigint,dueAt:Date,currency='NGN',subscriptionId?:string,cycle?:string){
 const tax=vat(subtotal),total=subtotal+tax
 const config=await policy(tx)
 check(subtotal>0n&&['USD','NGN'].includes(currency),'Check amount and currency.',400)
 const i=await tx.invoice.create({data:{projectId,reference:ref('BL'),dueAt,subtotal,vat:tax,total,currency,subscriptionId,cycle,bank:currency==='USD'||total>=BigInt(config.smallLimit)*100n?config.bankLarge:config.bankOnline,items:{create:{amount:subtotal,label}}},include:{project:{include:{brand:{include:{client:true}}}}}})
 await tell(tx,'invoice:'+i.id,i.project.brand.client.userId,'New invoice · '+i.reference,'An invoice for '+label+' is ready in your hub.')
 return i
}
export function requiredNow(i:Invoice,loyalty:boolean){
 const min=deposit(i.total,loyalty||!!i.subscriptionId)
 return (i.received<min?min:i.total)-i.received
}
export function webhookValid(body:string,signature:string|null,key:string){
 if(!signature||!/^[0-9a-f]{128}$/i.test(signature))return false
 return timingSafeEqual(createHmac('sha512',key).update(body).digest(),Buffer.from(signature,'hex'))
}
export async function reconcileCommission(tx:Tx,staffId:string,period:string){
 const target=await tx.target.findUnique({where:{period_staffId:{period,staffId}}})
 if(!target)return
 const rows=await tx.payment.findMany({where:{state:'VERIFIED',currency:'NGN',commission:{staffId,period}},orderBy:[{verifiedAt:'asc'},{id:'asc'}]})
 const total=rows.reduce((s,p)=>s+p.amount,0n)
 if(!target.minimum||total<target.minimum||!rows.length)return
 let amount=0n,previous=0n
 for(const p of rows){
 amount+=p.amount
 const cumulative=commission(amount,1n,target.basisPoints)
 await tx.commission.update({where:{paymentId:p.id},data:{amount:cumulative-previous}})
 previous=cumulative
 }
}
export function verifyReceipt(p:Payment,data:{reference:string;amount:number;currency:string;status:string;domain:string}){
 return data.status==='success'&&data.domain==='test'&&data.reference===p.reference&&data.currency===p.currency&&Number.isSafeInteger(data.amount)&&BigInt(data.amount)===p.amount
}
async function settle(reference:string,providerId:string,provider:string) {
 return transact(async tx=>{
 const p=await tx.payment.findUniqueOrThrow({where:{reference},include:{invoice:{include:{project:{include:{brand:{include:{client:true}}}}}}}})
 if(p.state==='VERIFIED')return p
 check(p.provider===provider&&p.state==='PENDING')
 const i=p.invoice,proj=i.project,customer=proj.brand.client
 const received=i.received+p.amount
 check(p.amount>0n&&p.currency===i.currency&&received<=i.total,'Payment needs manual reconciliation.',409)
 const paid=received===i.total
 const now=new Date()
 await tx.payment.update({where:{id:p.id},data:{state:'VERIFIED',providerId,verifiedAt:now}})
 await tx.invoice.update({where:{id:i.id},data:{received,paidAt:paid?now:null}})
 if(paid)await tx.notification.updateMany({where:{key:{startsWith:'due:'+i.id+':'}},data:{resolvedAt:now}})
 const invoices=await tx.invoice.findMany({where:{projectId:proj.id}})
 const work=invoices.filter(x=>!x.subscriptionId)
 const ready=work.length>0&&work.every(x=>x.received>=deposit(x.total,proj.loyalty))&&!invoices.some(x=>!x.paidAt&&+x.dueAt<=+now-10*86400000)
 if(ready&&proj.state!=='DELIVERED')await tx.project.update({where:{id:proj.id},data:{state:'ACTIVE'}})
 if(i.currency==='NGN'){
 await tx.commission.create({data:{staffId:customer.managerId,paymentId:p.id,period:quarter(now),amount:0n}})
 await reconcileCommission(tx,customer.managerId,quarter(now))
 }
 await audit(tx,customer.userId,'PAYMENT_VERIFIED',reference)
 await tell(tx,'receipt:'+p.id,customer.userId,'Payment verified','Receipt recorded for '+i.reference+'.')
 const staff=await tx.staff.findUniqueOrThrow({where:{id:customer.managerId}})
 await tell(tx,'receipt-rm:'+p.id,staff.userId,'Payment received',proj.name+' · '+i.reference)
 return p
 })
}
async function paystack(path:string,body?:object){
 check(paymentEnabled(),'Payment processing is disabled.',503)
 const response=await fetch('https://api.paystack.co/transaction/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+required('PAYSTACK_SECRET_KEY'),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(12000)})
 if(!response.ok)throw new Fault('Provider unavailable. Check payment status before trying again.',503)
 const payload=await response.json()
 check(payload.status===true&&payload.data,'No transaction returned.',502)
 return payload.data
}
export async function verifyPayment(reference:string){
 check(paymentEnabled())
 const db=database(),p=await db.payment.findUniqueOrThrow({where:{reference}})
 check(p.provider==='PAYSTACK')
 if(p.state==='VERIFIED')return
 const data=await paystack('verify/'+encodeURIComponent(reference))
 if(['failed','abandoned','reversed'].includes(data.status)){
 await db.payment.updateMany({where:{id:p.id,state:'PENDING'},data:{state:'FAILED'}})
 await audit(db,null,'PAYMENT_FAILED',reference)
 return
 }
 if(data.status!=='success')return
 if(!verifyReceipt(p,data)||!data.id){
 await alertCEO(db,'mismatch:'+p.id,'Payment verification mismatch',reference)
 throw new Fault('Transaction is under review.',409)
 }
 await settle(reference,'paystack-'+data.id,'PAYSTACK')
}
export async function startPayment(userId:string,invoiceId:string,expected:bigint){
 check(demo||paymentEnabled(),'Online payments are awaiting approval.',403)
 const p=await transact(async tx=>{
 const i=await tx.invoice.findFirst({where:{id:invoiceId,project:{brand:{client:{userId}}}},include:{project:{include:{brand:{include:{client:{include:{user:true}}}}}},payments:{where:{state:'PENDING'}}}})
 check(i)
 const amount=requiredNow(i,i.project.loyalty)
 check(i.received===expected&&amount>0n,'Invoice has changed. Refresh before paying.',409)
 check(!i.payments.length,'Reconcile the pending payment first.',409)
 const payment=await tx.payment.create({data:{invoiceId,currency:i.currency,amount,reference:ref('PAY'),provider:demo?'DEMO':'PAYSTACK'}})
 await audit(tx,userId,'PAYMENT_STARTED',payment.reference)
 return {...payment,email:i.project.brand.client.user.email}
 })
 if(demo){await settle(p.reference,'demo-'+p.reference,'DEMO');return}
 const data=await paystack('initialize',{email:p.email,currency:p.currency,amount:Number(p.amount),reference:p.reference})
 check(data.reference===p.reference&&new URL(data.authorization_url).origin==='https://checkout.paystack.com','Unexpected provider response.',502)
 return String(data.authorization_url)
}
