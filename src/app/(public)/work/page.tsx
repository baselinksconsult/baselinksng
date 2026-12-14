import {Gallery} from '@/components/gallery'
import {database} from '@/lib/db'
import Link from 'next/link'
export const metadata={title:'Our work',alternates:{canonical:'/work'}}
async function approved(){
 try{return await database().caseStudy.findMany({where:{approvedAt:{not:null}},select:{title:true,id:true}})}catch{return []}
}
export default async function Work(){
 const cases=await approved()
 return <>
 <section className="reference-panel reference-dark reference-work-heading"><h1>The work.</h1><p className="reference-sub reference-accent">Every brand we have moved forward.</p></section>
 <div className="reference-work-list"><Gallery/>
 {cases.length>0&&<section><h2>Case studies</h2>{cases.map(c=><Link className="text-link block py-4" href={'/work/case-'+c.id} key={c.id}>{c.title}</Link>)}</section>}
 <Link className="button mt-8" href="/start">Start your project</Link></div>
 </>
}
