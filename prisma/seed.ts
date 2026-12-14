import 'dotenv/config'
import {existsSync,writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {hashPassword} from 'better-auth/crypto'
import {database} from '../src/lib/db'
import {demo,local} from '../src/lib/env'
import {day,quarter,vat} from '../src/lib/rules'

async function main(){
 if(!local||!demo)throw Error('Fictional data is limited to the local SQLite database')
 mkdirSync('.local',{recursive:true})
 if(!existsSync('.local/auth-key'))writeFileSync('.local/auth-key',randomBytes(48).toString('hex'),{mode:0o600,flag:'wx'})
 const db=database()
 if(await db.systemSetting.findUnique({where:{key:'seed-v1'}}))return
 const profiles=[
 ['ceo','Amina Okoye'],['rm','Efe Ajayi'],['staff','Rosa Adeniyi'],['standard','Kemi Adele'],['premium','Dayo King'],['partner','Fola Belle'],['rm2','Wale John'],['studio','Tim Ojo'],['atelier','Nora Ani'],['loft','Amy Dot']
 ]
 const file='.local/accounts.json'
 const passwords:Record<string,string>=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):Object.fromEntries(profiles.map(([id])=>[id,randomBytes(16).toString('base64url')]))
 if(!existsSync(file))writeFileSync(file,JSON.stringify(passwords,null,2),{mode:0o600,flag:'wx'})
 const hashed=await Promise.all(profiles.map(([id])=>hashPassword(passwords[id])))
 const now=Date.now(),date=(n:number)=>new Date(now+day*n)
 const period=quarter()
 await db.$transaction(async tx=>{
 for(const [i,[id,name]] of profiles.entries()){
 const role=id==='ceo'?'CEO':id==='staff'||id.startsWith('rm')?'STAFF':'CLIENT'
 await tx.user.create({data:{id,name,email:id+'@example.test',emailVerified:true,role,accounts:{create:{id:'credential-'+id,accountId:id,providerId:'credential',password:hashed[i]}}}})
 if(role==='STAFF')await tx.staff.create({data:{id,userId:id,isManager:id.startsWith('rm'),joined:date(-102),phone:'1202555010'+i,targets:{create:{period,minimum:100000000n,full:300000000n,basisPoints:300}}}})
 await tx.notification.create({data:{key:'welcome-'+id,userId:id,channel:'INBOX',subject:'Welcome to Baselinks',body:'Your workspace is ready. Check upcoming dates and next steps.'}})
 }
 for(const [i,id] of ['standard','premium','partner','studio','atelier','loft'].entries()){
 const phone='1202555011'+i
 const name=['Lime House','Juniper Press','Pebble Studio','Cocoa Paper','Clay & Kin','Loft Goods'][i]
 await tx.client.create({data:{id,userId:id,phone,managerId:i===5?'rm2':'rm',tier:i===2?'PARTNER':i===1?'PREMIUM':'STANDARD',stage:i===2?'PARTNER':i===1?'RETAINER':'FIRST_JOB',zone:i===1?'America/New_York':'Africa/Lagos',brands:{create:[{id,name},...(i===2?[{name:'Pebble Events'},{name:'River Tea'}]:[])]}}})
 await tx.appointment.create({data:{clientId:id,title:'Design review',startsAt:date(3+i)}})
 const subtotal=BigInt([450000,450000,1300000,250000,100000,250000][i])*100n,total=subtotal+vat(subtotal)
 const received=i===0||i===5?0n:i===2?total:total/2n
 const label=['Brand identity','Business website','Packaging launch','Visual refresh','Discovery','Brand audit'][i]
 await tx.project.create({data:{id,brandId:id,name:label,createdAt:date(-15),promisedAt:i===1?null:date(i===2?-1:12),nextStep:'Confirm the creative brief',progress:received?45:0,state:received?'ACTIVE':'DEPOSIT',milestones:{create:{title:'First presentation',dueAt:date(5)}},invoices:{create:{id,reference:'BL-TEST-00'+i,issuedAt:date(-14),dueAt:date(i===5?-6:8),subtotal,total,vat:vat(subtotal),received,paidAt:received===total?date(-3):null,bank:'Providus',items:{create:{label,amount:subtotal}},payments:received?{create:{amount:received,reference:'DEMO-'+i,state:'VERIFIED',currency:'NGN',provider:'DEMO',verifiedAt:date(-3)}}:undefined}}}})
 }
 for (const p of await tx.payment.findMany())await tx.commission.create({data:{paymentId:p.id,staffId:'rm',period:quarter(p.verifiedAt!),amount:0n}})
 await tx.subscription.create({data:{clientId:'premium',projectId:'premium',amount:3000000n,nextAt:new Date()}})
 await tx.task.create({data:{staffId:'staff',title:'Review this week’s campaign layouts',dueAt:date(1)}})
 await tx.task.create({data:{staffId:'rm',title:'Confirm packaging delivery',projectId:'partner',dueAt:date(1)}})
 await tx.lead.create({data:{name:'Ife Allen',reference:'BL-TEST-LEAD',phone:'12025550190',dueAt:date(-1),createdAt:date(-2),package:'Visual Refresh',answers:[1,2,0,1],fingerprint:'fixture',assignments:{create:{staffId:'rm'}}}})
 await tx.holiday.create({data:{name:'Studio holiday',date:date(12),campaign:{create:{deadline:date(-2)}}}})
 await tx.systemSetting.create({data:{key:'policy',value:{weekGoal:1000000,monthGoal:3000000,quarterGoal:9000000}}})
 await tx.systemSetting.create({data:{key:'seed-v1',value:true}})
 },{timeout:20000})
 console.log('Demo seeded. Local credentials are in .local/accounts.json.')
}
main().catch(()=>{console.error('Unable to seed. Check the local migration and demo configuration.'); process.exitCode=1}).finally(async()=>{if(local&&demo)await database().$disconnect()})
