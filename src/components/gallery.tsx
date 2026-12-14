'use client'
import Image from 'next/image'
import Link from 'next/link'
import {useEffect,useRef} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {quotes,reviewUrl,stats,works} from '@/lib/catalog'

export function PortfolioMarquee(){
 return <div className="reference-glide" aria-label="Recent work">
 <div className="reference-glide-track">
 {works.map(work=><figure key={work.slug}>
 <div className="reference-glide-image"><Image fill src={work.src} alt={work.name+' · '+work.title} sizes="230px"/></div>
 <figcaption><b>{work.name}</b><small>{work.title}</small></figcaption>
 </figure>)}
 {works.map(work=><figure key={'copy-'+work.slug} aria-hidden="true">
 <div className="reference-glide-image"><Image fill src={work.src} alt="" sizes="230px"/></div>
 <figcaption><b>{work.name}</b><small>{work.title}</small></figcaption>
 </figure>)}
 </div>
 </div>
}

export function PortfolioWall({limit}:{limit?:number}={}){
 const portfolio=typeof limit==='number'?works.slice(0,limit):works
 return <div className="reference-wall">
 {portfolio.map(work=><Link className="reference-tile" href={'/work/'+work.slug} key={work.slug}>
 <div className="reference-tile-image"><Image fill src={work.src} alt={work.name+' · '+work.title} sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 25vw"/></div>
 <span>{work.name}<small>{work.title}</small></span>
 </Link>)}
 </div>
}

export function Gallery(){return <PortfolioWall/>}

function Count({value}:{value:number}){
 const ref=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
 const element=ref.current
 if(!element)return
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 if(reduced||!('IntersectionObserver' in window)){element.textContent=String(value);return}
 let frame=0
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  observer.disconnect()
  const start=performance.now()
  function tick(now:number){
   const progress=Math.min(1,(now-start)/900)
   if(element)element.textContent=String(Math.round(value*(1-(1-progress)**3)))
   if(progress<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 },{threshold:.35})
 observer.observe(element)
 return ()=>{observer.disconnect();cancelAnimationFrame(frame)}
 },[value])
 return <span ref={ref}>{value}</span>
}

export function Proof(){
 return <div className="reference-proof">
 <div className="reference-stats">
 <div><b><Count value={stats.years}/>+</b><small>years of design</small></div>
 <div><b><Count value={stats.projects}/>+</b><small>projects delivered</small></div>
 <div><b><Count value={stats.awards}/></b><small>awards won</small></div>
 <div><b>{stats.reviews}</b><small>Google reviews · {stats.rating}★</small></div>
 </div>
 <div className="reference-reviews" aria-label="What clients say on Google">
 <div className="reference-reviews-track">
 {[...quotes,...quotes].map(([quote,author],index)=><blockquote key={index}>
 <p className="reference-stars" aria-label="5 out of 5 stars">★★★★★</p>
 <p>“{quote}”</p>
 <small>{author} · Google</small>
 </blockquote>)}
 </div>
 </div>
 <div className="reference-review-actions">
 <span className="reference-pill">{stats.rating} ★ on Google · {stats.reviews} reviews</span>
 <a className="reference-button reference-gold" href={reviewUrl} target="_blank" rel="noopener">Worked with us? Leave a review <ArrowUpRight size={17}/></a>
 </div>
 <p className="reference-consultation">Free: a brand growth consultation worth ₦350,000</p>
 </div>
}

export function PublicStats(){
 return <section className="reference-proof-row" aria-label="Proof">
 <div><b>{stats.projects}+</b><small>projects</small></div>
 <div><b>{stats.awards}</b><small>awards</small></div>
 <div><b>{stats.rating} ★</b><small>{stats.reviews} Google reviews</small></div>
 <div><b>8+</b><small>countries served</small></div>
 </section>
}
