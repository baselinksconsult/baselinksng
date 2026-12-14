import {origin} from '@/lib/env'
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/client','/staff','/ceo','/account','/dev','/security','/tap/','/reset-password']},sitemap:origin+'/sitemap.xml'}}
