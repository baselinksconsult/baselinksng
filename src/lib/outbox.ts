import type {Tx} from './db'
import type {Channel, Notification} from '@prisma/client'
import {previewOnly,production,required} from './env'
export async function notify(tx:Tx,key:string,userId:string|null,subject:string,body:string,urgent=false,channel:Channel='INBOX',destination?:string){
 return tx.notification.upsert({where:{key},update:{},create:{userId,key,subject,body,urgent,channel,destination}})
}
export async function alertCEO(tx:Tx,key:string,subject:string,body:string){
 const ceos=await tx.user.findMany({where:{role:'CEO',active:true},select:{id:true}})
 for(const who of ceos)await notify(tx,key+':'+who.id,who.id,subject,body,true)
}
export async function tell(tx:Tx,key:string,userId:string,subject:string,body:string){
 const user=await tx.user.findUniqueOrThrow({where:{id:userId},select:{email:true}})
 await notify(tx,key,userId,subject,body)
 await notify(tx,key+':email',userId,subject,body,false,'EMAIL',user.email)
}
export async function deliver(n:Notification){
 if(previewOnly||!n.destination||n.channel==='INBOX')return
 const email=n.channel==='EMAIL'
 const to=production?n.destination:required(email?'TEST_RECIPIENT_EMAIL':'TEST_RECIPIENT_PHONE')
 const url=email?'https://api.resend.com/emails':'https://graph.facebook.com/'+required('WHATSAPP_GRAPH_VERSION')+'/'+required('WHATSAPP_PHONE_NUMBER_ID')+'/messages'
 const payload=email?{from:required('EMAIL_FROM'),to:[to],subject:n.subject,text:n.body}:{messaging_product:'whatsapp',to,type:'template',template:{name:required('WHATSAPP_TEMPLATE'),language:{code:'en'},components:[{type:'body',parameters:[{type:'text',text:n.body}]}]}}
 const headers:Record<string,string>={'Content-Type':'application/json',Authorization:'Bearer '+required(email?'RESEND_API_KEY':'WHATSAPP_ACCESS_TOKEN')}
 if(email)headers['Idempotency-Key']=n.id
 const res=await fetch(url,{method:'POST',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)})
 if(!res.ok)throw Error('Delivery failed')
}
