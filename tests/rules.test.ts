import {test,expect,describe} from 'vitest'
import {commission,day,deadline,deposit,escalation,mayRead,minor,paidInFull,vat,workingDeadline} from '../src/lib/rules'
import {recommendation,packages} from '../src/lib/catalog'
import {verifyReceipt,webhookValid} from '../src/features/billing'
import {createHmac} from 'node:crypto'
import type {Payment} from '@prisma/client'
describe('recommendations',()=>{
 for(const [i,p] of packages.entries())test(p.name,()=>{
 const item=recommendation([0,i,1,2])
 expect(item.name).toBe(p.name)
 expect(item.base).toBe([100000,450000,250000,450000,1300000,250000,10000][i])
 })
 test('account lockout retains the main recommendation',()=>{
 expect(recommendation([3,2,0,0]).why).toContain('your name first')
 expect(recommendation([3,5,0,0]).why).toBe(packages[5].why)
 })
})
test('minor units, tax and deposits',()=>{
 expect(minor('100.05')).toBe(10005n)
 expect(()=>minor('-1')).toThrow()
 expect(vat(45000000n)).toBe(3375000n)
 expect(vat(100n)).toBe(8n)
 expect(deposit(101n)).toBe(51n)
 expect(deposit(101n,true)).toBe(101n)
})
test('no commission below threshold',()=>{
 expect(commission(49n,50n,300)).toBe(0n)
 expect(commission(500000n,500000n,300)).toBe(15000n)
 expect(commission(500000n,0n,300)).toBe(0n)
})
test('Lagos working hours skip weekends and configured holidays',()=>{
 expect(workingDeadline(new Date('2026-12-11T15:30:00Z'),['2026-12-14']).toISOString()).toBe('2026-12-15T09:30:00.000Z')
 expect(workingDeadline(new Date('2026-12-14T07:00:00Z')).getUTCHours()).toBe(10)
 expect(deadline(new Date(0),new Date(10*day)).getTime()).toBe(8*day)
})
test('payment escalation windows',()=>{
 expect([-1,0,2,3,4,5,9,10,30].map(n=>escalation(new Date(0),new Date(n*day)))).toEqual([null,0,0,3,3,5,5,10,10])
})
test('source files require verified full project payment',()=>{
 expect(paidInFull([])).toBe(false)
 expect(paidInFull([{total:100n,received:50n,subscriptionId:null}])).toBe(false)
 expect(mayRead('SOURCE','CLIENT',true,false)).toBe(false)
 expect(mayRead('SOURCE','CLIENT',true,true)).toBe(true)
 expect(mayRead('INTERNAL','CLIENT',true,true)).toBe(false)
 expect(mayRead('BEFORE','CLIENT',false,true)).toBe(false)
})
test('webhooks and verified receipts match server state',()=>{
 const key='test',body='{"event":"charge.success"}',signed=createHmac('sha512',key).update(body).digest('hex')
 expect(webhookValid(body,signed,key)).toBe(true)
 expect(webhookValid(body+' ',signed,key)).toBe(false)
 expect(webhookValid(body,null,key)).toBe(false)
 const p={reference:'local',amount:100n,currency:'NGN'} as Payment
 const receipt={reference:'local',amount:100,currency:'NGN',status:'success',domain:'test'}
 expect(verifyReceipt(p,receipt)).toBe(true)
 for(const changes of [{amount:99},{currency:'USD'},{status:'pending'},{domain:'live'},{reference:'other'}])expect(verifyReceipt(p,{...receipt,...changes})).toBe(false)
})
