/* Shared OpenRockets Material ink: no dependencies, one delegated listener per event. */
(()=>{
 "use strict";
 if(window.__orMaterialRipple||window.top!==window.self||!(/^(?:[a-z0-9-]+\.)*openrockets\.com$/i.test(location.hostname))||/^\/(?:groups|group|community|communities|forum|forums|post|opportunities|auth|api)(?:\/|$)/i.test(location.pathname)||/^(?:accounts|myaccount|forum|community)\./i.test(location.hostname))return;
 window.__orMaterialRipple=true;
 const selector='button,input[type="button" i],input[type="submit" i],input[type="reset" i],[role="button"],[role="tab"],a.hds-button,a.mdl-button,a.btn,a.btn-primary,a.btn-secondary,a.btn-ghost,a.button,a.action-link,a.metro-tile,a.or-site-account,a.profile-link,a.merch-back-link,a.or-donates-link,a.licenseu18-button,a.floating-donate,a.acid,a.ghost,a.primary,a.secondary,[data-material-ripple]';
 const excluded='#petition-modal-overlay,[data-no-material-ripple],.cc-window,.termsfeed-com---nb,.termsfeed-com---preferences-center,[data-cookie-consent]';
 const skip=excluded.split(",").map(s=>s+" *").join(",")+","+excluded;
 const style=document.createElement("style");
 style.id="or-material-ripple-styles";
 // Important rules in a layer override legacy unlayered button borders without changing text inputs, cards, colors, or layout.
 style.textContent='@layer or-material-ink{html body :is('+selector+'):not('+skip+'){border:0!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent}html body :is('+selector+'):not('+skip+'):focus-visible{outline:2px solid #1a73e8!important;outline-offset:2px!important}.or-material-relative{position:relative!important}.or-material-ink-ready{overflow:hidden!important;isolation:isolate}.or-material-ink-ready>.mdl-button__ripple-container,.or-material-ink-ready>.mdl-ripple{display:none!important}.or-material-ink-ready>.or-material-ink-layer{position:absolute!important;display:block!important;pointer-events:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;border-radius:50%!important;background:currentColor!important;opacity:0;transform:scale(0);transform-origin:center;animation:none!important;z-index:2!important;max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important}.or-material-ink-ready:active{filter:brightness(.96)}@media(prefers-reduced-motion:reduce){.or-material-ink-ready>.or-material-ink-layer{display:none!important}}}';
 document.head.append(style);
 const layers=new WeakMap(),motion=matchMedia("(prefers-reduced-motion: reduce)");
 function find(event){
   const target=event.target instanceof Element?event.target:null;
   const action=target?.closest(selector);
   return action&&!action.closest(excluded)&&!action.matches(':disabled,[aria-disabled="true"],[inert]')&&!action.closest("[inert]")?action:null;
 }
 function cancel(layer){if(layer?.animation){layer.animation.cancel();layer.animation=null;}}
 function ripple(event,keyboard=false){
   const action=find(event);
   if(!action||motion.matches||typeof Element.prototype.animate!=="function")return;
   // Replaced form controls cannot host an ink span; retain native pressed feedback.
   if(action.matches("input")){return;}
   const rect=action.getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   let layer=layers.get(action);
   if(!layer||layer.ink.parentElement!==action){
      cancel(layer);
      const ink=document.createElement("span");ink.className="or-material-ink-layer";ink.setAttribute("aria-hidden","true");
      if(getComputedStyle(action).position==="static")action.classList.add("or-material-relative");
      action.classList.add("or-material-ink-ready");action.append(ink);
      layer={ink,animation:null};layers.set(action,layer);
   }
   cancel(layer);
   const x=keyboard?rect.width/2:Math.max(0,Math.min(rect.width,event.clientX-rect.left));
   const y=keyboard?rect.height/2:Math.max(0,Math.min(rect.height,event.clientY-rect.top));
   const radius=Math.ceil(Math.hypot(Math.max(x,rect.width-x),Math.max(y,rect.height-y)));
   const ink=layer.ink;
   for(const [name,value] of Object.entries({width:2*radius,height:2*radius,left:x-radius,top:y-radius}))ink.style.setProperty(name,value+"px","important");
   const animation=ink.animate([{transform:"scale(0)",opacity:.28,offset:0},{transform:"scale(.75)",opacity:.23,offset:.38},{transform:"scale(1)",opacity:0,offset:1}],{duration:450,easing:"cubic-bezier(.2,0,0,1)",fill:"none"});
   layer.animation=animation;
   animation.onfinish=()=>{if(layer.animation===animation){layer.animation=null;animation.cancel();}};
 }
 document.addEventListener("pointerdown",event=>{if(event.button===0&&event.isPrimary)ripple(event)},{capture:true,passive:true});
 document.addEventListener("pointercancel",event=>{const action=find(event);if(action)cancel(layers.get(action));},{capture:true,passive:true});
 document.addEventListener("click",event=>{if(event.detail===0)ripple(event,true)},true);
})();