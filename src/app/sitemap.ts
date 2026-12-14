import {origin} from '@/lib/env'
import {works} from '@/lib/catalog'
export default function sitemap(){return ['','work','library','start','community','founder','academy','journal','journal/own-it',...works.map(w=>'work/'+w.slug)].map(p=>({url:origin+'/'+p}))}
