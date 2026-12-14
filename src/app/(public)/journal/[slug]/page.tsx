import {notFound} from 'next/navigation'
import Image from 'next/image'
export const metadata={title:'The Own It story',alternates:{canonical:'/journal/own-it'}}
export default async function Article({params}:{params:Promise<{slug:string}>}){
 if((await params).slug!=='own-it')notFound()
 return <article className="narrow prose space-y-6"><p className="label">Baselinks Journal</p><h1>What Nike taught us about our own slogan.</h1>
 <p>In 1977, Gary Gilmore’s last words were reportedly “Let’s do it.” In 1988, Dan Wieden remembered the line and changed one word. “Just do it.” A farewell became a call to action.</p>
 <Image className="w-full" width={720} height={900} src="/images/journal.png" alt="One word changed everything. Let’s spoke to a group. Just spoke to you."/>
 <h2>We listened to our clients first.</h2><p>“I know more about my business now.” “I’m more confident about my business.” “I’m excited to share my new brand.”</p><p>Clarity. Confidence. Pride. That’s how we landed on two words. <em>Own it.</em></p>
 <h2>Find your own line.</h2><p>Ask your best clients how they feel after working with you. Write down their exact words. Find the feeling that lasts longest. Say it in two or three words, starting with a verb. Test it on three real clients.</p>
 <a className="button" href="/resources/own-it.pdf">Read the full seven-page journal</a></article>}
