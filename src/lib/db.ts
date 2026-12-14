import {PrismaClient, Prisma} from '@prisma/client'
import {guardMode,demo,required} from './env'
import path from 'node:path'
const globalDb=globalThis as typeof globalThis & {baselinks?:PrismaClient}
export function database(){
 guardMode()
 const testFile=process.env.BL_TEST_FILE||''
 const file=/^browser-[a-f0-9-]{36}\.db$/.test(testFile)?testFile:'demo.db'
 const client=globalDb.baselinks??=new PrismaClient<Prisma.PrismaClientOptions>({datasourceUrl:demo?'file:'+path.resolve('.local',file).replaceAll('\\','/'):required('DATABASE_URL')})
 return client
}
export type Tx=Prisma.TransactionClient
export async function transact<T>(fn:(tx:Tx)=>Promise<T>){
 for(let i=0;;i++){
 try{return await database().$transaction(fn,{isolationLevel:'Serializable',timeout:10000})}
 catch(error){if(i>=3||!(error instanceof Prisma.PrismaClientKnownRequestError)||error.code!=='P2034')throw error}
 }
}
export async function audit(tx:Tx,userId:string|null,action:string,record:string){
 await tx.auditLog.create({data:{userId,action,record}})
}
