const HEROES = [
  {id:'aureon',name:'Aureon, Starwyrm',emoji:'🐉',role:'DRAGON',race:'Astral',class:'Arcanist',trait:'Astral',icon:'✧',cost:5,color:'#70e8ef',glow:'#226c95',hp:250,atk:54,range:3,speed:2},
  {id:'solara',name:'Solara, Dawn Phoenix',emoji:'🔥',role:'PHOENIX',race:'Celestial',class:'Invoker',trait:'Celestial',icon:'☼',cost:4,color:'#ffc873',glow:'#a84857',hp:190,atk:44,range:3,speed:2},
  {id:'prism',name:'Prismheart Colossus',emoji:'💎',role:'GOLEM',race:'Crystal',class:'Guardian',trait:'Crystal',icon:'◇',cost:4,color:'#73f1df',glow:'#247d83',hp:330,atk:39,range:1,speed:3},
  {id:'mycel',name:'Mycelia, Spore Sage',emoji:'🍄',role:'DRUID',race:'Verdant',class:'Mystic',trait:'Verdant',icon:'❋',cost:2,color:'#c0ef8a',glow:'#5e914f',hp:150,atk:27,range:3,speed:2},
  {id:'lyra',name:'Lyra, Comet Ranger',emoji:'🏹',role:'RANGER',race:'Sylvan',class:'Ranger',trait:'Sylvan',icon:'➶',cost:2,color:'#88e8c1',glow:'#36816e',hp:125,atk:35,range:4,speed:2},
  {id:'vesper',name:'Vesper, Voidborne',emoji:'🦇',role:'VAMPIRE',race:'Umbral',class:'Duelist',trait:'Umbral',icon:'☾',cost:3,color:'#d29bff',glow:'#65439a',hp:155,atk:42,range:1,speed:2},
  {id:'kael',name:'Kael, Rift Paladin',emoji:'⚔️',role:'DEMON KNIGHT',race:'Infernal',class:'Guardian',trait:'Infernal',icon:'⟁',cost:3,color:'#ff8a87',glow:'#9e3f51',hp:215,atk:38,range:1,speed:2},
  {id:'seraphine',name:'Seraphine, Aetherwing',emoji:'🪽',role:'ANGEL',race:'Celestial',class:'Guardian',trait:'Celestial',icon:'☼',cost:4,color:'#ffe69b',glow:'#9a7f51',hp:205,atk:37,range:2,speed:2},
  {id:'clank',name:'Clank, Scrap Mech',emoji:'🤖',role:'MECH',race:'Clockwork',class:'Brawler',trait:'Clockwork',icon:'⚙',cost:1,color:'#f5ba6b',glow:'#8b593b',hp:165,atk:24,range:1,speed:2},
  {id:'fen',name:'Fen, Moonfang',emoji:'🐺',role:'SPECTRAL WOLF',race:'Umbral',class:'Brawler',trait:'Umbral',icon:'☾',cost:2,color:'#9ab9ff',glow:'#52649a',hp:175,atk:34,range:1,speed:2},
  {id:'volt',name:'Volt, Storm Eidolon',emoji:'⚡',role:'ELEMENTAL',race:'Astral',class:'Invoker',trait:'Astral',icon:'✧',cost:3,color:'#82d9ff',glow:'#397cba',hp:130,atk:43,range:3,speed:2},
  {id:'nox',name:'Nox, Graveweaver',emoji:'💀',role:'NECROMANCER',race:'Umbral',class:'Mystic',trait:'Umbral',icon:'☾',cost:3,color:'#c293e6',glow:'#67477f',hp:145,atk:37,range:3,speed:2}
];
const ENEMIES = [
  {id:'cloudrift-wisp',name:'Cloudrift Wisp',emoji:'🔮',hp:105,atk:16,range:2,color:'#7be8f0'},
  {id:'shardling',name:'Shardling',emoji:'💠',hp:150,atk:22,range:1,color:'#88f0d7'},
  {id:'rift-imp',name:'Rift Imp',emoji:'👹',hp:115,atk:26,range:1,color:'#ff8c9a'},
  {id:'ashwing-stalker',name:'Ashwing Stalker',emoji:'🦎',hp:180,atk:28,range:1,color:'#ffba78'},
  {id:'dusk-moth',name:'Dusk Moth',emoji:'🦋',hp:145,atk:31,range:3,color:'#bd9aff'}
];
const $ = id => document.getElementById(id);
const state = {gold:10,round:1,health:100,level:3,xp:0,xpNeed:4,units:[],bench:[],shop:[],selected:null,phase:'prep',prepTime:30,prepLimit:30,turn:0,streak:0,wins:0,toastTimer:null,combatTimer:null,prepTimer:null,enemySequence:0,sound:false,shopLocked:false,battleSpeed:1,mode:'normal'};
let uid = 1;
const boardEl = $('board');

function template(id){ return HEROES.find(h=>h.id===id); }
function makeUnit(hero,team='ally',star=1){
  return {uid:uid++,templateId:hero.id,name:hero.name,emoji:hero.emoji,role:hero.role,trait:hero.trait,traitIcon:hero.icon,color:hero.color,glow:hero.glow,hp:hero.hp*(star===2?2.05:1),maxHp:hero.hp*(star===2?2.05:1),atk:hero.atk*(star===2?1.65:1),range:hero.range,speed:hero.speed,star,team,x:null,y:null,cd:0,mana:0};
}
function pickShop(){
  if(state.shopLocked&&state.shop.length){renderShop();return;}
  const maxCost=Math.min(4,2+Math.floor((state.round-1)/2));
  const pool=HEROES.filter(h=>h.cost<=maxCost);
  state.shop=Array.from({length:5},()=>{let weight=Math.random();let tier=weight<.52?1:weight<.82?2:weight<.96?3:4;let available=pool.filter(h=>h.cost===tier);if(!available.length)available=pool;return available[Math.floor(Math.random()*available.length)];});
}
function creatureMarkup(id,star=1,enlarge=false){
  const variant=id||'clank';
  return `<span class="creature-model model-${variant} star-${star} ${enlarge?'model-large':''}" aria-hidden="true">
    <i class="aura"></i><i class="shadow"></i><i class="wing wing-l"></i><i class="wing wing-r"></i>
    <i class="horn horn-l"></i><i class="horn horn-r"></i><i class="ear ear-l"></i><i class="ear ear-r"></i>
    <i class="head"><b class="eye eye-l"></b><b class="eye eye-r"></b><b class="face-mark"></b></i>
    <i class="neck"></i><i class="torso"><b class="core"></b><b class="chest-mark"></b></i>
    <i class="arm arm-l"><b class="hand"></b></i><i class="arm arm-r"><b class="hand"></b></i>
    <i class="cape"></i><i class="leg leg-l"><b class="foot"></b></i><i class="leg leg-r"><b class="foot"></b></i>
  </span>`;
}
function renderShop(){
  $('shop').innerHTML=state.shop.map((h,i)=>`<article class="shop-card ${h.sold?'sold':''}" data-shop="${i}" style="--glow:${h.glow};--unit-color:${h.color}"><div class="shop-top"><span>${h.role}</span><span class="shop-role">${h.trait}</span></div><div class="shop-art">${creatureMarkup(h.id,1,true)}</div><h3>${h.name}</h3><div class="shop-bottomline"><span>✦ ${h.cost} GOLD</span><span class="shop-price"><span>◈</span> ${h.cost}</span></div></article>`).join('');
  document.querySelectorAll('.shop-card:not(.sold)').forEach(card=>card.addEventListener('click',()=>buyHero(Number(card.dataset.shop))));
}
function renderBoard(){
  boardEl.innerHTML='';
  for(let y=0;y<6;y++)for(let x=0;x<8;x++){
    const tile=document.createElement('div');tile.className=`tile ${y<3?'enemy-zone':'ally-zone'}`;tile.dataset.x=x;tile.dataset.y=y;
    const unit=state.units.find(u=>u.x===x&&u.y===y);
    if(unit){tile.classList.add('occupied');tile.appendChild(unitElement(unit));}
    if(state.selected&&state.phase==='prep'&&y>=3&&!unit)tile.classList.add('valid-target');
    tile.addEventListener('click',()=>onTile(x,y));
    tile.addEventListener('dragover',e=>{if(state.phase==='prep'){e.preventDefault();tile.classList.add('valid-target')}});
    tile.addEventListener('dragleave',()=>tile.classList.remove('valid-target'));
    tile.addEventListener('drop',e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('text/plain'));moveTo(id,x,y);});
    boardEl.appendChild(tile);
  }
  renderBench();
  $('unitCount').textContent=state.units.filter(u=>u.team==='ally').length;
  $('unitCap').textContent=state.level;
}
function unitElement(u){
  const el=document.createElement('div');el.className=`unit ${u.team==='enemy'?'enemy-unit':''} ${state.selected===u.uid?'selected':''}`;el.style.setProperty('--unit-color',u.color||'#bc866b');el.style.setProperty('--unit-glow',u.glow||'#674a3a');
  if(u.team==='ally'){el.draggable=state.phase==='prep';el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(u.uid));state.selected=u.uid;});el.addEventListener('click',e=>{e.stopPropagation();if(state.phase==='prep'){state.selected=u.uid;renderBoard();}});}
  const stars='★'.repeat(u.star||1);const hp=Math.max(0,Math.round((u.hp/u.maxHp)*100));
  el.dataset.uid=u.uid;
  el.innerHTML=`<span class="unit-stars">${stars}</span>${creatureMarkup(u.templateId||u.role.toLowerCase().replace(/[^a-z]/g,'').slice(0,8),u.star||1)}<span class="unit-name">${u.name}</span><span class="health-track"><i style="width:${hp}%"></i></span>`;
  if(u.team==='ally'&&u.range>1)el.innerHTML+=`<span class="mana-track"><i style="width:${Math.min(100,u.mana||0)}%"></i></span>`;
  return el;
}
function renderBench(){
  const bench=$('bench');bench.innerHTML='';
  for(let i=0;i<8;i++){
    const slot=document.createElement('div');slot.className='bench-slot';slot.dataset.index=i;
    const u=state.bench[i];
    if(u){slot.appendChild(unitElement(u));slot.classList.add('occupied');slot.addEventListener('click',()=>{if(state.phase==='prep'){state.selected=u.uid;toast(`${u.name} selected — choose a green tile.`);renderBoard();}});}
    else{slot.innerHTML='<span>·</span>';slot.addEventListener('click',()=>{if(state.selected)recallUnit(state.selected);});}
    slot.addEventListener('dragover',e=>{if(state.phase==='prep'){e.preventDefault();slot.classList.add('valid-target')}});
    slot.addEventListener('dragleave',()=>slot.classList.remove('valid-target'));
    slot.addEventListener('drop',e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('text/plain'));moveToBench(id,i);});
    bench.appendChild(slot);
  }
}
function onTile(x,y){
  if(state.phase!=='prep')return;
  const occupant=state.units.find(u=>u.x===x&&u.y===y);
  if(state.selected){
    const selected=state.units.find(u=>u.uid===state.selected)||state.bench.find(u=>u.uid===state.selected);
    if(occupant&&occupant.team==='ally'&&occupant.uid!==state.selected){state.selected=occupant.uid;renderBoard();return;}
    if(y>=3&&!occupant&&selected){moveTo(selected.uid,x,y);return;}
  }
  if(occupant&&occupant.team==='ally'){state.selected=occupant.uid;renderBoard();}
}
function moveTo(id,x,y){
  if(state.phase!=='prep'||y<3)return;
  const target=state.units.find(u=>u.x===x&&u.y===y);if(target){if(target.team==='ally'){state.selected=target.uid;renderBoard();}return;}
  const u=state.units.find(v=>v.uid===id)||state.bench.find(v=>v.uid===id);if(!u)return;
  const existing=state.units.find(v=>v.uid===id);if(!existing&&state.units.filter(v=>v.team==='ally').length>=state.level){toast('Squad full — raise your level to deploy more.');return;}
  if(existing){existing.x=x;existing.y=y;}else{state.bench=state.bench.filter(v=>v.uid!==id);u.x=x;u.y=y;state.units.push(u);}
  state.selected=null;checkCombine(u.templateId,u.star);renderAll();
}
function moveToBench(id,index){
  if(state.phase!=='prep')return;const u=state.units.find(v=>v.uid===id);if(!u||u.team!=='ally')return;
  if(state.bench[index])return;state.units=state.units.filter(v=>v.uid!==id);u.x=null;u.y=null;state.bench[index]=u;state.selected=null;renderAll();
}
function recallUnit(id){const u=state.units.find(v=>v.uid===id);if(!u)return;const slot=state.bench.findIndex(v=>!v);if(slot<0){toast('Your bench is full.');return;}state.units=state.units.filter(v=>v.uid!==id);u.x=null;u.y=null;state.bench[slot]=u;state.selected=null;renderAll();}
function buyHero(index){
  const h=state.shop[index];if(!h||h.sold||state.phase!=='prep')return;
  if(state.gold<h.cost){toast('Not enough gold. Save up or win a battle.');return;}
  const benchSlot=state.bench.findIndex(v=>!v);if(state.units.filter(u=>u.team==='ally').length>=state.level&&benchSlot<0){toast('Your bench is full.');return;}
  state.gold-=h.cost;
  const unit=makeUnit(h);if(state.units.filter(u=>u.team==='ally').length<state.level){const pos=emptyAllyCell();if(pos){unit.x=pos.x;unit.y=pos.y;state.units.push(unit);}else state.bench[benchSlot]=unit;}else state.bench[benchSlot]=unit;
  state.shop[index]={...h,sold:true};
  if(unit.x!==null)checkCombine(unit.templateId,unit.star);
  renderAll();toast(state.bench.includes(unit)?`${h.name} recruited to the bench.`:`${h.name} joins your squad.`);saveGame();
}
function emptyAllyCell(){for(let y=5;y>=3;y--)for(let x=0;x<8;x++)if(!state.units.some(u=>u.x===x&&u.y===y))return{x,y};return null;}
function checkCombine(id,star){
  let eligible=[...state.units.filter(u=>u.team==='ally'&&u.templateId===id&&u.star===star),...state.bench.filter(u=>u&&u.templateId===id&&u.star===star)];
  if(eligible.length<3)return;
  const group=eligible.slice(0,3);const survivor=group.find(u=>state.units.includes(u))||group[0];
  group.filter(u=>u!==survivor).forEach(u=>{state.units=state.units.filter(v=>v.uid!==u.uid);state.bench=state.bench.map(v=>v&&v.uid===u.uid?null:v);});
  survivor.star=star+1;survivor.maxHp*=2.05;survivor.hp=survivor.maxHp;survivor.atk*=1.65;
  toast(`✨ ${survivor.name} evolved into ${survivor.star}★!`);
  if(survivor.x===null&&state.units.filter(u=>u.team==='ally').length<state.level){const pos=emptyAllyCell();if(pos){state.bench=state.bench.map(v=>v&&v.uid===survivor.uid?null:v);survivor.x=pos.x;survivor.y=pos.y;state.units.push(survivor);}}
}
function reroll(){if(state.phase!=='prep')return;if(state.shopLocked){toast('Unlock the market before rerolling.');return;}if(state.gold<2){toast('Reroll costs 2 gold.');return;}state.gold-=2;pickShop();renderAll();saveGame();}
function buyXP(){if(state.phase!=='prep')return;if(state.level>=8){toast('You have reached the maximum level.');return;}if(state.gold<5){toast('You need 5 gold to buy experience.');return;}state.gold-=5;state.xp+=4;while(state.xp>=state.xpNeed&&state.level<8){state.xp-=state.xpNeed;state.level++;state.xpNeed=4+Math.floor((state.level-3)/2)*2;toast(`Level up! Squad capacity is now ${state.level}.`);}renderAll();saveGame();}
function renderSynergies(){
  const counts={};state.units.filter(u=>u.team==='ally').forEach(u=>counts[u.trait]=(counts[u.trait]||0)+1);
  const active=Object.entries(counts).filter(([,n])=>n>=2);$('synergyCount').textContent=active.length;
  $('synergies').innerHTML=active.length?active.map(([trait,n])=>{const t=HEROES.find(h=>h.trait===trait);return`<div class="trait"><span class="trait-icon">${t.icon}</span><span><b>${trait}bound</b><small>${trait} · ${n} / 2</small></span><span class="trait-count">${n>=3?'✦✦':'✦'}</span></div>`;}).join(''):'<div class="empty-trait">Deploy heroes to awaken<br>their ancient bonds.</div>';
}
function renderAll(){
  renderBoard();renderShop();renderSynergies();$('goldValue').textContent=state.gold;$('interestValue').textContent=`+${Math.min(5,Math.floor(state.gold/10))}`;$('streakValue').textContent=`+${Math.min(3,Math.floor(state.streak/2))}`;
  $('playerLevel').textContent=`LV. ${state.level}`;$('playerHealth').textContent=`♥ ${state.health}`;$('standingHealth').textContent=state.health;$('xpFill').style.width=`${Math.min(100,state.xp/state.xpNeed*100)}%`;$('xpText').textContent=`${state.xp} / ${state.xpNeed}`;
  $('roundNum').textContent=String(state.round).padStart(2,'0');$('roundType').textContent=state.round%5===0?'BOSS · ELITE':'PVE · CREEPS';$('roundFlavor').textContent=['Whispering Glade','Mosslight Hollow','The Old Rootway','Duskfen Crossing','Thornheart Lair'][Math.min(4,(state.round-1)%5)];
  $('startButtonText').textContent=state.phase==='prep'?'BEGIN BATTLE':state.phase==='battle'?'BATTLE IN PROGRESS':'ROUND COMPLETE';$('startBtn').disabled=state.phase!=='prep';$('phaseText').textContent=state.phase==='prep'?'PREPARATION':state.phase==='battle'?'IN COMBAT':'VICTORY';
  $('phaseProgress').style.width=state.phase==='prep'?`${100-state.prepTime/30*100}%`:state.phase==='battle'?'100%':'100%';$('timerText').textContent=state.phase==='prep'?state.prepTime:state.phase==='battle'?'⚔':'—';$('buyXpBtn').disabled=state.phase!=='prep'||state.level>=8;
  $('questWins').textContent=Math.min(2,state.wins);$('questFill').style.width=`${Math.min(100,state.wins/2*100)}%`;
  $('nextRoundBtn').style.display=state.phase==='done'?'block':'none';$('battleBanner').classList.toggle('hidden',state.phase!=='done');
}
function spawnEnemies(){
  const count=Math.min(2+Math.ceil(state.round/2),7);const list=[];
  for(let i=0;i<count;i++){
    const base=ENEMIES[(i+state.round-1)%ENEMIES.length];const scale=1+(state.round-1)*.12;const e={uid:uid++,templateId:base.id,name:base.name,emoji:base.emoji,role:'WILD',trait:'Wild',color:base.color,glow:'#794c3f',hp:Math.round(base.hp*scale),maxHp:Math.round(base.hp*scale),atk:Math.round(base.atk*scale),range:base.range,speed:2,star:1,team:'enemy',x:(i*3+1)%8,y:Math.floor(i/4),cd:0,mana:0};
    while(state.units.some(u=>u.x===e.x&&u.y===e.y)){e.x=(e.x+1)%8;}list.push(e);
  }
  if(state.round%5===0){const boss={uid:uid++,templateId:'thornheart',name:'Thornheart',emoji:'🌳',role:'ELITE',trait:'Wild',color:'#b8a366',glow:'#635733',hp:650+state.round*45,maxHp:650+state.round*45,atk:58+state.round*4,range:1,speed:3,star:2,team:'enemy',x:3,y:0,cd:0,mana:0};list.push(boss);}
  state.units.push(...list);
}
function startBattle(){
  if(state.phase!=='prep')return;
  if(!state.units.some(u=>u.team==='ally')){toast('Recruit at least one hero before battle.');return;}
  clearInterval(state.prepTimer);state.phase='battle';state.selected=null;state.turn=0;state.units.filter(u=>u.team==='ally').forEach(u=>{u.hp=u.maxHp;u.cd=0;u.mana=0;});spawnEnemies();
  log(`The creatures emerge from the mist. Your squad moves to engage.`);renderAll();state.combatTimer=setInterval(combatStep,720);
}
function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}
function combatEffect(attacker,target,damage){
  const unitById=id=>document.querySelector(`.unit[data-uid="${id}"]`);
  const a=unitById(attacker.uid),t=unitById(target.uid);
  if(a){a.classList.remove('attack-swing','ability-cast');void a.offsetWidth;a.classList.add(attacker.range>1?'ability-cast':'attack-swing');}
  if(t){t.classList.remove('hit-flash');void t.offsetWidth;t.classList.add('hit-flash');spawnFloat(t,damage,damage>=attacker.atk*1.5);}
  if(attacker.range>1&&a&&t){spawnProjectile(a,t,attacker.color||'#82d9ff');}
  if(damage>=attacker.atk*1.5)boardEl.classList.add('shake');
  setTimeout(()=>{a&&a.classList.remove('attack-swing','ability-cast');t&&t.classList.remove('hit-flash');boardEl.classList.remove('shake');},520);
}
function spawnFloat(target,damage,crit=false){
  const n=document.createElement('span');n.className=`float-number${crit?' crit':''}`;n.textContent=`${crit?'✦ ':''}${Math.round(damage)}`;target.appendChild(n);setTimeout(()=>n.remove(),800);
}
function spawnProjectile(from,to,color){
  const fx=document.createElement('span');fx.className='combat-projectile';fx.style.setProperty('--shot-color',color);
  const a=from.getBoundingRect?.()||from.getBoundingClientRect(),b=to.getBoundingClientRect();
  fx.style.left=`${a.left+a.width/2}px`;fx.style.top=`${a.top+a.height/2}px`;fx.style.setProperty('--dx',`${b.left+a.width/2-a.left-a.width/2}px`);fx.style.setProperty('--dy',`${b.top+a.height/2-a.top-a.height/2}px`);document.body.appendChild(fx);setTimeout(()=>fx.remove(),430);
}
function combatStep(){
  if(state.phase!=='battle')return;state.turn++;
  const alive=state.units.filter(u=>u.hp>0);
  const allies=alive.filter(u=>u.team==='ally'),enemies=alive.filter(u=>u.team==='enemy');
  if(!enemies.length){finishBattle(true);return;}if(!allies.length){finishBattle(false);return;}
  const actions=[];
  alive.forEach(u=>{
    const targets=u.team==='ally'?enemies:allies;if(!targets.length)return;
    let target=targets.sort((a,b)=>distance(u,a)-distance(u,b))[0];
    if(distance(u,target)<=u.range){u.cd--;if(u.cd<=0){let damage=u.atk*(u.star===2?1:1);const same=state.units.filter(v=>v.hp>0&&v.team===u.team&&v.trait===u.trait).length;if(u.team==='ally'&&same>=2)damage*=1.12;target.hp-=damage;u.cd=u.speed;u.mana=Math.min(100,(u.mana||0)+35);actions.push(`${u.name} strikes ${target.name} for ${Math.round(damage)}.`);combatEffect(u,target,damage);}}
    else{
      const opts=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]].map(([dx,dy])=>({x:u.x+dx,y:u.y+dy})).filter(p=>p.x>=0&&p.x<8&&p.y>=0&&p.y<6&&!alive.some(v=>v!==u&&v.x===p.x&&v.y===p.y));
      opts.sort((a,b)=>Math.abs(a.x-target.x)+Math.abs(a.y-target.y)-(Math.abs(b.x-target.x)+Math.abs(b.y-target.y)));
      if(opts[0]&&distance(u,target)>u.range){u.x=opts[0].x;u.y=opts[0].y;}
    }
  });
  state.units=state.units.filter(u=>u.hp>0);
  if(actions.length&&state.turn%2===0)log(actions[Math.floor(Math.random()*actions.length)]);
  if(state.turn%3===0){const dead=alive.filter(u=>u.hp<=0);if(dead.length)log(`${dead[0].name} has fallen.`);}
  renderBoard();
  if(!state.units.some(u=>u.team==='enemy'))finishBattle(true);else if(!state.units.some(u=>u.team==='ally'))finishBattle(false);else if(state.turn>75)finishBattle(state.units.filter(u=>u.team==='ally').reduce((n,u)=>n+u.hp,0)>=state.units.filter(u=>u.team==='enemy').reduce((n,u)=>n+u.hp,0));
}
function finishBattle(victory){
  clearInterval(state.combatTimer);state.phase='done';state.streak=victory?state.streak+1:0;
  if(victory){state.wins++;const interest=Math.min(5,Math.floor(state.gold/10));const streakBonus=Math.min(3,Math.floor(state.streak/2));const reward=5+interest+streakBonus+2;state.gold+=reward;$('bannerTitle').textContent='VICTORY';$('bannerSub').textContent=`+${reward} gold · The glade is yours`;log(`Victory! Your spoils include ${reward} gold.`);}
  else{state.health=Math.max(0,state.health-10);state.streak=0;$('bannerTitle').textContent='DEFEAT';$('bannerSub').textContent='The wilds strike back · −10 health';log('Defeat. Regroup and strengthen your squad.');}
  $('bannerTitle').style.color=victory?'#e4d394':'#d78370';
  const roundDisplay=state.round%5===0?'ELITE SLAIN':'ENCOUNTER COMPLETE';$('phaseText').textContent=victory?roundDisplay:'REGROUP';
  state.units=state.units.filter(u=>u.team==='ally');state.units.forEach(u=>{u.hp=u.maxHp;u.x=null;u.y=null;});
  const allies=state.units.splice(0);state.units=[];allies.forEach((u,i)=>{const pos=emptyAllyCell();if(pos){u.x=pos.x;u.y=pos.y;state.units.push(u);}else{u.x=null;u.y=null;state.bench.push(u);}});
  renderAll();saveGame();
}
function nextRound(){if(state.phase!=='done')return;if(state.health<=0){state.health=100;state.round=1;state.gold=10;state.level=3;state.xp=0;state.xpNeed=4;state.units=[];state.bench=[];state.wins=0;state.streak=0;pickShop();toast('A new journey begins. Build a stronger squad!');}else state.round++;
  state.phase='prep';state.prepTime=state.prepLimit||30;state.units.forEach(u=>{u.hp=u.maxHp;});if(!state.shopLocked)pickShop();$('bannerTitle').style.color='';renderAll();saveGame();beginPrepClock();
}
function beginPrepClock(){clearInterval(state.prepTimer);state.prepTimer=setInterval(()=>{if(state.phase!=='prep'){clearInterval(state.prepTimer);return;}state.prepTime--;renderAll();if(state.prepTime<=0){clearInterval(state.prepTimer);startBattle();}},1000);}
function log(text){$('logText').textContent=text;}
function toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>t.classList.remove('show'),2100);}
function makeOpponents(){const people=[['Mosskin','♟','LV. 4','12'],['Ash Warden','♜','LV. 3','8'],['Thornling','♟','LV. 2','3']];$('opponents').innerHTML=people.map((p,i)=>`<div class="opponent-card ${i===0?'active':''}"><div class="opponent-avatar">${p[1]}</div><div class="opponent-info"><b>${p[0]}</b><small>${i===0?'UP NEXT · WILD':`ROUND ${i+2} · WILD`}</small><div class="opponent-health"><i style="width:${[92,83,74][i]}%"></i></div></div><div class="opponent-score">${p[3]}<small>WINS</small></div></div>`).join('');}
function openGuide(){$('modal').classList.remove('hidden');}function closeGuide(){$('modal').classList.add('hidden');}
$('rerollBtn').addEventListener('click',reroll);
$('buyXpBtn').addEventListener('click',buyXP);
$('startBtn').addEventListener('click',startBattle);
$('nextRoundBtn').addEventListener('click',nextRound);
$('undoBtn').addEventListener('click',()=>{if(state.selected)recallUnit(state.selected);else toast('Select a hero to recall to the bench.');});
$('sellBtn').addEventListener('click',()=>{if(!state.selected){toast('Select a creature to sell.');return;}if(state.phase!=='prep'){toast('Selling is only available during preparation.');return;}const u=state.units.find(v=>v.uid===state.selected)||state.bench.find(v=>v&&v.uid===state.selected);if(!u)return;const hero=template(u.templateId);const refund=hero?hero.cost*(u.star===2?2:1):1;state.units=state.units.filter(v=>v.uid!==u.uid);state.bench=state.bench.map(v=>v&&v.uid===u.uid?null:v);state.gold+=refund;state.selected=null;toast(`${u.name} sold for ${refund} gold.`);renderAll();saveGame();});
$('speedBtn').addEventListener('click',()=>{state.battleSpeed=state.battleSpeed===1?2:state.battleSpeed===2?3:1;$('speedBtn').textContent=`▶ ×${state.battleSpeed}`;$('speedBtn').setAttribute('aria-pressed',String(state.battleSpeed>1));if(state.combatTimer){clearInterval(state.combatTimer);state.combatTimer=setInterval(combatStep,720/state.battleSpeed);}toast(`Battle speed ×${state.battleSpeed}`);saveGame();});
$('lockBtn').addEventListener('click',()=>{if(state.phase!=='prep'){toast('Shop lock is available during preparation.');return;}state.shopLocked=!state.shopLocked;$('lockBtn').setAttribute('aria-pressed',String(state.shopLocked));$('lockBtn').classList.toggle('locked',state.shopLocked);$('lockBtn').innerHTML=state.shopLocked?'◆ <span>LOCKED</span>':'◇ <span>LOCK</span>';toast(state.shopLocked?'Rift market locked':'Rift market unlocked');saveGame();});
$('openShopBtn').addEventListener('click',()=>{$('shop').scrollIntoView({behavior:'smooth',block:'center'});toast(state.shopLocked?'Market locked — offers preserved':'Browse the five available offers');});
$('modeSelect').addEventListener('change',e=>{state.mode=e.target.value;state.prepLimit=state.mode==='quick'?15:state.mode==='endless'?45:30;if(state.phase==='prep'){state.prepTime=Math.min(state.prepTime,state.prepLimit);beginPrepClock();}toast(`${state.mode.toUpperCase()} mode selected`);saveGame();});
$('guideBtn').addEventListener('click',openGuide);$('helpBtn').addEventListener('click',openGuide);$('closeModal').addEventListener('click',closeGuide);$('gotItBtn').addEventListener('click',closeGuide);$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeGuide();});$('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').style.color=state.sound?'#e5bc69':'';toast(state.sound?'Sound enabled':'Sound muted');saveGame();});

const SAVE_KEY='emberfall-riftbound-save-v1';
function serializableState(){return {gold:state.gold,round:state.round,health:state.health,level:state.level,xp:state.xp,xpNeed:state.xpNeed,units:state.units,bench:state.bench,shop:state.shop,phase:state.phase,prepTime:state.prepTime,prepLimit:state.prepLimit,turn:state.turn,streak:state.streak,wins:state.wins,enemySequence:state.enemySequence,sound:state.sound,shopLocked:state.shopLocked,battleSpeed:state.battleSpeed,mode:state.mode};}
function saveGame(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(serializableState()));}catch(e){}}
function loadGame(){try{const raw=localStorage.getItem(SAVE_KEY);if(!raw)return false;const data=JSON.parse(raw);Object.keys(data).forEach(k=>{if(k==='units'||k==='bench'||k==='shop')return;state[k]=data[k];});state.units=(data.units||[]).filter(u=>u.team==='ally');state.bench=(data.bench||[]).map(u=>u||null);if(data.shop)state.shop=data.shop;return true;}catch(e){return false;}}

const restored=loadGame();if(!restored||state.shop.length===0)pickShop();makeOpponents();if(state.phase==='battle'||state.phase==='done')state.phase='prep';state.units.forEach(u=>{u.team='ally';});$('modeSelect').value=state.mode||'normal';state.prepLimit=state.prepLimit||30;if(!state.prepTime||state.phase!=='prep')state.prepTime=state.prepLimit;renderAll();if(restored)toast('Rift progress restored');beginPrepClock();