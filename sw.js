/* رمشة بدون نت: نحفظ الصفحة وبرنامج تتبع العين في الجهاز */
const PAGE='ramsha-page',EYE='ramsha-eye',HOME=new URL('./',self.location).href;
const isEye=u=>/cdn\.jsdelivr\.net\/npm\/@mediapipe\/|\/face_landmarker\.task$/.test(u);
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* الصفحة: من النت أول عشان تجي التحديثات، ولو تأخر أو انقطع نفتح المحفوظة */
async function page(req){
 const c=await caches.open(PAGE),old=await c.match(HOME);
 const net=fetch(req).then(r=>{if(r.ok)c.put(HOME,r.clone()).catch(()=>{});return r});
 if(!old)return net;
 net.catch(()=>{});
 const late=new Promise(ok=>setTimeout(()=>ok(old.clone()),5000));
 return Promise.race([net.then(r=>r.ok?r:old.clone()).catch(()=>old.clone()),late]);
}
async function eye(req){
 const c=await caches.open(EYE),hit=await c.match(req.url,{ignoreVary:true});
 if(hit)return hit;
 return fetch(req);
}
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;
 if(q.mode==='navigate'&&q.url.startsWith(HOME))e.respondWith(page(q));
 else if(isEye(q.url))e.respondWith(eye(q));
});
