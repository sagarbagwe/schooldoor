import { urls, role } from './config.js';
import { assess, law } from './rules.mjs';
export async function source(site, name){const source=new URL(`${name}.json`,urls[site]).href;try{const r=await fetch(source,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(3500)});if(!r.ok)throw Error();return {...await r.json(),source};}catch{return {unavailable:true,source};}}
export async function check(choices){if(!['blocked','alternate'].includes(choices.scenario)) return {kind:'unknown',title:'Unknown demo scenario'};const [school,help]=await Promise.all([source('school',choices.scenario),source('help','general')]);return assess(choices,school,help);}
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e;};
const link=(label,url)=>{const a=el('a',label);a.href=url;return a;};
const form=document.querySelector('#check');
if(form){const result=document.querySelector('#result'), receipts=document.querySelector('#receipts');async function run(){const btn=form.querySelector('button');btn.disabled=true;result.textContent='Checking the sources…';receipts.replaceChildren();try{
 const data=await check(Object.fromEntries(new FormData(form)));
 result.replaceChildren(el('p',data.kind==='conflict'?'Potential form barrier':data.kind==='unknown'?'Unable to verify':'Guidance','tag'),el('h2',data.title),el('p',data.text||''));
 if(data.next)result.append(el('p',data.next,'row'));
 if(data.kind==='conflict'&&data.helpVerified){
  const card=el('details',''); const summary=el('summary','Review an evidence note');
  const message='Hello. I’m asking about elementary school admission without age proof. Could you share how to make an enquiry without using the form that requires a birth certificate? Thank you.';
  const text=['SchoolDoor · DEMO evidence note','Fictional school scenario. Not an application or an eligibility decision.','',`School form: ${data.sources.school.instruction}`,`Demo source: ${data.sources.school.source}`,'',`${law.section}: ${law.quote}`,`Official source: ${law.url}`,'','Message to review:',message].join('\n');
  const dl=el('button','Download evidence note');dl.type='button';dl.addEventListener('click',()=>{const u=URL.createObjectURL(new Blob([text],{type:'text/plain'}));const a=link('Evidence note',u);a.download='schooldoor-evidence-note.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
  card.append(summary,el('p',message),el('p','Only the demo form, public law citation and sample message are included. Nothing is sent.'),dl);result.append(card);
 }
 if(data.sources){const pairs=[['National law',law.quote,law.url],['Fictional school',data.sources.school.instruction||'Source unavailable',data.sources.school.source],['Fictional help desk',data.sources.help.instruction||'Source unavailable',data.sources.help.source]];for(const [title,text,url] of pairs){const card=el('article','','card');card.append(el('h3',title),el('p',text),link('Read source ↗',url));receipts.append(card);}}
}finally{btn.disabled=false;}}form.addEventListener('submit',e=>{e.preventDefault();run()});run();}
const board=document.querySelector('#publisher');if(board)for(const scenario of role==='school'?['blocked','alternate']:['general']){source(role,scenario).then(s=>{const card=el('article','','card');card.append(el('h2',scenario==='blocked'?'Required-field form':scenario==='alternate'?'Enquiry desk':'Enquiry support'),el('p',s.instruction||'Source unavailable'),link('Read demo snapshot ↗',s.source));board.append(card);});}
