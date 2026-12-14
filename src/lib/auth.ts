import {betterAuth} from 'better-auth'
import {prismaAdapter} from '@better-auth/prisma-adapter'
import {twoFactor} from 'better-auth/plugins'
import {database,audit} from './db'
import {demo,production,origin,secret} from './env'
import {notify} from './outbox'
function makeAuth(){
 const db=database()
 async function sendLink(email:string,url:string,title:string){
  await notify(db,'auth:'+crypto.randomUUID(),null,title,url,false,'EMAIL',email)
 }
 return betterAuth({
  appName:'Baselinks',baseURL:origin,secret:secret(),trustedOrigins:[origin],
  database:prismaAdapter(db,{provider:demo?'sqlite':'postgresql'}),
  advanced:{useSecureCookies:origin.startsWith('https:'),defaultCookieAttributes:{httpOnly:true,sameSite:'lax'}},
  emailAndPassword:{enabled:true,disableSignUp:true,requireEmailVerification:!demo,minPasswordLength:12,revokeSessionsOnPasswordReset:true,
   sendResetPassword:async({user,url})=>sendLink(user.email,url,'Reset your Baselinks password')},
  emailVerification:{sendVerificationEmail:async({user,url})=>sendLink(user.email,url,'Verify your Baselinks email'),sendOnSignIn:true},
  session:{expiresIn:8*3600,updateAge:1800},
  rateLimit:{enabled:true,window:60,max:100,customRules:{'/sign-in/email':{window:60,max:10},'/request-password-reset':{window:300,max:4}}},
  plugins:[twoFactor({issuer:'Baselinks'})],
  databaseHooks:{
    session:{create:{before:async s=>{const u=await db.user.findUnique({where:{id:s.userId}});if(!u?.active)return false;return {data:s}},after:async s=>{await audit(db,s.userId,'SESSION_OPENED',s.userId)}},
    delete:{after:async s=>{await audit(db,s.userId,'SESSION_CLOSED',s.userId)}}}
  },
  logger:{disabled:production}
 })
}
let current:ReturnType<typeof makeAuth>|undefined
export const auth=()=>current??=makeAuth()
