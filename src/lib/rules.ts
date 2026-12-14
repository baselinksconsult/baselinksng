import {z} from 'zod'
import {questions} from './catalog'
export const phone=z.string().trim().regex(/^\+?[\d ()-]{7,24}$/).transform(v=>v.replace(/\D/g,'').replace(/^0/,'234')).pipe(z.string().regex(/^[1-9]\d{7,14}$/,'Enter a valid WhatsApp number'))
export const name=z.string().trim().min(2).max(100)
export const contact=z.object({name,phone:z.string().trim().refine(v=>phone.safeParse(v).success,'Enter a valid WhatsApp number')})
export const leadInput=contact.extend({phone,answers:z.array(z.number().int()).length(4).refine(a=>a.every((i,n)=>!!questions[n]?.answers[i]))})
export const day=86400000
export const defaultPolicy={open:9,close:17,smallLimit:500000,weekGoal:0,monthGoal:0,quarterGoal:0,month3:0,month6:0,month12:0,bonus:0,officer:'',bankOnline:'Providus',bankLarge:'UBA domiciliary'}
export function workingDeadline(at:Date,holidays:string[]=[],open=9,close=17){
 if(open<0||close>24||open>=close)throw Error('Invalid office hours')
 // Lagos is UTC+1 all year. Date arithmetic stays independent of the server time zone.
 const hour=3600000
 const local=new Date(at.getTime()+hour)
 let left=2*hour
 while(left>0){
  const start=new Date(local);start.setUTCHours(open,0,0,0)
  const end=new Date(local);end.setUTCHours(close,0,0,0)
  if(![0,6].includes(local.getUTCDay())&&!holidays.includes(local.toISOString().slice(0,10))){
   const from=Math.max(+start,+local)
   if(from+left<=+end)return new Date(from+left-hour)
   left-=Math.max(0,+end-from)
  }
  local.setUTCHours(24,0,0,0)
 }
 throw Error('No working hours')
}
export function escalation(due:Date,now:Date){
 const days=Math.floor((+now-+due)/day)
 return days>=10?10:days>=5?5:days>=3?3:days>=0?0:null
}
export const deadline=(start:Date,end:Date)=>new Date(+start+Math.floor((+end-+start)*.8))
export function quarter(date=new Date()){
 const d=new Date(+date+3600000)
 return d.getUTCFullYear()+'-Q'+(Math.floor(d.getUTCMonth()/3)+1)
}
export function vat(subtotal:bigint){return (subtotal*75n+500n)/1000n}
export function deposit(total:bigint,loyalty=false){return loyalty?total:(total+1n)/2n}
export function commission(received:bigint,minimum:bigint,basisPoints:number){
 return minimum>0n && received>=minimum ? (received*BigInt(basisPoints)+5000n)/10000n:0n
}
export function minor(value:string){
 if(!/^\d{1,10}(\.\d{1,2})?$/.test(value))throw Error('Invalid amount')
 const [major,part='']=value.split('.')
 return BigInt(major)*100n+BigInt(part.padEnd(2,'0'))
}
export function money(value:bigint,currency='NGN'){
 return new Intl.NumberFormat('en-NG',{style:'currency',currency,minimumFractionDigits:value%100n===0n?0:2}).format(Number(value)/100)
}
export function mayRead(category:string,role:string,owns:boolean,paid:boolean){
 if(!owns)return false
 return role!=='CLIENT' || (category!=='INTERNAL' && (category!=='SOURCE'||paid))
}
export function paidInFull(invoices:{total:bigint;received:bigint;subscriptionId:string|null}[]){
 const project=invoices.filter(i=>!i.subscriptionId)
 return project.length>0 && project.every(i=>i.received>=i.total)
}
export const dateLabel=(d:Date|null,zone='Africa/Lagos')=>d? d.toLocaleString('en-GB',{timeZone:zone,dateStyle:'medium',timeStyle:'short'}):'Unscheduled'
