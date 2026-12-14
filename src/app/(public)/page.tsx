import Image from 'next/image'
import Link from 'next/link'
import {ArrowUpRight} from 'lucide-react'
import {headers} from 'next/headers'
import {PortfolioMarquee,PortfolioWall,Proof,PublicStats} from '@/components/gallery'
import {Resources,Signup} from '@/components/signup'
import {prices} from '@/lib/policy'
import {naira} from '@/lib/catalog'

export const metadata={alternates:{canonical:'/'}}

const company={'@context':'https://schema.org','@type':'Organization',name:'Baselinks Business Consult',telephone:'+2347070000867',email:'info@baselinksng.com',address:{'@type':'PostalAddress',streetAddress:'3rd Floor, Prime Mall, Orchid Road',addressLocality:'Lekki',addressRegion:'Lagos',addressCountry:'NG'}}

const storyImages=[
 {src:'/images/evolution.jpg',alt:'Psaltry brand evolution'},
 {src:'/images/dcards.jpg',alt:'D’Posh Events cards'},
 {src:'/images/journal.png',alt:'Baselinks Journal'},
 {src:'/images/clients.png',alt:'Baselinks client brands'}
]

export default async function Home(){
 const rates=await prices()
 return <>
 <script type="application/ld+json" nonce={(await headers()).get('x-nonce')||undefined} dangerouslySetInnerHTML={{__html:JSON.stringify(company)}}/>
 <section className="reference-panel reference-dark reference-hero">
 <p className="reference-label">Branding people. Branding businesses.</p>
 <h1>Own it.</h1>
 <p className="reference-sub reference-accent">Know your brand. Then carry it with confidence.</p>
 <div className="reference-actions">
 <Link className="reference-button reference-gold" href="/start">Start here <ArrowUpRight size={18}/></Link>
 <Link className="reference-button reference-light" href="/work">See the work <ArrowUpRight size={18}/></Link>
 </div>
 <Image className="reference-hero-image" src="/images/hero.png" alt="The Baselinks Own It website hero: Own it, with clarity, confidence and pride in showing it" width={1440} height={810} priority sizes="(max-width: 760px) 100vw, 980px"/>
 </section>

 <section className="reference-recent" aria-label="Recent work and client reviews">
 <PortfolioMarquee/>
  <Proof/>
 </section>

 <section className="reference-panel reference-paper">
 <h2>Brand Identity.</h2>
 <p className="reference-sub">Your logo, look and words, built to match the business you are becoming.</p>
 <p className="reference-price">From {naira(rates[1])} + 7.5% VAT</p>
 <div className="reference-actions">
 <Link className="reference-button" href="/start">Start yours <ArrowUpRight size={18}/></Link>
 <Link className="reference-button reference-outline" href="/work">See identities</Link>
 </div>
 <Image className="reference-panel-image" src="/images/kit.png" alt="Baselinks stationery and merchandise kit" width={1200} height={930} sizes="(max-width: 760px) 100vw, 980px"/>
 </section>

 <section className="reference-panel reference-ink">
 <h2>Packaging that sells.</h2>
 <p className="reference-sub">Your product is good. Does your shelf say so?</p>
 <div className="reference-actions">
 <Link className="reference-button reference-gold" href="/start">Talk packaging <ArrowUpRight size={18}/></Link>
 </div>
 <div className="reference-packaging">
 <Link href="/work/psaltry"><Image src="/images/psaltry.jpg" alt="Psaltry cassava flour, starch and sorbitol packaging" width={545} height={433} sizes="(max-width: 700px) 100vw, 48vw"/></Link>
 <Link href="/work/heritage"><Image src="/images/heritage.jpg" alt="Heritage product and packaging flyers" width={545} height={433} sizes="(max-width: 700px) 100vw, 48vw"/></Link>
 </div>
 </section>

 <section className="reference-panel reference-paper">
 <h2>One tap. Whole brand.</h2>
 <p className="reference-sub">An NFC card that opens your contact, your work and your client hub. Paper card to hand over, smart card to tap.</p>
 <div className="reference-actions">
 <Link className="reference-button" href="/start">Get your card <ArrowUpRight size={18}/></Link>
 </div>
 <Image className="reference-panel-image reference-nfc-image" src="/images/kitnfc.jpg" alt="Baselinks NFC card front and back, tap to open your hub" width={865} height={305} sizes="(max-width: 760px) 100vw, 865px"/>
 </section>

 <section className="reference-panel reference-dark">
 <h2>Let’s do it.<br/>Just do it.<br/><span>Own it.</span></h2>
 <p className="reference-sub reference-accent">How a farewell became a slogan, and what it taught us.</p>
 <div className="reference-actions">
 <Link className="reference-button reference-light" href="/journal">Read the article <ArrowUpRight size={18}/></Link>
 </div>
 <div className="reference-story-images">
 {storyImages.map(image=><Image key={image.src} src={image.src} alt={image.alt} width={480} height={360} sizes="(max-width: 700px) 48vw, 24vw"/>)}
 </div>
 </section>

 <section className="reference-wall-section">
 <p className="reference-label">Selected work</p>
 <h2>Real brands. Real Lagos. Moving forward.</h2>
 <PortfolioWall limit={8}/>
 <div className="reference-actions">
 <Link className="reference-button reference-outline" href="/work">See all work <ArrowUpRight size={18}/></Link>
 </div>
 </section>

 <PublicStats/>

 <section className="reference-keepgoing">
 <h2>Keep going.</h2>
 <div className="reference-cards">
 <article className="reference-card">
 <Image src="/images/journal.png" alt="Baselinks Journal magazine page" width={640} height={400} sizes="(max-width: 700px) 100vw, 33vw"/>
 <div><h3>Free book: The Cost of Inaction</h3><p>What waiting is really costing your business.</p><Signup list="book" label="Send it"/></div>
 </article>
 <article className="reference-card">
 <Image src="/images/clients.png" alt="Baselinks brand workshop" width={640} height={400} sizes="(max-width: 700px) 100vw, 33vw"/>
 <div><h3>Academy · AI for Business Owners</h3><p>One day. Brand voice, a month of posts, WhatsApp replies and your first ad. Coming soon.</p><Signup list="academy" label="Save my seat"/></div>
 </article>
 <article className="reference-card">
 <Image src="/images/poster.png" alt="Own it poster" width={640} height={400} sizes="(max-width: 700px) 100vw, 33vw"/>
 <div><h3>Periscopers community</h3><p>A small circle for founders who want to be seen further.</p><Link className="reference-button reference-outline" href="/community">Ask to join <ArrowUpRight size={18}/></Link></div>
 </article>
 </div>
 </section>

 <section className="reference-downloads">
 <Resources/>
 </section>
 </>
}
