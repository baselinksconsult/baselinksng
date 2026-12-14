import {AwsClient} from 'aws4fetch'
import {createHash,randomUUID} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {demo,production,required} from '@/lib/env'
import {check,projectScope,type Actor} from '@/lib/access'
import {database,audit,transact} from '@/lib/db'
import {mayRead,paidInFull} from '@/lib/rules'
import {tell} from '@/lib/outbox'
import {z} from 'zod'
const limit=15*1024*1024
const types:Record<string,[string,string]>={jpg:['image/jpeg','ffd8ff'],jpeg:['image/jpeg','ffd8ff'],png:['image/png','89504e470d0a1a0a'],webp:['image/webp','52494646'],pdf:['application/pdf','255044462d'],mp4:['video/mp4','66747970'],psd:['image/vnd.adobe.photoshop','38425053'],ai:['application/pdf','255044462d'],zip:['application/zip','504b0304']}
function bucket(key:string){
 const client=new AwsClient({accessKeyId:required('R2_ACCESS_KEY_ID'),secretAccessKey:required('R2_SECRET_ACCESS_KEY'),service:'s3',region:'auto'})
 const url=new URL('https://'+required('R2_ACCOUNT_ID')+'.r2.cloudflarestorage.com/'+required('R2_BUCKET_NAME')+'/'+key)
 return {client,url}
}
export async function upload(user:Actor,form:FormData){
 const projectId=z.string().min(1).parse(form.get('projectId'))
 const category=z.enum(['SOURCE','DELIVERY','BEFORE','AFTER','INTERNAL']).parse(form.get('category'))
 const file=form.get('file')
 check(file instanceof File&&file.size>0&&file.size<=limit,'Choose a file under 15 MB.',400)
 const project=await database().project.findFirst({where:{id:projectId,...projectScope(user)},include:{brand:{include:{client:true}}}})
 check(project&&user.role!=='CLIENT')
 const name=file.name.replace(/[^a-zA-Z0-9._ -]/g,'_').slice(-120)
 const suffix=name.split('.').pop()!.toLowerCase(),kind=types[suffix]
 check(kind,'Unsupported format.',400)
 const data=Buffer.from(await file.arrayBuffer())
 check(data.subarray(suffix==='mp4'?4:0).toString('hex',0,8).startsWith(kind[1])&&(suffix!=='webp'||data.toString('ascii',8,12)==='WEBP'),'The file content does not match its type.',400)
 if(production||!demo||suffix==='zip'){
 const scan=required('FILE_SCAN_URL')
 check(scan.startsWith('https://'),'Secure scanning is unavailable.',503)
 const hash=createHash('sha256').update(data).digest('hex')
 const response=await fetch(scan,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+required('FILE_SCAN_TOKEN'),'Content-Type':'application/octet-stream'},body:new Uint8Array(data),signal:AbortSignal.timeout(25000)})
 const verdict=response.ok?await response.json():null
 check(verdict?.clean===true&&verdict.sha256===hash,'The scanner did not approve this file.',400)
 }
 const key=randomUUID()
 if(demo){
 await mkdir('.local/files',{recursive:true})
 await writeFile('.local/files/'+key,data,{flag:'wx'})
 }else{
 const {url,client}=bucket(key)
 const r=await client.fetch(url,{method:'PUT',body:new Uint8Array(data),headers:{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="'+name+'"','Cache-Control':'private, no-store'}})
 check(r.ok,'Storage unavailable.',503)
 }
 await transact(async tx=>{
 const allowed=await tx.project.findFirst({where:{id:projectId,...projectScope(user)}})
 check(allowed)
 const asset=await tx.fileAsset.upsert({where:{projectId_category_name:{projectId,category,name}},create:{projectId,category,name},update:{archived:false}})
 const version=await tx.fileVersion.create({data:{assetId:asset.id,key,media:kind[0],size:file.size}})
 await audit(tx,user.id,'UPLOAD',version.id)
 if(category!=='INTERNAL')await tell(tx,'file:'+version.id,project.brand.client.userId,'File updated',project.name+' · '+name+'. Check Files for access.')
 })
}
export async function download(user:Actor,id:string){
 const db=database()
 const version=await db.fileVersion.findFirst({where:{id,asset:{project:projectScope(user)}},include:{asset:{include:{project:{include:{invoices:true}}}}}})
 check(version&&(!version.asset.archived||user.role!=='CLIENT')&&mayRead(version.asset.category,user.role,true,paidInFull(version.asset.project.invoices)))
 const headers={'Cache-Control':'private, no-store','Content-Disposition':'attachment; filename="'+version.asset.name+'"','Content-Type':'application/octet-stream'}
 await audit(db,user.id,'DOWNLOAD_AUTHORIZED',id)
 if(demo)return new Response(new Uint8Array(await readFile('.local/files/'+version.key)),{headers})
 const {url,client}=bucket(version.key)
 url.searchParams.set('X-Amz-Expires','60')
 const signed=await client.sign(url.toString(),{method:'GET',aws:{signQuery:true}})
 return new Response(null,{status:303,headers:{Location:signed.url,'Cache-Control':'private, no-store'}})
}
