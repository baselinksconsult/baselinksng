import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readdirSync,readFileSync} from 'node:fs'
import {spawnSync,spawn} from 'node:child_process'
import {randomUUID} from 'node:crypto'
const name='browser-'+randomUUID()+'.db'
const url='http://localhost:3100'
Object.assign(process.env,{DEMO_MODE:'true',APP_ENV:'development',NEXT_PUBLIC_APP_URL:url,BETTER_AUTH_URL:url,BL_TEST_FILE:name,ENABLE_REAL_NOTIFICATIONS:'false',PAYSTACK_ENABLED:'false',NEXT_TELEMETRY_DISABLED:'1'})
if(process.env.VERCEL)throw Error('Tests are local only')
mkdirSync('.local',{recursive:true})
const database=new DatabaseSync('.local/'+name)
for(const dir of readdirSync('prisma/demo/migrations').sort())if(!dir.endsWith('.toml'))database.exec(readFileSync('prisma/demo/migrations/'+dir+'/migration.sql','utf8'))
database.close()
const seed=spawnSync(process.execPath,['--import','tsx','prisma/seed.ts'],{stdio:'inherit'})
if(seed.status!==0)process.exit(1)
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--turbopack','-p','3100','-H','127.0.0.1'],{stdio:'inherit'})
child.on('exit',c=>process.exit(c||0))
process.on('SIGTERM',()=>child.kill())
process.on('SIGINT',()=>child.kill())
