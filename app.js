import { urls, role } from './config.js';
import { assess, law } from './rules.mjs';
export const sites=urls;
const allowed={school:new Set(['blocked','alternate','unavailable']),help:new Set(['general'])};
const expected=(site,name)=>new URL(`${name}.json`,urls[site]).href;
export function verifiedRecord(raw,site,name){
 const url=expected(site,name), missing={unavailable:true,source:url};
 if(!raw||raw.unavailable||raw.source!==url||raw.scenario!==name||raw.publisher!==`demo-${site}`||typeof raw.instruction!=='string'||!raw.instruction.trim()||raw.instruction.length>450||(site==='school'&&typeof raw.requiresBirthCertificate!=='boolean'))return missing;
 return {source:url,scenario:name,publisher:`demo-${site}`,instruction:raw.instruction,...(site==='school'?{requiresBirthCertificate:raw.requiresBirthCertificate}:{})};
}
export async function source(site,name){
 if(!allowed[site]?.has(name))return {unavailable:true};
 const url=expected(site,name);
 try{const r=await fetch(url,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(3500)});if(!r.ok||!(r.headers.get('Content-Type')||'').includes('application/json'))throw Error();return verifiedRecord({...await r.json(),source:url},site,name);}catch{return {unavailable:true,source:url};}
}
export async function check(choices){
 const criteria={stage:choices?.stage,proof:choices?.proof,scenario:choices?.scenario};
 if(!allowed.school.has(criteria.scenario))return {kind:'unknown',title:'Unknown demo scenario'};
 if(criteria.stage!=='elementary'||criteria.proof!=='missing')return assess(criteria);
 const [school,help]=await Promise.all([source('school',criteria.scenario),source('help','general')]);return assess(criteria,school,help);
}
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
const link=(label,url)=>{const a=el('a',label);a.href=url;return a;};
const form=document.querySelector('#check');
if(form){
 const result=document.querySelector('#result'),receipts=document.querySelector('#receipts'),dialog=document.querySelector('#consent'), agentButton=document.querySelector('#run-agent');
 let busy=false,rev=0;
 function render(data){
  result.replaceChildren(el('p',data.kind==='conflict'?'Potential form barrier':data.kind==='unknown'?'Unable to verify':'Guidance','tag'),el('h2',data.title),el('p',data.text||''));
  if(data.mode==='agent')result.append(el('p','Guided agent · rule-based, with no external AI model or API key.','mode'));
  if(data.next)result.append(el('p',data.next,'row'));
  if(data.kind==='conflict'){
   const card=el('details','');const message='Hello. I’m asking about elementary school admission without age proof. Could you share how to make an enquiry without using the form that requires a birth certificate? Thank you.';
   const text=['SchoolDoor · DEMO evidence note','Fictional school scenario. Not an application or an eligibility decision.','',`School form: ${data.sources.school.instruction}`,`Demo source: ${data.sources.school.source}`,'',`${law.section}: ${law.quote}`,`Official source: ${law.url}`,'','Message to review:',message].join('\n');
   const dl=el('button','Download evidence note');dl.type='button';dl.addEventListener('click',()=>{const u=URL.createObjectURL(new Blob([text],{type:'text/plain'}));const a=link('Evidence note',u);a.download='schooldoor-evidence-note.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
   card.append(el('summary','Review an evidence note'),el('p',data.sources.school.instruction),el('p',`${law.section}: ${law.quote}`),el('p',message),el('p','No child details are included. Nothing is sent.'),dl);result.append(card);
  }
  if(data.sources){
   const pairs=[['National law',law.quote,law.url,'Official law'],['Fictional school',data.sources.school?.instruction,data.sources.school?.source,data.sources.school?.unavailable?'Unverified source':data.mode==='agent'?'Peer receipt':'Public snapshot'],['Fictional help desk',data.sources.help?.instruction,data.sources.help?.source,data.sources.help?.unavailable?'Unverified source':data.mode==='agent'?'Peer receipt':'Public snapshot']];
   for(const [title,text,url,status] of pairs){const card=el('article','','card');card.append(el('p',status,'tag'),el('h3',title),el('p',text||'No verified instructions received.'));if(url&&text)card.append(link(`Read source: ${title}`,url));receipts.append(card);}
  }
 }
 async function run(choices,mode){
  if(busy)return;
  busy=true;const version=rev;
  form.querySelectorAll('button, select').forEach(e=>e.disabled=true);
  result.textContent=mode==='agent'?'Running the published agent networks…':'Checking the sources…';receipts.replaceChildren();
  try{const data=mode==='agent'?await (await import('./guided.js')).guidedCheck(choices):await check(choices);if(version===rev)render(data);}
  catch{if(version===rev)render({kind:'unknown',title:'This check could not finish',text:'No recommendation was made. Try again or use the direct source check.'});}
  finally{busy=false;form.querySelectorAll('button, select').forEach(e=>e.disabled=false);}
 }
 const choices=()=>Object.fromEntries(new FormData(form));
 form.addEventListener('submit',e=>{e.preventDefault();run(choices(),'direct');});
 form.addEventListener('change',()=>{rev++;result.textContent='Selection changed. Run a new check.';receipts.replaceChildren();});
 agentButton.addEventListener('click',()=>{
  const input=choices();if(input.stage!=='elementary'||input.proof!=='missing'){run(input,'agent');return;}
  dialog.querySelector('[data-scenario]').textContent=input.scenario;
  dialog.returnValue='';dialog.showModal();dialog.addEventListener('close',()=>{
    if(dialog.returnValue==='allow')run(input,'agent');else if(!busy){result.textContent='No agent sources contacted.';receipts.replaceChildren();}
  },{once:true});
 });
}
const board=document.querySelector('#publisher');
if(board){const cases=role==='school'?['blocked','alternate']:['general'];
 Promise.all(cases.map(s=>source(role,s))).then(records=>records.forEach((record,i)=>{
  const card=el('article','','card');card.append(el('h2',cases[i]==='blocked'?'Required-field form':cases[i]==='alternate'?'Enquiry desk':'Enquiry support'),el('p',record.instruction||'Source unavailable'));
  if(record.instruction)card.append(link('Read demo snapshot ↗',record.source));board.append(card);
 }));
}
