window.Assets = {
  locale: 'ru', dict: null, musicEnabled: false,
  t(key){ const d=this.dict?.[this.locale]||this.dict?.ru||{}; return d?.[key]||key; },
  async loadLocale(){
    try{ const r=await fetch('assets/locale.json'); this.dict=await r.json(); }
    catch(e){ this.dict={ru:{tower_star:'Стреляющие звёзды',tower_doll:'Магические куклы',tower_dragon:'Пружинные драконы',tower_plush:'Плюшевые стражи',not_enough:'Недостаточно кристаллов',place_here:'Нажмите по пню для установки'},en:{tower_star:'Star Shooters',tower_doll:'Mage Dolls',tower_dragon:'Spring Dragons',tower_plush:'Plush Guards',not_enough:'Not enough crystals',place_here:'Tap a stump to build'}}; }
  },
  beep(freq=520,dur=0.06,type='sine',vol=0.03){ const ctx=this._ctx||(this._ctx=new (window.AudioContext||window.webkitAudioContext)()); const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type; o.frequency.value=freq; g.gain.value=vol; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime+dur); },
  sprite(name){ return this.images[name]; },
  async loadImages(list){
    this.images={};
    await Promise.all(list.map(src=>new Promise(res=>{ const img=new Image(); img.onload=()=>res(this.images[src]=img); img.src=src; })));
  }
};