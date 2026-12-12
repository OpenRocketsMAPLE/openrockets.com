/* OpenRockets shared campaign loader. Authoritative content and controller: MAPLE. */
(()=>{"use strict";
 const host=location.hostname;
 if(window.__orMapleCampaignLoader||window.top!==window.self||!(/^(?:[a-z0-9-]+\.)*openrockets\.com$/i.test(host))||/^\/(?:groups|group|community|communities|forum|forums|post|opportunities|auth|api)(?:\/|$)/i.test(location.pathname)||/^(?:accounts|myaccount|forum|community)\./i.test(host))return;
 window.__orMapleCampaignLoader=true;
 const script=document.createElement("script");script.src="https://opensource.openrockets.com/campaign/popup.js";script.async=true;script.referrerPolicy="no-referrer";document.head.append(script);
})();
