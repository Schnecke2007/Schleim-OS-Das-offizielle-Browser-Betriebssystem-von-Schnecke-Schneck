(() => {
  'use strict';
  const REGISTRY_KEY = 'ssos-profile-registry-v1';
  const ACTIVE_KEY = 'ssos-profile-active-id';
  const GUEST_KEY = 'ssos-profile-guest-session';
  const TAB_PROFILE_KEY = 'ssos-profile-tab-id';
  const MAX_PROFILES = 12;
  const isManagerKey = key => key.startsWith('ssos-profile-');
  const stateKeys = () => Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(key=>key && key.startsWith('ssos-') && !isManagerKey(key));
  const readRegistry = () => {
    try { const data=JSON.parse(localStorage.getItem(REGISTRY_KEY)||'[]'); return Array.isArray(data)?data.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&p.data&&typeof p.data==='object'):[]; }
    catch { return []; }
  };
  const writeRegistry = profiles => localStorage.setItem(REGISTRY_KEY,JSON.stringify(profiles));
  const snapshot = () => Object.fromEntries(stateKeys().map(key=>[key,localStorage.getItem(key)]));
  const saveActive = () => {
    if (sessionStorage.getItem(GUEST_KEY)==='1') return;
    const id=localStorage.getItem(ACTIVE_KEY);
    if (!id || sessionStorage.getItem(TAB_PROFILE_KEY)!==id) return;
    const profiles=readRegistry(),profile=profiles.find(p=>p.id===id);
    if (!profile) return;
    profile.data=snapshot();writeRegistry(profiles);
  };
  const clearState = () => stateKeys().forEach(key=>localStorage.removeItem(key));
  const bootstrap=window.SSOS_PROFILE_BOOTSTRAP||{};
  let profiles=readRegistry();
  if (!profiles.length) {
    profiles=[{id:'default',name:'Standard',createdAt:new Date().toISOString(),data:snapshot()}];
    writeRegistry(profiles);
  }
  if (bootstrap.managed && bootstrap.profileId) {
    const previousId=localStorage.getItem(ACTIVE_KEY);
    const wasGuest=sessionStorage.getItem(GUEST_KEY)==='1';
    if (bootstrap.guest) {
      if (previousId && !wasGuest && previousId!==bootstrap.profileId) {
        const previous=profiles.find(p=>p.id===previousId);
        if (previous) { previous.data=snapshot(); writeRegistry(profiles); }
      }
      if (previousId!==bootstrap.profileId) clearState();
      localStorage.setItem(ACTIVE_KEY,bootstrap.profileId);
      sessionStorage.setItem(GUEST_KEY,'1');
      sessionStorage.setItem(TAB_PROFILE_KEY,'guest');
    } else {
      let managed=profiles.find(p=>p.id===bootstrap.profileId);
      if (!managed) {
        managed={id:bootstrap.profileId,name:bootstrap.profileName||'Benutzerprofil',createdAt:new Date().toISOString(),data:{}};
        profiles.push(managed);writeRegistry(profiles);
      }
      if (previousId!==bootstrap.profileId || wasGuest) {
        if (previousId && !wasGuest) {
          const previous=profiles.find(p=>p.id===previousId);
          if (previous) { previous.data=snapshot(); writeRegistry(profiles); }
        }
        clearState();
        for (const [key,value] of Object.entries(managed.data||{})) {
          if (key.startsWith('ssos-') && !isManagerKey(key)) localStorage.setItem(key,String(value));
        }
      }
      localStorage.setItem(ACTIVE_KEY,bootstrap.profileId);
      sessionStorage.removeItem(GUEST_KEY);
      sessionStorage.setItem(TAB_PROFILE_KEY,bootstrap.profileId);
    }
  }
  const activeId=localStorage.getItem(ACTIVE_KEY);
  if (activeId && sessionStorage.getItem(GUEST_KEY)!=='1') {
    const active=profiles.find(p=>p.id===activeId);
    if (active) {
      const tabProfile=sessionStorage.getItem(TAB_PROFILE_KEY);
      if (tabProfile && tabProfile!==activeId) {
        clearState();
        for (const [key,value] of Object.entries(active.data||{})) localStorage.setItem(key,value);
      } else if (!tabProfile) {
        const current=snapshot();
        if (Object.keys(current).length===0 && Object.keys(active.data||{}).length) {
          for (const [key,value] of Object.entries(active.data)) localStorage.setItem(key,value);
        }
      }
      sessionStorage.setItem(TAB_PROFILE_KEY,activeId);
    } else localStorage.removeItem(ACTIVE_KEY);
  } else if (sessionStorage.getItem(GUEST_KEY)==='1') {
    sessionStorage.setItem(TAB_PROFILE_KEY,'guest');
  }
  const style=document.createElement('style');
  style.textContent=`
    #ssos-profile-trigger{position:fixed;z-index:9000;top:12px;right:14px;border:1px solid #9a7049;border-radius:999px;background:#352217;color:#faf2e8;padding:8px 12px;font:600 12px system-ui;cursor:pointer;box-shadow:0 4px 18px #0005}
    #ssos-profile-overlay{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;padding:22px;background:#120a05ee;color:#faf2e8;font-family:system-ui,sans-serif}
    #ssos-profile-overlay.open{display:flex}
    #ssos-profile-card{width:min(520px,100%);max-height:90vh;overflow:auto;background:#251205;border:1px solid #805b3d;border-radius:22px;padding:24px;box-shadow:0 20px 70px #0009}
    #ssos-profile-card h2{margin:0 0 8px;font-size:24px}#ssos-profile-card p{color:#c6ad94;line-height:1.5}
    .ssos-profile-list{display:grid;gap:9px;margin:18px 0}.ssos-profile-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid #694c34;border-radius:12px;background:#352217}
    #ssos-profile-card button{border:0;border-radius:10px;padding:10px 14px;background:#d5a66d;color:#251205;font-weight:700;cursor:pointer}
    #ssos-profile-card input{width:100%;padding:12px;border:1px solid #694c34;border-radius:10px;background:#160d07;color:#fff;margin:8px 0 12px}
    .ssos-profile-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:12px}.ssos-profile-actions .secondary{background:#49301f;color:#faf2e8;border:1px solid #805b3d}
  `;
  document.documentElement.appendChild(style);
  const overlay=document.createElement('div');
  overlay.id='ssos-profile-overlay';
  overlay.innerHTML='<section id="ssos-profile-card" role="dialog" aria-modal="true" aria-labelledby="ssos-profile-title"><h2 id="ssos-profile-title">Schleim OS – Profil auswählen</h2><p>Wähle dein Benutzerprofil, erstelle ein weiteres oder starte ohne dauerhaft gespeicherte Schleim-OS-Einstellungen als Gast.</p><div class="ssos-profile-list" id="ssos-profile-list"></div><label for="ssos-profile-name">Neues Profil</label><input id="ssos-profile-name" maxlength="40" placeholder="Profilname"><div class="ssos-profile-actions"><button id="ssos-profile-create">Profil erstellen</button><button id="ssos-profile-guest" class="secondary">Als Gast fortfahren</button><button id="ssos-profile-account" class="secondary">Schleim Account öffnen</button><button id="ssos-profile-close" class="secondary">Schließen</button></div><p id="ssos-profile-error" role="status"></p></section>';
  document.body.appendChild(overlay);
  const list=overlay.querySelector('#ssos-profile-list');
  const error=overlay.querySelector('#ssos-profile-error');
  const trigger=document.createElement('button');
  trigger.id='ssos-profile-trigger';trigger.type='button';trigger.textContent='Profil';
  trigger.addEventListener('click',()=>showPicker());
  document.body.appendChild(trigger);
  if (bootstrap.managed) trigger.hidden=true;
  function showPicker(){
    profiles=readRegistry();list.replaceChildren();
    profiles.forEach(profile=>{
      const row=document.createElement('div');row.className='ssos-profile-row';
      const label=document.createElement('span');label.textContent=profile.name;
      const button=document.createElement('button');button.type='button';button.textContent='Auswählen';
      button.addEventListener('click',()=>activateProfile(profile.id));
      row.append(label,button);list.appendChild(row);
    });
    error.textContent='';
    overlay.classList.add('open');
    overlay.querySelector('#ssos-profile-name').focus();
  }
  function activateProfile(id){
    const target=readRegistry().find(p=>p.id===id);if(!target)return;
    if(sessionStorage.getItem(GUEST_KEY)!=='1')saveActive();
    const currentId=localStorage.getItem(ACTIVE_KEY);
    if(currentId===id && sessionStorage.getItem(GUEST_KEY)!=='1'){overlay.classList.remove('open');return;}
    clearState();
    for(const [key,value] of Object.entries(target.data||{})) if(key.startsWith('ssos-')&&!isManagerKey(key))localStorage.setItem(key,String(value));
    localStorage.setItem(ACTIVE_KEY,id);
    sessionStorage.setItem(TAB_PROFILE_KEY,id);
    sessionStorage.removeItem(GUEST_KEY);
    location.reload();
  }
  overlay.querySelector('#ssos-profile-create').addEventListener('click',()=>{
    try{
      const name=overlay.querySelector('#ssos-profile-name').value.trim().slice(0,40);
      if(!name)throw new Error('Bitte gib einen Profilnamen ein.');
      profiles=readRegistry();if(profiles.length>=MAX_PROFILES)throw new Error('Maximal 12 Profile sind möglich.');
      if(profiles.some(profile=>profile.name.toLocaleLowerCase()===name.toLocaleLowerCase()))throw new Error('Dieser Profilname ist bereits vergeben.');
      if(sessionStorage.getItem(GUEST_KEY)!=='1')saveActive();
      const id=crypto.randomUUID();
      profiles.push({id,name,createdAt:new Date().toISOString(),data:{}});
      writeRegistry(profiles);activateProfile(id);
    }catch(e){error.textContent=e.message||'Profil konnte nicht erstellt werden.';}
  });
  overlay.querySelector('#ssos-profile-guest').addEventListener('click',()=>{
    if(sessionStorage.getItem(GUEST_KEY)!=='1')saveActive();
    clearState();localStorage.removeItem(ACTIVE_KEY);sessionStorage.setItem(GUEST_KEY,'1');sessionStorage.setItem(TAB_PROFILE_KEY,'guest');location.reload();
  });
  overlay.querySelector('#ssos-profile-account').addEventListener('click',()=>{
    overlay.classList.remove('open');
    document.querySelector('#openProfile')?.click();
  });
  overlay.querySelector('#ssos-profile-close').addEventListener('click',()=>{
    if(localStorage.getItem(ACTIVE_KEY)||sessionStorage.getItem(GUEST_KEY)==='1')overlay.classList.remove('open');
    else error.textContent='Bitte wähle zuerst ein Profil oder starte als Gast.';
  });
  window.addEventListener('pagehide',saveActive);
  window.addEventListener('storage',event=>{if(event.key===ACTIVE_KEY&&event.newValue&&sessionStorage.getItem(TAB_PROFILE_KEY)!==event.newValue)location.reload();});
  const activeProfileId=localStorage.getItem(ACTIVE_KEY);
  const activeProfile=profiles.find(p=>p.id===activeProfileId);
  window.SSOS_ACTIVE_PROFILE=Object.freeze({id:activeProfileId||'guest',name:bootstrap.profileName||activeProfile?.name||(sessionStorage.getItem(GUEST_KEY)==='1'?'Gast':'Standard'),guest:sessionStorage.getItem(GUEST_KEY)==='1'});
  trigger.textContent=sessionStorage.getItem(GUEST_KEY)==='1'?'Gast':(profiles.find(p=>p.id===localStorage.getItem(ACTIVE_KEY))?.name||'Profil');
  if(!localStorage.getItem(ACTIVE_KEY)&&sessionStorage.getItem(GUEST_KEY)!=='1')showPicker();
})();
