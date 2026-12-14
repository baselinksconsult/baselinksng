import Link from 'next/link'
import {Header,Taya,Logo} from '@/components/navigation'
import {whatsapp} from '@/lib/catalog'
export default function PublicLayout({children}:{children:React.ReactNode}){
 return <>
 <a className="skip" href="#main">Skip to content</a>
 <Header/>
 <main id="main">{children}</main>
 <footer className="site-footer"><div className="wrap">
 <div className="footer-grid">
 <div><Logo/><p className="mt-5">Branding People.<br/>Branding Businesses.</p></div>
 <div><h3>Explore</h3><Link href="/work">Work</Link><Link href="/founder">Founder</Link><Link href="/community">Community</Link><Link href="/login">Client login</Link></div>
 <div><h3>Resources</h3><Link href="/start">Start here</Link><Link href="/library">Library</Link><Link href="/academy">Academy</Link><Link href="/journal">Journal</Link></div>
 <div><h3>Contact</h3><a href="tel:+2347070000867">+234 707 000 0867</a><a href="mailto:info@baselinksng.com">info@baselinksng.com</a><a href={whatsapp}>WhatsApp</a><address>3rd Floor, Prime Mall, Orchid Road, Lekki, Lagos</address></div>
 </div>
 <div className="footer-base"><span>Baselinks Business Consult · RC 1891105</span>
 <div className="actions">{[['Instagram','https://www.instagram.com/baselinksng'],['Facebook','https://facebook.com/baselinksng'],['TikTok','https://www.tiktok.com/@baselinksng'],['Pinterest','https://pin.it/7bFZprmLE'],['Behance','https://www.behance.net/balogunsamson']].map(([n,u])=><a key={n} href={u}>{n}</a>)}</div></div>
 </div></footer><Taya/></>
}
