import './globals.css'
import type {Metadata,Viewport} from 'next'
import {headers} from 'next/headers'
import {Registration} from '@/components/registration'
export const metadata:Metadata={
 metadataBase:new URL(process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000'),
 title:{default:'Baselinks Business Consult · Own it.',template:'%s · Baselinks'},
 description:'Branding people. Branding businesses. Brand strategy, identity, packaging and websites from Lagos.',
 openGraph:{images:[{url:'/images/hero.png',width:2880,height:1620}],type:'website',siteName:'Baselinks Business Consult'},
 icons:{icon:'/icons/mark-192.png',apple:'/icons/mark-192.png'}
}
export const viewport:Viewport={themeColor:'#004C45',width:'device-width',initialScale:1}
export default async function Root({children}:{children:React.ReactNode}){
 await headers()
 return <html lang="en"><body><Registration/>{children}</body></html>
}
