import {redirect} from 'next/navigation'
import {pageUser,portal} from '@/lib/access'
export default async function Account(){const user=await pageUser();redirect(portal(user.role))}
