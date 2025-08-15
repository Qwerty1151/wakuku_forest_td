window.UI=(function(){
  const elBuild = document.getElementById('build');
  const elHP=document.getElementById('hp'), elGold=document.getElementById('gold'), elWave=document.getElementById('wave');
  const elPause=document.getElementById('pause'), elStart=document.getElementById('start');
  const elOverlay=document.getElementById('overlay'), elResume=document.getElementById('resume');
  const elLang=document.getElementById('lang'), elMeteor=document.getElementById('meteor'), elReinf=document.getElementById('reinforce');
  const i=(t,c,txt)=>{const e=document.createElement(t); if(c) e.className=c; if(txt) e.textContent=txt; return e;};

  function renderBuildBar(state){
    elBuild.innerHTML='';
    const toys=[
      { key:'star',icon:'★',cost:60,name:Assets.t('tower_star') },
      { key:'doll',icon:'✦',cost:80,name:Assets.t('tower_doll') },
      { key:'dragon',icon:'🐉',cost:100,name:Assets.t('tower_dragon') },
      { key:'plush',icon:'🧸',cost:70,name:Assets.t('tower_plush') },
    ];
    toys.forEach(t=>{
      const card=i('div','card'), icon=i('div','icon',t.icon), btn=i('button','btn',`${t.name} (${t.cost})`);
      btn.onclick=()=>{ state.mode='build'; state.buildKey=t.key; state.notify(Assets.t('place_here')); Assets.beep(520); };
      card.append(icon,btn); elBuild.appendChild(card);
    });
  }
  function updateTopBar(state){ elHP.textContent='❤ '+state.lives; elGold.textContent='✧ '+state.crystals; elWave.textContent='Wave '+state.wave+'/10'; }
  function bind(state){
    elPause.onclick=()=>{ state.paused=!state.paused; elOverlay.style.display=state.paused?'flex':'none'; };
    elResume.onclick=()=>{ state.paused=false; elOverlay.style.display='none'; };
    elLang.onclick=()=>{ Assets.locale = (Assets.locale==='ru'?'en':'ru'); renderBuildBar(state); };
    elMeteor.onclick=()=> state.castMeteor();
    elReinf.onclick=()=> state.castReinforce();
    renderBuildBar(state); updateTopBar(state); state.onTick.push(()=>updateTopBar(state));
  }
  return { bind };
})();