import {notFound} from 'next/navigation'
import Link from 'next/link'
import {findCard} from '@/features/nfc'
import {database} from '@/lib/db'
export const dynamic='force-dynamic'
export default async function Tap({params}:{params:Promise<{token:string}>}){
 const {token}=await params,card=await findCard(token)
 if(!card)notFound()
 const tap=await database().nFCTap.create({data:{cardId:card.id,expiresAt:new Date(Date.now()+120000)}})
 const p=card.owner.profile
 return <main className="narrow space-y-6"><p className="label">Baselinks · Tap</p>
 {card.level==='HUB'?<><h1>Open your hub</h1><p>Sign in with the account linked to this card. This tap expires in two minutes.</p><Link prefetch={false} className="button" href={'/login?tap='+tap.id}>Sign in securely</Link></>:p&&<>
 <h1>{p.displayName}</h1>{card.level==='PROFILE'&&<p>{p.bio}</p>}
 <div className="actions"><a className="button" href={'/api/vcard/'+token}>Save contact</a>
 <a href={'https://wa.me/'+p.phone}>WhatsApp</a>
 {p.instagram&&<a href={'https://www.instagram.com/'+p.instagram}>Instagram</a>}
 {card.level==='PROFILE'&&p.destination&&<a href={p.destination}>View portfolio</a>}</div></>}
 </main>
}
