(() => {
  'use strict';
  const SUPABASE_URL='https://ahkfuaaryzmcmoarxraq.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY='sb_publishable_u5nnlGCzUOpDdCtBrbmRtw_doE4Osgl';
  const status=document.getElementById('status'),link=document.getElementById('continue');
  const approved=new Set(['https://k12print.com/','https://leaf.cloud/','https://www.fastmail.com/','https://fastmail.com/','https://zeroprofit.org/ads','https://nytimes.onelink.me/IM32/ga7ncumi']);
  function normalize(value){
    if(typeof value!=='string'||!value||value.length>2048)return null;
    try{
      const u=new URL(value);
      const host=u.hostname.toLowerCase();
      if(u.protocol!=='https:'||u.username||u.password||u.port||
        !host.includes('.')||host.endsWith('.local')||host==='localhost'||
        /^\d+\.\d+\.\d+\.\d+$/.test(host)||host.includes(':'))return null;
      if(host==='openrockets.com'&&/^\/link(?:\/|$)/i.test(u.pathname))return null;
      return u.href;
    }catch{return null}
  }
  async function feed(table,select,filter){
    const u=new URL('/rest/v1/'+table,SUPABASE_URL);
    u.search=new URLSearchParams({select,...filter,limit:'100'}).toString();
    const response=await fetch(u,{headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Accept:'application/json'},
      credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)});
    if(!response.ok)return [];
    const rows=await response.json();
    return Array.isArray(rows)?rows:[];
  }
  async function allowed(href){
    if(approved.has(href))return true;
    const u=new URL(href);
    // The magazine URLs are controlled by OpenRockets. Only article pages
    // (not arbitrary query-string redirects) are accepted here.
    if(['mag.openrockets.com','scienteen.com'].includes(u.hostname)&&
      /^\/p\/[^/]+\/?$/.test(u.pathname)&&!u.search&&!u.hash)return true;
    // Match the exact normalized URL of a currently accepted first-party
    // creative. Unknown or unavailable destinations fail closed.
    const results=await Promise.allSettled([
      feed('openrockets_sponsor_creatives','destination_url',{enabled:'eq.true'}),
      feed('free_ads','link_url',{status:'eq.accepted',order:'created_at.desc'})
    ]);
    return results.some((r,i)=>r.status==='fulfilled'&&r.value.some(x=>normalize(i===0?x.destination_url:x.link_url)===href));
  }
  async function run(){
    const values=new URLSearchParams(location.search).getAll('url');
    const href=values.length===1?normalize(values[0]):null;
    if(!href){status.textContent='This advertising link is invalid.';return;}
    const host=new URL(href).hostname.replace(/^www\./i,'');
    document.title='Continuing to '+host;
    status.textContent='Continuing to '+host+'…';
    if(!await allowed(href)){
      status.textContent='This destination could not be verified as an approved OpenRockets advertising link.';
      return;
    }
    link.href=href;link.textContent='Continue to '+host;link.hidden=false;
    location.replace(href);
  }
  run().catch(()=>{status.textContent='This advertising link could not be verified. Please return to OpenRockets.';});
})();