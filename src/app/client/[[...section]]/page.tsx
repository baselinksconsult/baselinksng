import {Hub,type HubProps} from '@/components/dashboard/hub'
import '../../hub.css'
export const dynamic='force-dynamic'
export const metadata={title:'Client Hub',robots:{index:false,follow:false}}
export default async function Page(props:HubProps){return <Hub {...props} role="CLIENT"/>}
