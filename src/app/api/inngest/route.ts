import type {NextRequest} from 'next/server'
import {Inngest} from 'inngest'
import {serve} from 'inngest/next'
import {evaluate,dispatch} from '@/features/automation'
import {local} from '@/lib/env'
const inngest=new Inngest({id:'baselinks',isDev:local&&process.env.INNGEST_DEV==='1'})
const functions=[
 inngest.createFunction({id:'business-deadlines',retries:4,concurrency:1},{cron:'*/5 * * * *'},async()=>{await evaluate();return {ok:true}}),
 inngest.createFunction({id:'outbox',retries:4,concurrency:1},{cron:'* * * * *'},async()=>{await dispatch();return {ok:true}})
]
const handlers=serve({client:inngest,functions})
function allowed(){
 return local?process.env.INNGEST_DEV==='1':!!process.env.INNGEST_SIGNING_KEY
}
export async function GET(req:NextRequest){return allowed()?handlers.GET(req,undefined):new Response(null,{status:404})}
export async function POST(req:NextRequest){return allowed()?handlers.POST(req,undefined):new Response(null,{status:404})}
export async function PUT(req:NextRequest){return allowed()?handlers.PUT(req,undefined):new Response(null,{status:404})}
