const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const paths=["index.html","join.html","join/index.html","magazinesoftware/signup/index.html","merch/cart.html","merch/cart/index.html","merch/index.html","merch/product.html","merch/product/index.html","our-communities/index.html","team/index.html","team/management-profile.html","team/management-profile/index.html"];
for(const path of paths){const html=fs.readFileSync(path,"utf8");assert.equal((html.match(/src="https:\/\/openrockets\.com\/scripts\/material-ripple\.js\?v=1"/g)||[]).length,1,path)}
const script=fs.readFileSync("scripts/material-ripple.js","utf8");
function evaluate(host,pathname){
 const self={},listeners=[],styles=[],window={top:self,self};
 const document={createElement:()=>({}),head:{append:s=>styles.push(s)},addEventListener:(n)=>listeners.push(n)};
 vm.runInNewContext(script,{window,location:{hostname:host,pathname},document,WeakMap,matchMedia:()=>({matches:false})});
 return{listeners,styles:styles.length}
}
assert.equal(evaluate("openrockets.com","/groups/abc").styles,0);assert.equal(evaluate("accounts.openrockets.com","/").styles,0);assert.equal(evaluate("example.com","/").styles,0);
for(const [host,path] of [["openrockets.com","/"],["openrockets.com","/merch/cart/"],["opensource.openrockets.com","/"]])assert.deepEqual(evaluate(host,path),{listeners:["pointerdown","pointercancel","click"],styles:1});
console.log("All 13 participating templates use the shared ripple; exclusion and delegated listener checks passed.");
