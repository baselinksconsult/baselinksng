import {headers} from 'next/headers'
import {redirect} from 'next/navigation'
import {auth} from './auth'
import {database} from './db'
import {demo,origin,production,local,required} from './env'
import {Redis} from '@upstash/redis'
import {createHash} from 'node:crypto'
import type {Role} from '@prisma/client'
export class Fault extends Error {constructor(message:string,readonly status=400){super(message)}}
export function check(ok:unknown,msg='Access denied',status=403):asserts ok{if(!ok)throw new Fault(msg,status)}
export const hash=(value:string)=>createHash('sha256').update(value).digest('hex')
export const portal=(role:Role)=>'/'+role.toLowerCase()
export async function viewer(){
 if(demo&&!local)return null
 const session=await auth().api.getSession({headers:await headers()})
 if(!session)return null
 const user=await database().user.findUnique({where:{id:session.user.id},include:{staff:true,client:true}})
 return user?.active?user:null
}
export type Actor=NonNullable<Awaited<ReturnType<typeof viewer>>>
export async function pageUser(role?:Role){
 const user=await viewer()
 if(!user)redirect('/login')
 if(!demo&&!user.twoFactorEnabled)redirect('/security')
 if(role&&role!==user.role)redirect(portal(user.role))
 return user
}
export async function requireUser(...roles:Role[]){
 const user=await viewer()
 check(user&&(demo||user.twoFactorEnabled),'Sign in required',401)
 check(!roles.length||roles.includes(user.role))
 return user
}
export function clientScope(user:Actor){
 if(user.role==='CEO')return {}
 if(user.role==='CLIENT')return {userId:user.id}
 check(user.staff)
 return {managerId:user.staff.id}
}
export const projectScope=(user:Actor)=>({brand:{client:clientScope(user)}})
export async function sameSite(){
 const h=await headers()
 check(h.get('origin')===origin,'Invalid request origin')
}
const limits=new Map<string,{count:number;expires:number}>()
export async function throttle(scope:string,max=10,seconds=60){
 const h=await headers()
 const ip=production?h.get('x-real-ip')||'shared':'local'
 const key='bl:'+hash(scope+ip)
 if(!demo && (production||process.env.UPSTASH_REDIS_REST_URL)){
 const redis=new Redis({url:required('UPSTASH_REDIS_REST_URL'),token:required('UPSTASH_REDIS_REST_TOKEN')})
 const count=await redis.incr(key)
 if(count===1)await redis.expire(key,seconds)
 check(count<=max,'Please try again later.',429)
 }else{
 const now=Date.now()
 for(const [k,v] of limits)if(v.expires<=now)limits.delete(k)
 const obj=limits.get(key)||{count:0,expires:now+seconds*1000}
 limits.set(key,obj)
 check(++obj.count<=max,'Please try again later.',429)
 }
}
export function failure(e:unknown){
 if(e instanceof Fault)return Response.json({error:e.message},{status:e.status})
 if(e instanceof Error&&e.name==='ZodError')return Response.json({error:'Check your entries.'},{status:400})
 return Response.json({error:'Unable to complete this request. Please try again.'},{status:503})
}
