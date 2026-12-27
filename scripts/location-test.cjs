// Run with Playwright and local Chrome. Never use the host's actual location.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('dist/index.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:420,height:820},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   window.calls=0
   window.webkit={messageHandlers:{locate:{postMessage:()=>new Promise(resolve=>{window.calls++;window.resolveFix=resolve})}}}
  })
  await page.goto(url)
  const fix={lat:-33.9495982,lng:151.1672116,accuracy:20}
  assert.equal(await page.evaluate(()=>calls),1)
  await page.evaluate(f=>resolveFix(f),fix)
  await page.waitForSelector('.userDot')
  assert(await page.evaluate(f=>m.getCenter().distanceTo(f)<5&&visible[0].n.startsWith('Kyeemagh'),fix))
  await page.click('#loc')
  await page.evaluate(()=>resolveFix({error:'denied'}))
  assert.match(await page.innerText('#positionStatus'),/Location off/)
  await page.click('#loc')
  await page.evaluate(()=>resolveFix({error:'timeout'}))
  assert.match(await page.innerText('#positionStatus'),/retry/)
  await page.click('#loc')
  await page.fill('#q','Kutti')
  await page.evaluate(f=>resolveFix(f),fix)
  assert.equal(await page.inputValue('#q'),'Kutti')
  await page.goto(url+'#kyeemagh-offline')
  await page.reload()
  assert.equal(await page.evaluate(()=>calls),0)
  assert.deepEqual(errors,[])
  console.log('Position, proximity order, denial, timeout, search priority and deep link passed.')
 }finally{await browser.close()}
})()
