const target="https://widiru83.github.io/project-desk-web/";
const suffix=location.pathname.endsWith('/landing.html')?'landing.html':location.pathname.endsWith('/privacy.html')?'privacy.html':'';
const next=new URL(suffix,target); next.search=location.search; next.hash=location.hash;
document.getElementById('continue').href=next.href;
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
fetch(new URL('manifest.webmanifest',target),{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error();location.replace(next.href);}).catch(()=>{document.getElementById('status').textContent='The new workspace is not reachable right now. Reconnect and reload. Your local project data has not been removed.';});