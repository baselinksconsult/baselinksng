import {database,audit} from '@/lib/db'
import {requireUser,projectScope,check,failure} from '@/lib/access'
import {money,dateLabel} from '@/lib/rules'
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 try{
 const u=await requireUser(),db=database(),id=(await params).id
 const i=await db.invoice.findFirst({where:{id,project:projectScope(u)},include:{items:true,payments:true,project:{include:{brand:true}}}})
 check(i)
 const amount=(v:bigint)=>money(v,i.currency)
 const lines=['BASELINKS BUSINESS CONSULT   RC 1891105','3rd Floor, Prime Mall, Orchid Road, Lekki, Lagos','+234 707 000 0867   info@baselinksng.com','','INVOICE '+i.reference,'Issued '+dateLabel(i.issuedAt)+' WAT','Due '+dateLabel(i.dueAt)+' WAT',i.project.brand.name+' / '+i.project.name,'',...i.items.map(item=>item.label+'  '+amount(item.amount)),'VAT 7.5%  '+amount(i.vat),'Total  '+amount(i.total),'Received  '+amount(i.received),'Outstanding  '+amount(i.total-i.received),'Bank route  '+i.bank,'',...i.payments.map(p=>p.reference+'  '+amount(p.amount)+'  '+p.state+'  '+p.provider)]
 await audit(db,u.id,'INVOICE_DOWNLOAD',i.reference)
 return new Response(lines.join('\r\n'),{headers:{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="'+i.reference+'.txt"','Cache-Control':'private, no-store'}})
 }catch(e){return failure(e)}
}
