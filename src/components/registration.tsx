'use client'
import {useEffect} from 'react'
export function Registration(){
 useEffect(()=>{
 document.documentElement.dataset.standalone=String(window.matchMedia('(display-mode: standalone)').matches)
 if('serviceWorker' in navigator&&process.env.NODE_ENV==='production')navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>{})
 },[])
 return null
}
