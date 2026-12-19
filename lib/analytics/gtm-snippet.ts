import { CONSENT_COOKIE, CONSENT_VERSION } from "./consent";

/**
 * Inline <head> script, runs before anything else:
 *  1. Sets Google Consent Mode v2 defaults to "denied" (always).
 *  2. Defines window.__biaLoadGtm(), which loads GTM once.
 *  3. If a stored choice already allows analytics, updates consent and loads GTM.
 * GTM is never requested without consent, so GA4 stays fully off until then.
 */
export function gtmBootstrapScript(gtmId: string | null): string {
  const id = JSON.stringify(gtmId);
  return `(function(){
var w=window,d=document;w.dataLayer=w.dataLayer||[];
function gtag(){w.dataLayer.push(arguments);}w.gtag=w.gtag||gtag;
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
var loaded=false;
w.__biaLoadGtm=function(){var g=${id};if(loaded||!g)return;loaded=true;
w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(g);d.head.appendChild(s);};
try{var m=d.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);if(m){var c=JSON.parse(decodeURIComponent(m[1]));
if(c&&c.v===${CONSENT_VERSION}&&c.analytics===true){gtag('consent','update',{analytics_storage:'granted'});w.__biaLoadGtm();}}}catch(e){}
})();`;
}
