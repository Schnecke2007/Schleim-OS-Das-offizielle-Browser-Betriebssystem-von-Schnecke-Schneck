const { ipcRenderer } = require('electron');
const $ = selector => document.querySelector(selector);
const report = message => { const node=$('#error'); if(node)node.textContent=message||''; else alert(message); };
if($('#profiles')){
  async function renderProfiles(){
    const profiles=await ipcRenderer.invoke('profiles:list');
    $('#profiles').innerHTML=profiles.length?profiles.map(()=>'<section class="card profile"><div><b></b><p class="muted">Lokales Browserprofil</p></div><button type="button">Öffnen</button></section>').join(''):'<section class="card"><b>Noch keine Profile angelegt</b><p class="muted">Erstelle dein erstes Profil oder starte als Gast.</p></section>';
    [...$('#profiles').querySelectorAll('.profile')].forEach((row,index)=>{
      row.querySelector('b').textContent=profiles[index].name;
      row.querySelector('button').addEventListener('click',async()=>{try{await ipcRenderer.invoke('profiles:open',profiles[index].id);}catch(e){report(e.message);}});
    });
  }
  $('#create').addEventListener('click',async()=>{
    try{const profiles=await ipcRenderer.invoke('profiles:create',$('#profileName').value);$('#profileName').value='';await renderProfiles();if(profiles.length===1)await ipcRenderer.invoke('profiles:open',profiles[0].id);}
    catch(e){report(e.message);}
  });
  $('#guest').addEventListener('click',async()=>{try{await ipcRenderer.invoke('profiles:guest');}catch(e){report(e.message);}});
  renderProfiles().catch(e=>report(e.message));
}else{
  const send=command=>ipcRenderer.send('browser:command:'+Number(new URLSearchParams(location.search).get('windowId')||1),command);
  document.querySelectorAll('[data-command]').forEach(button=>button.addEventListener('click',()=>send({type:button.dataset.command})));
  $('#go').addEventListener('click',()=>send({type:'navigate',value:$('#address').value}));
  $('#address').addEventListener('keydown',event=>{if(event.key==='Enter')$('#go').click();});
  ipcRenderer.on('profile:active',(_event,profile)=>{$('#profile').textContent=profile.guest?'Gast':profile.name;});
}
