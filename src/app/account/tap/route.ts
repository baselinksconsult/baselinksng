import {viewer,portal} from '@/lib/access'
import {database,audit} from '@/lib/db'
import {origin,demo} from '@/lib/env'
export async function GET(request:Request){
 const id=new URL(request.url).searchParams.get('id'),user=await viewer()
 if(!id||!user||(!demo&&!user.twoFactorEnabled))return Response.redirect(origin+'/login')
 const db=database()
 const result=await db.nFCTap.updateMany({where:{id,expiresAt:{gt:new Date()},consumedAt:null,card:{ownerId:user.id,revokedAt:null,level:'HUB'}},data:{consumedAt:new Date()}})
 if(!result.count)return new Response('This tap has expired, was revoked, or belongs to another account.',{status:403})
 await audit(db,user.id,'TAP_REDEEMED',id)
 return Response.redirect(origin+portal(user.role))
}
