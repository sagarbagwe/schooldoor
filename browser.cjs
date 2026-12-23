const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
(async () => {
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||(process.env.CI?undefined:execSync('command -v chromium').toString().trim()),args:['--no-sandbox']});
 try {
  const p=await browser.newPage({viewport:{width:1200,height:950},acceptDownloads:true});
  p.setDefaultTimeout(11000);
  const requests=[];p.on('request',r=>requests.push(r.url()));
  await p.goto('http://localhost:8790/');
  await p.getByText('See what the school’s form misses').waitFor();
  const agent=()=>p.getByRole('button',{name:'Run guided agent'}).click();
  const approve=()=>p.getByRole('button',{name:'Allow these reads'}).click();
  await agent();await p.getByRole('dialog').waitFor();await p.screenshot({path:'/data/schooldoor-v2-consent.png'});await p.getByRole('button',{name:'Not now'}).click();await p.getByText('No agent sources contacted.').waitFor();
  assert.equal(requests.filter(u=>/localhost:879[12]/.test(u)).length,0);
  await agent();await approve();await p.getByText('The form may be blocking a valid next step').waitFor();
  assert.equal(await p.getByText('Peer receipt',{exact:true}).count(),2);
  assert(requests.some(u=>u.includes('8791/bridge/action-bridge.html')));
  assert(requests.some(u=>u.includes('8792/bridge/action-bridge.html')));
  assert(!requests.some(u=>u.endsWith('/chat/completions')));
  await p.getByText('Review an evidence note').click();const [f]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Download evidence note'}).click()]);assert.equal(f.suggestedFilename(),'schooldoor-evidence-note.txt');
  const note=require('node:fs').readFileSync(await f.path(),'utf8');assert.match(note,/Section 14\(2\)/);assert.match(note,/localhost:8791\/blocked\.json/);
  await p.screenshot({path:'/data/schooldoor-v2-result.png',fullPage:true});
  await p.getByLabel('Fictional school',{exact:true}).selectOption('alternate');await p.getByText('Selection changed. Run a new check.').waitFor();await agent();await approve();await p.getByText('The school lists a way to ask for help').waitFor();
  await p.getByLabel('Fictional school',{exact:true}).selectOption('unavailable');await agent();await approve();await p.getByText('School instructions could not be verified').waitFor();assert.equal(await p.getByText('Review an evidence note').count(),0);
  await p.screenshot({path:'/data/schooldoor-v2-unavailable.png',fullPage:true});
  await p.setViewportSize({width:390,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.getByLabel('Fictional school',{exact:true}).selectOption('blocked');await agent();await approve();await p.getByText('Peer receipt',{exact:true}).first().waitFor();await p.screenshot({path:'/data/schooldoor-v2-mobile.png',fullPage:true});
  await p.getByRole('button',{name:'Direct source check'}).click();await p.getByText('The form may be blocking a valid next step').waitFor();assert.equal(await p.getByText('Public snapshot',{exact:true}).count(),2);
  await p.getByLabel('Admission stage').selectOption('other');await agent();await p.getByText('Outside this demo’s scope').waitFor();
  await p.getByText('Optional agent chat').click();await p.getByText('Runtime ready.',{exact:false}).waitFor();
  console.log('PASS · consent allow/deny, real peer bridges across origins, receipts, download, alternate and missing sources, scope, mobile layout, optional runtime boot');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
