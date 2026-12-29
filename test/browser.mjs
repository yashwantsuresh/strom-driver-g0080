import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const url=process.env.GAME_URL||'http://127.0.0.1:4173/';
const output=process.env.SCREENSHOT_DIR||'test-results';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined),headless:true,args:['--disable-gpu']});
await mkdir(output,{recursive:true});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
const screenshot=name=>page.screenshot({path:join(output,name+'.png'),animations:'disabled'});
try{
  await page.goto(url);await page.waitForFunction(()=>document.activeElement?.dataset.action==='start');
  await page.evaluate(()=>document.fonts.ready);
  await screenshot('menu');
  await page.keyboard.press('ArrowDown');assert.equal(await page.evaluate(()=>document.activeElement.dataset.action),'levels');
  await page.keyboard.press('Enter');await page.locator('[data-action=level-0]').waitFor();assert.equal(await page.locator('[data-action=level-1]').isDisabled(),true);await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'SETTINGS'}).click();await page.locator('[data-setting=reducedFlash]').check();await page.locator('[data-action=close]').click();
  await page.keyboard.press('KeyM');
  await page.evaluate(()=>{const k='strom-driver-g0080-v1',s=JSON.parse(localStorage.getItem(k));if(!s.settings.muted||!s.settings.reducedFlash)throw new Error('settings did not persist');s.unlocked=2;localStorage.setItem(k,JSON.stringify(s));});
  // Unlock fixture isolates browser smoke coverage; full races and unlocking are covered by game.test.js.
  await page.reload();await page.getByRole('button',{name:'START RACE'}).waitFor();
  for(let i=0;i<3;i++){
    await page.getByRole('button',{name:'SELECT CIRCUIT'}).click();await page.locator('[data-action=level-'+i+']').click();
    await page.locator('#countdown.shown').waitFor();await page.locator('#countdown.shown').waitFor({state:'hidden'});
    await page.keyboard.down('KeyW');await page.keyboard.down('ShiftLeft');await page.waitForTimeout(620);await page.keyboard.up('ShiftLeft');await page.keyboard.up('KeyW');
    assert.ok(Number(await page.locator('#speed').textContent())>0);assert.ok(parseInt(await page.locator('#nitro').textContent())<65);
    await page.waitForFunction(()=>document.querySelector('#storm-status').textContent==='STRIKE ACTIVE',{},{timeout:15000});
    await screenshot('level-'+(i+1));
    await page.keyboard.press('Escape');await page.getByRole('heading',{name:'PAUSED'}).waitFor();
    const t=await page.locator('#timer').textContent();await page.waitForTimeout(250);assert.equal(await page.locator('#timer').textContent(),t);
    await page.locator('[data-action=resume]').click();await page.keyboard.press('KeyR');await page.locator('#countdown.shown').waitFor();assert.equal(await page.locator('#timer').textContent(),'00:00.00');
    await page.keyboard.press('Escape');await page.locator('[data-action=menu]').click();
    console.log('Level',i+1,'countdown, boost, strike, pause, restart: PASS');
  }
  await page.setViewportSize({width:760,height:800});await page.getByRole('button',{name:'SELECT CIRCUIT'}).click();await page.locator('[data-action=level-0]').click();const bounds=await page.locator('canvas').boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=760);
  assert.deepEqual(errors,[]);console.log('Keyboard navigation, settings, locked levels, responsive canvas, all three circuits and no page/HTTP errors: PASS');
}finally{await browser.close();}
