const HEROES = [
  {id:'briar',name:'Briar Guard',emoji:'🛡️',role:'VANGUARD',trait:'Grove',icon:'❧',cost:1,color:'#8fb579',glow:'#657c46',hp:180,atk:24,range:1,speed:2},
  {id:'moss',name:'Mosskin',emoji:'🍄',role:'WARDEN',trait:'Grove',icon:'❧',cost:1,color:'#a8bc75',glow:'#6f8249',hp:140,atk:19,range:1,speed:2},
  {id:'spark',name:'Cinder Adept',emoji:'🧙',role:'MYSTIC',trait:'Ember',icon:'✹',cost:2,color:'#cf9669',glow:'#8e513b',hp:105,atk:34,range:3,speed:3},
  {id:'rune',name:'Rune Archer',emoji:'🏹',role:'RANGER',trait:'Ember',icon:'✹',cost:2,color:'#d4b879',glow:'#877044',hp:115,atk:29,range:3,speed:2},
  {id:'shade',name:'Shadeblade',emoji:'🗡️',role:'DUELIST',trait:'Umbral',icon:'☾',cost:2,color:'#a694bb',glow:'#65537c',hp:125,atk:36,range:1,speed:2},
  {id:'glade',name:'Glade Seer',emoji:'🦉',role:'MYSTIC',trait:'Grove',icon:'❧',cost:3,color:'#91b2a1',glow:'#4d7864',hp:125,atk:41,range:3,speed:3},
  {id:'ash',name:'Ashen Hound',emoji:'🐺',role:'BEAST',trait:'Ember',icon:'✹',cost:3,color:'#d18e73',glow:'#844b3b',hp:170,atk:32,range:1,speed:2},
  {id:'thorn',name:'Thorn Giant',emoji:'🌿',role:'TITAN',trait:'Grove',icon:'❧',cost:4,color:'#91a86c',glow:'#52653a',hp:290,atk:45,range:1,speed:3},
  {id:'wisp',name:'Moon Wisp',emoji:'🦋',role:'MYSTIC',trait:'Umbral',icon:'☾',cost:3,color:'#8da5cb',glow:'#53698e',hp:100,atk:39,range:3,speed:2},
  {id:'ember',name:'Ember Drake',emoji:'🐉',role:'BEAST',trait:'Ember',icon:'✹',cost:4,color:'#db8d61',glow:'#954e31',hp:220,atk:48,range:2,speed:2}
];
const ENEMIES = [
  {name:'Brambleling',emoji:'🌱',hp:105,atk:16,range:1,color:'#9bb875'},
  {name:'Murkfang',emoji:'🐗',hp:150,atk:22,range:1,color:'#bd866b'},
  {name:'Wisp Warden',emoji:'👻',hp:115,atk:26,range:2,color:'#8da8bd'},
  {name:'Rootstalker',emoji:'🦎',hp:180,atk:28,range:1,color:'#b9a372'},
  {name:'Gloomwing',emoji:'🦇',hp:145,atk:31,range:2,color:'#ae85aa'}
];
const $ = id => document.getElementById(id);
const state = {gold:10,round:1,health:100,level:3,xp:0,xpNeed:4,units:[],bench:[],shop:[],selected:null,phase:'prep',prepTime:30,turn:0,streak:0,wins:0,toastTimer:null,combatTimer:null,prepTimer:null,enemySequence:0,sound:false};
let uid = 1;
const boardEl = $('board');

function template(id){ return HEROES.find(h=>h.id===id); }
function makeUnit(hero,team='ally',star=1){
  return {uid:uid++,templateId:hero.id,name:hero.name,emoji:hero.emoji,role:hero.role,trait:hero.trait,traitIcon:hero.icon,color:hero.color,glow:hero.glow,hp:hero.hp*(star===2?2.05:1),maxHp:hero.hp*(star===2?2.05:1),atk:hero.atk*(star===2?1.65:1),range:hero.range,speed:hero.speed,star,team,x:null,y:null,cd:0,mana:0};
}
function pickShop(){
  const maxCost=Math.min(4,2+Math.floor((state.round-1)/2));
  const pool=HEROES.filter(h=>h.cost<=maxCost);
  state.shop=Array.from({length:5},()=>{let weight=Math.random();let tier=weight<.52?1:weight<.82?2:weight<.96?3:4;let available=pool.filter(h=>h.cost===tier);if(!available.length)available=pool;return available[Math.floor(Math.random()*available.length)];});
}
function renderShop(){
  $('shop').innerHTML=state.shop.map((h,i)=>`<article class="shop-card ${h.sold?'sold':''}" data-shop="${i}" style="--glow:${h.glow}"><div class="shop-top"><span>${h.role}</span><span class="shop-role">${h.trait}</span></div><div class="shop-art" style="--glow:${h.glow}">${h.emoji}</div><h3>${h.name}</h3><div class="shop-bottomline"><span>✦ ${h.cost} GOLD</span><span class="shop-price"><span>◈</span> ${h.cost}</span></div></article>`).join('');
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
  el.innerHTML=`<span class="unit-stars">${stars}</span><span class="unit-emoji">${u.emoji}</span><span class="unit-name">${u.name}</span><span class="health-track"><i style="width:${hp}%"></i></span>`;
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
  renderAll();toast(state.bench.includes(unit)?`${h.name} recruited to the bench.`:`${h.name} joins your squad.`);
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
function reroll(){if(state.phase!=='prep')return;if(state.gold<2){toast('Reroll costs 2 gold.');return;}state.gold-=2;pickShop();renderAll();}
function buyXP(){if(state.phase!=='prep')return;if(state.level>=8){toast('You have reached the maximum level.');return;}if(state.gold<5){toast('You need 5 gold to buy experience.');return;}state.gold-=5;state.xp+=4;while(state.xp>=state.xpNeed&&state.level<8){state.xp-=state.xpNeed;state.level++;state.xpNeed=4+Math.floor((state.level-3)/2)*2;toast(`Level up! Squad capacity is now ${state.level}.`);}renderAll();}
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
    const base=ENEMIES[(i+state.round-1)%ENEMIES.length];const scale=1+(state.round-1)*.12;const e={uid:uid++,name:base.name,emoji:base.emoji,role:'WILD',trait:'Wild',color:base.color,glow:'#794c3f',hp:Math.round(base.hp*scale),maxHp:Math.round(base.hp*scale),atk:Math.round(base.atk*scale),range:base.range,speed:2,star:1,team:'enemy',x:(i*3+1)%8,y:Math.floor(i/4),cd:0,mana:0};
    while(state.units.some(u=>u.x===e.x&&u.y===e.y)){e.x=(e.x+1)%8;}list.push(e);
  }
  if(state.round%5===0){const boss={uid:uid++,name:'Thornheart',emoji:'🌳',role:'ELITE',trait:'Wild',color:'#b8a366',glow:'#635733',hp:650+state.round*45,maxHp:650+state.round*45,atk:58+state.round*4,range:1,speed:3,star:2,team:'enemy',x:3,y:0,cd:0,mana:0};list.push(boss);}
  state.units.push(...list);
}
function startBattle(){
  if(state.phase!=='prep')return;
  if(!state.units.some(u=>u.team==='ally')){toast('Recruit at least one hero before battle.');return;}
  clearInterval(state.prepTimer);state.phase='battle';state.selected=null;state.turn=0;state.units.filter(u=>u.team==='ally').forEach(u=>{u.hp=u.maxHp;u.cd=0;u.mana=0;});spawnEnemies();
  log(`The creatures emerge from the mist. Your squad moves to engage.`);renderAll();state.combatTimer=setInterval(combatStep,720);
}
function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}
function combatStep(){
  if(state.phase!=='battle')return;state.turn++;
  const alive=state.units.filter(u=>u.hp>0);
  const allies=alive.filter(u=>u.team==='ally'),enemies=alive.filter(u=>u.team==='enemy');
  if(!enemies.length){finishBattle(true);return;}if(!allies.length){finishBattle(false);return;}
  const actions=[];
  alive.forEach(u=>{
    const targets=u.team==='ally'?enemies:allies;if(!targets.length)return;
    let target=targets.sort((a,b)=>distance(u,a)-distance(u,b))[0];
    if(distance(u,target)<=u.range){u.cd--;if(u.cd<=0){let damage=u.atk*(u.star===2?1:1);const same=state.units.filter(v=>v.hp>0&&v.team===u.team&&v.trait===u.trait).length;if(u.team==='ally'&&same>=2)damage*=1.12;target.hp-=damage;u.cd=u.speed;u.mana=Math.min(100,(u.mana||0)+35);actions.push(`${u.name} strikes ${target.name} for ${Math.round(damage)}.`);}}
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
  renderAll();
}
function nextRound(){if(state.phase!=='done')return;if(state.health<=0){state.health=100;state.round=1;state.gold=10;state.level=3;state.xp=0;state.xpNeed=4;state.units=[];state.bench=[];state.wins=0;state.streak=0;pickShop();toast('A new journey begins. Build a stronger squad!');}else state.round++;
  state.phase='prep';state.prepTime=30;state.units.forEach(u=>{u.hp=u.maxHp;});pickShop();$('bannerTitle').style.color='';renderAll();beginPrepClock();
}
function beginPrepClock(){clearInterval(state.prepTimer);state.prepTimer=setInterval(()=>{if(state.phase!=='prep'){clearInterval(state.prepTimer);return;}state.prepTime--;renderAll();if(state.prepTime<=0){clearInterval(state.prepTimer);startBattle();}},1000);}
function log(text){$('logText').textContent=text;}
function toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>t.classList.remove('show'),2100);}
function makeOpponents(){const people=[['Mosskin','♟','LV. 4','12'],['Ash Warden','♜','LV. 3','8'],['Thornling','♟','LV. 2','3']];$('opponents').innerHTML=people.map((p,i)=>`<div class="opponent-card ${i===0?'active':''}"><div class="opponent-avatar">${p[1]}</div><div class="opponent-info"><b>${p[0]}</b><small>${i===0?'UP NEXT · WILD':`ROUND ${i+2} · WILD`}</small><div class="opponent-health"><i style="width:${[92,83,74][i]}%"></i></div></div><div class="opponent-score">${p[3]}<small>WINS</small></div></div>`).join('');}
function openGuide(){$('modal').classList.remove('hidden');}function closeGuide(){$('modal').classList.add('hidden');}
$('rerollBtn').addEventListener('click',reroll);$('buyXpBtn').addEventListener('click',buyXP);$('startBtn').addEventListener('click',startBattle);$('nextRoundBtn').addEventListener('click',nextRound);$('undoBtn').addEventListener('click',()=>{if(state.selected)recallUnit(state.selected);else toast('Select a hero to recall to the bench.');});$('guideBtn').addEventListener('click',openGuide);$('helpBtn').addEventListener('click',openGuide);$('closeModal').addEventListener('click',closeGuide);$('gotItBtn').addEventListener('click',closeGuide);$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeGuide();});$('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').style.color=state.sound?'#e5bc69':'';toast(state.sound?'Sound enabled':'Sound muted');});
pickShop();makeOpponents();renderAll();beginPrepClock();