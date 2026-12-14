'use client'
import Link from 'next/link'
import Image from 'next/image'
import {usePathname} from 'next/navigation'
import {useState,useRef,useEffect} from 'react'
import {Menu,X,ArrowUpRight,MessageCircle,ArrowRight} from 'lucide-react'
import {whatsapp} from '@/lib/catalog'
export function Logo(){return <Link className="logo" href="/" aria-label="Baselinks home"><Image src="/images/mark-white.png" alt="" width={37} height={39} priority/>Baselinks</Link>}
export function Header(){
 const path=usePathname(),toggle=useRef<HTMLButtonElement>(null),nav=useRef<HTMLElement>(null)
 const [open,set]=useState(false)
 useEffect(()=>{set(false)},[path])
 useEffect(()=>{if(open)nav.current?.querySelector('a')?.focus()},[open])
 useEffect(()=>{
  if(!open||!matchMedia('(max-width: 880px)').matches)return
  const previous=document.body.style.overflow
  document.body.style.overflow='hidden'
  return ()=>{document.body.style.overflow=previous}
 },[open])
 return <header className="site-header" onKeyDown={e=>{if(e.key==='Escape'&&open){set(false);toggle.current?.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))set(false)}}>
 <div className="wrap header-row">
 <Logo/>
 <nav aria-label="Main menu" ref={nav} className={'menu '+(open?'expanded':'')} id="menu">
 {['Work','Library','Community','Founder'].map(item=>{
 const href='/'+item.toLowerCase()
 return <Link key={item} onClick={()=>set(false)} href={href} aria-current={path.startsWith(href)?'page':undefined}>{item}</Link>})}
 </nav>
 <Link className="button gold header-start" href="/start">Start here <ArrowUpRight size={18}/></Link>
 <button ref={toggle} className="toggle" aria-label={open?'Close menu':'Open menu'} aria-controls="menu" aria-expanded={open} onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button>
 </div></header>
}
const replies=[
 ['Where do I start?','Answer four questions and we’ll recommend one starting point.','Start here','/start'],
 ['How much does branding cost?','Your business size sets the price. Our rate card shows starting prices and VAT.','Find the rate card','/library'],
 ['Can I see your work?','Explore identity, packaging, print and digital projects.','Browse work','/work'],
 ['Where is my project?','You can track milestones, payments and delivery dates in your hub.','Client login','/login']
]
export function Taya(){
 const [open,set]=useState(false),[messages,update]=useState<number[]>([])
 const panel=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null)
 const wasOpen=useRef(false)
 useEffect(()=>{if(open){panel.current?.querySelector('button')?.focus();wasOpen.current=true}else if(wasOpen.current){button.current?.focus();wasOpen.current=false}},[open])
 useEffect(()=>{const log=panel.current?.querySelector('.chat-log');if(log)log.scrollTop=log.scrollHeight},[messages,open])
 function close(){set(false)}
 return <aside className="chat" onKeyDown={e=>{if(e.key==='Escape')close()}}>
 {open?<div className="chat-panel" ref={panel} role="dialog" aria-label="Chat with Taya">
 <div className="chat-header"><Image alt="" width={26} height={27} src="/images/mark-white.png"/>Taya · Client care<button onClick={close} aria-label="Close chat"><X/></button></div>
 <div className="chat-log" aria-live="polite"><p>Hi, I’m Taya from Baselinks. How can I help?</p>
 {messages.map((m,i)=><div key={i}><p className="question">{replies[m][0]}</p><p>{replies[m][1]} <Link onClick={close} href={replies[m][3]}>{replies[m][2]} <ArrowRight size={14}/></Link></p></div>)}</div>
 <div className="replies">{replies.map(([q],i)=><button onClick={()=>update([...messages.slice(-10),i])} key={q}>{q}</button>)}</div>
 <a href={whatsapp} className="button">Continue on WhatsApp <ArrowUpRight size={17}/></a>
 </div>:<button ref={button} aria-label="Chat with Taya" onClick={()=>set(true)} className="taya"><MessageCircle size={21}/><span>Chat with Taya</span></button>}
 </aside>
}
