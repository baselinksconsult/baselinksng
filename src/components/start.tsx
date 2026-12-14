'use client'
import {useState,useRef,useEffect} from 'react'
import {useForm} from 'react-hook-form'
import {zodResolver} from '@hookform/resolvers/zod'
import {ArrowLeft,ArrowRight,Check} from 'lucide-react'
import {questions,recommendation,naira} from '@/lib/catalog'
import {contact} from '@/lib/rules'

export function StartForm({rates,staff=false}:{rates:number[];staff?:boolean}){
 const [answers,save]=useState<number[]>([]),[step,go]=useState(0),[error,setError]=useState(''),[ref,setRef]=useState('')
 const [edit,editing]=useState(false)
 const heading=useRef<HTMLHeadingElement>(null)
 const {register,handleSubmit,formState:{errors,isSubmitting}}=useForm({resolver:zodResolver(contact)})
 useEffect(()=>{if(step||ref)heading.current?.focus()},[step,ref])
 const choice=questions[step],offer=recommendation(answers)
 if(ref)return <div className="narrow form-stack"><h1 ref={heading} tabIndex={-1}>Thank you.</h1><p>We received your enquiry. Your reference is <strong>{ref}</strong>.</p><p>Our relationship manager will follow up within two working hours.</p>{staff&&<button className="button" onClick={()=>location.reload()}>New phone enquiry</button>}</div>
 return <div className="narrow wizard">
 <div className="flex justify-between items-center gap-4"><span className="label">{staff?'Phone enquiry':'Start here'} · {step+1} / 5</span>
 {step>0&&<button className="py-2" onClick={()=>{go(step-1);editing(false)}}><ArrowLeft size={18}/> Back</button>}</div>
 <div className="wizard-progress" role="progressbar" aria-label="Form progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={(step+1)*20}><span style={{width:(step+1)*20+'%'}}/></div>
 <div key={step}>
 {choice?<><h1 className="text-4xl md:text-5xl mb-8" ref={heading} tabIndex={-1}>{choice.title}</h1>
 <div role="group" aria-label={choice.title} className="grid gap-3">
 {choice.answers.map((answer,i)=><button className="border border-line rounded-lg p-4 text-left flex items-center justify-between hover:border-teal aria-pressed:bg-mint aria-pressed:border-teal" key={answer} aria-pressed={answers[step]===i} onClick={()=>{const updated=[...answers];updated[step]=i;save(updated)}}>{answer}{answers[step]===i&&<Check/>}</button>)}</div>
 <button className="button mt-8 disabled:cursor-not-allowed" disabled={answers[step]===undefined} onClick={()=>{go(edit?4:step+1);editing(false)}}>{edit?'Update recommendation':'Continue'} <ArrowRight/></button></>:
 <div className="form-stack">
 <p className="label">Where to start</p><h1 ref={heading} tabIndex={-1} className="text-5xl">{offer.name}</h1><p>{offer.why}</p><p>From {naira(rates[answers[1]])}{answers[1]===4?' / month':''} + 7.5% VAT for small businesses. Final price confirmed after a short call.</p>
 <details><summary className="underline py-2">Review or edit answers</summary>{answers.map((a,i)=><button className="py-3 block text-left" key={i} onClick={()=>{go(i);editing(true)}}>{questions[i].answers[a]} · <u>Edit</u></button>)}</details>
 <form method="post" className="form-stack" onSubmit={handleSubmit(async data=>{
 setError('')
 try{
 const r=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,answers,staff})})
 const result=await r.json()
 if(!r.ok){setError(result.error);return}
 setRef(result.reference)
 }catch{setError('We could not confirm your submission. Please check your connection.')}
 })}>
 <label>Name<input autoComplete="name" {...register('name')}/></label><span role="alert">{errors.name?.message}</span>
 <label>WhatsApp number<input type="tel" autoComplete="tel" {...register('phone')}/></label><span role="alert">{errors.phone?.message}</span>
 <button className="button" disabled={isSubmitting}>{isSubmitting?'Sending…':'Send enquiry'}</button>
 <p role="alert">{error}</p></form>
 </div>}
 </div></div>
}
