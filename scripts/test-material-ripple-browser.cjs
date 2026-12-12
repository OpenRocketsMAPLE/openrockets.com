const assert=require("node:assert/strict"),{chromium}=require("playwright");
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
 for(const [url,width] of [["https://openrockets.com/",1440],["https://openrockets.com/merch/",390],["https://openrockets.com/team/",1440],["https://opensource.openrockets.com/",390]]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"no-preference"});
  await context.addCookies([{name:"or_maple_campaign_dismissed",value:String(Date.now()),domain:".openrockets.com",path:"/",secure:true}]);
  const p=await context.newPage();await p.goto(url+"?material-verify="+Date.now(),{waitUntil:"domcontentloaded",timeout:60000});
  await p.waitForFunction(()=>window.__orMaterialRipple===true,{},{timeout:60000});
  // Test a dynamically generated button without any production action, alongside native page buttons.
  await p.evaluate(()=>{
    const wrap=document.createElement("div");wrap.style.cssText="position:fixed;top:90px;left:10px;z-index:2147483646;background:white;padding:10px";
    const btn=document.createElement("button");btn.id="material-test-button";btn.type="button";btn.textContent="Test";btn.style.cssText="width:140px;height:50px;border:3px solid red!important;background:#ddd;color:#111";
    // A non-inline legacy border simulates existing host rules; inline important is intentionally not overridden.
    btn.style.removeProperty("border");const legacy=document.createElement("style");legacy.textContent="#material-test-button{border:3px solid red!important;box-shadow:0 0 0 1px red!important}";
    document.head.append(legacy);wrap.append(btn);document.body.append(wrap);
    btn.addEventListener("click",()=>window.__materialTestClicks=(window.__materialTestClicks||0)+1);
  });
  const btn=p.locator("#material-test-button");assert.equal(await btn.evaluate(el=>getComputedStyle(el).borderTopWidth),"0px");
  assert.equal(await btn.evaluate(el=>getComputedStyle(el).boxShadow),"none");
  const box=await btn.boundingBox();await p.mouse.move(box.x+10,box.y+20);await p.mouse.down();await p.waitForTimeout(80);
  const ink=btn.locator(".or-material-ink-layer");assert.equal(await ink.count(),1);
  assert(await ink.evaluate(el=>Number(getComputedStyle(el).opacity)>.05&&el.getAnimations().length===1&&el.offsetParent===el.parentElement));
  await p.mouse.up();assert.equal(await p.evaluate(()=>window.__materialTestClicks),1);
  const result=await btn.evaluate(async el=>{
    const ink=el.querySelector(".or-material-ink-layer"),r=el.getBoundingClientRect();
    for(let i=0;i<30;i++)el.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,button:0,isPrimary:true,clientX:r.x+8,clientY:r.y+8}));
    const during={same:ink===el.querySelector(".or-material-ink-layer"),count:el.querySelectorAll(".or-material-ink-layer").length,animations:ink.getAnimations().length};
    await new Promise(r=>setTimeout(r,600));return{...during,remaining:ink.getAnimations().length};
  });assert.deepEqual(result,{same:true,count:1,animations:1,remaining:0});
  await btn.focus();await p.keyboard.press("Enter");assert.equal(await p.evaluate(()=>window.__materialTestClicks),2);
  // Native existing buttons should have no decorative border; inputs are not included.
  const native=await p.evaluate(()=>[...document.querySelectorAll("button,a.hds-button,a.mdl-button")].filter(el=>!el.closest("#petition-modal-overlay,.cc-window,.termsfeed-com---nb,.termsfeed-com---preferences-center")&&el.getClientRects().length&&el.id!=="material-test-button").slice(0,8).map(el=>({text:el.textContent.trim().slice(0,30),border:getComputedStyle(el).borderTopWidth})));
  assert(native.every(x=>x.border==="0px"),JSON.stringify(native));
  console.log(url+" — native button click, keyboard, zero borders, dynamic control, visible ripple and 30 repeat presses passed.");
  await context.close();
 }
 const group=await browser.newPage();await group.goto("https://openrockets.com/groups",{waitUntil:"domcontentloaded"});assert(!(await group.evaluate(()=>window.__orMaterialRipple)));console.log("Groups remains separate.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
