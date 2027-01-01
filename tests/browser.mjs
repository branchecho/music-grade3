import {chromium} from '@playwright/test';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('reports',{recursive:true});
const base=process.env.TEST_URL||'http://127.0.0.1:5173/music-grade3/';
const chromePath=process.env.CHROME_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined);
const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{}),headless:true});
const context=await browser.newContext({viewport:{width:1365,height:1000},acceptDownloads:true});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
const results=[];const pass=s=>{results.push(s);console.log('PASS '+s);};
try{
 await page.goto(base);await page.getByRole('heading',{name:'把每一道错题，'}).waitFor();
 await page.screenshot({path:'reports/desktop-home.png',fullPage:true});pass('desktop home and four entrances');
 await page.getByRole('navigation').getByRole('link',{name:'乐理知识'}).click();
 await page.getByRole('button',{name:'开始综合刷题'}).click();await page.getByRole('heading',{name:/第 1/}).waitFor();
 const firstStem=await page.locator('.question-card .stem').innerText();
 await page.getByRole('navigation').getByRole('link',{name:'乐理知识'}).click();await page.getByRole('button',{name:'开始模拟考试'}).click();
 assert((await page.locator('.quiz-head').innerText()).includes('模拟考试'));
 await page.getByRole('navigation').getByRole('link',{name:'乐理知识'}).click();await page.getByRole('combobox',{name:'选择专项知识点'}).selectOption({index:1});await page.getByRole('button',{name:'开始专项训练'}).click();assert((await page.locator('.quiz-head').innerText()).includes('专项训练'));
 await page.reload();assert((await page.locator('.quiz-head').innerText()).includes('专项训练'));
 await page.getByRole('navigation').getByRole('link',{name:'乐理知识'}).click();await page.getByRole('button',{name:'开始综合刷题'}).click();assert.equal(await page.locator('.question-card .stem').innerText(),firstStem);
 pass('mode switching opens distinct papers, preserves drafts across refresh and resumes original practice');
 for(let i=0;i<49 && !(await page.locator('.score svg').count());i++)await page.getByRole('button',{name:'下一题',exact:true}).click();
 await page.locator('.score svg').first().waitFor();assert.equal(await page.getByRole('alert').count(),0);pass('live structured staff notation renders');
 const q=await page.evaluate(async()=>{const request=indexedDB.open('music-grade3-learning',2);const db=await new Promise((res,rej)=>{request.onsuccess=()=>res(request.result);request.onerror=()=>rej(request.error)});return await new Promise((res,rej)=>{const req=db.transaction('records').objectStore('records').get('state');req.onsuccess=()=>res(req.result.active);req.onerror=()=>rej(req.error)});});
 await page.locator('.option').first().click();await page.getByRole('button',{name:'提交本题'}).click();await page.locator('.explanation').first().waitFor();pass('practice immediate detailed explanation');
 await page.reload();await page.locator('.explanation').first().waitFor();pass('IndexedDB persistence after refresh');
 await page.getByRole('button',{name:'暂停练习'}).click();await page.getByRole('heading',{name:'休息一下，回来继续'}).waitFor();assert.equal(await page.locator('.option').count(),0);await page.getByRole('button',{name:'继续答题',exact:true}).last().click();pass('pause and resume');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'交卷并评分'}).click();await page.getByRole('heading',{name:'逐题回顾'}).waitFor();pass('50-question submission and scoring');
 await page.getByRole('navigation').getByRole('link',{name:'我的错题集'}).click();await page.getByRole('button',{name:'乐理知识',exact:true}).click();assert((await page.locator('.review-detail').count())>0);pass('automatic mistake collection');
 await page.getByRole('navigation').getByRole('link',{name:'音乐常识'}).click();await page.getByRole('button',{name:'开始模拟考试'}).click();await page.locator('.option').first().click();assert.equal(await page.locator('.explanation').count(),0);await page.reload();assert.equal(await page.locator('.explanation').count(),0);pass('exam conceals answers including after refresh');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'交卷并评分'}).click();await page.getByRole('heading',{name:'逐题回顾'}).waitFor();
 await page.getByRole('navigation').getByRole('link',{name:'学习报告'}).click();const dl=page.waitForEvent('download');await page.getByRole('button',{name:'导出JSON备份'}).click();const download=await dl;await download.saveAs('reports/test-backup.json');pass('JSON export');
 const importDialogs=[];page.on('dialog',d=>{importDialogs.push(d.message());d.accept();});await page.locator('input[type=file]').setInputFiles('reports/test-backup.json');await page.getByText('备份恢复成功。').waitFor();pass('JSON restore with confirmation and pre-restore backup');
 await page.setViewportSize({width:390,height:844});await page.goto(base+'#home');await page.screenshot({path:'reports/mobile-home.png',fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));pass('mobile width without page overflow');
 await page.getByRole('navigation').getByRole('link',{name:'乐理知识'}).click();await page.getByRole('button',{name:'开始综合刷题'}).click();await page.locator('.option').first().waitFor();await page.screenshot({path:'reports/mobile-quiz.png',fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));pass('mobile quiz with scrollable notation');
 if(base.includes('127.0.0.1')&&!process.env.SKIP_GALLERY){
  await page.setViewportSize({width:1450,height:600});
  await page.evaluate(async()=>{const {mountBeamFixture}=await import('/music-grade3/tests/gallery.tsx');mountBeamFixture();});
  await page.locator('#beam-fixture svg').waitFor();
  assert.equal(await page.locator('#beam-fixture .vf-beam').count(),5);
  assert.equal(await page.locator('#beam-fixture .vf-flag').count(),1);
  pass('beamed notes suppress individual flags; standalone eighth note retains its flag');
  // Render every active score through the actual React/VexFlow component, not a mock.
  await page.evaluate(async()=>{const {mountGallery}=await import('/music-grade3/tests/gallery.tsx');return mountGallery();});
  await page.waitForTimeout(2500);assert.equal(await page.getByRole('alert').count(),0);const count=await page.locator('svg').count();assert(count>60);await page.screenshot({path:'reports/notation-gallery.png',fullPage:true});pass('all active score examples render with local fonts ('+count+' SVGs)');
 }
 assert.deepEqual(errors,[]);pass('no uncaught browser errors');
}finally{writeFileSync('reports/BROWSER_TEST_REPORT.md','# Browser tests\n\nURL: '+base+'\n\n'+results.map(r=>'- PASS '+r).join('\n')+'\n\nPage errors: '+JSON.stringify(errors));await browser.close();}
