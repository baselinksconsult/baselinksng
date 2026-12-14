import { readFileSync } from 'node:fs'
export const production = process.env.APP_ENV==='production' || Boolean(process.env.VERCEL)
export const demo = process.env.DEMO_MODE!=='false'
export const local = !production && process.env.NODE_ENV!=='production'
export const origin = new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').origin
export function required(k:string) {
 const value = process.env[k]?.trim()
 if (!value) throw Error('Missing server configuration: '+k)
 return value
}
export function guardMode(){
 if(demo && (!local || !['localhost','127.0.0.1'].includes(new URL(origin).hostname)))throw Error('Demo mode is local development only')
 if(!demo && (!required('DATABASE_URL').startsWith('postgres') || required('BETTER_AUTH_SECRET').length<32))throw Error('Connected configuration missing')
 if(production && (!origin.startsWith('https://') || required('BETTER_AUTH_URL')!==origin))throw Error('Production needs a secure origin')
}
export function secret(){
 guardMode()
 return demo?readFileSync('.local/auth-key','utf8'):required('BETTER_AUTH_SECRET')
}
export const previewOnly=demo || process.env.ENABLE_REAL_NOTIFICATIONS!=='true'
export const paymentEnabled=()=> !demo && !production && process.env.PAYSTACK_ENABLED==='true' && process.env.PAYSTACK_SECRET_KEY?.startsWith('sk_test_')===true
