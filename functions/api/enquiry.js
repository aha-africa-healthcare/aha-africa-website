const types={africa:'Sourcing',global:'Supply',collaborator:'Collaboration',general:'General'};
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function onRequest({request:r,env}){
 const url=new URL(r.url),ready=!!(env.RESEND_API_KEY&&env.TURNSTILE_SECRET&&env.TURNSTILE_SITE_KEY&&env.AHA_FROM);
 if(r.method==='GET')return reply({siteKey:ready?env.TURNSTILE_SITE_KEY:null});
 if(r.method!=='POST')return reply({},405);
 if(!ready)return reply({},503);
 if(r.headers.get('Origin')!==url.origin||!/^application\/json(?:;|$)/i.test(r.headers.get('Content-Type')||''))return reply({},403);
 const size=Number(r.headers.get('Content-Length'));if(!(size>0&&size<=12000))return reply({},413);
 let d;try{d=await r.json()}catch{return reply({},400)}
 if(!d||typeof d.route!=='string'||!Object.hasOwn(types,d.route))return reply({},400);
 for(const [k,max] of Object.entries({name:70,email:140,market:70,org:90,details:700,token:2048,requestId:36})){
 if(typeof d[k]!=='string'||d[k].length>max||(k!=='org'&&!d[k].trim())||(k!=='details'&&/[\x00-\x1f\x7f]/.test(d[k])))return reply({},400)}
 if(!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(d.email)||d.details.trim().length<5||!/^\w{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(d.requestId))return reply({},400);
 try{
 const v=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:d.token}),signal:AbortSignal.timeout(6000)});
 const check=await v.json();if(!v.ok||check.success!==true||check.hostname!==url.hostname||check.action!=='enquiry')return reply({},403);
 const email=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'aha-'+d.requestId},body:JSON.stringify({from:env.AHA_FROM,to:['info@aha.healthcare'],reply_to:d.email,subject:'AHA | '+types[d.route]+' | '+d.market+' | '+d.requestId.slice(0,8),text:['Name: '+d.name,'Email: '+d.email,'Market: '+d.market,'Organisation: '+(d.org||'-'),'Reference: '+d.requestId,'',d.details].join('\n')}),signal:AbortSignal.timeout(8500)});
 if(!email.ok||!(await email.json()).id)return reply({},502);
 return reply({accepted:true})
 }catch{return reply({},502)}
}
