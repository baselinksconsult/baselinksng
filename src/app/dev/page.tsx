import '../hub.css'
import {demo,local} from '@/lib/env'
import {notFound} from 'next/navigation'
import {pageUser} from '@/lib/access'
import {database} from '@/lib/db'
import {Action} from '@/components/forms'
import Link from 'next/link'
export default async function Preview(){
 if(!local||!demo)notFound()
 await pageUser('CEO')
 const items=await database().notification.findMany({where:{channel:{not:'INBOX'}},orderBy:{createdAt:'desc'},take:100})
 return <main className="wrap section portal space-y-6"><Link href="/ceo" className="text-link">Back to alerts</Link><h1>Local testing</h1>
 <p>Run the same deadline checks as the scheduler. Advancing the evaluation date changes local records, including pauses and reminders.</p>
 <Action action="simulation" label="Evaluate deadlines"><label>Days ahead<input name="offset" min={0} max={14} type="number" defaultValue={0}/></label></Action>
 <h2>Message previews</h2><p>Local outbox only. No external deliveries.</p>
 {items.map(n=><article className="panel break-all" key={n.id}><p className="label">{n.channel} · {n.destination}</p><h3>{n.subject}</h3><p>{n.body}</p></article>)}
 </main>
}
