import {works} from '@/lib/catalog'
import {database} from '@/lib/db'
import {notFound} from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props){const {slug}=await params;return {title:works.find(x=>x.slug===slug)?.name||'Case study',alternates:{canonical:'/work/'+slug}}}
export default async function Project({params}:Props){
 const {slug}=await params,w=works.find(x=>x.slug===slug)
 if(!w&&!slug.startsWith('case-'))notFound()
 const study=!w?await database().caseStudy.findFirst({where:{id:slug.slice(5),approvedAt:{not:null}}}):null
 if(!w&&!study)notFound()
 return <article className="wrap section space-y-8"><Link className="text-link" href="/work">← All work</Link>
 {w&&<><h1>{w.name}</h1><p>{w.category} · {w.title}</p><a className="block paper p-5 rounded-lg" target="_blank" href={w.src} rel="noopener"><Image className="mx-auto w-full max-w-3xl" priority src={w.src} width={960} height={750} alt={w.title}/></a></>}
 {study&&<><h1>{study.title}</h1>{[['Industry',study.industry],['Challenge',study.challenge],['Creative direction',study.direction],['Solution',study.solution],['Deliverables',study.deliverables],['Results',study.results]].map(([title,copy])=><section className="prose" key={title}><h2>{title}</h2><p>{copy}</p></section>)}</>}
 <Link className="button" href="/start">Start your project</Link></article>
}
