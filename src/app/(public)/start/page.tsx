import {StartForm} from '@/components/start'
import {prices} from '@/lib/policy'
export const metadata={title:'Start here',alternates:{canonical:'/start'}}
export default async function Start(){return <StartForm rates={await prices()}/>}
