/* --- 新手說明 --- */
function showTutorial(){{const n=document.getElementById('wbNote');if(n&&!n.hidden){n.hidden=true;try{wbNoticeId=null}catch(_){}}}const mob=matchMedia('(pointer:coarse)').matches;const el=document.getElementById('tut');
  el.innerHTML=`<div class="tbox"><h3>歡迎來到灰燼村，${escH(PNAME)}！</h3>
  <div class="tcols"><section><h4>🎮 操作方式</h4>${mob?`<ul><li><b>移動</b>：在畫面上拖曳出搖桿</li><li><b>攻擊／交談</b>：右下「攻」</li><li><b>技能</b>：按住技能鍵蓄力，放開施放</li><li><b>必殺</b>：Lv60 後出現綠色「必殺」鍵</li><li><b>隊友必殺</b>：在「技能」視窗切換自動／手動，手動時點左側隊友欄的必殺鈕施放</li><li><b>聊天</b>：聊天框右上「💬 聊天」</li></ul>`:
  `<table class="keys2"><tr><td>移動</td><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td></tr><tr><td>一般攻擊／交談</td><td><kbd>J</kbd>（自動鎖定最近的敵人）</td></tr><tr><td>技能 1／技能 2</td><td>按住 <kbd>K</kbd>／<kbd>L</kbd> 蓄力，放開施放</td></tr><tr><td>必殺（Lv60）</td><td><kbd>U</kbd></td></tr><tr><td>隊友 1／2／3 必殺</td><td><kbd>I</kbd>／<kbd>O</kbd>／<kbd>P</kbd>（隊友設為手動時）</td></tr><tr><td>角色／背包／裝備／技能／隊伍／寵物</td><td><kbd>C</kbd>／<kbd>B</kbd>／<kbd>E</kbd>／<kbd>H</kbd>／<kbd>G</kbd>／<kbd>Y</kbd></td></tr><tr><td>聊天</td><td><kbd>Enter</kbd></td></tr><tr><td>設定</td><td><kbd>Esc</kbd></td></tr></table>`}</section>
  <section><h4>🧭 遊玩方向</h4><ol><li>到村莊<b>最西邊的英雄祭壇</b>，花 500 G 召喚第一位隊友（最多可帶 3 位）。</li><li>往<b>東邊的石門</b>進入地下城，一層一層往下打，擊倒魔王就能解鎖下一層。</li><li>共四章、40 層，每章第 10 層是大魔王。Lv5、30、60 會學會新技能。</li><li>打到的素材可以賣給<b>商人</b>換金幣，或拿到<b>英雄祝福</b>換永久能力。</li><li>廣場右側的<b>排行榜</b>可以和其他玩家比進度。主角倒下時可以選擇在魔王房門口重生繼續挑戰，或退出地下城。</li></ol></section></div>
  <div class="tact"><button type="button" id="tutOk">開始冒險！</button></div><p class="tnote">之後可以在「設定 → 其他 → 遊戲說明」再看一次</p></div>`;
  el.hidden=false;menuOpen='tut';document.getElementById('tutOk').onclick=()=>{el.hidden=true;menuOpen=false;STA.tutDone=1;cloudSave();try{wrap.focus({preventScroll:true})}catch(_){}}}


/* --- 四大魔王：走位機制 --- */
const BIGB={10:['禁咒・隕星雨','#ff7a40'],30:['影殺・千刃','#c070ff'],50:['天啟・審判之光','#ffe070'],70:['聖十字・終焉審判','#ffd8a0']};
const isBig=()=>!!(scene==='dungeon'&&boss&&boss.active&&boss.hp>0&&BIGB[boss.bk]);
const JUD={on:false,cd:null,t:0,zones:[]};
function updJud(dt){if(!isBig()||scene!=='dungeon'){JUD.on=false;JUD.cd=null;return}
  const rage=boss.hp<boss.max*.3;if(JUD.cd==null)JUD.cd=10;
  if(!JUD.on){JUD.cd-=dt;if(JUD.cd>0)return;const R=DG.R.boss,TSx=TS;JUD.on=true;sfx('judge');JUD.t=rage?2.1:2.6;JUD.dur=JUD.t;JUD.zones=[];
    for(let n=0,tries=0;n<(rage?2:3)&&tries<200;tries++){const x=(R[0]+2+Math.random()*(R[2]-4))*TSx,y=(R[1]+2+Math.random()*(R[3]-4))*TSx,d=Math.hypot(x-pl.x,y-pl.y);if(d<70||d>260||DG.solidAt(x,y))continue;if(JUD.zones.some(z=>Math.hypot(z.x-x,z.y-y)<110))continue;JUD.zones.push({x,y,r:44});n++}
    if(!JUD.zones.length)JUD.zones.push({x:pl.x+90,y:pl.y,r:44});
    const[nm,col]=BIGB[boss.bk];JUD.col=col;say(`${bossNm(curFloor,curCh)}：「${nm}」！快躲進綠色光圈！`);sfx('level');if(SET.shake)shake=.2;return}
  JUD.t-=dt;for(const a of allies){if(a.ko>0)continue;let best=null,bd=1e9;for(const z of JUD.zones){const d=Math.hypot(z.x-a.x,z.y-a.y);if(d<bd){bd=d;best=z}}if(best&&bd>best.r*.6){const k=Math.min(1,150*dt/bd);a.x+=(best.x-a.x)*k;a.y+=(best.y-a.y)*k;a.moving=true}}
  if(JUD.t>0)return;JUD.on=false;JUD.cd=rage?15:21;const safe=o=>JUD.zones.some(z=>Math.hypot(z.x-o.x,(z.y-o.y)*1.2)<z.r);
  fxFlash(JUD.col,.6);if(SET.shake)shake=.45;sfx('kill');for(const z of JUD.zones)fxRing(z.x,z.y,'#7aff9a',z.r,z.r+20,.5,3);
  if(pl.hp>0){if(safe(pl))pop(pl.x,pl.y-60,'安全！','#7aff9a');else{const dm=Math.round(pl.max*.55*dmM(pl));pl.hp=Math.max(0,pl.hp-dm);pop(pl.x,pl.y-54,dm,'#ff5a5a');burst(pl.x,pl.y-14,['#ff5a5a','#ffffff'],16,90);sfx('hurt')}}
  for(const a of allies){if(a.ko>0)continue;if(safe(a))continue;const dm=Math.round(a.max*.4*dmM(a));a.hp=Math.max(0,a.hp-dm);pop(a.x,a.y-50,dm,'#ff5a5a');if(a.hp<=0){a.ko=12;a.combat=0;a.target=null;say(a.name+'倒下了……12 秒後會重新站起來')}}}
function drawJud(){if(!JUD.on)return;const p=1-JUD.t/JUD.dur,pul=.5+.5*Math.sin(time*12);ctx.save();ctx.globalAlpha=.12+.18*p;ctx.fillStyle=JUD.col;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=.5+.4*pul;ctx.strokeStyle='#ff4040';ctx.lineWidth=4;ctx.strokeRect(2,2,VW-4,VH-4);
  for(const z of JUD.zones){const X=Math.round(z.x)-camX,Y=Math.round(z.y)-camY;ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.32;ctx.fillStyle='#2aff6a';ctx.beginPath();ctx.ellipse(X,Y,z.r,z.r/1.2,0,0,7);ctx.fill();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.85;ctx.strokeStyle='#9affb8';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(X,Y,z.r,z.r/1.2,0,0,7);ctx.stroke();
    ctx.globalAlpha=.9;ctx.beginPath();ctx.ellipse(X,Y,z.r*(1-p*.25),z.r/1.2*(1-p*.25),0,-PI/2,-PI/2+PI*2*(1-p));ctx.stroke();ctx.fillStyle='#dfffe8';ctx.font="bold 9px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.fillText('SAFE',X,Y+3)}
  ctx.restore()}


/* --- 魔王戰傷害排名 --- */
const DMG={on:false,b:null,t:{},hide:0};
function dmgRec(k,v){if(DMG.on&&v>0)DMG.t[k]=(DMG.t[k]||0)+v}
setInterval(()=>{const el=document.getElementById('dmeter');if(!el)return;const act=scene==='dungeon'&&boss&&boss.active;
  if(act&&DMG.b!==boss){DMG.b=boss;DMG.t={};DMG.on=true}
  if(DMG.on&&(!boss||boss.hp<=0||scene!=='dungeon')){DMG.on=false;DMG.hide=Date.now()+8000}
  const show=DMG.on||Date.now()<DMG.hide;el.hidden=!show;if(!show)return;
  const L=[['me',PNAME]].concat(allies.map(a=>[a.id,a.name])).map(([k,n])=>({k,n,v:Math.round(DMG.t[k]||0)})).sort((a,b)=>b.v-a.v),tot=L.reduce((t,o)=>t+o.v,0)||1,mx=L[0].v||1;
  const h=`<div class="dmh">⚔ 傷害輸出${DMG.on?'':'（戰鬥結束）'}</div>`+L.map((o,i)=>`<div class="dmr${o.k==='me'?' me':''}"><i style="width:${(o.v/mx*100).toFixed(1)}%"></i><span>${i+1}. ${escH(o.n)}</span><b>${o.v>=10000?(o.v/1000).toFixed(1)+'k':o.v.toLocaleString()} <small>${Math.round(o.v/tot*100)}%</small></b></div>`).join('');if(el.innerHTML!==h)el.innerHTML=h},300);


/* --- 英雄休憩所：與候補隊友對話 --- */
const RTALK={ayu:['瑜祥拳練好了，下次換我上場吧！','小陳又在那邊偷懶了……','休息夠了，手好癢。'],aya:['我的箭已經磨好了，隨時可以出發。','小陳快點啦！……啊，我是說你。','站遠一點比較安全喔。'],
  hui:['受傷了記得來找我，別逞強。','我最近在練新的刀法，要不要看看？','休息也是冒險的一部分喔。'],yun:['老公~ 今天也要平安回來喔。','我會一直在後面照顧大家的。','吃飽了嗎？別空著肚子下地城。'],
  yang:['喂~立偉，你走前面啦。','哈哈哈哈，地城那些怪也太好笑了吧。','我拖鞋都準備好了。'],shui:['水啦！今天也要水水的！','我剛剛去蹲了一下廁所，現在狀態超好。','屎彈……咳，我是說水球已經準備好了。'],
  song:['我先開個 YT，邊上班邊打。','又要加班了嗎……好吧。','如果真的打不過，我還有最後一招……'],tian:['等我抽完這根……','火的魔法最帥了，你不覺得嗎？','菸頭不要亂丟喔，這是我的專利。']};
let restSel=null,restLine=0;
function rRest(){const id=restSel,D=ALLY_DEF[id];if(!D)return '';const lv=ALLY_LV[id].lv,L=RTALK[id]||['……'],q=L[restLine%L.length];
  const c=(n,d,need,tag)=>`<div class="card${lv>=need?'':' off'}"><div class="ch"><b>${tag} ${n}</b><span>${lv>=need?'已習得':'Lv '+need+' 解鎖'}</span></div><p>${d}</p></div>`;
  return `<p class="trnInfo">⚔ 沒上場時會在<b>英雄練功場</b>打怪練功：每分鐘約 3% 升級經驗，落後主角越多練越快（離線減半、最多 12 小時），最高練到主角等級 Lv ${pl.lv}${lv>=pl.lv?'，<b>已經追上主角了</b>':''}。只給經驗，沒有掉落物。</p><div class="rtk"><img src="${ALLY_SRC[id][2]}" alt=""><div><b>${D.name}</b><small>${{atk:'近戰',heal:'治療',range:'遠程',mana:'補魔',magic:D.el==='fire'?'火魔法':'水魔法'}[D.role]}・Lv ${lv}</small><p>「${q}」</p></div></div>
  <div class="svrow"><button data-act="restnext">再聊一句</button></div>`+c(D.skill,D.desc,5,'技能一')+c(D.skill2,D.desc2,30,'技能二')+(D.skill3?c(D.skill3,D.desc3,60,'★ 必殺'):'')}
MENUS.rest={title:'英雄休憩所',tabs:['聊天'],r:[rRest]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act="restnext"]');if(!b)return;restLine++;sfx('talk');renderMenu()});
function nearRester(){if(scene!=='village')return null;let best=null,bd=34;for(const r of RESTERS){const d=Math.hypot(pl.x-r.x,pl.y-r.y);if(d<bd){bd=d;best=r}}return best}


/* --- 死亡視窗：繼續挑戰（魔王房門口重生）或退出地下城 --- */
var deathOn=false;
function showDeath(){deathOn=true;menuOpen='death';sfx('hurt');const el=document.getElementById('death');const bossFight=!!(boss&&boss.active&&boss.hp>0&&DG&&DG.R&&DG.R.boss&&(()=>{const[bx,by,bw,bh]=DG.R.boss,m=TS*1.5;return pl.x>bx*TS-m&&pl.x<(bx+bw)*TS+m&&pl.y>by*TS-m&&pl.y<(by+bh)*TS+m})());
  el.innerHTML=`<div class="dbox"><h3>你倒下了……</h3><p>${bossFight?`${bossNm(curFloor,curCh)} 還剩 <b>${Math.ceil(boss.hp/boss.max*100)}%</b> 血量。`:''}${bossFight?'要從魔王房門口重新出發，還是先撤退回村子？':'只有在魔王房倒下才能繼續挑戰，這次只能先撤退回村子了。'}</p><div class="dbt">${bossFight?'<button type="button" id="dCont" class="pri">⚔ 繼續挑戰</button>':''}<button type="button" id="dExit"${bossFight?'':' class="pri"'}>🏠 退出地下城</button></div>${bossFight?'<small>繼續挑戰：全隊血量魔力補滿，在魔王房門口重生，魔王血量會回滿</small>':''}</div>`;el.hidden=false;
  if(bossFight)document.getElementById('dCont').onclick=()=>{hideDeath();respawnAtDoor()};document.getElementById('dExit').onclick=()=>{hideDeath();exitDungeon(true)}}
function hideDeath(){deathOn=false;document.getElementById('death').hidden=true;if(menuOpen==='death')menuOpen=false}
function respawnAtDoor(){const D=DG,[bx,by,bw,bh]=D.R.boss,cx=(bx+bw/2)*TS,cy=(by+bh/2)*TS;let tx=0,ty=0;for(const[i,j]of D.doorTiles){tx+=i;ty+=j}tx=(tx/D.doorTiles.length+.5)*TS;ty=(ty/D.doorTiles.length+.5)*TS;
  const dx=tx-cx,dy=ty-cy,L=Math.hypot(dx,dy)||1;let px=tx+dx/L*TS*1.8,py=ty+dy/L*TS*1.8;for(let k=0;k<6&&D.solidAt(px,py);k++){px+=dx/L*TS*.5;py+=dy/L*TS*.5}
  {const[X,Y]=freeSpot(px,py,true);pl.x=X;pl.y=Y;const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'left':'right'):(dy>0?'up':'down');pl.dir=dir}pl.kx=pl.ky=0;pl.hp=pl.ghost=pl.max;pl.mp=pl.maxMp;pl.slow=0;pl.burnP=0;pl.poison=0;pl.stun=0;pl.inv=2;
  for(const a of allies){a.hp=a.max;a.mp=a.maxMp;a.ko=0;a.target=null;a.combat=0}placeParty();hazards.length=0;waves.length=0;SIGE.length=0;if(boss)boss.sigT=6;if(typeof JUD!=='undefined'){JUD.on=false;JUD.cd=null}
  if(boss&&boss.hp>0){boss.hp=boss.ghost=boss.max;boss.active=false;boss.aggro=false;boss.state='idle';boss.st=1;const[bx2,by2]=DG.bossPos;boss.x=bx2*TS+16;boss.y=by2*TS+24}
  slimes.forEach(m=>{if(m.summon)m.hp=0});DG.door=false;bossBar(false);burst(pl.x,pl.y-20,['#ffe070','#ffffff'],24,90);say('在魔王房門口重新站起來了！')}


/* --- 地下城中途存檔 --- */
function dgSnap(){if(scene!=='dungeon'||!DG||deathOn)return null;try{
  const mobs=slimes.filter(m=>m.hp>0&&m.kind!=='boss'&&!m.summon).map(m=>[m.kind,Math.round(m.x),Math.round(m.y),Math.round(m.hp),Math.round(m.max),m.exp||0,m.dmg||0]);
  const rooms=Object.entries(DG.R).filter(([k,r])=>Array.isArray(r)&&r.seen).map(([k])=>k);
  return{ch:curCh,f:curFloor,x:Math.round(pl.x),y:Math.round(pl.y),mobs,bh:boss?Math.max(0,Math.round(boss.hp)):-1,ch2:DG.chests.map(c=>[c.open?1:0,c.hidden?1:0,c.item||'',c.extra||'',c.pool?1:0]),rooms,t:Date.now()}}catch(e){return null}}
function resumeDungeon(d){if(!d||!d.f)return;enterDungeon(d.f,d.ch);let tries=0;const iv=setInterval(()=>{if(++tries>40){clearInterval(iv);return}if(scene!=='dungeon'||curFloor!==d.f||curCh!==d.ch||fading)return;clearInterval(iv);
  const B=slimes.find(m=>m.kind==='boss');slimes.length=0;for(const[k,x,y,hp,mx,ex,dm]of d.mobs){if(!MOBDEF[k])continue;const m=mob(k,0,0);m.x=x;m.y=y;m.max=mx;m.hp=m.ghost=hp;m.exp=ex;if(dm)m.dmg=dm;slimes.push(m)}
  if(B&&d.bh!==0){if(d.bh>0)B.hp=B.ghost=Math.min(B.max,d.bh);slimes.push(B)}else if(B&&d.bh===0){boss=null;DG.exitB.hidden=false;DG.exitB.obj={stairs:true,x:DG.exitB.x,y:DG.exitB.y,box:null,r:4};objs.push(DG.exitB.obj);lights.push({x:DG.exitB.x,y:DG.exitB.y-20,r:100,col:'#8ab8ff',f:0})}
  (d.ch2||[]).forEach((c,i)=>{const C=DG.chests[i];if(!C)return;C.open=!!c[0];C.hidden=!!c[1];if(c[4]){C.item=c[2]||null;C.extra=c[3]||null}if(!C.hidden&&!objs.includes(C.obj))objs.push(C.obj)});
  const px=pl.x,py=pl.y;for(const k of d.rooms||[]){const r=DG.R[k];if(!Array.isArray(r))continue;pl.x=(r[0]+r[2]/2)*TS;pl.y=(r[1]+r[3]/2)*TS;try{miniReveal(DG)}catch(e){}}
  pl.x=d.x||px;pl.y=d.y||py;placeParty();say('已回到上次離開的地下城位置（'+curCh+'-'+curFloor+'）')},100)}



/* --- 魔王防卡牆（v9.6）：魔王與召喚物可以被擊退，但擊退不會把牠們推到牆邊；萬一還是被逼到牆邊超過一下子，就瞬間回到魔王房中心 --- */
function mobGuard(dt){if(scene!=='dungeon')return;const B=boss&&boss.hp>0?boss:null;
  for(const s of slimes){if(s.hp<=0)continue;const isB=s.kind==='boss';if(!isB&&!s.summon)continue;
    if(isB&&s.homeX===undefined){s.homeX=s.x;s.homeY=s.y}
    {const m=isB?30:16;if(s.kx>0&&blocked(s.x+m,s.y,6,3)||s.kx<0&&blocked(s.x-m,s.y,6,3))s.kx=0;if(s.ky>0&&blocked(s.x,s.y+m*.75,6,3)||s.ky<0&&blocked(s.x,s.y-m*.75,6,3))s.ky=0}
    const hx=isB?s.homeX:(B&&B.homeX!==undefined?B.homeX:null),hy=isB?s.homeY:(B?B.homeY:null);if(hx==null)continue;
    const r=isB?22:12,inWall=blocked(s.x,s.y,6,3),near=inWall||blocked(s.x+r,s.y,6,3)||blocked(s.x-r,s.y,6,3)||blocked(s.x,s.y+r*.7,6,3)||blocked(s.x,s.y-r*.7,6,3);
    s.wallT=near?(s.wallT||0)+dt:0;
    if(inWall||s.wallT>(isB?.9:.6)){s.wallT=0;burst(s.x,s.y-10,['#d8c8ff','#ffffff'],12,80);
      let x=hx,y=hy;if(!isB){const a=Math.random()*Math.PI*2;x+=Math.cos(a)*40;y+=Math.sin(a)*26;if(blocked(x,y,6,3)){x=hx;y=hy}}
      s.x=x;s.y=y;s.kx=s.ky=0;s.vx=s.vy=0;s.hop=0;s._ox=x;s._oy=y;burst(x,y-10,['#d8c8ff','#ffffff'],14,90)}}}
