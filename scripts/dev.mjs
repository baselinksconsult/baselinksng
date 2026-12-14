import 'dotenv/config'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
const env = process.env
if (env.APP_ENV==='production' || env.VERCEL) throw Error('Use a local development environment.')
const demo=env.DEMO_MODE!=='false'
const npm=env.npm_execpath
function run(args) {
 const result=spawnSync(process.execPath,[npm,...args],{stdio:'inherit'})
 if(result.status!==0) process.exit(result.status||1)
}
mkdirSync('.local',{recursive:true})
if(demo && !existsSync('.local/auth-key'))writeFileSync('.local/auth-key',randomBytes(48).toString('hex'),{mode:0o600,flag:'wx'})
run(['run','db:generate'])
if(demo) {
 run(['exec','--','prisma','migrate','deploy'])
 run(['run','db:seed'])
}
const processes = ['dev:web']
if(!demo || env.RUN_INNGEST_DEV==='true') processes.push('dev:jobs')
const children=processes.map(name=>spawn(process.execPath,[npm,'run',name],{stdio:'inherit',env:{...env,INNGEST_DEV:'1'}}))
function finish(code){ for(const child of children)if(child.exitCode===null)child.kill();process.exit(code??1) }
for(const child of children) child.on('exit',finish)
process.once('SIGINT',()=>finish(0))
process.once('SIGTERM',()=>finish(0))
