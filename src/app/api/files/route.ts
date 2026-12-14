import {upload} from '@/features/storage'
import {check,failure,sameSite,requireUser,throttle} from '@/lib/access'
export async function POST(req:Request){
 try{
 await sameSite();const user=await requireUser('CEO','STAFF')
 await throttle('upload:'+user.id,15)
 const size=Number(req.headers.get('content-length'))
 check(size>0&&size<16*1024*1024,'Maximum file size is 15 MB.',413)
 await upload(user,await req.formData())
 return Response.json({ok:true})
 }catch(e){return failure(e)}
}
