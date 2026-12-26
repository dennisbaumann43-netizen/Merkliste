const C='merk-v1',F=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('install',()=>self.skipWaiting());
async function share(req){
  const d=await req.formData();
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('merk-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const t=db.transaction('f','readwrite'),st=t.objectStore('f'),id=Date.now().toString(36),files=[];
  d.getAll('files').forEach((f,i)=>{if(!f.size)return;const fid=id+'-'+i;st.put(f,fid);files.push({id:fid,name:f.name,type:f.type})});
  st.put({title:d.get('title')||'',text:d.get('text')||'',url:d.get('url')||'',files},'share-'+id);
  await new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=no});
  return Response.redirect('./',303);
}
self.addEventListener('fetch',e=>{
if(e.request.method==='POST'&&new URL(e.request.url).pathname.endsWith('/share')){e.respondWith(share(e.request));return}
if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
