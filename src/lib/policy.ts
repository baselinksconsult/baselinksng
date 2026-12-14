import {database,type Tx} from './db'
import {defaultPolicy} from './rules'
import {packages} from './catalog'
export async function policy(tx:Tx=database()){
 const row=await tx.systemSetting.findUnique({where:{key:'policy'}})
 return {...defaultPolicy,...row?.value as Partial<typeof defaultPolicy>}
}
export async function prices(){
 try{
 const row=await database().systemSetting.findUnique({where:{key:'pricing'}})
 const values=row?.value as number[]|undefined
 return packages.map((p,i)=>values?.[i]??p.base)
 }catch{return packages.map(p=>p.base)}
}
