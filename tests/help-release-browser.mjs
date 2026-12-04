
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const requireHere = createRequire(resolve('..','mitch-video-system','screenrec','package.json'));
const puppeteer = requireHere('puppeteer-core');
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean).find(existsSync);
const origin = process.env.HECS_ORIGIN || ('http://127.0.0.1:'+(process.env.HECS_QA_PORT||'4192'));
const base = origin + '/hecs-debt-calculator';
const out = resolve(tmpdir(), process.env.HECS_ORIGIN ? 'atn-hecs-threshold-production' : 'atn-hecs-threshold-release');
const reference = resolve(tmpdir(),'atn-hecs-threshold-review','ATN_HECS_Threshold_Design_Review_APPROVED.html');
mkdirSync(out,{recursive:true});
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:['--disable-background-networking','--no-sandbox']});
const page=await browser.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.setRequestInterception(true);
page.on('request',r=>{const url=r.url(); if(url.startsWith(origin+'/') || /^(file|about|data|blob):/.test(url)) void r.continue(); else void r.abort()});
await page.evaluateOnNewDocument(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.__copied=value}},configurable:true}));
const selector='section.primary-result';
const find=(value)=>page.waitForFunction((sel,w)=>document.querySelector(sel)?.innerText.replace(/\s+/g,' ').includes(w),{timeout:13000},selector,value);
const content=()=>page.$eval(selector,e=>e.innerText.replace(/\s+/g,' '));
const screenshot=(label,fullPage=true)=>page.screenshot({path:resolve(out,label+'.png'),fullPage,captureBeyondViewport:fullPage});
const href=(fields)=>base+'#plan?'+new URLSearchParams(fields);
const current=(fields={})=>href({v:'3',m:'indexed',r:'au-help-marginal-fy2026-v1',t:'3.1',d:'50000',i:'70000',g:'3.1',x:'2.8',y:'2026',a:'22',...fields});
async function open(url) {
 await page.goto('about:blank');
 const response=await page.goto(url,{waitUntil:'networkidle0'});
 assert.ok([200,304].includes(response?.status()) || url.startsWith('file:'),url);
 await page.evaluate(()=>document.fonts.ready);
}
async function button(regex, scope='body') {
 const handle=await page.evaluateHandle((selector,pattern,flags)=>{
  const root=document.querySelector(selector);
  return [...root.querySelectorAll('button')].find(b=>!b.disabled&&b.getClientRects().length>0&&new RegExp(pattern,flags).test(b.textContent.trim()||b.getAttribute('aria-label')||''));
 },scope,regex.source,regex.flags);
 const b=handle.asElement(); assert.ok(b,regex.toString());
 await b.click(); await b.dispose();
}
try {
 for(const width of [390,768,1440]){
  await page.setViewport({width,height:width===390?844:950,isMobile:width===390,hasTouch:width<900,deviceScaleFactor:1});
  if(!process.env.HECS_ORIGIN){
   await open(pathToFileURL(reference).href).catch(async e=>{if(!page.url().startsWith('file:'))throw e; await page.evaluate(()=>document.fonts.ready)});
   await screenshot('approved-'+width);
  }
  await open(base);
  await find('Not paid off within 50 years');
  assert.match(await content(),/184,174/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'horizontal overflow '+width);
  assert.deepEqual(await page.$$eval('.precision-planner-slot input[type="range"]',els=>els.map(x=>x.value).sort()),['2.8','3.1','3.1']);
  await screenshot('not-cleared-'+width);
  if(width===390 || width===1440){
   for(const [name,sel] of [['planner','.precision-planner-slot'],['payoff',selector]]){
    const panel=await page.$(sel);
    await panel.screenshot({path:resolve(out,name+'-'+width+'.png')});
    await panel.dispose();
   }
  }

  await open(current({i:'125000'}));
  assert.doesNotMatch(await content(),/Not paid off within 50 years/);
  assert.match(await content(),/203[0-9]/);
  await screenshot('cleared-'+width);
 }
 await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const legacy=href({d:'50000',i:'70000',g:'3.1',x:'2.8',y:'2026',a:'18',e:JSON.stringify([{t:'p',y:2026,pct:20},{t:'r',y:2026,pct:10}])});
 await open(legacy);
 await find('Reference only: this shared plan');
 assert.equal(await page.$('button[aria-label="Share results"]'),null);
 await button(/recalculate/i,selector);
 await page.waitForFunction(()=>document.body.innerText.match(/choose (one|which)|existing income change|conflicting income/i));
 await screenshot('legacy-conflict');
 await button(/^cancel$/i);
 await find('Reference only: this shared plan');
 await button(/recalculate/i,selector);
 await button(/keep.*20%|20%.*keep/i);
 assert.doesNotMatch(await content(),/Reference only: this shared plan/);
 await open(current({d:'1000',i:'0',e:JSON.stringify([{t:'v',y:2026,amt:600},{t:'v',y:2026,amt:900},{t:'v',y:2026,amt:-500}])}));
 await find('invalid life events');
 assert.match(await content(),/\$1,000/);
 assert.doesNotMatch(await content(),/\$1,500/);
 await open(current({r:'unknown'}));
 await find('cannot reproduce');
 assert.doesNotMatch(await content(),/Total repaid/);
 await open(base);
 const threshold=await page.evaluateHandle(()=>[...document.querySelectorAll('.precision-planner-slot input[type=range]')][1]);
 await threshold.asElement().focus();
 await page.keyboard.press('Home');
 assert.equal(await threshold.evaluate(e=>e.value),'0');
 await find('Estimated payoff:');
 const candidates=await page.$$eval('.precision-planner-slot button[aria-label]',els=>els.map(el=>el.getAttribute('aria-label')));
 assert.ok(candidates.some(label=>/threshold/i.test(label)),JSON.stringify(candidates));
 assert.deepEqual(errors,[]);
 console.log('PASS: production entry point, three slider defaults, nominal outcomes, legacy conflict/cancel, invalid versions, capped voluntary debt, and three responsive widths.');
 console.log(out);
}finally{await browser.close()}
