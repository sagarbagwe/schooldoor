import { boot } from './runtime/index.js';
boot('#agent-app',{originUrl:new URL('./',import.meta.url).href,sandboxWorkerUrl:new URL('./runtime/sandbox-worker.js',import.meta.url).href})
 .then(()=>document.querySelector('#agent-status').textContent='Runtime ready. Configure your provider below to try chat.')
 .catch(()=>document.querySelector('#agent-status').textContent='Runtime unavailable. The evidence view does not need an AI key.');
