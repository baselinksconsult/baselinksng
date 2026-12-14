import {captureLead} from '@/features/leads'
import {sameSite,throttle,failure,requireUser} from '@/lib/access'
export async function POST(request:Request){
 try{
 await sameSite()
 await throttle('leads',12,300)
 const body=await request.json()
 const actor=body.staff?await requireUser('STAFF','CEO'):null
 return Response.json(await captureLead(body,actor?.id),{status:201})
 }catch(e){return failure(e)}
}
