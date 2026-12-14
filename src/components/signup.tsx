'use client'
import {useState} from 'react'
export function Signup({list,label}:{list:string,label:string}){
 const [msg,set]=useState(''),[busy,start]=useState(false),[url,link]=useState('')
 return <form method="post" className="signup" onSubmit={async e=>{
 e.preventDefault();start(true);set('')
 try{
 const res=await fetch('/api/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(e.currentTarget)),list})})
 const data=await res.json()
 if(!res.ok){set(data.error);return}
 link(data.download||'');set(data.download?'Ready to download.':'Thank you. Your request has been recorded.')
 }catch{set('Please check your connection and try again.')}finally{start(false)}
 }}>
 {list==='periscopers'&&<><label>Your name<input name="name" required minLength={2} maxLength={100}/></label><label>What are you building?<textarea name="message" required minLength={2} maxLength={500}/></label></>}
 <label>Email address<input type="email" name="email" autoComplete="email" required placeholder="you@example.com"/></label>
 <button className="button" disabled={busy}>{busy?'Saving…':label}</button><p role="status">{msg}</p>{url&&<a className="underline" href={url} download>Download PDF</a>}
 </form>
}
export function Resources(){
 return <div className="resources">
 {[
 ['rate-card-2026','The rate card','Every service and its starting price, with VAT shown.'],
 ['own-it-checklist','Own it. Seven things.','A checklist of what your business should own before spending on branding.']
 ].map(([list,title,body])=><article key={list}><p className="label">Free download</p><h3>{title}</h3><p>{body}</p><Signup list={list} label="Get the PDF"/></article>)}
 </div>
}
