
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
const origin=process.env.HECS_ORIGIN||'http://127.0.0.1:4196';
const root=origin+'/hecs-debt-calculator';
const slug='/why-hecs-repayment-thresholds-rise';
const canonical='https://allthatsnext.com/hecs-debt-calculator'+slug;
const output=resolve(tmpdir(),process.env.HECS_ORIGIN?'atn-hecs-guide-live':'atn-hecs-guide-local');
mkdirSync(output,{recursive:true});
const puppeteer=createRequire(process.env.PUPPETEER_PACKAGE || resolve('..','mitch-video-system','screenrec','package.json'))('puppeteer-core');
const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const page=await browser.newPage();
await page.setRequestInterception(true);
page.on('request',r=>{if(r.url().startsWith(origin+'/')||r.url().startsWith('data:')) void r.continue(); else void r.abort();});
const faults=[];page.on('pageerror',e=>faults.push(e.message));
async function open(url){
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:40000});
 assert.ok([200,304].includes(response.status()),url+' status '+response.status());
 await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]));
}
try {
 for(const w of [390,768,1440]){
  await page.setViewport({width:w,height:900,deviceScaleFactor:1,isMobile:w===390,hasTouch:w<900});
  await open(root+slug);
  assert.equal(await page.$eval('h1',e=>e.textContent.trim()),'Why a pay rise might not help you pay off your HECS');
  assert.equal(await page.$eval('link[rel=canonical]',e=>e.href),canonical);
  assert.equal(await page.$eval('meta[property="og:url"]',e=>e.content),canonical);
  assert.ok(await page.$('meta[name="twitter:card"]'));
  const body=await page.$eval('article',e=>e.innerText);
  for(const value of ['3.77%','$71,683','$73.05','$2.25','$2,170','$1,329.20','4 December 2026'])assert.ok(body.includes(value),value);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'horizontal overflow '+w);
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('script[type="application/ld+json"]')].some(s=>s.textContent.includes('"Article"')&&s.textContent.includes('why-hecs-repayment-thresholds-rise'))),true);
  const TOC=await page.$$eval('.reading-layout .rail a[href^="#"]',ls=>ls.map(l=>l.getAttribute('href')));
  assert.ok(TOC.length>=3,'guide contents');
  const missing=await page.evaluate(links=>links.filter(x=>!document.querySelector(x)),TOC);
  assert.deepEqual(missing,[]);
  await page.screenshot({path:resolve(output,'guide-'+w+'.png'),fullPage:true});
  if(w===390 || w===1440){
   const hero=await page.$('.guide-hero');await hero.screenshot({path:resolve(output,'guide-hero-'+w+'.png')});
  }
 }
 await open(root);
 const cards=await page.$$eval('#guides .precision-guide-key',ls=>ls.map(l=>[l.pathname,l.dataset.tone]));
 assert.equal(cards.length,8);
 assert.match(cards[0][0],/hecs-repayment-thresholds-2026-27$/);
 assert.deepEqual(cards[1],['/hecs-debt-calculator'+slug,'mint']);
 assert.deepEqual(cards.map(card=>card[1]),['blue','mint','pink','yellow','blue','mint','pink','yellow']);
 const code=await page.$eval('#hecs-site-menu a[href$="why-hecs-repayment-thresholds-rise"] .hecs-menu__icon',e=>e.textContent);
 assert.equal(code,'08');
 assert.deepEqual(await page.$$eval('#hecs-site-menu .hecs-menu__key .hecs-menu__icon',els=>els.map(e=>e.textContent).filter(v=>/^\d\d$/.test(v))),['01','08','02','03','04','05','06','07']);
 const method=await page.$eval('#method-title',e=>e.closest('section').innerText);
 assert.match(method,/All amounts are shown in the dollars of the financial year being modelled/);
 const official=['www.legislation.gov.au','www.abs.gov.au','www.studyassist.gov.au','www.ato.gov.au'];
 const anchors=await page.$eval('#method-title',(h,sources)=>[...h.closest('section').querySelectorAll('a[href^="https:"]')].map(a=>a.href).filter(u=>sources.includes(new URL(u).hostname)),official);
 assert.equal(new Set(anchors).size,6);
 for(const old of ['/hecs-repayment-thresholds-2026-27','/how-hecs-indexation-works']){
  await open(root+old);
  assert.ok(await page.$('article a[href$="why-hecs-repayment-thresholds-rise"]'));
 }
 assert.deepEqual(faults,[]);
 console.log('PASS: 390/768/1440 actual guide, approved figures, article metadata and contents, mint 08, unchanged 01–07, calculator assumptions, six source links and contextual navigation.');
 console.log(output);
}finally{await browser.close()}
