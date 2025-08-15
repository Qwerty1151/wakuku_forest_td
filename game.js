let state;

let IMGS = {
  bg: 'assets/img/background.png',
  star: 'assets/img/tower_star.png',
  doll: 'assets/img/tower_doll.png',
  dragon: 'assets/img/tower_dragon.png',
  plush: 'assets/img/tower_plush.png',
  enemy: 'assets/img/enemy_basic.png',
  spark: 'assets/img/effect_spark.png'
};

function preload(){
  // p5 preload won't run for external JS, so we load via Assets at setup
}

class AnimatedSprite{
  constructor(img, frames=6, size=64){ this.img=img; this.frames=frames; this.size=size; this.animSpeed=6; }
  draw(x,y,scale=1,frameOffset=0){
    if(!this.img) return;
    const f = Math.floor((frameCount+frameOffset)/this.animSpeed) % this.frames;
    const sx = f*this.size;
    image(this.img, x-this.size*scale/2, y-this.size*scale/2, this.size*scale, this.size*scale, sx, 0, this.size, this.size);
  }
}

class Enemy{
  constructor(path){
    this.path=path; this.idx=0;
    this.pos=createVector(path[0].x, path[0].y);
    this.speed=1.05; this.hp=26; this.dead=false;
    this.sprite=new AnimatedSprite(Assets.sprite(IMGS.enemy),6,64);
  }
  update(){
    const target=this.path[this.idx+1];
    if(!target) return;
    const t=createVector(target.x,target.y), dir=p5.Vector.sub(t,this.pos), distLeft=dir.mag();
    if(distLeft<this.speed){ this.pos=t; this.idx++; if(this.idx>=this.path.length-1){ this.dead=true; state.lives--; state.onEnemyLeak && state.onEnemyLeak(); } }
    else { dir.normalize().mult(this.speed); this.pos.add(dir); }
    if(this.hp<=0){ this.dead=true; state.crystals+=3; }
  }
  draw(){ this.sprite.draw(this.pos.x, this.pos.y, 0.7); }
}

class Bullet{
  constructor(from,toEnemy,damage=6){ this.pos=from.copy(); this.target=toEnemy; this.speed=4.5; this.damage=damage; this.dead=false; this.fx=new AnimatedSprite(Assets.sprite(IMGS.spark),6,64); }
  update(){
    if(!this.target || this.target.dead){ this.dead=true; return; }
    const dir=p5.Vector.sub(this.target.pos,this.pos);
    if(dir.mag()<8){ this.target.hp -= this.damage; this.dead=true; return; }
    dir.normalize().mult(this.speed); this.pos.add(dir);
  }
  draw(){ this.fx.draw(this.pos.x,this.pos.y,0.4); }
}

class Toy{
  constructor(kind,pad){
    this.kind=kind; this.pad=pad; this.level=1; this.cool=0;
    const map={star:'star',doll:'doll',dragon:'dragon',plush:'plush'}; 
    this.sprite=new AnimatedSprite(Assets.sprite(IMGS[map[kind]]),6,64);
  }
  cost(){ return {star:60,doll:80,dragon:100,plush:70}[this.kind]; }
  range(){ return {star:90,doll:110,dragon:100,plush:70}[this.kind] + (this.level-1)*12; }
  dps(){ return {star:6,doll:8,dragon:12,plush:4}[this.kind] + (this.level-1)*3; }
  upgrade(){
    if(this.level>=3) return false;
    const price=Math.round(this.cost()*0.7);
    if(state.crystals<price){ state.notify(Assets.t('not_enough')); return false; }
    state.crystals-=price; this.level++; Assets.beep(720,0.07,'square',0.04); return true;
  }
  update(){
    if(this.cool>0){ this.cool--; return; }
    let best=null, bestDist=1e9;
    for(const e of state.enemies){
      if(e.dead) continue;
      const d=dist(this.pad.pos.x,this.pad.pos.y,e.pos.x,e.pos.y);
      if(d<this.range() && d<bestDist){ best=e; bestDist=d; }
    }
    if(best){
      if(this.kind==='dragon'){
        // легкий АОЕ: повреждаем ближайших в радиусе 28
        for(const e of state.enemies){
          const d=dist(this.pad.pos.x,this.pad.pos.y,e.pos.x,e.pos.y);
          if(d<28) e.hp -= Math.round(this.dps()*0.6);
        }
        this.cool = Math.max(26 - this.level*4, 12);
      }else{
        state.bullets.push(new Bullet(this.pad.pos.copy(), best, this.dps()));
        this.cool = Math.max(16 - this.level*2, 6);
      }
    }
  }
  draw(){ this.sprite.draw(this.pad.pos.x,this.pad.pos.y,0.7); }
}

class Pad{
  constructor(x,y){ this.pos=createVector(x,y); this.toy=null; }
  draw(){
    push();
    if(this.toy){ this.toy.draw(); }
    else{
      noStroke(); fill(75,50,30,220); circle(this.pos.x,this.pos.y,30);
      fill(110,80,50,240); circle(this.pos.x,this.pos.y,22);
      stroke(50,160,120,140); strokeWeight(2); noFill(); circle(this.pos.x,this.pos.y,36);
    }
    pop();
  }
}

function makePath(map){
  if(map===0){
    return [
      {x:40,y:90},{x:140,y:110},{x:220,y:95},{x:300,y:130},
      {x:420,y:120},{x:520,y:150},{x:640,y:135},{x:740,y:170},
      {x:820,y:190},{x:900,y:210}
    ];
  } else if(map===1){
    return [{x:40,y:300},{x:140,y:240},{x:260,y:220},{x:360,y:280},{x:480,y:220},{x:600,y:180},{x:720,y:140},{x:780,y:120}];
  } else {
    return [{x:40,y:60},{x:120,y:120},{x:180,y:200},{x:240,y:260},{x:320,y:220},{x:420,y:180},{x:540,y:220},{x:720,y:300}];
  }
}
function padsForMap(map){
  if(map===0) return [[160,140],[260,120],[360,150],[500,180],[680,220],[780,230],[860,260]];
  if(map===1) return [[160,260],[240,240],[340,260],[420,240],[520,220],[620,200],[700,180]];
  return [[120,120],[200,180],[260,240],[360,240],[460,200],[560,200],[660,240]];
}

function drawBackground(){
  // Рисуем фоновое изображение
  image(Assets.sprite(IMGS.bg), 0,0, width,height);
  // дорога поверх
  stroke(194,164,104); strokeWeight(18); noFill();
  beginShape(); state.path.forEach(p=>vertex(p.x,p.y)); endShape();
  // сердце
  const hp = heartPos(); push(); fill(200,60,120); circle(hp.x,hp.y,26); if(state.tempBarrier>0){ stroke(200,200,255); strokeWeight(3); noFill(); circle(hp.x,hp.y,36); } pop();
}

function heartPos(){ const last=state.path[state.path.length-1]; return {x:last.x,y:last.y}; }

function spawnWave(){
  let n = 8 + state.wave*2;
  let i = 0;
  const timer = setInterval(()=>{
    if(state.paused) return;
    state.enemies.push(new Enemy(state.path));
    i++; if(i>=n){ clearInterval(timer); }
  }, 550);
}

function setup(){
  const cnv = createCanvas(window.innerWidth, window.innerHeight); cnv.parent('game-container');
  Promise.all([Assets.loadLocale(), Assets.loadImages(Object.values(IMGS))]).then(()=>{
    initGame(0,'normal'); UI.bind(state);
  });
}

function initGame(map=0,mode='normal'){
  state={ mode:'play', buildKey:null, onTick:[], wave:1, lives:20, crystals:120, enemies:[], bullets:[], pads:[], paused:false, tempBarrier:0,
    notify:(t)=>console.log('[TIP]',t),
    castMeteor:()=>{ for(const e of state.enemies){ e.hp -= 10; } },
    castReinforce:()=>{ state.tempBarrier = 180; },
    onEnemyLeak:()=>{ /* sound */ },
  };
  state.path=makePath(map); padsForMap(map).forEach(p=> state.pads.push(new Pad(p[0],p[1])));
  spawnWave();
}

function windowResized(){ resizeCanvas(window.innerWidth, window.innerHeight); }

function draw(){
  if(!state) return;
  background(10,40,30);
  drawBackground();
  if(!state.paused){
    for(const p of state.pads){ if(p.toy) p.toy.update(); }
    for(const e of state.enemies){ e.update(); }
    for(const b of state.bullets){ b.update(); }
    state.enemies = state.enemies.filter(e=> !e.dead && e.hp>0);
    state.bullets = state.bullets.filter(b=> !b.dead);
  }
  // draw
  for(const p of state.pads){ p.draw(); }
  for(const e of state.enemies){ e.draw(); }
  for(const b of state.bullets){ b.draw(); }
  // UI text
  document.getElementById('hp').textContent = '❤ '+state.lives;
  document.getElementById('gold').textContent = '✧ '+state.crystals;
  document.getElementById('wave').textContent = 'Wave '+state.wave+'/10';
}

function mousePressed(){
  if(!state) return;
  const m=createVector(mouseX,mouseY);
  let targetPad=null;
  for(const p of state.pads){ if(dist(m.x,m.y,p.pos.x,p.pos.y)<24){ targetPad=p; break; } }
  if(!targetPad) return;
  if(!targetPad.toy && (!state.buildKey || state.mode!=='build')){ state.mode='build'; state.buildKey=state.buildKey||'star'; state.notify(Assets.t('place_here')); return; }
  if(!targetPad.toy && state.mode==='build' && state.buildKey){
    const t=new Toy(state.buildKey,targetPad); const cost=t.cost();
    if(state.crystals>=cost){ state.crystals-=cost; targetPad.toy=t; state.mode='play'; state.buildKey=null; } else { state.notify(Assets.t('not_enough')); }
    return;
  }
  if(targetPad.toy){ targetPad.toy.upgrade(); }
}
function touchStarted(){ mousePressed(); }
