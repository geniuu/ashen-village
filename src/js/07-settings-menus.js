/* ===== 設定與音效 ===== */
const SET=Object.assign({joy:'any',atkSide:'right',dof:1,bloom:1,fx:1,bright:100,names:1,shake:1,master:70,sfx:80,music:50},(()=>{try{return JSON.parse(localStorage.getItem('arpg-settings')||'{}')}catch(e){return{}}})());
if(SET.hfps===undefined)SET.hfps=matchMedia('(pointer:coarse)').matches?0:1;if(SET.d25===undefined)SET.d25=1;if(SET.hd2d===undefined)SET.hd2d=1;if(SET.ultStop===undefined)SET.ultStop=1;if(SET.lite===undefined)SET.lite=matchMedia('(pointer:coarse)').matches?1:0;
if(matchMedia('(pointer:coarse)').matches&&!SET.pv){SET.dof=0;SET.bloom=0;SET.pv=1;try{localStorage.setItem('arpg-settings',JSON.stringify(SET))}catch(e){}}
function saveSet(){try{localStorage.setItem('arpg-settings',JSON.stringify(SET))}catch(e){}applySet()}
function applySet(){const $=id=>document.getElementById(id),b=SET.bright/100;document.body.classList.toggle('hudlite',!!SET.lite);$('fxBlur').style.display=SET.dof?'':'none';$('fxBloom').style.display=SET.bloom?'':'none';if(typeof hdApply==='function')setTimeout(hdApply,0);for(const id of['grade','shafts','vig'])$(id).style.display=SET.fx?'':'none';
  cvs.style.filter=b===1?'':'brightness('+b+')';$('fxBlur').style.filter=b===1?'':'blur(2.4px) saturate(1.08) brightness('+b+')';labelsEl.style.display=SET.names?'':'none';document.querySelector('.pad').classList.toggle('left',SET.atkSide==='left')}
let AC=null,NB=null;
function sfx(type){const v=SET.master/100*SET.sfx/100*.32;if(v<=0)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*.5;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended')AC.resume()}catch(e){return}
  const t=AC.currentTime;const tone=(f,f2,d,wave,vol,dl)=>{dl=dl||0;const o=AC.createOscillator(),g=AC.createGain();o.type=wave||'square';o.frequency.setValueAtTime(f,t+dl);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dl+d);g.gain.setValueAtTime(v*(vol||1),t+dl);g.gain.exponentialRampToValueAtTime(.0001,t+dl+d);o.connect(g).connect(AC.destination);o.start(t+dl);o.stop(t+dl+d+.03)};
  const noise=(d,f1,f2,vol)=>{const s=AC.createBufferSource(),bp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(f1,t);bp.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v*(vol||1),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(bp).connect(g).connect(AC.destination);s.start(t);s.stop(t+d+.02)};
  ({swing:()=>noise(.14,900,3800,1.1),hit:()=>{tone(260,90,.1,'square',.7);noise(.06,2000,800,.8)},kill:()=>{tone(520,1040,.12,'triangle',.7);tone(780,1560,.12,'triangle',.5,.06)},
    hurt:()=>tone(180,60,.2,'sawtooth',.6),heal:()=>[523,659,784,1047].forEach((f,i)=>tone(f,0,.18,'sine',.6,i*.07)),level:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,0,.22,'triangle',.6,i*.08)),
    spin:()=>{noise(.38,600,4000,1.2);tone(330,660,.3,'triangle',.3)},dash:()=>noise(.2,300,2500,1),talk:()=>tone(740,0,.05,'square',.35),dig:()=>{noise(.3,300,180,.6);tone(120,90,.25,'sine',.4)},throw:()=>{noise(.16,600,2400,.8);tone(500,900,.1,'triangle',.3)},splat:()=>{noise(.18,500,150,1);tone(140,60,.14,'sine',.6)},warn:()=>{tone(880,0,.09,'square',.45);tone(1175,0,.13,'square',.5,.12)},
    warnBig:()=>{tone(380,920,.34,'sawtooth',.45);tone(380,920,.34,'sawtooth',.45,.36);noise(.7,240,70,.7)},
    judge:()=>{tone(98,0,1.3,'triangle',.8);[196,147,110].forEach((f,i)=>tone(f,0,.9,'sine',.6,i*.28));noise(1,400,60,.5)},
    ultStart:()=>{[523,784,1047,1568].forEach((f,i)=>tone(f,0,.35,'sine',.35,i*.04));noise(.35,3000,8000,.4)},
    ult_me:()=>{noise(.9,250,1800,.9);[392,523,659,784,1047].forEach((f,i)=>tone(f,f*1.01,.4,'sine',.5,.1+i*.07));tone(130,65,.8,'triangle',.6)},
    ult_tian:()=>{tone(110,38,.55,'sawtooth',.9);noise(.55,1400,90,1.3);[262,330,392,523].forEach((f,i)=>tone(f,0,.25,'square',.35,.15+i*.06))},
    ult_shui:()=>{tone(500,1500,.45,'sine',.6);tone(700,1900,.45,'sine',.45,.1);noise(.7,2400,500,.7);[659,784,988].forEach((f,i)=>tone(f,0,.3,'triangle',.4,.35+i*.08))},
    ult_song:()=>{[659,784,988,1319,988,1319].forEach((f,i)=>tone(f,0,.16,'triangle',.5,i*.07));noise(.3,4000,9000,.4)},
    ult_yang:()=>{tone(220,880,.5,'sawtooth',.55);noise(.6,600,3200,1);tone(165,55,.6,'square',.6,.4)},
    ult_yun:()=>{[1047,1319,1568,2093].forEach((f,i)=>tone(f,f*.98,.5,'sine',.4,i*.09));tone(262,0,.9,'sine',.35)},
    ult_aya:()=>{noise(.25,5000,1200,1);noise(.25,5000,1200,1);[880,1175].forEach((f,i)=>tone(f,f/2,.2,'square',.45,.18+i*.12));tone(440,1760,.3,'sawtooth',.35,.45)},
    ult_ayu:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,0,.5,'sine',.45,i*.12));tone(1568,2093,.6,'triangle',.3,.5)},
    ult_hui:()=>{tone(150,600,.4,'sawtooth',.5);noise(.8,900,200,1);[294,370,440].forEach((f,i)=>tone(f,0,.4,'square',.35,.35+i*.05))},
    ui:()=>tone(1046,0,.04,'triangle',.4),err:()=>tone(150,0,.14,'square',.5)}[type]||(()=>{}))()}

/* ===== 選單框架：MENUS 定義每個視窗的標題／分頁／繪製函式，openMenu／renderMenu 負責開啟與重繪 ===== */
const menuEl=document.getElementById('menu'),mT=document.getElementById('mT'),mTabs=document.getElementById('mTabs'),mB=document.getElementById('mB');
let menuOpen=null,menuTab=0,tmp={str:0,vit:0,int:0,agi:0};
const MENUS={achv:{title:'旅人凱爾的冒險手札',tabs:['成就','統計'],r:[rAch,rStatsAll]},save:{title:'帳號與存檔',tabs:['儲存紀錄'],r:[]},set:{title:'設定',tabs:['操作','畫面','音效','其他'],r:[rCtl,rVid,rAud,rEtc]},floor:{title:'地城入口',tabs:['選擇樓層'],r:[rFloor]},altar:{title:'英雄祭壇',tabs:['召喚英雄'],r:[rAltar]},shop:{title:'商人老莫的收購站',tabs:['賣裝備','賣素材'],r:[rSellEq,rSellMat]}};
/* ===== 英雄祭壇 ===== */
let altarMsg='',altarLast=null;const ROLEN={atk:'近戰',heal:'治療',range:'遠程',mana:'補魔',magic:'魔法'};
function rAltar(){const left=ROSTER.filter(r=>!pl.owned.includes(r));
  return `<div class="cur"><small>持有金幣</small><b>${pl.gold.toLocaleString()} G</b><span>${altarMsg||'祭壇低語：「獻上 '+gachaCost().toLocaleString()+' 金幣，召喚一位英雄。」'}</span></div>`+
  (altarLast?`<div class="gres"><img src="${ALLY_SRC[altarLast][2]}" alt=""><div><small>召喚成功</small><b>${ALLY_DEF[altarLast].name}</b><span>${ALLY_DEF[altarLast].tank?'坦克':ROLEN[ALLY_DEF[altarLast].role]}・技能「${ALLY_DEF[altarLast].skill}」</span></div></div>`:'')+
  `<div class="gbtn"><button data-act="gacha" ${left.length&&pl.gold>=gachaCost()?'':'disabled'}>${left.length?'召喚英雄（'+gachaCost().toLocaleString()+' G）':'所有英雄都已召喚'}</button><small>${left.length?'還有 '+left.length+' 位英雄沒召喚，不會抽到重複的':'已集齊全部英雄'}${left.length?'・下一次 '+gachaCost().toLocaleString()+' G，之後每次漲價':''}${left.length&&pl.gold<gachaCost()?'・金幣不足':''}</small></div>`+
  `<div class="gall">`+ROSTER.map(id=>pl.owned.includes(id)?`<div class="gc on"><img src="${ALLY_SRC[id][2]}" alt=""><b>${ALLY_DEF[id].name}</b><small>${pl.party.includes(id)?'出戰中':'休憩所'}</small></div>`:`<div class="gc"><i>？</i><b>？？？</b><small>未召喚</small></div>`).join('')+`</div>`}
const GACHA_COST=[500,1000,2000,3000,4000,5000,6000,7000];function gachaCost(){return GACHA_COST[Math.min(GACHA_COST.length-1,pl.owned.length)]}
function doGacha(){const left=ROSTER.filter(r=>!pl.owned.includes(r));if(!left.length||pl.gold<gachaCost())return;pl.gold-=gachaCost();const id=left[Math.random()*left.length|0];pl.owned.push(id);altarLast=id;
  const slot=pl.party.indexOf(null);if(slot>=0){pl.party[slot]=id;syncParty();setTimeout(()=>{const a=allies.find(q=>q.id===id);if(a){a.x=pl.x-24;a.y=pl.y+14}},20);altarMsg=ALLY_DEF[id].name+' 回應了召喚，加入隊伍！'}else altarMsg=ALLY_DEF[id].name+' 回應了召喚！隊伍已滿，先到英雄休憩所休息。';
  sfx('level');logLoot(`英雄祭壇召喚：<b style="color:#d8a0ff">${ALLY_DEF[id].name}</b>`);ahudC._k='';burst(RX(42)*F,240*F,['#b060ff','#f0d0ff','#ffffff'],30,110)}
/* ===== 英雄休憩所 ===== */
const RESTERS=[],REST={x0:52,x1:192,y0:604,y1:650};
function updateRest(dt){if(scene!=='village')return;const want=pl.owned.filter(id=>!pl.party.includes(id)&&ALLY_C[id]);
  for(let i=RESTERS.length-1;i>=0;i--)if(!want.includes(RESTERS[i].id))RESTERS.splice(i,1);
  const rp=()=>[RX(REST.x0+Math.random()*(REST.x1-REST.x0))*F,(REST.y0+Math.random()*(REST.y1-REST.y0))*F];
  for(const id of want)if(!RESTERS.find(r=>r.id===id)){const[x,y]=rp();RESTERS.push({id,name:ALLY_DEF[id].name,custom:ALLY_C[id],x,y,dir:'down',moving:false,walk:0,t:Math.random()*3,tx:x,ty:y,blinkT:2+Math.random()*3})}
  trnUpdate(dt);
  for(const r of RESTERS){r.t-=dt;r.blinkT-=dt;if(r.blinkT<0)r.blinkT=2+Math.random()*3;if(trnRester(r,dt))continue;
    if(r.moving){const dx=r.tx-r.x,dy=r.ty-r.y,d=Math.hypot(dx,dy);if(d<3){r.moving=false;r.t=1.5+Math.random()*3.5;r.dir='down'}else{const sp=36*dt;r.x+=dx/d*sp;r.y+=dy/d*sp;r.walk+=dt;r.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}}
    else if(r.t<=0){[r.tx,r.ty]=rp();r.moving=true}}}
/* ===== 商人收購 ===== */
let shopMsg='';
const itemVal=id=>{const it=ITEMS[id];if(!it)return 0;const w={atk:6,int:6,str:8,vit:8,agi:8,def:8,mp:2};let v=0;for(const k in w)if(it[k])v+=it[k]*w[k];return Math.max(20,Math.round(v*4))};
const matVal=n=>{const t=matTier(n),b=BOSSSET.has(n);return b?[0,150,600,1500,4000][t]:[0,5,25,80,250][t]};
function sellGold(g,what){pl.gold+=g;STA.goldTotal+=g;sfx('level');shopMsg=`賣出 ${what}，獲得 ${g.toLocaleString()} G`;0;ahudC._k=''}
function shopHead(){return `<div class="cur"><small>持有金幣</small><b>${pl.gold.toLocaleString()} G</b><span>${shopMsg||'老莫：「什麼都收，價錢公道！」'}</span></div>`}
function rSellEq(){const eqd=new Set(Object.values(pl.eq).filter(Boolean)),L=pl.bag.filter(id=>ITEMS[id]&&!eqd.has(id)&&allyUsing(id)<0).sort((a,b)=>itemVal(b)-itemVal(a));
  return shopHead()+`<p class="lead">裝備中的物品不能賣，要先到「角色 → 裝備」卸下。賣掉的裝備之後還能從魔王寶箱再打到。</p><div class="sell">`+(L.length?L.map(id=>{const it=ITEMS[id];return `<div class="sr"><div class="i"><b>${itemTag(id)}</b><small>${SLOTN[it.slot]}・${itemBonus(it)}</small></div><span class="pr">${itemVal(id).toLocaleString()} G</span><button data-act="selleq" data-v="${id}">賣出</button></div>`}).join(''):'<p class="hint2">沒有可以賣的裝備</p>')+`</div>`}
function rSellMat(){const L=Object.entries(pl.mats).filter(([,c])=>c>0).sort((a,b)=>matVal(b[0])-matVal(a[0]));const tot=L.reduce((s,[n,c])=>s+matVal(n)*c,0);
  return shopHead()+`<div class="sellall"><span>全部素材共可賣 <b>${tot.toLocaleString()} G</b></span><button data-act="sellmatall" ${L.length?'':'disabled'}>全部賣出</button></div><div class="sell">`+(L.length?L.map(([n,c])=>`<div class="sr"><div class="i"><b class="mt g${matTier(n)}" style="color:${matCol(n)}">${micImg(n)}${matN(n)}</b><small>持有 ${c}・單價 ${matVal(n)} G</small></div><button data-act="sellmat" data-v="${n}">賣 1 個</button><button data-act="sellmatn" data-v="${n}">全賣 ${(matVal(n)*c).toLocaleString()} G</button></div>`).join(''):'<p class="hint2">沒有素材可以賣</p>')+`</div>`}
function openMenu(k,t){if(talk)return;menuOpen=k;menuTab=t||0;tmp={str:0,vit:0,int:0,agi:0};pad.x=pad.y=0;for(const d in K2)K2[d]=false;if(k==='party'){try{pSel=null;pMsg=''}catch(_){}}menuEl.hidden=false;menuEl.dataset.k=k;sfx('ui');renderMenu();if(HELP[k])setTimeout(()=>{if(menuOpen===k)showHelp(k)},200)}
function closeMenu(){menuOpen=null;renderMenu.k=null;menuEl.hidden=true;sfx('ui');const h=document.getElementById('helpTip');if(h)h.hidden=true}
function renderMenu(){const M=MENUS[menuOpen];if(!M)return;if(menuOpen==='shop')shopTab=menuTab;mT.textContent=M.title;mTabs.innerHTML=M.tabs.map((t,i)=>`<button role="tab" aria-selected="${i===menuTab}" data-act="tab" data-v="${i}">${t}</button>`).join('');mTabs.hidden=M.tabs.length<2;const rk=menuOpen+'|'+menuTab,same=rk===renderMenu.k,keep=same?[mB.scrollTop,[...mB.querySelectorAll('*')].filter(el=>el.scrollTop>0).map(el=>[el.className,el.scrollTop])]:null;renderMenu.k=rk;mB.innerHTML=M.r[menuTab]();
  /* 同一個視窗、同一分頁重新整理（例如強化、購買後）時保留捲動位置，不跳回頂端 */
  if(keep){mB.scrollTop=keep[0];for(const[c,t]of keep[1]){const el=c&&mB.querySelector('.'+String(c).trim().split(/\s+/).join('.'));if(el)el.scrollTop=t}}else mB.scrollTop=0}
const sgn=v=>v>0?'+'+v:String(v);
function itemBonus(it){return['atk','def','str','vit','int','agi','mp'].filter(k=>it[k]).map(k=>({atk:'攻擊',def:'防禦',mp:'MP 上限'}[k]||STATN[k])+' '+sgn(it[k])).join('、')}
function rStats(){const t=totals(),eqB=k=>t[k]-pl.base[k],left=pl.pts-Object.values(tmp).reduce((a,b)=>a+b,0);
  const pv={...t};for(const k in tmp)pv[k]+=tmp[k];const now=derive(t),nx=derive(pv);
  const row=k=>`<div class="srow"><div><b>${STATN[k]}</b><small>${STATD[k]}</small></div><div class="sv"><span>${pl.base[k]+tmp[k]}</span>${eqB(k)?`<em>${sgn(eqB(k))}</em>`:''}</div><div class="pm"><button data-act="st-" data-v="${k}" ${tmp[k]?'':'disabled'} aria-label="減少${STATN[k]}">−</button><button data-act="st+" data-v="${k}" ${left>0?'':'disabled'} aria-label="增加${STATN[k]}">＋</button></div></div>`;
  const dv=(l,a,b)=>`<div><small>${l}</small><b>${a}${b!==a?` <i>→ ${b}</i>`:''}</b></div>`;
  const row2=k=>`<div class="sc2"><div class="t"><b>${STATN[k]}</b><span class="sv"><span>${pl.base[k]+tmp[k]}</span>${eqB(k)?`<em>${sgn(eqB(k))}</em>`:''}</span></div><small>${STATD[k]}</small><div class="pm"><button data-act="st-" data-v="${k}" ${tmp[k]?'':'disabled'} aria-label="減少${STATN[k]}">−</button><button data-act="st+" data-v="${k}" ${left>0?'':'disabled'} aria-label="增加${STATN[k]}">＋</button></div></div>`;
  return `<div class="sthead"><span>阿祥　Lv ${pl.lv}</span><span>可分配點數 <strong class="big">${left}</strong></span><small>升級時獲得 3 點</small></div><div class="sgrid">${['str','vit','int','agi'].map(row2).join('')}</div>
   <div class="derive d3">${dv('生命上限',now.max,nx.max)}${dv('魔力上限',now.maxMp,nx.maxMp)}${(()=>{/* 帶上場的寵物加成直接算進顯示的數值，並標示 🐾 */const P=k=>typeof petOwn==='function'?petOwn(k):0,pa=P('atk'),pd=P('def'),ps=P('spd'),m=(v,f)=>f?Math.round(v*(1+f)):v,tg=(f,t)=>f?` <u class="petb">🐾${t||'+'+Math.round(f*100)+'%'}</u>`:'';return `${dv('攻擊力',m(now.atk,pa),m(nx.atk,pa)).replace('</b>',tg(pa)+'</b>')}${dv('魔法攻擊',m(now.matk,pa),m(nx.matk,pa)).replace('</b>',tg(pa)+'</b>')}${dv('防禦力',now.def,nx.def).replace('</b>',tg(pd,'受傷 -'+Math.round(pd*100)+'%')+'</b>')}${dv('移動速度',m(now.spd,ps),m(nx.spd,ps)).replace('</b>',tg(ps)+'</b>')}`})()}</div>
   <div class="acts"><button class="pri" data-act="stok" ${left===pl.pts?'disabled':''}>確認分配</button><button data-act="streset" ${left===pl.pts?'disabled':''}>重置</button></div>`}
function deriveWith(sl,id){const o=pl.eq[sl];pl.eq[sl]=id;const d=derive(totals());pl.eq[sl]=o;return d}
const inTown=()=>scene==='village'&&pl.x<RX(540)*F;
const SKSH={ayu:['坦克','單體重擊＋暈眩，挑釁敵人改打自己','全隊受到的傷害降低','騎野豬衝撞全畫面敵人並暈眩'],hui:['治療','替血量最低的隊友補血','甩出倒鉤刀刃範圍砍擊','全畫面黑暗攻擊'],aya:['遠程','弓箭兩連射','全隊移動速度提升','對單體連續爆射五箭'],yun:['治療','優先替阿祥補血','全隊攻擊力提升','全隊大量回血'],
 yang:['近戰','重擊並讓敵人智力下降','拖鞋啪啪單體攻擊','魔性笑聲全畫面攻擊'],song:['補魔','替魔力最低的隊友補魔','全隊回復魔力','全畫面自爆大傷害'],shui:['水魔法','水球砸擊敵人','替隊友提升防禦','24 發屎彈隨機轟炸'],tian:['火魔法','菸頭火攻並讓敵人燃燒','身邊撒滿菸頭火焰攻擊','連丟 8 瓶火煙瓶範圍燃燒']};
/* ===== 存檔資料：snap() 打包進度、applySnap() 還原進度（雲端存檔使用） ===== */
function snap(){return{v:1,dg:dgSnap(),at:Date.now(),lv:pl.lv,exp:pl.exp,gold:pl.gold,base:pl.base,pts:pl.pts,eq:pl.eq,bag:pl.bag,slot:pl.slot,kills:pl.kills,mats:pl.mats,party:pl.party,owned:pl.owned,alv:ALLY_LV,c1:cleared,c2:cleared2,c3:cleared3,c4:cleared4,sta:STA,bless:pl.bless,time:Math.floor(time)}}
function applySnap(d){if(!d||typeof d.lv!=='number')throw new Error('bad');pl.lv=d.lv;pl.exp=d.exp||0;pl.gold=d.gold||0;Object.assign(pl.base,d.base||{});pl.pts=d.pts||0;pl.bless=d.bless&&typeof d.bless.lv==='number'?{lv:d.bless.lv,exp:d.bless.exp||0}:{lv:0,exp:0};
  pl.eq={weapon:null,armor:null,acc:null};(d.bag||[]).concat(Object.values(d.eq||{})).forEach(itemAlias);for(const[k,v]of Object.entries(d.eq||{}))if(!v||ITEMS[v])pl.eq[k]=v;pl.bag=(d.bag||[]).filter(id=>ITEMS[id]);for(const id of Object.values(pl.eq))if(id&&!pl.bag.includes(id))pl.bag.push(id);
  pl.slot=(d.slot||['nose',null]).map(x=>x&&SKILLS[x]?x:null);pl.kills=d.kills||0;pl.mats=migMats(d.mats);
  pl.owned=Array.isArray(d.owned)?d.owned.filter(x=>ALLY_DEF[x]):ROSTER.slice();pl.party=(d.party||[null,null,null]).map(x=>x&&ALLY_DEF[x]&&pl.owned.includes(x)?x:null);for(const k in d.alv||{})if(ALLY_LV[k])ALLY_LV[k]=d.alv[k];
  for(const k of Object.keys(cleared))delete cleared[k];Object.assign(cleared,d.c1||{});for(const k of Object.keys(cleared2))delete cleared2[k];Object.assign(cleared2,d.c2||{});for(const k of Object.keys(cleared3))delete cleared3[k];Object.assign(cleared3,d.c3||{});for(const k of Object.keys(cleared4))delete cleared4[k];Object.assign(cleared4,d.c4||{});
  delete STA.achSeen;Object.assign(STA,d.sta||{});eqMigrate();setTimeout(()=>{try{applyOutfit()}catch(_){}},0);if(d.time)time=d.time;for(const k of Object.keys(DGS))delete DGS[k];
  recalc(true);syncParty();for(const a of allies){a.ko=0;allyStats(a,true)}updateSkillBtns();ahudC._k='';if(scene!=='village')exitDungeon(false);else placeParty()}
/* ===== 設定選單 UI 元件與各分頁（操作／畫面／音效／其他） ===== */
const tg=(k,l,d)=>`<label class="tg"><span><b>${l}</b>${d?`<small>${d}</small>`:''}</span><input type="checkbox" data-set="${k}" ${SET[k]?'checked':''}></label>`;
const sl=(k,l,mn,mx,d,dis)=>`<label class="sl"><span><b>${l}</b><output>${SET[k]}</output>${d?`<small>${d}</small>`:''}</span><input type="range" min="${mn}" max="${mx}" value="${SET[k]}" data-set="${k}" ${dis?'disabled':''}></label>`;
const seg=(k,l,opts)=>`<div class="seg"><b>${l}</b><div>${opts.map(([v,t])=>`<button data-act="set" data-v="${k}:${v}" aria-pressed="${SET[k]===v}">${t}</button>`).join('')}</div></div>`;
function rCtl(){return seg('joy','搖桿位置',[['any','畫面任意處'],['left','只在左半邊']])+seg('atkSide','攻擊鍵位置',[['right','右下'],['left','左下']])+
  `<h4>鍵盤</h4><table class="keys2"><tr><td>移動</td><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 或方向鍵</td></tr><tr><td>攻擊／交談</td><td><kbd>J</kbd> 或 <kbd>空白</kbd></td></tr><tr><td>技能 1／技能 2</td><td>按住 <kbd>K</kbd>／<kbd>L</kbd> 蓄力，放開施放</td></tr><tr><td>必殺（Lv60）</td><td><kbd>U</kbd></td></tr><tr><td>隊友 1／2／3 必殺</td><td><kbd>I</kbd>／<kbd>O</kbd>／<kbd>P</kbd>（隊友欄切成「手動」時）</td></tr><tr><td>角色／背包／裝備／技能／隊伍／寵物</td><td><kbd>C</kbd>／<kbd>B</kbd>／<kbd>E</kbd>／<kbd>H</kbd>／<kbd>G</kbd>／<kbd>Y</kbd></td></tr><tr><td>聊天</td><td><kbd>Enter</kbd></td></tr><tr><td>設定／關閉選單</td><td><kbd>Esc</kbd></td></tr></table>`}
function rVid(){return tg('ultStop','必殺技停格','必殺技立繪演出時戰鬥暫停約 1 秒，演完再繼續')+tg('hd2d','HD-2D 畫面','鏡頭往後傾斜的立體透視、遠近景深模糊、燈火泛光（關閉＝經典 2D）')+tg('d25','2.5D 立體效果','建築和樹會投出隨時間變化的影子、跟著鏡頭微微透視；走到後面會顯示人物輪廓')+tg('lite','精簡戰鬥畫面','少用的按鈕收進「☰」、隊友只顯示血條、聊天預設收成一行')+tg('hfps','流暢 60fps','關閉＝省電 30fps，手機比較不會發熱、也比較省電')+tg('dof','景深模糊（經典 2D）','畫面上下兩端的移軸模糊；HD-2D 開啟時由 HD-2D 處理')+tg('bloom','泛光（經典 2D）','燈火與亮處的柔光；HD-2D 開啟時由 HD-2D 處理')+tg('fx','光束與暗角','斜向光束、色調與四角暗角')+sl('bright','畫面亮度',70,140,'100 為預設')+tg('names','顯示名牌','角色頭上與腳下的名字')+tg('shake','畫面震動','受傷與命中時')}
function rAud(){return sl('master','主音量',0,100)+sl('sfx','音效',0,100,'揮劍、命中、技能、升級')+sl('music','音樂',0,100,'村莊與地下城的背景音樂')+`<div class="acts"><button data-act="test">試聽音效</button></div>`}
function rEtc(){return `<div class="list"><button data-act="tutorial"><b>遊戲說明</b><small>操作方式與遊玩方向</small></button>${document.getElementById('fs').hidden?'':`<button data-act="fs"><b>全螢幕</b><small>切換全螢幕顯示</small></button>`}</div>`}
mTabs.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){menuTab=+b.dataset.v;sfx('ui');renderMenu()}});
/* 素質長按連續加點（v15.2）：按住 0.35 秒後開始連加，越按越快；放開就停。長按過的那次不再算一次點擊 */
const ST_HOLD={t:0,iv:0,a:'',v:'',n:0,fired:false};
function stStep(){const left=pl.pts-Object.values(tmp).reduce((x,y)=>x+y,0);if(ST_HOLD.a==='st+'&&left>0)tmp[ST_HOLD.v]++;else if(ST_HOLD.a==='st-'&&tmp[ST_HOLD.v]>0)tmp[ST_HOLD.v]--;else{stHoldEnd();return}ST_HOLD.n++;ST_HOLD.fired=true;renderMenu();if(ST_HOLD.n%3===0)sfx('ui');clearTimeout(ST_HOLD.iv);ST_HOLD.iv=setTimeout(stStep,Math.max(25,90-ST_HOLD.n*4))}
function stHoldEnd(){clearTimeout(ST_HOLD.t);clearTimeout(ST_HOLD.iv);ST_HOLD.t=ST_HOLD.iv=0}
mB.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-act="st+"],button[data-act="st-"]');if(!b||b.disabled)return;stHoldEnd();Object.assign(ST_HOLD,{a:b.dataset.act,v:b.dataset.v,n:0,fired:false});ST_HOLD.t=setTimeout(stStep,350)});
for(const ev of['pointerup','pointercancel','blur'])addEventListener(ev,stHoldEnd);
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.v;
  if((a==='st+'||a==='st-')&&ST_HOLD.fired){ST_HOLD.fired=false;return}if(a==='st+'){tmp[v]++}else if(a==='st-'){tmp[v]--}else if(a==='streset'){tmp={str:0,vit:0,int:0,agi:0}}
  else if(a==='stok'){for(const k in tmp){pl.base[k]+=tmp[k];pl.pts-=tmp[k]}tmp={str:0,vit:0,int:0,agi:0};recalc(false);sfx('level');heroEmote()}
  else if(a==='gacha'){doGacha()}
  else if(a==='selleq'){const id=v,i=pl.bag.indexOf(id);if(i>=0&&!Object.values(pl.eq).includes(id)&&allyUsing(id)<0){pl.bag.splice(i,1);sellGold(itemVal(id),ITEMS[id].name)}}
  else if(a==='sellmat'){if(pl.mats[v]>0){pl.mats[v]--;if(!pl.mats[v])delete pl.mats[v];sellGold(matVal(v),v+' ×1')}}
  else if(a==='sellmatn'){const c=pl.mats[v]||0;if(c){delete pl.mats[v];sellGold(matVal(v)*c,v+' ×'+c)}}
  else if(a==='sellmatall'){let g=0,n=0;for(const[k,c]of Object.entries(pl.mats)){g+=matVal(k)*c;n+=c}if(n){pl.mats={};sellGold(g,'全部素材 '+n+' 個')}}
  else if(a==='floor'){const[c,f]=v.split('-').map(Number);closeMenu();enterDungeon(f,c)}else if(a==='floorch'){floorCh=+v}
  else if(a==='claim'){claimAch(v)}else if(a==='claimall'){for(const r of achRows())if(r.done&&!r.claimed)claimAch(r.key)}
  else if(a==='set'){const[k,val]=v.split(':');SET[k]=val;saveSet()}
  else if(a==='test'){sfx('swing');setTimeout(()=>sfx('hit'),180);setTimeout(()=>sfx('level'),420);return}
  else if(a==='fs'){document.getElementById('fs').click();return}
  sfx('ui');renderMenu()});
mB.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!el.dataset.set)return;const k=el.dataset.set;SET[k]=el.type==='checkbox'?(el.checked?1:0):+el.value;const o=el.parentElement.querySelector('output');if(o)o.textContent=SET[k];saveSet()});
document.getElementById('mX').addEventListener('click',closeMenu);
menuEl.addEventListener('pointerdown',e=>{if(e.target===menuEl)closeMenu()});
for(const[id,k]of[['bBag','bag'],['bEq','gear'],['bSk','skill'],['bChar','char'],['bParty','party'],['bSave','save'],['bSet','set'],['bAuto','auto']])document.getElementById(id).addEventListener('click',()=>menuOpen===k?closeMenu():openMenu(k));
const sk1=document.getElementById('sk1'),sk2=document.getElementById('sk2');
function updateSkillBtns(){sk1.textContent=pl.slot[0]?SKILLS[pl.slot[0]].name:'—';sk2.textContent=pl.slot[1]?SKILLS[pl.slot[1]].name:'—';sk1.hidden=!pl.slot[0]||pl.lv<5;sk2.hidden=!pl.slot[1]}
updateSkillBtns();
sk1.addEventListener('pointerdown',e=>{startCharge(0);e.preventDefault()});for(const ev of['pointerup','pointercancel','pointerleave'])sk1.addEventListener(ev,()=>releaseCharge(0));sk2.addEventListener('pointerdown',e=>{startCharge(1);e.preventDefault()});for(const ev of['pointerup','pointercancel','pointerleave'])sk2.addEventListener(ev,()=>releaseCharge(1));
addEventListener('keydown',e=>{if(netBlk())return;
  const cc=codeOf(e);if(cc==='Escape'){menuOpen?closeMenu():openMenu('set');e.preventDefault();return}
  if(cc==='KeyC'){menuOpen==='char'?closeMenu():openMenu('char');return}if(cc==='KeyB'){menuOpen==='bag'?closeMenu():openMenu('bag');return}if(cc==='KeyR'&&!e.repeat){toggleAutoAtk();return}if(e.code==='KeyG'){menuOpen==='party'?closeMenu():openMenu('party');return}if(cc==='KeyE'){menuOpen==='gear'?closeMenu():openMenu('gear');return}if(cc==='KeyH'){menuOpen==='skill'?closeMenu():openMenu('skill');return}
  if(menuOpen)return;if(cc==='KeyK'&&!e.repeat)startCharge(0);if(cc==='KeyL'&&!e.repeat)startCharge(1)});
addEventListener('keyup',e=>{const cc=codeOf(e);if(cc==='KeyK')releaseCharge(0);if(cc==='KeyL')releaseCharge(1)});
applySet();

