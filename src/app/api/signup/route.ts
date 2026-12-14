import {z} from 'zod'
import {sameSite,throttle,failure} from '@/lib/access'
import {transact} from '@/lib/db'
import {notify} from '@/lib/outbox'
import {origin} from '@/lib/env'
const signup=z.object({list:z.enum(['academy','letter','periscopers','book','rate-card-2026','own-it-checklist']),name:z.string().trim().max(100).optional(),email:z.email().max(254).transform(x=>x.toLowerCase()),message:z.string().trim().max(500).optional()})
export async function POST(req:Request){
 try{
 await sameSite();await throttle('subscriptions')
 const {list,email,name,message}=signup.parse(await req.json())
 const download=['rate-card-2026','own-it-checklist'].includes(list)?'/resources/'+list+'.pdf':null
 const subject=download?'Your Baselinks resource':list==='book'?'Book notification request':list==='periscopers'?'Invitation requested':'Subscription confirmed'
 await transact(async tx=>{
 if(list==='periscopers'){
 const update={name:z.string().min(2).parse(name),message:z.string().min(2).parse(message)}
 await tx.communityRequest.upsert({where:{email},create:{email,...update},update})
 }
 const item=await tx.newsletterSubscriber.upsert({where:{email_list:{email,list}},update:{},create:{email,list}})
 await notify(tx,'list:'+item.id,null,subject,download?origin+download:'Thank you. Your request for '+list+' has been recorded.',false,'EMAIL',email)
 })
 return Response.json({download,subject})
 }catch(e){return failure(e)}
}
