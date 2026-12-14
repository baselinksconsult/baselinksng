import {Resources,Signup} from '@/components/signup'
import Link from 'next/link'
export const metadata={title:'Library',alternates:{canonical:'/library'}}
export default function Library(){return <div className="reference-library space-y-12"><h1>Library</h1>
 <p>One shelf for every book and handbook. Older copies are archived, never deleted.</p>
 <div><h2 className="text-4xl mb-6">On the shelf</h2>{['The Friction Advantage','The Brand Obstacle Course','The Branding Handbook','Folio Series · Book One','The Client Journey Handbook'].map(title=><p className="py-4 border-t border-line" key={title}>{title} <span className="text-muted"> · Enquire for availability</span></p>)}<Link href="/start" className="text-link">Make an enquiry</Link></div>
 <Resources/>
 <div className="selected"><article className="space-y-4"><h2 className="text-4xl">The Cost of Inaction</h2><p>What waiting is really costing your business. Join the release list for the free book.</p><Signup list="book" label="Notify me"/></article>
 <article className="space-y-4"><h2 className="text-4xl">Baselinks Journal</h2><p>Let’s do it. Just do it. Own it.</p><Link href="/journal/own-it" className="button">Read the story</Link></article></div>
 </div>}
