import Link from 'next/link'
export const metadata={title:'Journal',alternates:{canonical:'/journal'}}
export default function Journal(){return <article className="narrow prose space-y-6"><p className="label">Baselinks Journal</p><h1>Let’s do it.<br/>Just do it.<br/>Own it.</h1><p>What Nike taught us about our own slogan.</p><Link href="/journal/own-it" className="button">Read the article</Link></article>}
