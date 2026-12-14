if(process.env.NEXT_PUBLIC_SENTRY_DSN) {
 void import('@sentry/browser').then(({init})=>init({dsn:process.env.NEXT_PUBLIC_SENTRY_DSN,sendDefaultPii:false,beforeSend(event){delete event.user;delete event.request;delete event.breadcrumbs;delete event.extra;return event}}))
}
