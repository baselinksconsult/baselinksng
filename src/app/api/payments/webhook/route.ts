import {verifyPayment,webhookValid} from '@/features/billing'
import {paymentEnabled,required} from '@/lib/env'
import {failure} from '@/lib/access'
export async function POST(req:Request){
 if(!paymentEnabled())return new Response(null,{status:404})
 const body=await req.text()
 if(!webhookValid(body,req.headers.get('x-paystack-signature'),required('PAYSTACK_SECRET_KEY')))return new Response(null,{status:401})
 try{
 const event=JSON.parse(body)
 if(event.event==='charge.success')await verifyPayment(event.data.reference)
 return Response.json({received:true})
 }catch(e){return failure(e)}
}
