import {NextRequest,NextResponse} from 'next/server'
import {demo,local} from './lib/env'
export function proxy(req:NextRequest) {
 const path=req.nextUrl.pathname
 if ((demo||path.startsWith('/dev')) && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get('host')||'')) return new NextResponse(null,{status:404})
 if(path.startsWith('/dev')&&(!demo||!local))return new NextResponse(null,{status:404})
 const nonce=Buffer.from(crypto.randomUUID()).toString('base64')
 const dev=process.env.NODE_ENV==='development'
 const policy=[
 "default-src 'self'", "script-src 'self' 'nonce-"+nonce+"' 'strict-dynamic'"+(dev?" 'unsafe-eval'":""),
 "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", 
 "connect-src 'self'"+(dev?' ws://localhost:3000 ws://127.0.0.1:3000':''),
 "frame-ancestors 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'self'"
 ].join('; ')
 const headers=new Headers(req.headers)
 headers.set('Content-Security-Policy',policy)
 headers.set('x-nonce',nonce)
 const res=NextResponse.next({request:{headers}})
 res.headers.set('Content-Security-Policy',policy)
 if(/^\/(?:client|staff|ceo|api|dev|tap|login|forgot-password|reset-password)(\/|$)/.test(path)){
 res.headers.set('X-Robots-Tag','noindex, nofollow')
 res.headers.set('Cache-Control','private, no-store')
 }
 return res
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|fonts/|images/|icons/|media/|resources/|sw.js).*)']}
