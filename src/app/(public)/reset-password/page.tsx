import {AccountForm} from '@/components/login'
export default async function Reset({searchParams}:{searchParams:Promise<{token?:string}>}){return <AccountForm mode="reset" token={(await searchParams).token}/>}
