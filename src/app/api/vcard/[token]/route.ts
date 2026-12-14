import {findCard} from '@/features/nfc'
export async function GET(_req:Request,{params}:{params:Promise<{token:string}>}){
 const card=await findCard((await params).token),profile=card?.owner.profile
 if(!profile||card?.level==='HUB')return new Response(null,{status:404})
 const name=profile.displayName.replace(/[\r\n\\;,]/g,' ')
 const body=['BEGIN:VCARD','VERSION:3.0','N:;'+name+';;;','FN:'+name,'TEL;TYPE=CELL:+'+profile.phone,'END:VCARD',''].join('\r\n')
 return new Response(body,{headers:{'Content-Type':'text/vcard; charset=utf-8','Content-Disposition':'attachment; filename="contact.vcf"','Cache-Control':'no-store'}})
}
