import { Engine } from './runtime/index.js';
import { sites, verifiedRecord } from './app.js';
import { assess } from './rules.mjs';

// The reference runtime uses the sanitized full URL path as the model tool name.
const peerTool=(role)=>new URL(`${role}_network`,sites[role]).pathname.replace(/[^A-Za-z0-9_]/g,'_').replace(/^_+/,'').slice(0,60);
const scenarios = new Set(['blocked','alternate','unavailable']);
const parse = text => {try{return JSON.parse(text);}catch{return null;}};
const answer = content => ({content:JSON.stringify(content),toolCalls:[]});
const call = (name,args) => ({id:`read-${name}`,type:'function',function:{name,arguments:JSON.stringify(args)}});
const ask = calls => ({content:'',toolCalls:calls});

// This constrained, local decision engine is only attached to the guided instance.
// No API key or model request is made. The reference loop still loads and executes the
// published peer graphs and calls the peer-owned actions via their browser bridges.
class GuidedEngine extends Engine {
  async _compile(base, manifest, entry, options) {
    const compiled=await super._compile(base,manifest,entry,options);
    const role=entry.name;
    compiled.llm.chat=async ({messages,tools,signal})=>{
      signal?.throwIfAborted();
      const firstRequest=messages.find(m=>m.role==='user')?.content;
      const outcomes=messages.filter(m=>m.role==='tool');
      const names=new Set(tools.map(t=>t.function.name));
      if(role==='guide_network'){
        const choices=parse(firstRequest);
        if(!choices || !scenarios.has(choices.scenario) || choices.stage!=='elementary' || choices.proof!=='missing')return answer({status:'invalid'});
        if(!outcomes.length){
          const requested=[];
          for(const [tool,scenario] of [[peerTool('school'),choices.scenario],[peerTool('help'),'general']]) {
            if(!names.has(tool))throw Error('The published peer tools are unavailable.');
            requested.push(call(tool,{request:scenario}));
          }
          return ask(requested);
        }
        return answer(Object.fromEntries(outcomes.map(m=>[m.name,parse(parse(m.content)?.text)])));
      }
      if(!['school_network','help_network'].includes(role))throw Error('Unexpected peer network.');
      const scenario=firstRequest;
      if(!(role==='school_network'?scenarios.has(scenario):scenario==='general'))return answer(null);
      const tool='website_read_enquiry_snapshot';
      if(!outcomes.length){
        if(!names.has(tool))throw Error('The peer did not publish a read action for this guide.');
        return ask([call(tool,{scenario})]);
      }
      const receipt=parse(outcomes.find(x=>x.name===tool)?.content);
      return answer(receipt?.status==='succeeded'?receipt.result:null);
    };
    return compiled;
  }
}

export async function guidedCheck(choices) {
  if(choices.stage!=='elementary'||choices.proof!=='missing')return assess(choices);
  const origin=new URL('./',import.meta.url);
  const engine=new GuidedEngine({originUrl:origin.href,routerOverride:'browser://mock',sandboxWorkerUrl:new URL('runtime/sandbox-worker.js',origin).href});
  // This run is started only after the guide's explicit consent dialog, which shows
  // both configured publishers and the exact permitted scenario values.
  engine.onConsent=async (request)=>{
    const host=String(request.peerOrigin);
    return [new URL(sites.school),new URL(sites.help)].some(u=>host===u.host||host===u.hostname||host===u.origin) ? 'allow':'decline';
  };
  const raw=parse(await engine.run(JSON.stringify(choices))) || {};
  const school=verifiedRecord(raw[peerTool('school')],'school',choices.scenario);
  const help=verifiedRecord(raw[peerTool('help')],'help','general');
  return {...assess(choices,school,help),mode:'agent'};
}
