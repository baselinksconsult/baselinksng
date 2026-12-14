import {auth} from '@/lib/auth'
import {sameSite,throttle,failure} from '@/lib/access'
import {audit,database} from '@/lib/db'
export const runtime='nodejs'
async function handle(request:Request) {
 try{
 const path=new URL(request.url).pathname
 if(request.method==='POST'){
  await sameSite()
  if(/sign-in|password|two-factor/.test(path))await throttle('auth'+path,15)
 }
 const response=await auth().handler(request)
 if(!response.ok&&path.endsWith('/sign-in/email'))await audit(database(),null,'LOGIN_FAILED','email')
 return response
 }catch(e){return failure(e)}
}
export {handle as GET,handle as POST}
