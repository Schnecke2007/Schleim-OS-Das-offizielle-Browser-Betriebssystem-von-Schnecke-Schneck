const api = window.schleimDesktop;
const $ = selector => document.querySelector(selector);
const report = message => { const node=$('#error'); if(node)node.textContent=message||''; else console.error(message); };
if($('#profiles')){
  async function renderProfiles(){
    const profiles=await api.listProfiles();
    $('#profiles').innerHTML=profiles.length?profiles.map(()=>'<section class="card profile"><div><b></b><p class="muted">Lokales Browserprofil</p></div><button type="button">Öffnen</button></section>').join(''):'<section class="card"><b>Noch keine Profile angelegt</b><p class="muted">Erstelle dein erstes Profil oder starte als Gast.</p></section>';
    [...$('#profiles').querySelectorAll('.profile')].forEach((row,index)=>{
      row.querySelector('b').textContent=profiles[index].name;
      row.querySelector('button').addEventListener('click',async()=>{try{await api.openProfile(profiles[index].id);}catch(e){report(e.message);}});
    });
  }
  $('#create').addEventListener('click',async()=>{
    try{const profiles=await api.createProfile($('#profileName').value);$('#profileName').value='';await renderProfiles();if(profiles.length===1)await api.openProfile(profiles[0].id);}
    catch(e){report(e.message);}
  });
  $('#guest').addEventListener('click',async()=>{try{await api.startGuest();}catch(e){report(e.message);}});
  renderProfiles().catch(e=>report(e.message));
}else{
  document.querySelectorAll('[data-command]').forEach(button=>button.addEventListener('click',()=>api.sendBrowserCommand({type:button.dataset.command})));
  $('#go').addEventListener('click',()=>api.sendBrowserCommand({type:'navigate',value:$('#address').value}));
  $('#address').addEventListener('keydown',event=>{if(event.key==='Enter')$('#go').click();});
  api.onProfileActive(profile=>{$('#profile').textContent=profile.guest?'Gast':profile.name;});
  api.onBrowserError(report);
}
