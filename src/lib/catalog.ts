export const questions=[
 {k:'who',title:'Who are you?',answers:['I run a product business that is growing','I built something before and I am rebuilding','I sell a premium service on referrals','A past vendor locked me out of my own accounts','I run a fashion or lifestyle label']},
 {k:'pain',title:'What business or branding problem are you experiencing?',answers:['I am not sure what my business actually needs','I do not have a real brand identity yet','My look needs refreshing, not reinventing','I have no website, or mine is not working','My social media is quiet or inconsistent','I was hacked, or my accounts are scattered','I just need something small: a logo, flyer or print']},
 {k:'where',title:'Where are most of your clients located?',answers:['Nigeria','USA','UK','Dubai','Everywhere']},
 {k:'when',title:'When do you want the problem resolved?',answers:['This month','In 1–3 months','I am just looking']}
]
export const packages=[
 {name:'Discovery Session',base:100000,why:'One conversation and we tell you exactly where to start.'},
 {name:'Brand Identity',base:450000,why:'Logo, look and words that match the business you are becoming.'},
 {name:'Visual Refresh',base:250000,why:'A refreshed look. The strategy underneath stays.'},
 {name:'Business Website',base:450000,why:'A mobile-ready site that represents you properly, UI/UX included.'},
 {name:'Growth & Marketing Retainer',base:1300000,why:'Social, growth and paid ads run together, every month.'},
 {name:'Cybersecurity & Recovery',base:250000,why:'Get every account back under your name, then lock it down.'},
 {name:'Quick Services',base:10000,why:'No consultation. Tell us what you need and we quote on WhatsApp.'}
]
export function recommendation(answers:number[]){
 const item=packages[answers[1]]??packages[0]
 return {...item,why:item.why+(answers[0]===3 && answers[1]!==5?' We also check your accounts are in your name first.':'')}
}
export const naira=(value:number)=>'₦'+value.toLocaleString('en-NG')
export const reviewUrl='https://g.page/r/CcS9bHxPZTPUEAE/review'
export const stats={years:15,projects:60,awards:8,rating:'4.7',reviews:32}
export const whatsapp='https://wa.me/2347070000867'
export const works=[
 ['psaltry','Psaltry International','Packaging','Cassava and sorbitol packaging'],
 ['alero','Alero Foods','Identity','Fleet livery'],
 ['dd','D&D','Identity','Stationery'],
 ['purijoy','Purijoy','Identity','Logo design'],
 ['wayei','WAYEI','Identity','Education institute logo'],
 ['bodyvigor','Body Vigor','Print','Business card'],
 ['tee','Tee Digital','Print','Business card'],
 ['heritage','Heritage','Packaging','Product and packaging flyers'],
 ['foundation','Psaltry Foundation','Identity','Brand applications'],
 ['toriah','Toriah Cocktail','Identity','Logo sketch'],
 ['patricia','Patricia & James','Print','Swing tag'],
 ['evolution','Psaltry','Identity','Logo evolution 2005 – 2022'],
 ['dcards','D’Posh Events','Print','Business card and tap card'],
 ['dposh_site','D’Posh Events','Digital','Website · season film · rate card'],
 ['fairy_crest','The Fairy Post','Digital','Monogram · animated guest pass']
].map(([slug,name,category,title])=>({slug,name,category,title,src:'/images/'+slug+'.jpg'}))
export const quotes=[
 ['A very reliable branding company. You should patronize their services','Victoria W.'],
 ['Great guys to work with! Nothing short of quality and timely delivery.','Joseph J.'],
 ['Beautiful organization to work with. Diligent and well detailed. Highly professional.','Larjib Nigeria'],
 ['Baselink is a professional service provider with an excellent skill in logo design, corporate branding, etc. I highly recommend them.','Abiade A.'],
 ["The synonym for 'Baselinks'...? That would be 'Excellence'!",'Olaniyi O.'],
 ['Great place, fantastic delivery and very professional team of workers','Oluremi O. · Local Guide'],
 ['Very professional and highly recommended for all your branding and products promotions.','Victoria A.'],
 ['Baselinks Business Consults are good in what they do and their customer service was outstanding.','Ucheawaji A.'],
 ['Professionalism at its peak... breath taking','Sola A.'],['They were professional and prompt in their service delivery','Rita L.']
]
export const schedules=['Lagos','Washington DC','London','Dubai']
export const zones=['Africa/Lagos','America/New_York','Europe/London','Asia/Dubai']
