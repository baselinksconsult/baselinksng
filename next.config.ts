import type {NextConfig} from 'next'
const config:NextConfig={
  distDir:process.env.BL_TEST_FILE?'.next-qa':'.next',
  poweredByHeader:false,
  devIndicators:false,
  serverExternalPackages:['@prisma/client','better-auth','@better-auth/prisma-adapter','@sentry/node','inngest'],
  experimental:{cpus:2, webpackMemoryOptimizations:true,serverActions:{bodySizeLimit:'2mb'}},

  async headers(){return [{source:'/:path*',headers:[
    {key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'},
    {key:'Permissions-Policy',value:'camera=(), geolocation=(), microphone=()'},
    {key:'Referrer-Policy',value:'strict-origin'}
  ]}]}
}
export default config
