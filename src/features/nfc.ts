import {randomBytes} from 'node:crypto'
import {audit,transact,database} from '@/lib/db'
import {type Actor,hash,check,clientScope} from '@/lib/access'
import type {CardLevel} from '@prisma/client'
export async function changeCard(actor:Actor,ownerId:string,level:CardLevel,revoke=false){
 const token=randomBytes(32).toString('base64url')
 return transact(async tx=>{
 check(actor.role==='CEO'||(actor.staff?.isManager&&await tx.client.findFirst({where:{...clientScope(actor),userId:ownerId}})))
 const owner=await tx.user.findFirst({where:{id:ownerId,active:true},include:{profile:true}})
 check(owner)
 await tx.nFCCard.updateMany({where:{ownerId,revokedAt:null},data:{revokedAt:new Date()}})
 if(!revoke){
 check(level==='HUB'||owner.profile,'Create a digital profile before issuing this level.',400)
 await tx.nFCCard.create({data:{ownerId,tokenHash:hash(token),level}})
 }
 await audit(tx,actor.id,revoke?'CARD_REVOKED':'CARD_REISSUED',ownerId)
 return revoke?null:token
 })
}
export async function findCard(token:string){
 if(!/^[\w-]{43}$/.test(token))return null
 return database().nFCCard.findFirst({where:{tokenHash:hash(token),revokedAt:null,owner:{active:true}},include:{owner:{select:{profile:true}}}})
}
