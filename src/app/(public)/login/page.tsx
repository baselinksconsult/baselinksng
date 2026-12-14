import {AccountForm} from '@/components/login'
import {local,demo} from '@/lib/env'
export const metadata={title:'Sign in',robots:{index:false}}
export default async function Login({searchParams}:{searchParams:Promise<{tap?:string}>}){
 if(demo&&!local)return <p className="narrow">Account access is unavailable in this build.</p>
 return <AccountForm tap={(await searchParams).tap}/>
}
