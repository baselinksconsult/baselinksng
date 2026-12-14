import type {MetadataRoute} from 'next'
export default function manifest():MetadataRoute.Manifest{
 return {name:'Baselinks Business Consult',short_name:'Baselinks',description:'Own it. Your Baselinks workspace.',start_url:'/',scope:'/',display:'standalone',theme_color:'#004C45',background_color:'#F4F7F5',icons:[192,512].map(size=>({src:'/icons/mark-'+size+'.png',type:'image/png',sizes:size+'x'+size}))}
}
