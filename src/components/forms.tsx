'use client'
import {useActionState,useEffect,useState} from 'react'
import {useRouter} from 'next/navigation'
import {run} from '@/app/actions'
import {client} from '@/lib/auth-client'
export function Action({action,id='',label,children}:{action:string;id?:string;label:string;children?:React.ReactNode}){
 const [ready,setReady]=useState(false)
 useEffect(()=>setReady(true),[])
 const [state,send,pending]=useActionState(run,{message:''})
 useEffect(()=>{if(state.url)location.assign(state.url)},[state])
 return <form className="operation" action={send}>
 <input type="hidden" name="action" value={action}/><input type="hidden" name="id" value={id}/>
 {children}
 <button className="button small" type="submit" disabled={pending||!ready}>{pending?'Saving…':label}</button>
 <span role="status">{state.message}</span>
 {state.card&&<a className="break-all" href={'/tap/'+state.card} target="_blank" rel="noopener">Open tap · {location.origin+'/tap/'+state.card}</a>}
 </form>
}
export function Logout(){
 const [error,setError]=useState(false)
 return <button className="signout" onClick={async()=>{const r=await client.signOut(); if(!r.error)location.assign('/login');else setError(true)}}>{error?'Retry sign out':'Sign out'}</button>
}
export function Upload({id}:{id:string}){
 const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
 const router=useRouter()
 return <form method="post" encType="multipart/form-data" className="operation" onSubmit={e=>{
 e.preventDefault();const f=e.currentTarget,data=new FormData(f)
 const req=new XMLHttpRequest();req.open('POST','/api/files');setBusy(true)
 req.upload.onprogress=p=>setMsg(Math.floor(p.loaded/p.total*100)+'% uploaded')
 req.onload=()=>{setBusy(false);if(req.status===200){setMsg('File saved.');f.reset();router.refresh()}else setMsg('Upload rejected. Check the file type, scan settings and size.')}
 req.onerror=()=>{setBusy(false);setMsg('Upload interrupted. Try again.')}
 req.send(data)
 }}>
 <input type="hidden" name="projectId" value={id}/>
 <label>Category<select name="category">{['DELIVERY','BEFORE','AFTER','SOURCE','INTERNAL'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>File · up to 15 MB<input name="file" type="file" required accept=".png,.jpg,.jpeg,.pdf,.mp4,.webp,.psd,.ai,.zip"/></label><button className="button small" disabled={busy}>Upload</button><span role="status">{msg}</span>
 </form>
}
