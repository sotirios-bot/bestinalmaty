import { CONSENT_COOKIE, CONSENT_VERSION } from "./consent";

/**
 * Inline <head> script, runs before anything else. There is no cookie banner:
 *  1. Reads the visitor's choice. Analytics are on unless they turned them off on the Privacy page.
 *  2. Sets Google Consent Mode v2 defaults: analytics as chosen, advertising always denied.
 *  3. Defines window.__biaLoadGtm(), which loads GTM once, then calls it unless analytics are off.
 */
export function gtmBootstrapScript(gtmId: string | null): string {
  const id = JSON.stringify(gtmId);
  return `(function(){
var w=window,d=document;w.dataLayer=w.dataLayer||[];
function gtag(){w.dataLayer.push(arguments);}w.gtag=w.gtag||gtag;
var off=false;
try{var m=d.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);if(m){var c=JSON.parse(decodeURIComponent(m[1]));off=!!c&&c.v===${CONSENT_VERSION}&&c.analytics===false;}}catch(e){}
gtag('consent','default',{analytics_storage:off?'denied':'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:'granted',security_storage:'granted'});
var loaded=false;
w.__biaLoadGtm=function(){var g=${id};if(loaded||!g)return;loaded=true;
w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(g);d.head.appendChild(s);};
if(!off)w.__biaLoadGtm();
})();`;
}
