'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {client} from '@/lib/auth-client'

function BrandWheel(){
 return <svg className="reference-wheel" width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
 <g>{Array.from({length:28},(_,i)=><rect key={i} x="56" y="2" width="8" height="15" rx="2" fill="#C9AB4C" opacity={0.45+0.55*(i%2)} transform={`rotate(${i*360/28} 60 60)`}/>)}
 <circle cx="60" cy="60" r="40" fill="#00332E" stroke="#C9AB4C" strokeWidth="2"/>
 {[0,72,144,216,288].map(angle=><rect key={angle} x="58" y="24" width="4" height="36" rx="2" fill="#8FB8AE" transform={`rotate(${angle} 60 60)`}/>)}
 <circle cx="60" cy="60" r="8" fill="#C9AB4C"/></g></svg>
}

export function AccountForm({mode='login',tap,token}:{mode?:'login'|'forgot'|'reset'|'enroll';tap?:string;token?:string}){
 const [ready,hydrate]=useState(false)
useEffect(()=>hydrate(true),[])
const [step,change]=useState<string>(mode),[msg,note]=useState(''),[pending,busy]=useState(false)
 const [secret,show]=useState(''),[backups,save]=useState<string[]>([])
 const title:Record<string,string>={login:'Welcome back.',forgot:'Reset your password.',reset:'Choose a new password.',enroll:'Secure your account.',code:'Enter your code.',backup:'Use a backup code.',sent:'Check your email.',updated:'Password updated.'}
 const labels:Record<string,string>={login:'Sign in',forgot:'Request reset link',reset:'Save new password',enroll:'Set up authenticator',code:'Verify code',backup:'Verify backup code'}
 const finish=()=>location.assign(tap?'/account/tap?id='+encodeURIComponent(tap):'/account')
 async function submit(data:FormData){
 const email=String(data.get('email')||'').trim(),password=String(data.get('password')||''),code=String(data.get('code')||'').trim()
 note('');busy(true)
 try{
 if(step==='login'){
 const r=await client.signIn.email({email,password})
 if(r.error)return note(r.error.code==='EMAIL_NOT_VERIFIED'?'Please verify your email before signing in.':'Sign-in failed. Check your details or try again later.')
 if(r.data&&'twoFactorRedirect' in r.data&&r.data.twoFactorRedirect)change('code')
 else finish()
 }else if(step==='forgot'){
 const r=await client.requestPasswordReset({email,redirectTo:location.origin+'/reset-password'})
 if(r.error)return note('Unable to request a reset. Try again later.')
 change('sent')
 }else if(step==='reset'){
 if(!token)return note('Request a fresh link to reset your password.')
 const r=await client.resetPassword({token,newPassword:password})
 if(r.error)return note('The link is invalid or has expired. Request a new link.')
 change('updated')
 }else if(step==='enroll'){
 const r=await client.twoFactor.enable({password})
 if(r.error||r.data.method!=='totp')return note('Check your current password.')
 show(new URL(r.data.totpURI).searchParams.get('secret')||'')
 save(r.data.backupCodes);change('code')
 }else{
 const r=step==='code'?await client.twoFactor.verifyTotp({code}):await client.twoFactor.verifyBackupCode({code})
 if(r.error)return note('We couldn’t verify this code. Check it and try again.')
 finish()
 }
 }catch{note('The service is temporarily unavailable.')}finally{busy(false)}
 }
 return <section className="reference-login">
 <div className="reference-login-brand"><BrandWheel/><h1>Own it.</h1></div>
 <div className="reference-login-panel">
 <p className="label">Baselinks · Secure access</p><h2>{title[step]}</h2>
 {step==='sent'&&<p>If the account exists, a password reset email has been queued.</p>}
 {step==='enroll'&&<p>Confirm your password, then enrol an authenticator app to secure sign-in.</p>}
 {secret&&<div className="p-4 rounded-lg bg-mint my-4 break-words"><p>Enter this setup key into your authenticator app.</p><code>{secret}</code><p className="mt-4">Save these recovery codes privately before verifying.</p>{backups.map(x=><div key={x}><code>{x}</code></div>)}</div>}
 {labels[step]&&<form method="post" key={step} className="form-stack mt-6" onSubmit={e=>{e.preventDefault();void submit(new FormData(e.currentTarget))}}>
 {['login','forgot'].includes(step)&&<label>Email<input type="email" name="email" autoComplete="email" required/></label>}
 {['login','reset','enroll'].includes(step)&&<label>{step==='reset'?'New password · at least 12 characters':'Password'}<input name="password" type="password" minLength={step==='reset'?12:1} required autoComplete={step==='reset'?'new-password':'current-password'}/></label>}
 {['code','backup'].includes(step)&&<label>{step==='code'?'Authenticator code':'Recovery code'}<input name="code" autoComplete="one-time-code" required/></label>}
 <button className="button" disabled={!ready||pending}>{pending?'Please wait…':labels[step]}</button>
 <p role="alert">{msg}</p></form>}
 {step==='code'&&!secret&&<button className="text-link my-4" onClick={()=>change('backup')}>Use a recovery code</button>}
 {step==='login'?<Link href="/forgot-password" className="text-link">Forgot password?</Link>:<Link href="/login" className="text-link block mt-6">Back to sign in</Link>}
 </div></section>
}
