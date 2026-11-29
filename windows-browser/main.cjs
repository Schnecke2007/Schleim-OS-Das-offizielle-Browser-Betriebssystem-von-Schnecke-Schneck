const { app, BrowserWindow, WebContentsView, ipcMain, session, Menu, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PROFILE_FILE = path.join(app.getPath('userData'), 'profiles.json');
const EXTENSION_DIR = app.isPackaged ? path.join(process.resourcesPath, 'extension') : path.resolve(__dirname, '../extension');
let pickerWindow = null;
const profileSessions = new Map();
const commandHandlers = new Map();
ipcMain.on('browser:command', (event, command) => commandHandlers.get(event.sender.id)?.(command));

function readProfiles() {
  try {
    const data = JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8'));
    if (Array.isArray(data.profiles)) return data.profiles.filter(p => p && /^[a-f0-9-]{36}$/.test(p.id) && typeof p.name === 'string');
  } catch {}
  return [];
}
function writeProfiles(profiles) {
  fs.mkdirSync(path.dirname(PROFILE_FILE), { recursive: true });
  const temp = PROFILE_FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify({ schemaVersion: 1, profiles }, null, 2), { mode: 0o600 });
  fs.renameSync(temp, PROFILE_FILE);
}
function getProfileSession(id, guest = false) {
  if (guest) return session.fromPartition('persist:schleim-guest-' + crypto.randomUUID());
  if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error('Ungültiges Profil.');
  if (!profileSessions.has(id)) profileSessions.set(id, session.fromPartition('persist:schleim-profile-' + id));
  return profileSessions.get(id);
}
function safeExternal(value) {
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : null; } catch { return null; }
}
function createPicker() {
  pickerWindow = new BrowserWindow({
    width:520,height:620,minWidth:420,minHeight:500,title:'Schleim Browser – Profilauswahl',
    backgroundColor:'#251205',autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  pickerWindow.loadFile(path.join(__dirname,'profile-picker.html'));
  pickerWindow.on('closed',()=>{pickerWindow=null;});
}
async function loadExtension(ses) {
  if (!fs.existsSync(path.join(EXTENSION_DIR,'manifest.json'))) throw new Error('Gemeinsame Schleim-OS-Extension fehlt.');
  const existing = ses.extensions.getAllExtensions().find(ext => ext.name?.includes('Schleim OS'));
  return existing || ses.extensions.loadExtension(EXTENSION_DIR, { allowFileAccess:false });
}
async function openProfile(profile, guest=false, openAccount=false) {
  const ses = getProfileSession(profile.id,guest);
  const ext = await loadExtension(ses);
  const home = 'chrome-extension://' + ext.id + '/pages/newtab.html?desktopProfile=' + encodeURIComponent(profile.id) + '&desktopName=' + encodeURIComponent(profile.name) + (guest ? '&desktopGuest=1' : '') + (openAccount ? '&desktopOpenAccount=1' : '');
  const win = new BrowserWindow({
    width:1440,height:920,minWidth:900,minHeight:620,title:'Schleim Browser',backgroundColor:'#251205',autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),session:ses,contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  const tabs=[];
  let activeTabId=null;
  let nextTabId=1;
  const commandChannel='browser:command:'+win.webContents.id;
  const tabSnapshot=()=>tabs.map(tab=>({id:tab.id,title:tab.title,url:tab.url,active:tab.id===activeTabId}));
  const notifyTabs=()=>{if(!win.isDestroyed())win.webContents.send('tabs:changed',tabSnapshot());};
  const setBounds=()=>{const [w,h]=win.getContentSize();for(const tab of tabs)if(tab.id===activeTabId)tab.view.setBounds({x:0,y:94,width:w,height:Math.max(0,h-94)});};
  function switchTab(id){
    const target=tabs.find(tab=>tab.id===id);if(!target)return;
    const previous=tabs.find(tab=>tab.id===activeTabId);
    if(previous&&previous.id!==target.id){win.contentView.removeChildView(previous.view);previous.attached=false;}
    if(!target.attached){win.contentView.addChildView(target.view);target.attached=true;}
    activeTabId=target.id;setBounds();notifyTabs();
  }
  async function createTab(url=home){
    const id=String(nextTabId++);
    const view=new WebContentsView({webPreferences:{session:ses,contextIsolation:true,nodeIntegration:false,sandbox:true}});
    const tab={id,view,title:'Neuer Tab',url,attached:false};
    tabs.push(tab);switchTab(id);
    view.webContents.on('page-title-updated',(event,title)=>{event.preventDefault();tab.title=title||'Schleim Browser';notifyTabs();});
    const updateUrl=()=>{tab.url=view.webContents.getURL()||url;notifyTabs();};
    view.webContents.on('did-navigate',updateUrl);
    view.webContents.on('did-navigate-in-page',updateUrl);
    view.webContents.setWindowOpenHandler(({url:targetUrl})=>{createTab(safeExternal(targetUrl)||home);return{action:'deny'};});
    view.webContents.on('will-navigate',(event,targetUrl)=>{if(targetUrl.startsWith('chrome-extension://')||safeExternal(targetUrl))return;event.preventDefault();});
    await view.webContents.loadURL(url);
    updateUrl();return tab;
  }
  function closeTab(id){
    const index=tabs.findIndex(tab=>tab.id===id);if(index<0)return;
    const [tab]=tabs.splice(index,1);
    if(tab.attached)win.contentView.removeChildView(tab.view);
    tab.view.webContents.close();
    if(activeTabId===id){activeTabId=null;const next=tabs[Math.min(index,tabs.length-1)]||tabs[0];if(next)switchTab(next.id);else createTab(home);}
    notifyTabs();
  }
  win.on('resize',setBounds);
  win.webContents.once('did-finish-load',()=>win.webContents.send('profile:active',{id:profile.id,name:profile.name,guest}));
  await win.loadFile(path.join(__dirname,'browser.html'));
  await createTab(home);
  commandHandlers.set(win.webContents.id,async cmd=>{
    try{
      const active=tabs.find(tab=>tab.id===activeTabId);
      if(cmd?.type==='navigate'&&active){
        const value=String(cmd.value||'').trim();if(!value)return;
        const target=safeExternal(value.includes('://')?value:(/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(value)?'https://'+value:'https://www.google.com/search?q='+encodeURIComponent(value)));
        if(target)await active.view.webContents.loadURL(target);
      }else if(cmd?.type==='home'&&active)await active.view.webContents.loadURL(home);
      else if(cmd?.type==='back'&&active?.view.webContents.canGoBack())active.view.webContents.goBack();
      else if(cmd?.type==='forward'&&active?.view.webContents.canGoForward())active.view.webContents.goForward();
      else if(cmd?.type==='reload'&&active)active.view.webContents.reload();
      else if(cmd?.type==='new-tab')await createTab(home);
      else if(cmd?.type==='switch-tab')switchTab(String(cmd.id));
      else if(cmd?.type==='close-tab')closeTab(String(cmd.id));
    }catch(error){win.webContents.send('browser:error',error.message||'Navigation fehlgeschlagen.');}
  });
  win.on('closed',()=>{
    commandHandlers.delete(win.webContents.id);
    tabs.forEach(tab=>{if(!tab.view.webContents.isDestroyed())tab.view.webContents.close();});
    if(guest){ses.clearData().catch(()=>{});ses.clearCache().catch(()=>{});}
  });
  win.setMenu(Menu.buildFromTemplate([
    {label:'Datei',submenu:[{label:'Neuer Tab',accelerator:'Ctrl+T',click:()=>createTab(home)},{label:'Neues Profil / Benutzer wechseln',click:createPicker},{type:'separator'},{role:'quit',label:'Beenden'}]},
    {label:'Navigation',submenu:[{label:'Zurück',accelerator:'Alt+Left',click:()=>tabs.find(tab=>tab.id===activeTabId)?.view.webContents.goBack()},{label:'Vorwärts',accelerator:'Alt+Right',click:()=>tabs.find(tab=>tab.id===activeTabId)?.view.webContents.goForward()},{label:'Neu laden',accelerator:'F5',click:()=>tabs.find(tab=>tab.id===activeTabId)?.view.webContents.reload()},{label:'Startseite',accelerator:'Alt+Home',click:()=>tabs.find(tab=>tab.id===activeTabId)?.view.webContents.loadURL(home)}]}
  ]));
}
ipcMain.handle('profiles:list',()=>readProfiles());
ipcMain.handle('profiles:create',(_event,name)=>{
  const clean=String(name||'').trim().slice(0,40);if(!clean)throw new Error('Bitte gib einen Profilnamen ein.');
  const profiles=readProfiles();if(profiles.length>=12)throw new Error('Maximal 12 lokale Profile sind möglich.');
  if(profiles.some(profile=>profile.name.toLowerCase()===clean.toLowerCase()))throw new Error('Dieser Profilname ist bereits vergeben.');
  profiles.push({id:crypto.randomUUID(),name:clean,createdAt:new Date().toISOString()});writeProfiles(profiles);return profiles;
});
ipcMain.handle('profiles:open',async(_event,id)=>{
  const profile=readProfiles().find(p=>p.id===id);if(!profile)throw new Error('Profil wurde nicht gefunden.');
  if(pickerWindow&&!pickerWindow.isDestroyed())pickerWindow.close();await openProfile(profile,false);return true;
});
ipcMain.handle('profiles:account',async()=>{
  let profiles=readProfiles();
  if(!profiles.length){profiles=[{id:crypto.randomUUID(),name:'Standard',createdAt:new Date().toISOString()}];writeProfiles(profiles);}
  if(pickerWindow&&!pickerWindow.isDestroyed())pickerWindow.close();
  await openProfile(profiles[0],false,true);return true;
});
ipcMain.handle('profiles:guest',async()=>{
  if(pickerWindow&&!pickerWindow.isDestroyed())pickerWindow.close();
  await openProfile({id:crypto.randomUUID(),name:'Gast'},true);return true;
});
app.whenReady().then(createPicker);
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createPicker();});
