'use client'
import {useEffect,useState} from 'react'
import {zones,schedules} from '@/lib/catalog'
export function Clocks(){
 const [now,set]=useState<Date>()
 useEffect(()=>{set(new Date());const timer=setInterval(()=>set(new Date()),15000);return()=>clearInterval(timer)},[])
 return <div className="clocks">{zones.map((zone,i)=><div key={zone}><small>{schedules[i]}</small><strong>{now?.toLocaleTimeString('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit'})||'—'}</strong></div>)}</div>
}
