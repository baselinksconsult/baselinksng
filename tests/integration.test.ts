import {beforeAll,afterAll,test,expect} from 'vitest'
import {randomUUID} from 'node:crypto'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync,unlinkSync} from 'node:fs'
import {PrismaClient} from '@prisma/client'
import {captureLead} from '../src/features/leads'
import {startPayment,invoice} from '../src/features/billing'
import {evaluate} from '../src/features/automation'
import {changeCard,findCard} from '../src/features/nfc'
import {download} from '../src/features/storage'
import {day} from '../src/lib/rules'
import {demo,local} from '../src/lib/env'
import {operate} from '../src/features/operations'
import {clientScope} from '../src/lib/access'
const file=join(tmpdir(),'baselinks-'+randomUUID()+'.db')
const db=new PrismaClient({datasourceUrl:'file:'+file.replaceAll('\\','/')})
const actor=(id:string)=>db.user.findUniqueOrThrow({where:{id},include:{staff:true,client:true}})
beforeAll(async()=>{
 if(!demo||!local)throw Error('Tests require demo mode')
 const sqlite=new DatabaseSync(file)
 for(const dir of readdirSync('prisma/demo/migrations').sort())if(!dir.endsWith('toml'))sqlite.exec(readFileSync(resolve('prisma/demo/migrations',dir,'migration.sql'),'utf8'))
 sqlite.close()
 Object.assign(globalThis,{baselinks:db})
 for(const id of ['ceo','rm1','rm2','a','b']){
 await db.user.create({data:{id,email:id+'@example.test',role:id==='ceo'?'CEO':id.startsWith('rm')?'STAFF':'CLIENT',name:id}})
 if(id.startsWith('rm'))await db.staff.create({data:{id,userId:id,isManager:true,phone:'12025550101'}})
 if(id.length===1)await db.client.create({data:{id,userId:id,managerId:id==='a'?'rm1':'rm2',phone:'12025550110',brands:{create:{id,name:id,projects:{create:{id,name:'Brand design'}}}}}})
 }
})
afterAll(async()=>{await db.$disconnect();unlinkSync(file)})
test('Lead rotation, duplicates and overdue notice deduplication',async()=>{
 const input={name:'Test Client',phone:'+12025550101',answers:[0,1,0,1]}
 await captureLead(input)
 await expect(captureLead(input)).rejects.toThrow('already')
 await captureLead({...input,phone:'+12025550102'})
 const rows=await db.leadAssignment.findMany({orderBy:{createdAt:'asc'}})
 expect(rows.map(r=>r.staffId)).toEqual(['rm1','rm2'])
 await evaluate(new Date(Date.now()+6*day));await evaluate(new Date(Date.now()+6*day))
 expect(await db.notification.count({where:{key:{startsWith:'lead-late:'}}})).toBe(2)
 expect(await db.notification.count({where:{channel:'WHATSAPP'}})).toBe(2)
})
test('ownership and revocable taps',async()=>{
 const manager=await actor('rm1')
 expect(await db.client.count({where:clientScope(manager)})).toBe(1)
 await expect(changeCard(manager,'b','HUB')).rejects.toThrow()
 const token=await changeCard(manager,'a','HUB')
 expect(await findCard(token!)).toBeTruthy()
 await changeCard(manager,'a','HUB',true)
 expect(await findCard(token!)).toBeNull()
})
test('project gates, payment ownership, pauses, resumption and private files',async()=>{
 const i=await invoice(db,'a','Identity',100000n,new Date(Date.now()+day))
 const version=await db.fileAsset.create({data:{projectId:'a',category:'SOURCE',name:'source.pdf',versions:{create:{key:randomUUID(),media:'application/pdf',size:100}}},include:{versions:true}})
 const a=await actor('a'),b=await actor('b'),mgr=await actor('rm1')
 const f=new FormData();for(const [k,v] of Object.entries({action:'updateProject',id:'a',progress:'20',nextStep:'Brief'}))f.set(k,v)
 await expect(operate(mgr,f)).rejects.toThrow('payment')
 await expect(download(a,version.versions[0].id)).rejects.toThrow()
 await expect(startPayment('b',i.id,0n)).rejects.toThrow()
 await startPayment('a',i.id,0n)
 await expect(startPayment('a',i.id,0n)).rejects.toThrow()
 await operate(mgr,f)
 await evaluate(new Date(Date.now()+12*day))
 expect((await db.project.findUniqueOrThrow({where:{id:'a'}})).state).toBe('PAUSED')
 await startPayment('a',i.id,53750n)
 expect((await db.project.findUniqueOrThrow({where:{id:'a'}})).state).toBe('ACTIVE')
 expect(await db.payment.count({where:{invoiceId:i.id}})).toBe(2)
 expect(await db.notification.count({where:{key:{startsWith:'due:'+i.id+':'},resolvedAt:null}})).toBe(0)
 await expect(download(b,version.versions[0].id)).rejects.toThrow()
})
