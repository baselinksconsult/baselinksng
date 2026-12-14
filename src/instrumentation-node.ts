export async function startNode(){if(process.env.NEXT_PHASE==='phase-production-build')return
 if(process.env.SENTRY_DSN){
 const Sentry=await import('@sentry/node')
 Sentry.init({dsn:process.env.SENTRY_DSN,sendDefaultPii:false,beforeSend(event){delete event.request;delete event.user;delete event.extra;delete event.breadcrumbs;return event}})
 }
 if(process.env.NODE_ENV==='development'&&process.env.APP_ENV!=='production'&&!process.env.VERCEL&&process.env.DEMO_MODE!=='false'&&process.env.RUN_INNGEST_DEV!=='true'){
 const {tick}=await import('./features/automation')
 const root=globalThis as typeof globalThis&{ticker?:NodeJS.Timeout}
 if(!root.ticker){
 const job=()=>tick().catch(()=>console.error('Local background run failed. Check demo migrations.'))
 root.ticker=setInterval(job,60000)
 root.ticker.unref()
 await job()
 }
 }
}
