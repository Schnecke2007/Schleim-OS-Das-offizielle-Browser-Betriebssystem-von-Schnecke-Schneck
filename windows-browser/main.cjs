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
async function openProfile(profile, guest=false) {
  const ses = getProfileSession(profile.id,guest);
  const ext = await loadExtension(ses);
  const home = 'chrome-extension://' + ext.id + '/pages/newtab.html?desktopProfile=' + encodeURIComponent(profile.id) + '&desktopName=' + encodeURIComponent(profile.name) + (guest ? '&desktopGuest=1' : '');
  const win = new BrowserWindow({
    width:1440,height:920,minWidth:900,minHeight:620,title:'Schleim Browser',backgroundColor:'#251205',autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),session:ses,contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  const view = new WebContentsView({webPreferences:{session:ses,contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.contentView.addChildView(view);
  const bounds=()=>{const [w,h]=win.getContentSize();view.setBounds({x:0,y:62,width:w,height:Math.max(0,h-62)});};
  bounds();win.on('resize',bounds);
  await win.loadFile(path.join(__dirname,'browser.html'), { additionalArguments: ['--schleim-window-id=' + win.id] });
  await view.webContents.loadURL(home);
  commandHandlers.set(win.webContents.id, async(cmd)=>{
    try{
      if(cmd?.type==='navigate'){
        const value=String(cmd.value||'').trim();if(!value)return;
        const target=safeExternal(value.includes('://')?value:(/^[\\w.-]+\\.[a-z]{2,}(\\/.*)?$/i.test(value)?'https://'+value:'https://www.google.com/search?q='+encodeURIComponent(value)));
        if(target)await view.webContents.loadURL(target);
      }else if(cmd?.type==='home')await view.webContents.loadURL(home);
      else if(cmd?.type==='back'&&view.webContents.canGoBack())view.webContents.goBack();
      else if(cmd?.type==='forward'&&view.webContents.canGoForward())view.webContents.goForward();
      else if(cmd?.type==='reload')view.webContents.reload();
    }catch(error){win.webContents.send('browser:error',error.message||'Navigation fehlgeschlagen.');}
  });
  view.webContents.setWindowOpenHandler(({url})=>{const target=safeExternal(url);if(target)shell.openExternal(target);return{action:'deny'};});
  view.webContents.on('will-navigate',(event,url)=>{if(url.startsWith('chrome-extension://')||safeExternal(url))return;event.preventDefault();});
  win.on('closed',()=>{
    commandHandlers.delete(win.webContents.id);
    if (guest) {
      ses.clearData().catch(()=>{});
      ses.clearCache().catch(()=>{});
    }
  });
  win.setMenu(Menu.buildFromTemplate([
    {label:'Datei',submenu:[{label:'Neues Profil / Benutzer wechseln',click:createPicker},{type:'separator'},{role:'quit',label:'Beenden'}]},
    {label:'Navigation',submenu:[{label:'Zurück',accelerator:'Alt+Left',click:()=>view.webContents.goBack()},{label:'Vorwärts',accelerator:'Alt+Right',click:()=>view.webContents.goForward()},{label:'Neu laden',accelerator:'F5',click:()=>view.webContents.reload()},{label:'Startseite',accelerator:'Alt+Home',click:()=>view.webContents.loadURL(home)}]}
  ]));
}
ipcMain.handle('profiles:list',()=>readProfiles());
ipcMain.handle('profiles:create',(_event,name)=>{
  const clean=String(name||'').trim().slice(0,40);if(!clean)throw new Error('Bitte gib einen Profilnamen ein.');
  const profiles=readProfiles();if(profiles.length>=12)throw new Error('Maximal 12 lokale Profile sind möglich.');
  profiles.push({id:crypto.randomUUID(),name:clean,createdAt:new Date().toISOString()});writeProfiles(profiles);return profiles;
});
ipcMain.handle('profiles:open',async(_event,id)=>{
  const profile=readProfiles().find(p=>p.id===id);if(!profile)throw new Error('Profil wurde nicht gefunden.');
  if(pickerWindow&&!pickerWindow.isDestroyed())pickerWindow.close();await openProfile(profile,false);return true;
});
ipcMain.handle('profiles:guest',async()=>{
  if(pickerWindow&&!pickerWindow.isDestroyed())pickerWindow.close();
  await openProfile({id:crypto.randomUUID(),name:'Gast'},true);return true;
});
app.whenReady().then(createPicker);
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createPicker();});
