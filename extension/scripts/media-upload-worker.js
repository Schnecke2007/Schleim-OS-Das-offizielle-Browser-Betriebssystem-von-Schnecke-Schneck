const STORAGE_KEY = 'ssos-schleim-account-session-v1';
const STATUS_KEY = 'ssos-media-upload-status';
const OFFSCREEN_PATH = 'pages/media-upload.html';
const NOTIFICATION_PREFIX = 'ssos-media-upload-';
let creatingOffscreen = null;
let activeUploadJob = null;

const isAndroidGecko = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
const hasGeckoNativeBridge = isAndroidGecko && typeof browser !== 'undefined' &&
  typeof browser.runtime?.sendNativeMessage === 'function';

async function sendAndroidMessage(payload) {
  if (!hasGeckoNativeBridge) return null;
  return browser.runtime.sendNativeMessage('browser', payload);
}

function notificationsGetAll() {
  return new Promise(resolve => chrome.notifications.getAll(result => {
    const error = chrome.runtime.lastError;
    if (error) { console.warn('[Schleim OS] Notifications unavailable:', error.message); resolve({}); }
    else resolve(result || {});
  }));
}
function notificationCreate(id, options) {
  return new Promise(resolve => chrome.notifications.create(id, options, result => {
    const error = chrome.runtime.lastError;
    if (error) { console.warn('[Schleim OS] Notification could not be created:', error.message); resolve(null); }
    else resolve(result || id);
  }));
}
function notificationUpdate(id, options) {
  return new Promise(resolve => chrome.notifications.update(id, options, result => {
    const error = chrome.runtime.lastError;
    if (error) { console.warn('[Schleim OS] Notification could not be updated:', error.message); resolve(false); }
    else resolve(!!result);
  }));
}
function notificationClear(id) {
  return new Promise(resolve => chrome.notifications.clear(id, result => {
    const error = chrome.runtime.lastError;
    if (error) console.warn('[Schleim OS] Notification could not be cleared:', error.message);
    resolve(!!result);
  }));
}

function notificationId(jobId) { return NOTIFICATION_PREFIX + jobId; }
async function storeStatus(status) {
  await chrome.storage.local.set({[STATUS_KEY]:Object.assign({updatedAt:Date.now()},status)});
}
async function ensureOffscreen() {
  if (hasGeckoNativeBridge) {
    const response = await sendAndroidMessage({action:'media.ensure'});
    if (!response?.ok) throw new Error(response?.error || 'Android-Medienprozess konnte nicht gestartet werden.');
    return;
  }
  const url=chrome.runtime.getURL(OFFSCREEN_PATH);
  if (chrome.offscreen?.createDocument) {
    if (chrome.runtime.getContexts) {
      const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[url]});
      if (contexts.length) return;
    } else if (typeof self !== 'undefined' && self.clients?.matchAll) {
      const clients=await self.clients.matchAll();
      if (clients.some(client=>client.url===url)) return;
    }
    if (creatingOffscreen) { await creatingOffscreen; return; }
    creatingOffscreen=chrome.offscreen.createDocument({
      url:OFFSCREEN_PATH,
      reasons:['BLOBS'],
      justification:'Medien aus einer dauerhaft gespeicherten Upload-Warteschlange komprimieren und hochladen, auch wenn der Fotos-Tab geschlossen wird.'
    });
    try { await creatingOffscreen; } finally { creatingOffscreen=null; }
    return;
  }

  // Firefox Desktop has no chrome.offscreen API. Keep the document in an inactive
  // extension tab while the upload is active; it is closed again on completion.
  if (typeof browser !== 'undefined' && browser.tabs?.query && browser.tabs?.create) {
    const existing = await browser.tabs.query({ url });
    if (!existing.length) await browser.tabs.create({ url, active: false, pinned: true });
    return;
  }
  throw new Error('Der Hintergrund-Mediendienst ist in diesem Browser nicht verfügbar.');
}
async function closeFirefoxUploadTab() {
  if (chrome.offscreen?.closeDocument) return;
  if (typeof browser === 'undefined' || !browser.tabs?.query) return;
  const url = chrome.runtime.getURL(OFFSCREEN_PATH);
  const tabs = await browser.tabs.query({ url });
  for (const tab of tabs) {
    if (Number.isInteger(tab.id)) {
      try { await browser.tabs.remove(tab.id); } catch {}
    }
  }
}
async function showProgress(jobId,progress,message) {
  if (hasGeckoNativeBridge) {
    await sendAndroidMessage({
      action:'notification.progress',
      jobId:jobId,
      progress:Math.max(0,Math.min(100,Math.round(progress||0))),
      message:message || 'Medien werden komprimiert und hochgeladen …'
    });
    return;
  }
  const id=notificationId(jobId);
  const options={
    type:'progress',
    iconUrl:chrome.runtime.getURL('assets/icons/icon-128.png'),
    title:'Schleim OS – Medien-Upload',
    message:message||'Medien werden komprimiert und hochgeladen …',
    progress:Math.max(0,Math.min(100,Math.round(progress||0))),
    priority:1
  };
  try {
    const exists=await notificationsGetAll();
    if (exists[id]) await notificationUpdate(id,options);
    else await notificationCreate(id,options);
  } catch (error) {
    console.warn('[Schleim OS] Fortschrittsbenachrichtigung nicht verfügbar:',error);
  }
}
async function showFinished(jobId,total) {
  if (hasGeckoNativeBridge) {
    await sendAndroidMessage({
      action:'notification.complete',
      message:(total||0)+' Datei(en) wurden erfolgreich in deine private Medien-Cloud hochgeladen.'
    });
    await sendAndroidMessage({action:'media.stop'});
    return;
  }
  const id=notificationId(jobId);
  try { await notificationClear(id); } catch {}
  try {
    await notificationCreate(id,{
      type:'basic',
      iconUrl:chrome.runtime.getURL('assets/icons/icon-128.png'),
      title:'Schleim OS – Upload abgeschlossen',
      message:(total||0)+' Datei(en) wurden erfolgreich in deine private Medien-Cloud hochgeladen. Tippe hier, um die Fotos-App zu öffnen.',
      priority:2,
      requireInteraction:true
    });
  } catch (error) {
    console.warn('[Schleim OS] Abschlussbenachrichtigung nicht verfügbar:',error);
  }
}
async function showFailed(jobId,error) {
  if (hasGeckoNativeBridge) {
    await sendAndroidMessage({
      action:'notification.failed',
      message:String(error||'Beim Medien-Upload ist ein Fehler aufgetreten.').slice(0,180)
    });
    await sendAndroidMessage({action:'media.stop'});
    return;
  }
  const id=notificationId(jobId);
  try { await notificationClear(id); } catch {}
  try {
    await notificationCreate(id,{
      type:'basic',
      iconUrl:chrome.runtime.getURL('assets/icons/icon-128.png'),
      title:'Schleim OS – Upload nicht abgeschlossen',
      message:String(error||'Beim Medien-Upload ist ein Fehler aufgetreten.').slice(0,180)+' Tippe hier, um die Fotos-App zu öffnen.',
      priority:2,
      requireInteraction:true
    });
  } catch {}
}
async function startUpload(jobId) {
  if (activeUploadJob) throw new Error('Ein Medien-Upload läuft bereits. Warte, bis die aktuelle Warteschlange abgeschlossen ist.');
  activeUploadJob = jobId;
  try {
  const stored=await chrome.storage.local.get(STORAGE_KEY);
  const session=stored?.[STORAGE_KEY];
  if (!session?.user?.login || !session?.accessToken) throw new Error('Bitte melde dich zuerst mit deinem Schleim-Konto an.');
  const currentStatus=(await chrome.storage.local.get(STATUS_KEY))?.[STATUS_KEY];
  if (currentStatus?.phase==='progress') throw new Error('Ein Medien-Upload läuft bereits. Warte, bis die aktuelle Warteschlange abgeschlossen ist.');
  const repo=session.repo;
  if (!repo?.full_name || repo.full_name!==session.user.login+'/schleim-os-cloud' || repo.private!==true) {
    throw new Error('Das private gemeinsame Schleim-Cloud-Repository ist nicht verknüpft.');
  }
  await storeStatus({jobId:jobId,phase:'progress',progress:0,message:'Upload wird im Hintergrund vorbereitet.',completed:0,total:0});
  await showProgress(jobId,0,'Upload wird im Hintergrund vorbereitet …');
  await ensureOffscreen();
  const result=await chrome.runtime.sendMessage({
    target:'offscreen',type:'SSOS_MEDIA_UPLOAD_RUN',jobId:jobId,
    auth:{
      accessToken:session.accessToken,refreshToken:session.refreshToken||'',
      expiresAt:session.expiresAt||0,refreshExpiresAt:session.refreshExpiresAt||0,
      user:session.user,repo:repo
    }
  });
  if (!result?.ok) throw new Error('Der Hintergrundprozess konnte nicht gestartet werden.');
  } finally {
    activeUploadJob = null;
  }
}
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  if (message?.type==='SSOS_SAVE_FILE') {
    if (!hasGeckoNativeBridge) {
      (async () => {
        try {
          const filename = String(message.fileName || 'schleim-browser-datei.json').replace(/[\\\\/:*?"<>|\\x00-\\x1f]/g, '_').slice(0, 180);
          const mime = String(message.mimeType || 'application/octet-stream').replace(/[\\r\\n"]/g, '');
          const url = 'data:' + mime + ';base64,' + String(message.contentBase64 || '');
          const downloadId = await browser.downloads.download({ url, filename, saveAs: true, conflictAction: 'uniquify' });
          sendResponse({ ok: true, downloadId });
        } catch (error) {
          sendResponse({ ok: false, error: String(error?.message || error) });
        }
      })();
      return true;
    }
    sendAndroidMessage({
      action:'file.save',
      fileName:String(message.fileName||'schleim-browser-datei.json'),
      mimeType:String(message.mimeType||'application/octet-stream'),
      contentBase64:String(message.contentBase64||'')
    }).then(response=>sendResponse(response||{ok:false,error:'Android hat keine Speicherbestätigung zurückgegeben.'}))
      .catch(error=>sendResponse({ok:false,error:String(error?.message||error)}));
    return true;
  }
  if (message?.type==='SSOS_MEDIA_UPLOAD_START') {
    startUpload(message.jobId).then(()=>sendResponse({ok:true})).catch(async error=>{
      const existing=(await chrome.storage.local.get(STATUS_KEY))?.[STATUS_KEY];
      if (!(existing?.phase==='progress' && existing.jobId!==message.jobId)) {
        await storeStatus({jobId:message.jobId,phase:'failed',progress:0,message:String(error?.message||error)});
      }
      await showFailed(message.jobId,error?.message||error);
      sendResponse({ok:false,error:String(error?.message||error)});
    });
    return true;
  }
  if (message?.type==='SSOS_MEDIA_UPLOAD_PROGRESS') {
    const status={
      jobId:message.jobId,phase:'progress',progress:message.progress||0,
      completed:message.completed||0,total:message.total||0,
      stage:message.stage||'',filename:message.filename||'',message:message.message||''
    };
    Promise.all([
      storeStatus(status),
      showProgress(message.jobId,status.progress,status.filename
        ? status.filename+' · '+status.progress+'% · '+status.message
        : status.progress+'% · '+status.message)
    ]).then(()=>sendResponse({ok:true})).catch(error=>{
      console.warn('[Schleim OS] Progress update failed:',error);
      sendResponse({ok:false});
    });
    return true;
  }
  if (message?.type==='SSOS_MEDIA_TOKEN_REFRESHED') {
    chrome.storage.local.get(STORAGE_KEY).then(result=>{
      const current=result?.[STORAGE_KEY];
      if (!current) return;
      const next=Object.assign({},current,message.tokens||{});
      return chrome.storage.local.set({[STORAGE_KEY]:next});
    }).then(()=>sendResponse({ok:true})).catch(()=>sendResponse({ok:false}));
    return true;
  }
  if (message?.type==='SSOS_MEDIA_UPLOAD_FINISHED') {
    Promise.all([
      storeStatus({jobId:message.jobId,phase:'complete',progress:100,completed:message.total||0,total:message.total||0,message:'Upload abgeschlossen.'}),
      showFinished(message.jobId,message.total||0),
      closeFirefoxUploadTab()
    ]).then(()=>sendResponse({ok:true})).catch(()=>sendResponse({ok:false}));
    return true;
  }
  if (message?.type==='SSOS_MEDIA_UPLOAD_FAILED') {
    Promise.all([
      storeStatus({jobId:message.jobId,phase:'failed',progress:0,message:message.error||'Upload fehlgeschlagen.'}),
      showFailed(message.jobId,message.error),
      closeFirefoxUploadTab()
    ]).then(()=>sendResponse({ok:true})).catch(()=>sendResponse({ok:false}));
    return true;
  }
  if (message?.target==='offscreen') return false;
  return false;
});
if (chrome.notifications?.onClicked) {
  chrome.notifications.onClicked.addListener(notificationIdValue=>{
    if (!notificationIdValue.startsWith(NOTIFICATION_PREFIX)) return;
    chrome.tabs.create({url:chrome.runtime.getURL('pages/newtab.html?openApp=images')});
    notificationClear(notificationIdValue);
  });
}
if (chrome.runtime?.onStartup) chrome.runtime.onStartup.addListener(async()=>{
  const stored=await chrome.storage.local.get(STATUS_KEY);
  const status=stored?.[STATUS_KEY];
  if (status?.phase==='progress') {
    await storeStatus({jobId:status.jobId,phase:'failed',progress:status.progress||0,message:'Browser wurde beendet. Der Upload kann erst fortgesetzt werden, wenn Schleim OS wieder geöffnet wird.'});
  }
});