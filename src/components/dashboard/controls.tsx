import Link from 'next/link'
import {Action} from '@/components/forms'
import {dateLabel} from '@/lib/rules'
import type {Actor} from '@/lib/access'
import {database} from '@/lib/db'
import {zones} from '@/lib/catalog'
export function Field({name,label,type='text',value,optional=false,max}:{name:string;label:string;type?:string;value?:string|number;optional?:boolean;max?:number}){
 return <label>{label}<input name={name} autoComplete="off" type={type} defaultValue={value} required={!optional} max={max} min={type==='number'?0:undefined} step={type==='number'?'any':undefined}/></label>
}
export function Pick({name,label,items,value}:{name:string;label:string;items:([string,string]|string)[];value?:string}){
 return <label>{label}<select name={name} defaultValue={value} required>{items.map(item=>typeof item==='string'?<option key={item} value={item}>{item.replaceAll('_',' ')}</option>:<option key={item[0]} value={item[0]}>{item[1]}</option>)}</select></label>
}
export function Panel({title,children}:{title:string;children:React.ReactNode}){
 return <section className="panel"><h3>{title}</h3>{children}</section>
}
export function Empty({children}:{children:React.ReactNode}){return <p className="empty">{children}</p>}
export async function Inbox({u,preview=false,alerts=false}:{u:Actor;preview?:boolean;alerts?:boolean}){
 const items=await database().notification.findMany({where:{userId:u.id,resolvedAt:null,channel:'INBOX',...(alerts?{urgent:true}:{})},orderBy:[{urgent:'desc'},{createdAt:'desc'}],take:60})
 return <Panel title={alerts?'Needs your attention':'Inbox'}>
 {!items.length&&<Empty>All caught up.</Empty>}
 {items.map(n=><div className={'record '+(n.urgent?'urgent':'')} key={n.id}><div><strong>{n.subject}</strong><p>{n.body}</p></div><small>{dateLabel(n.createdAt)}{!n.readAt?' · New':''}</small></div>)}
 {!preview&&!alerts&&items.some(n=>!n.readAt)&&<Action action="read" label="Mark all as read"/>}
 </Panel>
}
export async function Profile({u}:{u:Actor}){
 const p=await database().digitalProfile.findUnique({where:{userId:u.id}})
 return <><Panel title="Contact & digital profile"><p>Name and contact details appear on your public Tap profile when a contact card is issued.</p>
 <Action action="profile" label="Save profile"><Field label="Display name" name="displayName" value={p?.displayName??u.name}/><Field label="WhatsApp with country code" type="tel" name="phone" value={p?.phone||u.client?.phone||u.staff?.phone||''}/>
 <Field label="Instagram username" name="instagram" optional value={p?.instagram??''}/><Field label="Short introduction" name="bio" optional value={p?.bio??''}/>
 <Field label="Portfolio link (HTTPS)" name="destination" type="url" optional value={p?.destination??''}/>
 {u.client&&<Pick label="Time zone" name="zone" value={u.client.zone} items={Array.from(new Set([...zones,...Intl.supportedValuesOf('timeZone')]))}/>}</Action>
 </Panel><Panel title="Sign-in security">{u.twoFactorEnabled?'Authenticator enabled.':<Link className="inline-link" href="/security">Set up two-factor authentication</Link>}</Panel></>
}
