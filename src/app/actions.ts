'use server'
import {revalidatePath} from 'next/cache'
import {requireUser,Fault,sameSite,throttle} from '@/lib/access'
import {operate,type Result} from '@/features/operations'
export async function run(_state:Result,form:FormData):Promise<Result>{
 try{
 await sameSite()
 const user=await requireUser()
 await throttle('operations:'+user.id,90)
 const result=await operate(user,form)
 revalidatePath('/','layout')
 return result
 }catch(e){
 if(e instanceof Fault)return {message:e.message}
 if(e instanceof Error&&e.name==='ZodError')return {message:'Please check the fields and try again.'}
 return {message:'This action could not be completed. Check for duplicate records or missing settings.'}
 }
}
