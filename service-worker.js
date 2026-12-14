self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

const LINKED_CONTEXT_DB='choroki-linked-context-v1';
async function savedLinkedToken(){
  try{return await new Promise((resolve,reject)=>{const request=indexedDB.open(LINKED_CONTEXT_DB,1);request.onupgradeneeded=()=>request.result.createObjectStore('context');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result;const get=db.transaction('context','readonly').objectStore('context').get('current-token');get.onsuccess=()=>resolve(typeof get.result==='string'?get.result:null);get.onerror=()=>reject(get.error);};});}catch{return null;}
}
self.addEventListener('push',event=>{
  event.waitUntil((async()=>{
    let payload;try{payload=event.data?.json();}catch{return;}
    if(payload?.type!=='class-start'||!Number.isInteger(payload.lesson)||payload.lesson<1||payload.lesson>5||!Number.isSafeInteger(payload.startedAt))return;
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const token=await savedLinkedToken();
    const linked=token?windows.find(client=>{try{return new URLSearchParams(new URL(client.url).hash.slice(1)).get('token')===token;}catch{return false;}}):null;
    const visible=linked?.visibilityState==='visible'?linked:token?windows.find(client=>{try{const url=new URL(client.url);return client.visibilityState==='visible'&&url.origin===self.location.origin&&!url.hash;}catch{return false;}}):null;
    if(visible){visible.postMessage({type:'CHOROKI_PUSH_RECEIVED',lesson:payload.lesson,startedAt:payload.startedAt});return;}
    await self.registration.showNotification('수업이 시작됐어요',{
      body:`${payload.lesson}차시 수업에 초록이와 함께해요.`,
      tag:`choroki-class-start-${payload.startedAt}`,
      renotify:false,
      data:{type:'class-start',lesson:payload.lesson,startedAt:payload.startedAt}
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const token=await savedLinkedToken();
    const target=token?windows.find(client=>{try{return new URLSearchParams(new URL(client.url).hash.slice(1)).get('token')===token;}catch{return false;}}):null;
    if (target && 'focus' in target) {
      await target.focus();
      target.postMessage({ type: 'CHOROKI_OPEN_CHAT' });
      return;
    }
    const restoredRoot=token?windows.find(client=>{try{const url=new URL(client.url);return url.origin===self.location.origin&&url.pathname==='/'&&!url.hash;}catch{return false;}}):null;
    if(restoredRoot&&'focus'in restoredRoot){await restoredRoot.focus();restoredRoot.postMessage({type:'CHOROKI_OPEN_CHAT'});return;}
    const linkedClient=!token?windows.find(client=>{try{return new URLSearchParams(new URL(client.url).hash.slice(1)).has('token');}catch{return false;}}):null;
    if(linkedClient&&'focus'in linkedClient){await linkedClient.focus();linkedClient.postMessage({type:'CHOROKI_OPEN_CHAT'});return;}
    for (const client of windows) {
      if (!token&&new URL(client.url).origin===self.location.origin&&'focus' in client) {
        await client.focus();
        client.postMessage({ type: 'CHOROKI_OPEN_CHAT' });
        return;
      }
    }
    const client = await self.clients.openWindow('/');
    client?.postMessage({ type: 'CHOROKI_OPEN_CHAT' });
  })());
});
