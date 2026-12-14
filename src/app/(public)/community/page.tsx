import Link from 'next/link'
import {Signup} from '@/components/signup'
export const metadata={title:'Community',alternates:{canonical:'/community'}}
export default function Community(){return <section className="reference-community">
 <h1>Community</h1>
 <div className="reference-community-grid">
 <article><p className="reference-label">For founders</p><h2>Baselinks Community</h2><p>Lessons first, pitches last.</p><Link className="reference-button" href="https://facebook.com/baselinksng">Join the group</Link></article>
 <article><p className="reference-label">By invitation</p><h2>Periscopers</h2><p>A small circle for founders who want to be seen further. Ask to be considered.</p><Signup list="periscopers" label="Request an invitation"/></article>
 <article><p className="reference-label">Every week</p><h2>The Baselinks letter</h2><p>One lesson, one case study, one offer.</p><Signup list="letter" label="Subscribe"/></article>
 </div>
 </section>}
