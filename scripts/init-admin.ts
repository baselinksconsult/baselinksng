import 'dotenv/config'
import { randomBytes, randomUUID } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { z } from 'zod'
import { audit, database, transact } from '../src/lib/db'
import { demo, local, origin, previewOnly } from '../src/lib/env'

async function main() {
 if (demo || !local || !previewOnly || !['localhost','127.0.0.1'].includes(new URL(origin).hostname)) {
  throw Error('Run only on a connected development branch with notification delivery off.')
 }
 const email=z.email().max(254).parse(process.env.DEV_ADMIN_EMAIL).toLowerCase()
 const name=z.string().trim().min(2).max(100).parse(process.env.DEV_ADMIN_NAME)
 const id=randomUUID()
 const password=await hashPassword(randomBytes(48).toString('base64url'))
 const db=database()
 try {
  await transact(async tx=>{
   if (await tx.user.count()) throw Error('The development database already has users.')
   await tx.user.create({data:{id,name,email,role:'CEO',accounts:{create:{id:randomUUID(),providerId:'credential',accountId:id,password}}}})
   await audit(tx,id,'INITIAL_ADMIN_CREATED',id)
  })
  console.log('First development CEO created. Use Forgot password, then check the development Notification table for the link. Email verification and MFA still apply.')
 } finally {await db.$disconnect()}
}
main().catch(()=>{console.error('Could not initialise. Check development mode, name, email, migrations and that the users table is empty.');process.exitCode=1})
