'use strict';
const by=id=>document.getElementById(id),f=by('brief'),route=by('route'),send=by('submit'),q=new URLSearchParams(location.search);
const topics={africa:['Sourcing','Which product or service do you need?','Include specifications, quantity and timing if known.','strategic-sourcing'],global:['Supply','What do you supply?','Describe your products, capacity and markets of interest.','healthcare-supply-chain'],collaborator:['Collaboration','What would you like to work on together?','Describe your expertise or institution and the support you seek.','institutional-collaboration'],general:['General','How can AHA help?','Tell us your question or what you want to achieve.','market-intelligence']};
if(Object.hasOwn(topics,q.get('route')))route.value=q.get('route');
function update(){const v=topics[route.value];by('question').textContent=v[1];f.elements.details.placeholder=v[2];by('photo').src='assets/'+v[3]+'.jpg'}
update();route.onchange=update;
if(q.get('service'))f.elements.details.value=q.get('service').slice(0,90)+' — ';
let direct=false,token='',requestId='',pending=false;
function manual(){direct=false;send.hidden=false;send.textContent='Prepare email →';by('help').textContent='Review your message, then send it from your email app.'}
manual();
if(location.protocol==='https:')fetch('/api/enquiry',{signal:AbortSignal.timeout(6000)}).then(r=>r.json()).then(c=>{
 if(!c.siteKey)return;
 const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
 s.onload=()=>window.turnstile.render('#validation',{sitekey:c.siteKey,action:'enquiry',callback:t=>{if(pending||f.hidden)return;token=t;direct=true;send.textContent='Send enquiry →';by('help').textContent='Send directly to AHA. A reply will go to your email address.'},'expired-callback':manual,'error-callback':()=>{manual();return true}});document.head.append(s)
}).catch(manual);
function show(title,hint,fallback){f.hidden=true;by('result').hidden=false;by('status').textContent=title;by('hint').textContent=hint;by('fallback').hidden=!fallback;by('edit').hidden=!fallback;by('status').focus()}
f.oninput=()=>{requestId=''};
f.onsubmit=async e=>{
 e.preventDefault();if(pending)return;
 const d=Object.fromEntries(new FormData(f));for(const k of Object.keys(d))d[k]=d[k].trim();
 if(!d.name||!d.market||d.details.length<5){by('help').textContent='Enter your name, market and at least five characters about your request.';return}
 const subject='AHA | '+topics[d.route][0]+' | '+d.market;
 const body=['Name: '+d.name,'Email: '+d.email,'Market: '+d.market,'Organisation: '+(d.org||'-'),'',d.details].join('\n');
 by('open').href='mailto:info@aha.healthcare?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 by('draft').value='To: info@aha.healthcare\nSubject: '+subject+'\n\n'+body;
 if(!direct)return show('Your email is ready','Open your email app and press Send. You can also copy the message and email it to info@aha.healthcare.',true);
 pending=true;send.disabled=true;by('help').textContent='Sending…';const controls=[...f.querySelectorAll('input,textarea,select')];controls.forEach(x=>x.disabled=true);
 try{requestId=requestId||crypto.randomUUID();const r=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,token,requestId}),signal:AbortSignal.timeout(20000)});if(!r.ok||!(await r.json()).accepted)throw Error();show('Enquiry sent','Your message was accepted for delivery to AHA. Please check your email for our reply.',false)}
 catch{show('Delivery could not be confirmed','If you have not already sent this enquiry, use your email app to contact info@aha.healthcare. Include reference '+requestId.slice(0,8)+' if following up.',true)}
 finally{pending=false;send.disabled=false;controls.forEach(x=>x.disabled=false);manual()}
};
by('edit').onclick=()=>{f.hidden=false;by('result').hidden=true;by('copied').textContent='';route.focus();if(window.turnstile)window.turnstile.reset()};
by('copy').onclick=async()=>{try{await navigator.clipboard.writeText(by('draft').value);by('copied').textContent='Copied. Paste into an email and press Send.'}catch{by('draft').select();by('copied').textContent='Copy the selected message and email it to info@aha.healthcare.'}};
