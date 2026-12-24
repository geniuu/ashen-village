/* --- 村長：重置數值點數 --- */
const RESET_COST=10000;let chiefMsg='';
function rChief(){const used=['str','vit','int','agi'].reduce((t,k)=>t+(pl.base[k]-5),0);
  return `<p class="lead">村長艾德溫：「年輕人，走錯路不要緊。只要 ${RESET_COST.toLocaleString()} 金幣，我能讓你的能力回到起點，重新分配。」</p>
  <div class="cur"><small>目前已分配</small><b>力量 ${pl.base.str}・體力 ${pl.base.vit}・智力 ${pl.base.int}・敏捷 ${pl.base.agi}</b><span>已投入 ${used} 點・未分配 ${pl.pts} 點（英雄祝福的加成不會被重置）</span></div>
  <div class="svrow"><button data-act="statreset" ${used>0&&pl.gold>=RESET_COST?'':'disabled'}>重置數值點數（${RESET_COST.toLocaleString()} G）</button></div>
  ${chiefMsg?`<p class="lead" style="color:#9cf0a0">${chiefMsg}</p>`:''}${used<=0?'<p class="hint2">目前沒有已分配的點數。</p>':pl.gold<RESET_COST?'<p class="hint2">金幣不足。</p>':''}`}
MENUS.chief={title:'村長家',tabs:['重置數值'],r:[rChief]};
/* --- 英雄祝福 --- */
pl.bless=pl.bless||{lv:0,exp:0};
const BLESS={x:272,y:600},BLESS_ORDER=['str','vit','int','agi'],BLESS_NM={str:'力量',vit:'體力',int:'智力',agi:'敏捷'};
const blessNeed=lv=>300+lv*150;
function blessStats(){const n=(pl.bless&&pl.bless.lv)||0,o={};['str','vit','int','agi'].forEach((k,i)=>o[k]=Math.max(0,Math.ceil((n-i)/4)));return o}
const blessExp=n=>matVal(n);
let blessMsg='';
function blessGive(list){let gain=0,cnt=0;for(const[n,c]of list){if(!(pl.mats[n]>0))continue;const k=Math.min(c,pl.mats[n]);pl.mats[n]-=k;if(!pl.mats[n])delete pl.mats[n];gain+=blessExp(n)*k;cnt+=k}STA.blessN=(STA.blessN||0)+cnt;if(!cnt)return;
  const B=pl.bless,lv0=B.lv;B.exp+=gain;const ups=[];while(B.exp>=blessNeed(B.lv)){B.exp-=blessNeed(B.lv);ups.push(BLESS_ORDER[B.lv%4]);B.lv++}
  recalc(false);blessMsg=`繳交 ${cnt} 個素材，獲得祝福經驗 ${gain.toLocaleString()}`+(ups.length?`，祝福等級 ${lv0} → ${B.lv}（${ups.map(k=>BLESS_NM[k]+'+1').join('、')}）`:'');
  if(ups.length){sfx('level');burst(pl.x,pl.y-20,['#ffe070','#ffffff','#ffb040'],30,100);fxPillar(pl.x,pl.y,'#ffd060',1.2);logLoot(`英雄祝福提升到 <b class="ac">Lv ${B.lv}</b>`)}else sfx('ui')}
function rBless(){const B=pl.bless,st=blessStats(),nx=BLESS_ORDER[B.lv%4],L=Object.entries(pl.mats).filter(([,c])=>c>0).sort((a,b)=>blessExp(b[0])-blessExp(a[0])),tot=L.reduce((s,[n,c])=>s+blessExp(n)*c,0),pc=Math.min(100,B.exp/blessNeed(B.lv)*100);
  return `<div class="cur"><small>英雄祝福</small><b>祝福等級 ${B.lv}　<span style="font-size:13px;opacity:.8">下一級：${BLESS_NM[nx]} +1</span></b><span>目前加成：力量 +${st.str}・體力 +${st.vit}・智力 +${st.int}・敏捷 +${st.agi}</span>
    <div style="margin-top:6px;height:8px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden"><i style="display:block;height:100%;width:${pc.toFixed(1)}%;background:linear-gradient(90deg,#ffb040,#ffe070)"></i></div><span>經驗 ${B.exp.toLocaleString()} / ${blessNeed(B.lv).toLocaleString()}</span></div>
  <p class="lead">把素材獻給祝福之泉，換取祝福經驗。章節越後面、魔王素材，經驗越多（經驗值與賣價相同）。每升一級，依序提升力量 → 體力 → 智力 → 敏捷 1 點，重置數值也不會消失。</p>
  ${blessMsg?`<p class="lead" style="color:#ffe08a">${blessMsg}</p>`:''}
  <div class="sellall"><span>全部素材共 <b>${tot.toLocaleString()} 經驗</b></span><button data-act="blessnb" ${L.some(([n])=>!isBossMat(n))?'':'disabled'}>繳交全部非王素材</button><button data-act="blessall" ${L.length?'':'disabled'}>全部繳交</button></div><div class="sell">`+
  (L.length?L.map(([n,c])=>`<div class="sr"><div class="i"><b class="mt g${matTier(n)}" style="color:${matCol(n)}">${micImg(n)}${matN(n)}</b><small>持有 ${c}・每個 ${blessExp(n).toLocaleString()} 經驗</small></div><button data-act="bless1" data-v="${n}">繳 1 個</button><button data-act="blessn" data-v="${n}">全繳 ${(blessExp(n)*c).toLocaleString()}</button></div>`).join(''):'<p class="hint2">沒有素材可以繳交</p>')+`</div>`}
MENUS.bless={title:'英雄祝福',tabs:['繳交素材','祝福卷軸'],r:[rBless,()=>{liMsg=liMsg||'';return rLiScroll().replace('<div class="libox">','<div class="libox blsc">')}]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='tutorial'){closeMenu();setTimeout(showTutorial,50);return}
  if(a==='bless1')blessGive([[v,1]]);else if(a==='blessn')blessGive([[v,pl.mats[v]||0]]);else if(a==='blessall')blessGive(Object.entries(pl.mats));else if(a==='blessnb')blessGive(Object.entries(pl.mats).filter(([n])=>!isBossMat(n)));
  else if(a==='statreset'){const used=['str','vit','int','agi'].reduce((t,k)=>t+(pl.base[k]-5),0);if(used>0&&pl.gold>=RESET_COST){pl.gold-=RESET_COST;for(const k of['str','vit','int','agi'])pl.base[k]=5;pl.pts+=used;recalc(false);chiefMsg=`已重置，退回 ${used} 點，請到「角色 → 數值」重新分配。`;sfx('level')}}
  else return;renderMenu()});
const BLESS_IMG=(()=>{const c=cv(44,46),g=c.getContext('2d'),R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R('#0c0806',2,38,40,8);R('#6a6470',3,39,38,6);R('#8a8494',3,39,38,2);
  for(const x of[5,35]){R('#0c0806',x,12,6,27);R('#d8d0c0',x+1,13,4,25);R('#f4ecdc',x+1,13,1,25)}
  R('#0c0806',1,6,42,7);R('#b8902a',2,7,40,5);R('#ffe070',2,7,40,2);R('#0c0806',8,1,28,6);R('#d8a830',9,2,26,4);R('#ffe890',9,2,26,1);
  R('#0c0806',14,26,16,13);R('#3a6a9a',15,27,14,11);R('#7ad0ff',16,28,12,3);R('#bfe8ff',18,29,6,1);
  R('#0c0806',19,14,6,12);R('#ffd060',20,15,4,10);R('#fff4c0',21,16,1,8);R('#ffd060',18,17,8,2);
  return c})();
/* --- 上線公告 --- */
const SEENP=new Set(),toastEl=document.getElementById('ontoast');let toastT=0;
NET.onPresence((k,d)=>{if(k===NET.me)return;if(!d){SEENP.delete(k);return}if(SEENP.has(k))return;SEENP.add(k);if(!ONLINE||Date.now()-loginAt<5000)return;
  const n=d.n||'旅人';toastEl.innerHTML=`<i></i><b>${escH(n)}</b> 上線了！<small>Lv ${d.lv||1}</small>`;toastEl.hidden=false;toastEl.classList.remove('show');void toastEl.offsetWidth;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.hidden=true,4500);
  const el=document.createElement('div');el.className='cm';el.innerHTML=`<span class="tm">${chatTime()}</span><b class="ann">📢 系統</b>：<b class="pn">${escH(n)}</b> 上線了（Lv ${d.lv||1}）`;chatTag(el,'sys');chatL.appendChild(el);chatTrim();chatL.scrollTop=chatL.scrollHeight;sfx('ui')});
/* --- 等級排行王冠 --- */
let RANKC={};
async function updCrowns(){if(!ONLINE)return;try{const L=await NET.board();L.sort((a,b)=>(b.lv||0)-(a.lv||0)||(b.exp||0)-(a.exp||0));RANKC={};L.slice(0,3).forEach((e,i)=>{if((e.lv||0)>0)RANKC[e.k]=i})}catch(e){}}
setInterval(updCrowns,60000);
const CROWN_IMG=[['#ffd040','#fff4a0','#a87010','#ff4a5a'],['#d8e0ea','#ffffff','#7a8494','#5ab0ff'],['#d8884a','#ffc898','#7a4018','#5ad070']].map(([m,h,d,g])=>up2c(spr(['h...h...h','m...m...m','mm.mmm.mm','mmmmmmmmm','mmgmmmgmm','mmmmmmmmm','ddddddddd'],{h,m,d,g})));
function drawCrownAt(rank,wx,wy){const img=CROWN_IMG[rank];if(!img)return;const X=Math.round(wx)-camX-(img.width>>1),Y=Math.round(wy+Math.sin(time*2.5+rank)*2)-camY-img.height;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.15*Math.sin(time*4);ctx.fillStyle=['#ffd040','#cfe0ff','#ffb070'][rank];ctx.beginPath();ctx.ellipse(X+(img.width>>1),Y+img.height/2,img.width*.8,img.height*.7,0,0,7);ctx.fill();ctx.restore();ctx.drawImage(img,X,Y);
  if(rank===0&&Math.random()<.15)parts.push({x:wx+(Math.random()-.5)*16,y:wy-6,vx:0,vy:-18,life:.5,col:'#fff4a0'})}
function drawCrowns(){if(!ONLINE)return;const H=DEFAULT_HERO?DEFAULT_HERO.h-DEFAULT_HERO.foot:48;if(RANKC[NET.me]!==undefined)drawCrownAt(RANKC[NET.me],pl.x,pl.y-H-3);if(scene==='village')for(const o of OPS.values())if(RANKC[o.k]!==undefined)drawCrownAt(RANKC[o.k],o.x,o.y-H-3)}


/* --- 小地圖地標 --- */
function miniPOI(vx,vy,sc,W,H){const P=[],pulse=1+.14*Math.sin(time*4);
  if(scene==='village'){P.push([42,252,'英雄祭壇','✦','#b060ff'],[GX,300,'地下城','⛩','#ff7a40'],[120,560,'英雄休憩所','♨','#5ab0ff'],[BLESS.x,BLESS.y-10,'英雄祝福','✚','#ffd040'],[(TF.x0+TF.x1)/2,(TF.y0+TF.y1)/2,'練功場','⚔','#ff9a60'],[ARP.x,ARP.y-10,'競技場','⚔','#c080ff'],[240,100,'村長家','⌂','#e0c090'],[378,284,'排行榜','♛','#ffd870'],[SMITHY.x,SMITHY.y-20,'鐵匠鋪','⚒','#ff8a40'],[TAILOR.x,TAILOR.y-20,'服飾店','👗','#ff7ab0'],[LIPOS.x,LIPOS.y,'阿瓈','★','#ffe060'],[330,402,'凱爾（成就）','✎','#a0d8ff']);if(['sched','live'].includes(wbPhase()))P.push([710,168,'龍之祭壇','🐉','#c070ff']);
    const mc=NPCS.find(n=>n.id==='merchant');if(mc&&mc.x!==undefined)P.push([IRX(mc.x/F),mc.y/F,'商人','$','#7ae080']);
    for(const o of OPS.values())P.push([IRX(o.x/F),o.y/F,o.n,'●','#60d0ff',1])}
  else if(DG){const seen=(x,y)=>DG.seen&&DG.seen[Math.floor(y/TS)*DG.tw+Math.floor(x/TS)];P.push([DG.exitA.x/F,DG.exitA.y/F,'出口','⇧','#9ad0ff']);if(!DG.exitB.hidden)P.push([DG.exitB.x/F,DG.exitB.y/F,'回村樓梯','⇧','#8ab8ff']);
    if(boss&&boss.hp>0&&seen(boss.x,boss.y))P.push([boss.x/F,boss.y/F,'魔王','☠','#ff4040']);for(const c of DG.chests)if(!c.open&&!c.hidden&&seen(c.x,c.y))P.push([c.x/F,c.y/F,'寶箱','▣','#ffd040'])}
  mctx.textAlign='center';mctx.textBaseline='middle';const items=[];
  for(const[lx,ly,name,ic,col,small]of P){const X=((scene==='village'?RX(lx):lx)*F-vx)*sc,Y=(ly*F-vy)*sc;if(X<-30||Y<-30||X>W+30||Y>H+30)continue;items.push({X,Y,name,ic,col,small,r:(small?7:11)*(small?1:pulse)})}
  items.sort((a,b)=>(a.small?1:0)-(b.small?1:0));
  for(const o of items){mctx.globalAlpha=.35;mctx.fillStyle=o.col;mctx.beginPath();mctx.arc(o.X,o.Y,o.r+4,0,7);mctx.fill();mctx.globalAlpha=1;mctx.fillStyle='rgba(10,12,20,.9)';mctx.beginPath();mctx.arc(o.X,o.Y,o.r,0,7);mctx.fill();mctx.strokeStyle=o.col;mctx.lineWidth=2.5;mctx.stroke();
    if(!o.small){mctx.fillStyle=o.col;mctx.font=`900 ${Math.round(o.r*1.25)}px sans-serif`;mctx.fillText(o.ic,o.X,o.Y+1)}}
  const boxes=items.map(o=>[o.X-o.r-2,o.Y-o.r-2,o.X+o.r+2,o.Y+o.r+2]),hit=b=>boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);
  for(const o of items){const fs=o.small?19:22;mctx.font=`800 ${fs}px 'Noto Sans TC',sans-serif`;const tw=mctx.measureText(o.name).width,th=fs+2;
    const cands=[[o.X,o.Y+o.r+th/2+2],[o.X,o.Y-o.r-th/2-2],[o.X+o.r+tw/2+4,o.Y],[o.X-o.r-tw/2-4,o.Y]];let placed=null;
    for(const[cx,cy]of cands){const x=Math.min(W-2-tw/2,Math.max(2+tw/2,cx)),y=Math.min(H-2-th/2,Math.max(2+th/2,cy)),b=[x-tw/2,y-th/2,x+tw/2,y+th/2];if(!hit(b)){placed=[x,y,b];break}}
    if(!placed)continue;boxes.push(placed[2]);mctx.lineWidth=5;mctx.strokeStyle='rgba(0,0,0,.85)';mctx.strokeText(o.name,placed[0],placed[1]);mctx.fillStyle=o.small?'#bfe8ff':'#fff4dc';mctx.fillText(o.name,placed[0],placed[1])}
  mctx.textAlign='start';mctx.textBaseline='alphabetic'}


/* --- 村莊中央噴水池 --- */
const FOUNT_IMG=(()=>{const W=64,H=46,c=cv(W,H),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const E=(cx,cy,rx,ry,col)=>{g.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y*y)/(ry*ry)));g.fillRect(cx-w,cy+y,w*2+1,1)}};
  const R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  E(32,35,31,11,'#1a1418');E(32,34,30,10,'#6a6474');E(32,33,30,9,'#8a8494');E(32,32,29,8,'#a8a2b2');
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2,x=Math.round(32+Math.cos(a)*27),y=Math.round(33+Math.sin(a)*8.5);R('#5a5464',x,y,1,2)}
  E(32,32,25,6,'#1a1418');E(32,32,24,5.5,'#1e4a72');E(32,32,22,4.5,'#2a6a9a');E(30,31,14,2.5,'#3a8ac0');
  R('#1a1418',27,11,10,22);R('#8a8494',28,12,8,21);R('#b0aab8',28,12,2,21);R('#6a6474',34,12,2,21);
  E(32,12,11,4,'#1a1418');E(32,11,10,3,'#a8a2b2');E(32,11,8,2,'#2a6a9a');E(31,10,5,1,'#5ab0e0');
  R('#1a1418',30,2,4,9);R('#c8c2d0',31,3,2,8);R('#1a1418',29,1,6,2);R('#d8a830',30,1,4,1);
  return c})();
function drawFount(o){const bx=o.x-camX+o.ox,by=o.y-camY+o.oy,S=3,T=time;ctx.drawImage(o.img,bx,by);if(SET.d25){/* v13 水面反光：池面隨機閃爍的白光 */const W=o.img.width;for(let k=0;k<7;k++){const ph=(time*1.3+k*1.618)%1,a=Math.sin(ph*Math.PI);if(a<.35)continue;const sx=bx+W*.22+((k*0.37+Math.floor(time*1.3+k*1.618)*.53)%1)*W*.56,sy=o.y-camY-8+((k*.61+Math.floor(time*1.3+k*1.618)*.29)%1)*14-7;ctx.fillStyle=`rgba(235,250,255,${(a*.85).toFixed(2)})`;ctx.fillRect(Math.round(sx),Math.round(sy),a>.8?3:2,1);if(a>.85){ctx.fillRect(Math.round(sx)+1,Math.round(sy)-1,1,3)}}}const cx=bx+32*S,ty=by+2*S;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let k=0;k<6;k++){const p=(T*2.2+k/6)%1;ctx.globalAlpha=.9-p*.5;ctx.fillStyle=k%2?'#dff4ff':'#9ad8ff';ctx.fillRect(Math.round(cx-2+Math.sin(T*9+k)),Math.round(ty-p*9*S),4,4)}
  for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2+T*.5,rx=Math.cos(a),sy=Math.sin(a);for(let k=0;k<9;k++){const p=((T*1.6+i*.17+k/9)%1),x=cx+rx*p*10*S,y=ty-9*S+(-Math.sin(p*Math.PI)*4+p*19)*S+sy*p*2*S;ctx.globalAlpha=(.95-p*.45)*(sy>-.2?1:.65);ctx.fillStyle=k%3?'#bfe8ff':'#ffffff';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}}
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2+T*.25,p=(T*1.1+i*.37)%1,x=cx+Math.cos(a)*(9+p*12)*S,y=by+12*S+Math.sin(a)*3*S+(-Math.sin(p*Math.PI)*3+p*19)*S;ctx.globalAlpha=.8-p*.5;ctx.fillStyle=p<.5?'#dff4ff':'#7ac8f0';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}
  ctx.strokeStyle='#cfeeff';ctx.lineWidth=1.5;for(let i=0;i<3;i++){const p=(T*.45+i/3)%1;ctx.globalAlpha=(1-p)*.6;ctx.beginPath();ctx.ellipse(cx,by+32*S,(9+p*14)*S,(2+p*3.3)*S,0,0,7);ctx.stroke()}
  ctx.globalAlpha=.45+.35*Math.sin(T*3);ctx.fillStyle='#ffffff';for(let i=0;i<5;i++){const x=bx+(14+i*9+Math.sin(T*1.3+i)*3)*S,y=by+(31+((i%2)?1.5:-1.5))*S;ctx.fillRect(Math.round(x),Math.round(y),S*3,2)}
  ctx.restore();if(Math.random()<.35)parts.push({x:o.x+(Math.random()-.5)*60,y:o.y-40,vx:(Math.random()-.5)*40,vy:-25-Math.random()*30,life:.5,col:'#dff4ff'})}


/* --- 各層時間調整：[魔物數量倍率, 魔物血量倍率, 魔王血量倍率]（目標：第一章約 5 分、第二章約 7 分、第三四章約 10 分／層） --- */
const FLT={"1-1":[1.4,1.0,1.2],"1-2":[1.4,1.0,1.2],"1-3":[1.4,1.0,1.2],"1-4":[1.4,1.0,1.2],"1-5":[1.14,1.0,1.2],"1-6":[1.4,1.0,1.2],"1-7":[1.4,1.0,1.2],"1-8":[1.3,1.0,1.2],"1-9":[1.26,1.0,1.2],"1-10":[1.07,1.0,1.14],"2-1":[1.4,1.0,1.2],"2-2":[1.4,1.0,1.2],"2-3":[1.4,1.0,1.2],"2-4":[1.4,1.0,1.2],"2-5":[1.4,1.0,1.2],"2-6":[1.17,1.0,1.2],"2-7":[1.4,1.0,1.2],"2-8":[1.36,1.0,1.2],"2-9":[1.35,1.0,1.2],"2-10":[1.07,1.0,1.14],"3-1":[1.49,0.734,1.8],"3-2":[1.52,0.792,1.8],"3-3":[1.76,0.793,1.8],"3-4":[1.06,0.638,1.8],"3-5":[1.63,0.935,1.8],"3-6":[1.45,0.787,1.8],"3-7":[1.19,0.626,1.41],"3-8":[1.21,0.716,1.46],"3-9":[1.08,0.778,1.16],"3-10":[1.1,0.82,1.2],"4-1":[1.01,0.718,1.8],"4-2":[1.41,0.726,1.8],"4-3":[1.25,0.735,1.52],"4-4":[1.18,0.776,1.36],"4-5":[1.14,0.758,1.29],"4-6":[1.0,0.693,1.01],"4-7":[1.0,0.729,1.0],"4-8":[1.0,0.551,1.0],"4-9":[1.0,0.737,1.0],"4-10":[1.0,0.631,1.0]};
/* 魔王強化倍率 [血量, 傷害]：n＝各章 1～9 層魔王，big＝各章第 10 層大魔王 */
/* 魔王整體倍率 [血量, 傷害]：n＝1～9 層、big＝第 10 層（v8.9 ×0.9、v9.7 再 ×0.9） */
const BOSS_UP={n:[1.69*.81,3.32*.81*.9],big:[1.875*.81,2.295*.81]};
function floorTune(){if(boss){const U=curFloor>=10?BOSS_UP.big:BOSS_UP.n;boss.hp=boss.max=boss.ghost=Math.round(boss.hp*U[0]);boss.dmg=Math.round(boss.dmg*U[1]);boss.dmgMul=U[1]}const T=FLT[curCh+'-'+curFloor];if(!T)return;const[c,h,b]=T,base=slimes.filter(m=>m.kind!=='boss');
  for(const m of base){m.hp=m.max=m.ghost=Math.max(1,Math.round(m.hp*h));m.exp=Math.max(1,Math.round(m.exp/c))}
  const extra=Math.round(base.length*(c-1));for(let i=0;i<extra;i++){const src=base[i%base.length];for(let tr=0;tr<6;tr++){const q=Object.assign({},src,{x:src.x+(Math.random()-.5)*56,y:src.y+(Math.random()-.5)*40,timer:Math.random()*1.5,t:Math.random()*5,aggro:false,hop:0,vx:0,vy:0});if(!DG.solidAt(q.x,q.y)){slimes.push(q);break}}}
  if(boss){boss.hp=boss.max=boss.ghost=Math.max(1,Math.round(boss.hp*b))}}


/* --- 裝備圖示 --- */
const ICO_CACHE={};let ITEM_RANK=null;
function itemTier(id){if(!ITEM_RANK){const L=Object.keys(ITEMS).sort((a,b)=>itemVal(a)-itemVal(b));ITEM_RANK={};L.forEach((k,i)=>ITEM_RANK[k]=Math.min(4,Math.floor(i/L.length*5)))}return ITEM_RANK[baseId(id)]||0}
const TIERC=[['#c8c8d0','#ffffff','#6a6a78'],['#6ae08a','#c8ffd8','#1e6a3a'],['#5ab0ff','#cfe8ff','#1a4a8a'],['#c070ff','#ecd0ff','#5a1a8a'],['#ffc840','#fff4b0','#8a5a10']];
function itemKind(it){const n=it.name;if(it.slot==='weapon')return /杖|錫|權/.test(n)?'staff':/弓|弩/.test(n)?'bow':/牙|爪|匕|短/.test(n)?'dagger':/斧|錘|鎚/.test(n)?'axe':/槍|矛|戟/.test(n)?'spear':'sword';
  if(it.slot==='armor')return /斗篷|披風|袍|衣/.test(n)?'cloak':'armor';return /戒|指環/.test(n)?'ring':/冠|頭/.test(n)?'crown':/珠|晶|石|寶/.test(n)?'gem':'amulet'}
function itemIcoURL(id){if(ICO_CACHE[id])return ICO_CACHE[id];const it=ITEMS[id];if(!it)return '';const c=cv(16,16),g=c.getContext('2d'),[m,h,d]=TIERC[itemTier(id)],K='#120c08';
  const ln=(pts,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='square';g.lineJoin='miter';g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()};
  const both=(pts,w,col)=>{ln(pts,w+2,K);ln(pts,w,col)};const R=(col,x,y,w,hh)=>{g.fillStyle=col;g.fillRect(x,y,w,hh)};const circ=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  switch(itemKind(it)){
    case'sword':both([4,12,13,3],2.2,m);ln([5,11,12,4],.8,h);both([3,8,8,13],1.6,'#d8a840');both([2,14,4,12],1.8,'#7a4a2a');break;
    case'dagger':both([5,11,12,4],2.4,m);ln([6,10,11,5],.8,h);both([4,8,8,12],1.6,'#d8a840');both([2,14,5,11],2,'#7a4a2a');break;
    case'staff':both([3,14,11,6],1.8,'#9a6a3a');circ(12,4,3.6,K);circ(12,4,2.6,m);circ(11,3,1,h);break;
    case'bow':g.strokeStyle=K;g.lineWidth=3.4;g.beginPath();g.arc(4,8,8,-1.1,1.1);g.stroke();g.strokeStyle='#9a6a3a';g.lineWidth=1.8;g.beginPath();g.arc(4,8,8,-1.1,1.1);g.stroke();ln([7.6,1.2,7.6,14.8],.8,h);both([3,8,14,8],1,m);break;
    case'axe':both([4,14,11,4],1.8,'#9a6a3a');g.fillStyle=K;g.beginPath();g.moveTo(8,2);g.lineTo(15,4);g.lineTo(13,10);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(9,3.2);g.lineTo(13.8,4.8);g.lineTo(12.4,8.6);g.closePath();g.fill();break;
    case'spear':both([3,14,12,5],1.6,'#9a6a3a');g.fillStyle=K;g.beginPath();g.moveTo(15,1);g.lineTo(9,4);g.lineTo(12,7);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(14,2);g.lineTo(10.2,4.2);g.lineTo(11.8,5.8);g.closePath();g.fill();break;
    case'cloak':g.fillStyle=K;g.beginPath();g.moveTo(5,1);g.lineTo(11,1);g.lineTo(15,15);g.lineTo(1,15);g.closePath();g.fill();g.fillStyle=d;g.beginPath();g.moveTo(5.6,2);g.lineTo(10.4,2);g.lineTo(13.8,14);g.lineTo(2.2,14);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(6,2);g.lineTo(8,2);g.lineTo(7,14);g.lineTo(3,14);g.closePath();g.fill();R('#d8a840',7,2,2,2);break;
    case'armor':R(K,2,2,12,13);R(d,3,3,10,11);R(m,4,3,8,10);R(h,5,4,2,7);R(K,6,1,4,3);R(d,7,2,2,1);R(K,1,3,3,5);R(K,12,3,3,5);R(m,2,4,1,3);R(m,13,4,1,3);break;
    case'ring':g.strokeStyle=K;g.lineWidth=4;g.beginPath();g.arc(8,10,4.2,0,7);g.stroke();g.strokeStyle='#e8c050';g.lineWidth=2;g.beginPath();g.arc(8,10,4.2,0,7);g.stroke();circ(8,5,3,K);circ(8,5,2.1,m);circ(7.4,4.4,.8,h);break;
    case'crown':R(K,2,5,12,9);g.fillStyle=K;g.beginPath();g.moveTo(2,6);g.lineTo(2,2);g.lineTo(5,5);g.lineTo(8,1);g.lineTo(11,5);g.lineTo(14,2);g.lineTo(14,6);g.fill();R('#e8c050',3,6,10,7);R(m,7,8,2,2);R('#fff0a0',3,6,10,1);break;
    case'gem':g.fillStyle=K;g.beginPath();g.moveTo(8,1);g.lineTo(15,6);g.lineTo(8,15);g.lineTo(1,6);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(8,2.5);g.lineTo(13.4,6.2);g.lineTo(8,13.2);g.lineTo(2.6,6.2);g.closePath();g.fill();g.fillStyle=h;g.beginPath();g.moveTo(8,2.5);g.lineTo(5,6);g.lineTo(8,7);g.closePath();g.fill();break;
    default:ln([4,2,8,7,12,2],1.4,K);ln([4,2,8,7,12,2],.8,'#e8c050');circ(8,10,4.4,K);circ(8,10,3.4,m);circ(7,9,1.2,h)}
  return ICO_CACHE[id]=c.toDataURL()}
const itemIco=id=>ITEMS[id]?`<img class="iic t${itemTier(id)}" src="${itemIcoURL(id)}" alt="">`:'';
/* --- 隊友必殺：自動／手動（切換在「技能」視窗；手動時隊友欄顯示必殺施放鈕） --- */
STA.um=STA.um||{};
const umOf=id=>(STA.um&&STA.um[id])==='manual'?'manual':'auto';
function allyUltKey(i){const a=allies[i];if(!a){say('這個位置沒有隊友');sfx('err');return}const U=ULT[a.id];if(!U)return;if((a.lv||1)<60){say(a.name+' 的必殺 Lv 60 解鎖');sfx('err');return}if(a.ko>0){say(a.name+' 倒下中');sfx('err');return}if(!inCombatZone()){say('必殺技只能在地下城或世界王戰使用');sfx('err');return}if(a.ult)return;
  if((a.sk3T||0)>0){say(U.n+' 冷卻中（'+Math.ceil(a.sk3T)+' 秒）');sfx('err');return}if(a.mp<U.mp){say(a.name+' 魔力不足');sfx('err');return}const before=a.sk3T||0;ally3(a,0,true);if((a.sk3T||0)<=before&&!a.ult){say(U.n+'：附近沒有目標');sfx('err')}}
addEventListener('keydown',e=>{if(!ONLINE||netBlk()||menuOpen||talk||e.repeat)return;const i={KeyI:0,KeyO:1,KeyP:2}[e.code];if(i!==undefined){e.preventDefault();e.stopImmediatePropagation();allyUltKey(i)}},true);
function decorAhud(){if(!ahudC)return;allies.forEach((a,i)=>{const r=ahudC.children[i];if(!r||r.dataset.id!==a.id)return;let b=r.querySelector('.umb');const show=(a.lv||1)>=60&&ULT[a.id]&&umOf(a.id)==='manual';
  if(!b){b=document.createElement('button');b.type='button';b.className='umb';b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();const id=b.dataset.id;allyUltKey(allies.findIndex(q=>q.id===id))});r.appendChild(b)}
  b.dataset.id=a.id;b.style.display=show?'':'none';if(!show)return;const m=umOf(a.id)==='manual',rdy=!(a.sk3T>0)&&a.mp>=ULT[a.id].mp&&!(a.ko>0),k=m+'|'+rdy+'|'+i;if(b._k===k)return;b._k=k;
  b.className='umb'+(m?' man':'')+(m&&rdy?' rdy':'');b.innerHTML=`<span class="uk">${'IOP'[i]}</span>必殺`})}
setInterval(decorAhud,150);
