import {viewer} from '@/lib/access'
import {AccountForm} from '@/components/login'
import {redirect} from 'next/navigation'
export default async function Security(){
 const user=await viewer()
 if(!user)redirect('/login')
 if(user.twoFactorEnabled)redirect('/account')
 return <AccountForm mode="enroll"/>
}
