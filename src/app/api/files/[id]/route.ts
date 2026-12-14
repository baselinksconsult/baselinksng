import {download} from '@/features/storage'
import {failure,requireUser} from '@/lib/access'
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 try{return await download(await requireUser(),(await params).id)}catch(e){return failure(e)}
}
