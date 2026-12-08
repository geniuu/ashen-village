/* ===== 寵物系統（v10.0） =====
   取得：地城魔王低機率掉「寵物蛋」（依章節不同；困難模式、無盡裂隙機率加倍），管理員也能用信箱寄蛋。
   孵化：在「隊伍 → 寵物」把蛋帶在身上，打倒一定數量的魔物就孵化；4% 機率孵出稀有寵物。
   能力：每隻寵物孵化時隨機一個被動（稀有寵物才可能拿到全隊攻擊／防禦／移動速度）。
   成長：帶著打怪升級（最高 10 級，每級 +1%）；用相同的寵物升星（孵出重複的寵物可以分開培養，也可以拿來升星；最高 5 星，每星 +1%，需求 1/2/3/4/5 隻）。
   外觀：1 星起戴領巾、3 星戴小皇冠、4 星發出彩光、5 星背後金色眩光（跟四章全破的光一樣）。
   存檔：STA.pet = {eggs:{1..4}, ek:{章節:孵化進度}, list:[{u 編號,id 種類,lv,xp,st,pas}], carry:寵物編號 或 'e章節' } */
const PET_DEF={
 slime:{n:'小黏液',ch:1,ty:'blob',p:['#5ad06a','#2f8a3c','#c8ffb8']},mush:{n:'蘑菇仔',ch:1,ty:'mush',p:['#e04848','#fff0e0','#8a5a3a']},bat:{n:'小蝙蝠',ch:1,ty:'bat',p:['#7a5a9a','#3a2450','#ff6a8a']},
 icebat:{n:'冰蝙蝠',ch:2,ty:'bat',p:['#8ad8ff','#2a70a8','#ffffff']},spider:{n:'星蛛寶寶',ch:2,ty:'spider',p:['#5a5a80','#2a2a44','#ffe070']},wisp:{n:'星光精靈',ch:2,ty:'ghost',p:['#c0a8ff','#6a50c8','#fff4c0']},
 bone:{n:'骷髏犬',ch:3,ty:'dog',p:['#eeeae0','#9a9080','#ff5050']},owl:{n:'時之貓頭鷹',ch:3,ty:'bird',p:['#b08050','#5a3a20','#ffe070']},golem:{n:'小石像',ch:3,ty:'golem',p:['#a0a0b0','#5a5a6a','#6af0ff']},
 fox:{n:'焰尾狐',ch:4,ty:'fox',p:['#ff8a3c','#b84010','#fff0d0']},ghost:{n:'幽靈喵',ch:4,ty:'cat',p:['#e0d8f8','#8a80b8','#60d0ff']},angel:{n:'天使雛',ch:4,ty:'bird',p:['#fffaf0','#d8c8a0','#ffd040']},
 dragon:{n:'小魔龍',ch:0,ty:'dragon',rare:1,p:['#9a4ae0','#4a1a80','#ffd040']},phoenix:{n:'金焰鳳凰',ch:0,ty:'bird',rare:1,p:['#ffc030','#e05a10','#fff4a0']}};
const PET_IDS=Object.keys(PET_DEF);
const EGG_DEF={1:{n:'森林之蛋',c:['#c8f0a0','#5a9a3a']},2:{n:'星墟之蛋',c:['#c8d8ff','#5a6ad0']},3:{n:'時之蛋',c:['#ffe8a0','#c08a20']},4:{n:'終焉之蛋',c:['#f0c8ff','#8a3ad0']}};
const EGG_NEED={1:60,2:90,3:120,4:150};
const PAS={exp:'經驗',gold:'金幣',mat:'素材掉落',regen:'每 30 秒回復 HP／MP',atk:'全隊攻擊',def:'全隊防禦',spd:'全隊移動速度'};
const PAS_N=['exp','gold','mat','regen'],PAS_R=['exp','gold','mat','regen','atk','def','spd'];
const STAR_NEED=[1,2,3,4,5],PET_LVNEED=lv=>lv*15;
function PST(){const P=STA.pet=STA.pet||{};P.eggs=P.eggs||{};P.ek=P.ek||{};if(!P.list){P.list=[];for(const id in P.own||{}){const o=P.own[id];P.list.push({u:'p'+(P.n=(P.n||0)+1),id,lv:o.lv||1,xp:o.xp||0,st:o.st||0,pas:o.pas});if(P.carry===id)P.carry='p'+P.n}delete P.own}return P}
const petGet=u=>{const P=STA.pet;return P&&P.list?P.list.find(o=>o.u===u):null};
const petCur=()=>{const P=STA.pet;return P&&P.carry&&P.carry[0]!=='e'?petGet(P.carry):null};
const petVal=o=>o?(o.lv||1)+(o.st||0):0;
function petOwn(k){const o=petCur();return o&&o.pas===k?petVal(o)/100:0}/* 只有寵物本身（角色面板 🐾 用） */
function petP(k){return petOwn(k)+riftB(k)+wxB(k)/* 加上裂隙祝福、天氣季節 */}
function petTag(){const o=petCur();return o?o.id+'.'+(o.st||0):''}
const petName=o=>o&&(o.nm||PET_DEF[o.id].n)||'';
const pasTxt=o=>o.pas==='regen'?`每 30 秒回復 ${petVal(o)}% HP／MP`:`${PAS[o.pas]} +${petVal(o)}%`;

/* --- 像素圖：16×16，朝右；自動加深色外框；依星數加裝飾 --- */
const PETIMG=new Map();
/* 各體型的 [皇冠 x, y, 領巾 x, y] */
const PET_ANCH={blob:[6,2,9,10],mush:[6,0,6,7],bat:[6,2,6,10],spider:[9,4,6,10],ghost:[5,0,5,10],dog:[9,0,8,8],bird:[5,1,5,9],golem:[6,1,5,9],fox:[9,-1,7,8],cat:[9,0,7,8],dragon:[10,-1,7,8]};
function petDrawBase(g,ty,p,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},[c1,c2,c3]=p,K='#1a1420',b=f?1:0;
  if(ty==='blob'){R(c1,3,7+b,10,6-b);R(c1,4,5+b,8,2);R(c1,5,4+b,6,1);R(c2,3,12,10,1);R(c3,5,6+b,2,2);R(K,8,8+b,1,2);R(K,11,8+b,1,2)}
  else if(ty==='mush'){R(c1,3,3+b,10,4);R(c1,5,2+b,6,1);R('#ffffff',5,4+b,2,1);R('#ffffff',9,3+b,2,2);R(c2,5,7+b,6,5-b);R(K,7,9,1,1);R(K,10,9,1,1);R(c3,5,12,2,1);R(c3,9,12,2,1)}
  else if(ty==='bat'){R(c1,6,6,5,5);R(c1,6,4,1,2);R(c1,10,4,1,2);if(f){R(c2,1,4,5,2);R(c2,11,4,5,2);R(c2,2,6,3,1);R(c2,12,6,3,1)}else{R(c2,1,7,5,2);R(c2,11,7,5,2);R(c2,2,9,2,1);R(c2,13,9,2,1)}R(c3,8,7,1,1);R(c3,10,7,1,1);R(c2,7,11,1,1);R(c2,9,11,1,1)}
  else if(ty==='spider'){R(c1,4,6,7,5);R(c1,10,7,3,3);for(const x of[3,6,9])R(c2,x,11,1,2+(f&&x===6?0:1));R(c2,2,9,2,1);R(c2,12,11,1,2);R(c3,11,8,1,1);R(c3,12,8,1,1);R(c3,6,7,2,1)}
  else if(ty==='ghost'){R(c1,4,3+b,8,9);R(c1,5,2+b,6,1);R(c1,4,12+b,2,1);R(c1,7,12+b,2,1);R(c1,10,12+b,2,1);R(c2,4,11+b,8,1);R(K,7,6+b,1,2);R(K,10,6+b,1,2);R(c3,6,9+b,1,1);R(c3,11,9+b,1,1);R(c3,13,2,1,1);R(c3,2,6,1,1)}
  else if(ty==='dog'){R(c1,3,7,8,4);R(c1,9,3,5,5);R(c2,9,2,2,2);R(c2,13,7,1,1);R(c1,1,5,2,3);R(c2,5,8,1,2);R(c2,7,8,1,2);R(c2,4,11,2,2+(f?0:1));R(c2,9,11,2,2+(f?1:0));R(c3,12,5,1,1);R(K,13,6,1,1)}
  else if(ty==='bird'){R(c1,4,4+b,8,8);R(c1,5,3+b,6,1);R(c3,6,7+b,4,4);R(c2,3,6+b,2,4-(f?1:0));R(c2,11,6+b,2,4-(f?1:0));R('#ffa030',12,6+b,2,1);R(K,10,5+b,1,1);R('#ffa030',6,12,1,2);R('#ffa030',9,12,1,2);R(c2,6,2+b,1,1)}
  else if(ty==='golem'){R(c1,3,4+b,10,8);R(c1,5,3+b,6,1);R(c2,3,11,4,3);R(c2,9,11,4,3);R(c2,1,6+b,2,4);R(c2,13,6+b,2,4);R(c3,6,6+b,1,1);R(c3,9,6+b,1,1);R(c2,7,4+b,1,2);R(c2,5,9+b,5,1)}
  else if(ty==='fox'){R(c1,4,7,7,4);R(c1,9,3,5,5);R(c1,9,1,1,2);R(c1,12,1,1,2);R(c3,12,6,2,2);R(K,13,6,1,1);R(K,11,4,1,1);R(c1,0,4+b,4,3);R(c3,0,4+b,2,1);R(c3,5,9,4,2);R(c2,4,11,2,2+(f?0:1));R(c2,9,11,2,2+(f?1:0))}
  else if(ty==='cat'){R(c1,4,7,7,4);R(c1,9,3,5,5);R(c1,9,2,1,1);R(c1,13,2,1,1);R(c3,11,5,1,1);R(c3,13,5,1,1);R(c1,2,2+b,1,6);R(c1,3,2+b,1,1);R(c2,4,10,7,1);R(c2,4,11,2,2);R(c2,9,11,2,2);R('#ff9ac0',12,7,1,1)}
  else if(ty==='deer'){R(c1,3,7,8,4);R(c1,9,4,4,4);R(c1,12,6,2,2);R('#ff3030',14,6,1,1);R(c3,4,9,6,2);R(K,11,5,1,1);R(c2,10,0,1,4);R(c2,9,1,1,1);R(c2,11,1,1,1);R(c2,12,0,1,4);R(c2,13,1,1,1);R(c1,8,5,1,1);R(c2,4,11,2,2+(f?0:1));R(c2,9,11,2,2+(f?1:0));R(c3,2,7,1,2);R('#d02a30',9,8,3,1);R('#f0c040',10,9,1,1)}
  else if(ty==='dragon'){R(c1,4,7,8,5);R(c1,10,3,5,5);R(c3,11,1,1,2);R(c3,13,1,1,2);if(f){R(c2,3,2,5,4);R(c2,4,1,3,1)}else{R(c2,3,5,5,3);R(c2,2,7,2,1)}R(c1,1,9,3,2);R(c1,0,8,1,1);R(c3,6,9,4,2);R('#ff3030',13,5,1,1);R(c2,5,12,2,1);R(c2,9,12,2,1);R('#ffffff',14,7,1,1)}}
function petOutline(c){const g=c.getContext('2d'),W=c.width,H=c.height,D=g.getImageData(0,0,W,H),d=D.data,o=new Uint8ClampedArray(d);const A=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>40;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(A(x,y))continue;if(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)){const i=(y*W+x)*4;o[i]=26;o[i+1]=18;o[i+2]=30;o[i+3]=255}}g.putImageData(new ImageData(o,W,H),0,0)}
function petCanvas(id,st,f){const k=id+'|'+st+'|'+f;if(PETIMG.has(k))return PETIMG.get(k);const D=PET_DEF[id];if(!D)return null;const c=cv(20,20),g=c.getContext('2d');g.translate(2,3);petDrawBase(g,D.ty,D.p,f);
  const R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const A=PET_ANCH[D.ty]||[5,1,5,9];
  if(st>=1){const sc=st>=4?'#ff5a8a':'#e04848';R(sc,A[2],A[3],4,1);R(sc,A[2]+1,A[3]+1,1,2)}/* 領巾 */
  if(st>=3){const gc=st>=5?'#ffd040':'#d8d8e8',[x,y]=A;R(gc,x,y+1,5,1);R(gc,x,y,1,1);R(gc,x+2,y,1,1);R(gc,x+4,y,1,1);if(st>=5)R('#ff3060',x+2,y+1,1,1)}/* 小皇冠 */
  g.setTransform(1,0,0,1,0,0);petOutline(c);PETIMG.set(k,c);return c}
function eggCanvas(ch,f){const k='egg'+ch+'|'+f;if(PETIMG.has(k))return PETIMG.get(k);const c=cv(20,20),g=c.getContext('2d'),[a,b]=EGG_DEF[ch].c,R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},t=f?1:0;
  R(a,6,4+t,8,12-t);R(a,7,3+t,6,1);R(a,5,7+t,10,7-t);R(b,7,7+t,2,2);R(b,11,10+t,2,2);R(b,8,13,3,1);R('#ffffff',8,5+t,2,1);petOutline(c);PETIMG.set(k,c);return c}
const PETURL=new Map();
function petIcon(tag,sc=3){const k=tag+'@'+sc;if(PETURL.has(k))return PETURL.get(k);let src=null;if(/^e[1-4]$/.test(tag))src=eggCanvas(+tag[1],0);else{const[id,st]=String(tag).split('.');src=petCanvas(id,+st||0,0)}if(!src)return '';
  const c=cv(src.width*sc,src.height*sc),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,0,0,c.width,c.height);const u=c.toDataURL();PETURL.set(k,u);return u}

/* --- 掉蛋、孵化、升級 --- */
function petEggGive(ch,n,why){const P=PST();P.eggs[ch]=(P.eggs[ch]||0)+n;logLoot(`🥚 ${why||'獲得'}「<b style="color:${EGG_DEF[ch].c[1]}">${EGG_DEF[ch].n}</b>」×${n}！到「隊伍 → 寵物」帶著牠孵化`)}
function petOnKill(s){const P=PST();
  if(s.kind==='boss'&&scene==='dungeon'){const ch=Math.min(4,Math.max(1,curCh||1));let r=curFloor>=10?.18:.08;/* v10.4 機率提高 */if(MOD&&(MOD.kind==='hard'||MOD.kind==='rift'))r*=2;else if(MOD&&MOD.kind==='daily')r*=1.5;
    if(Math.random()<r){petEggGive(ch,1,'魔王掉落了');pop(pl.x,pl.y-90,'寵物蛋！',EGG_DEF[ch].c[1]);sfx('level');burst(s.x,s.y-30,EGG_DEF[ch].c.concat('#ffffff'),26,100)}}
  if(!P.carry)return;
  if(P.carry[0]==='e'){const ch=+P.carry[1];if(!(P.eggs[ch]>0)){P.carry=null;return}P.ek[ch]=(P.ek[ch]||0)+1;if(P.ek[ch]>=EGG_NEED[ch])petHatch(ch);return}
  const o=petCur();if(!o||o.lv>=10)return;o.xp=(o.xp||0)+1;if(o.xp>=PET_LVNEED(o.lv)){o.xp=0;o.lv++;pop(pl.x,pl.y-96,PET_DEF[o.id].n+' 升到 Lv '+o.lv+'！','#ffd870');sfx('level');PETURL.clear()}}
function petHatch(ch){const P=PST();P.eggs[ch]--;P.ek[ch]=0;const rare=Math.random()<.04,pool=rare?['dragon','phoenix']:PET_IDS.filter(id=>PET_DEF[id].ch===ch),id=pool[Math.random()*pool.length|0],D=PET_DEF[id],L=D.rare?PAS_R:PAS_N;
  const dup=P.list.some(o=>o.id===id),o={u:'p'+(P.n=(P.n||0)+1),id,lv:1,xp:0,st:0,pas:L[Math.random()*L.length|0]};P.list.push(o);
  const msg=`孵出了${D.rare?'稀有寵物':''}「${D.n}」！被動：${pasTxt(o)}${dup?'（已經有同樣的寵物，可以分開培養或拿來升星）':''}`;
  if(P.carry==='e'+ch&&!(P.eggs[ch]>0))P.carry=o.u;
  say('🐣 '+msg);logLoot('🐣 '+msg);sfx('level');burst(pl.x,pl.y-30,D.rare?['#ffd040','#ffffff','#ff8ac0']:EGG_DEF[ch].c.concat('#ffffff'),40,120);fxPillar&&fxPillar(pl.x,pl.y,D.rare?'#ffd040':EGG_DEF[ch].c[1],1);petPos=null;cloudSave()}
const petStarCost=o=>o&&o.st<5?STAR_NEED[o.st]:0;
/* 升星：用相同種類的其他寵物當材料（同行中的不能當材料） */
function petStarUp(u,mats){const P=PST(),o=petGet(u),need=petStarCost(o);if(!o||!need||mats.length!==need)return false;const M=mats.map(petGet);if(M.some(m=>!m||m.id!==o.id||m.u===o.u||m.u===P.carry))return false;
  P.list=P.list.filter(m=>!mats.includes(m.u));o.st++;PETURL.clear();sfx('level');burst(pl.x,pl.y-30,['#ffd040','#ffffff'],30,110);return true}
let petPos=null,petRegenT=0;
function petTick(dt){const P=STA.pet;if(!P||!P.carry||P.carry[0]==='e'){petPos=null;return}/* 孵化中的蛋不顯示在畫面上 */const tr=trail[Math.max(0,trail.length-1-6)]||[pl.x,pl.y];let tx=tr[0]+(pl.dir==='up'||pl.dir==='down'?20:0),ty=tr[1]+2;/* 玩家和第一位隊友之間；上下走時偏到旁邊，不會擋在頭上 */
  if(Math.hypot(tx-pl.x,ty-pl.y)<20){tx=pl.x+(pl.dir==='right'?-24:24);ty=pl.y+4}/* 站著不動時待在主角身旁，不疊在身上 */
  if(!petPos||Math.hypot(petPos.x-pl.x,petPos.y-pl.y)>260)petPos={x:pl.x-18,y:pl.y+6,face:1,mv:0,t:0};const dx=tx-petPos.x,dy=ty-petPos.y,d=Math.hypot(dx,dy);
  if(d>6){const sp=Math.max(pl.spd*1.15,d>60?200:90)*dt,k=Math.min(1,sp/d);petPos.x+=dx*k;petPos.y+=dy*k;petPos.mv=1;if(Math.abs(dx)>1)petPos.face=dx>0?1:-1}else{petPos.mv=0;petPos.face=pl.x>petPos.x?1:-1}petPos.t+=dt;
  {const o=petCur();if(o&&o.pas==='regen'){petRegenT+=dt;if(petRegenT>=30){petRegenT=0;const v=petVal(o)/100;if(pl.hp>0&&(pl.hp<pl.max||pl.mp<pl.maxMp)){pl.hp=Math.min(pl.max,pl.hp+Math.round(pl.max*v));pl.mp=Math.min(pl.maxMp,pl.mp+Math.round(pl.maxMp*v));pop(petPos.x,petPos.y-40,'💚 回復','#9cf0a0')}}}}}
function petDrawAt(tag,x,y,face,t,mv){const X=Math.round(x)-camX,Y=Math.round(y)-camY;if(X<-60||X>VW+60||Y<-60||Y>VH+60)return;const isEgg=tag[0]==='e',[id,s]=tag.split('.'),st=+s||0,f=Math.floor(t*(mv?7:2.5))%2;
  const im=isEgg?eggCanvas(+tag[1],f):petCanvas(id,st,f);if(!im)return;const D=PET_DEF[id],fly=!isEgg&&/bat|ghost|bird|dragon/.test(D.ty),hov=fly?Math.round(6+Math.sin(t*4)*2):0;
  ctx.globalAlpha=.3;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,9,3,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(st>=5)goldAura(X,Y-hov+12,0);
  if(st>=4){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.15*Math.sin(t*3);const gr=ctx.createRadialGradient(X,Y-14-hov,2,X,Y-14-hov,22);gr.addColorStop(0,D.p[2]);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(X,Y-14-hov,22,0,7);ctx.fill();ctx.restore()}
  const w=im.width*2,h=im.height*2;if(face<0){ctx.save();ctx.translate(X+w/2,Y-h+6-hov);ctx.scale(-1,1);ctx.drawImage(im,0,0,w,h);ctx.restore()}else ctx.drawImage(im,X-w/2,Y-h+6-hov,w,h);
  if(st>=2&&Math.random()<.06)parts.push({x:x+(Math.random()-.5)*20,y:y-14-hov-Math.random()*16,vx:0,vy:-18,life:.6,col:st>=5?'#ffe070':D.p[2]});
  if(st>=5)goldAura(X,Y-hov+12,1)}
function petDrawItems(list){petTick(RDT||.016);const P=STA.pet;if(petPos&&P&&P.carry){const tag=petTag();if(tag)list.push({y:petPos.y,f:()=>petDrawAt(tag,petPos.x,petPos.y,petPos.face,petPos.t,petPos.mv)})}
  if(scene==='village'&&typeof OPS!=='undefined')for(const o of OPS.values()){if(!o.pt||o.pt[0]==='e')continue;if(!o._pp)o._pp={x:o.x-18,y:o.y+6,t:0,face:1};const q=o._pp,tx=o.x+(o.dir==='left'?16:-16),ty=o.y+6,dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy);
    if(d>200){q.x=tx;q.y=ty}else if(d>5){const k=Math.min(1,(RDT||.016)*6);q.x+=dx*k;q.y+=dy*k;q.mv=1;if(Math.abs(dx)>1)q.face=dx>0?1:-1}else q.mv=0;q.t+=RDT||.016;list.push({y:q.y,f:()=>petDrawAt(o.pt,q.x,q.y,q.face,q.t,q.mv)})}}

/* --- 隊伍 → 寵物 分頁 --- */
let petMsg='',petSp=null,petSel=null,petMat=[];
const pasShort=o=>o.pas==='regen'?`回復 ${petVal(o)}%`:`${PAS[o.pas].replace('全隊移動速度','全隊移速').replace('素材掉落','素材')} +${petVal(o)}%`;
function rPet(){const P=PST(),C=P.carry,cur=petCur(),L=P.list,sp=[...new Set(L.map(o=>o.id))];if(petSel&&!petGet(petSel))petSel=null;if(!petSp)petSp=cur?cur.id:sp[0]||null;
  let curH;if(!C)curH=`<div class="pcur none"><p>目前沒有帶任何寵物或蛋。<br>寵物要帶上場，能力才會生效喔！</p></div>`;
  else if(C[0]==='e'){const ch=+C[1],k=P.ek[ch]||0;curH=`<div class="pcur"><img src="${petIcon('e'+ch,4)}" alt=""><div><b>${EGG_DEF[ch].n}（孵化中）</b><small>打倒魔物就能孵化，還差 ${EGG_NEED[ch]-k} 隻</small><i class="pbar"><em style="width:${k/EGG_NEED[ch]*100}%"></em></i><small>${k} / ${EGG_NEED[ch]}・4% 機率孵出稀有寵物</small></div></div>`}
  else if(cur){const D=PET_DEF[cur.id];curH=`<div class="pcur${cur.st>=5?' gold':''}"><img src="${petIcon(cur.id+'.'+cur.st,4)}" alt=""><div><b>${escH(petName(cur))}${D.rare?' <span class="prare">稀有</span>':''}</b><span class="pst">${'★'.repeat(cur.st)}${'☆'.repeat(5-cur.st)}</span><small>Lv ${cur.lv}${cur.lv<10?`・升級還差 ${PET_LVNEED(cur.lv)-(cur.xp||0)} 隻魔物`:'・已滿級'}</small>${cur.lv<10?`<i class="pbar"><em style="width:${(cur.xp||0)/PET_LVNEED(cur.lv)*100}%"></em></i>`:''}<p class="ppas">✨ ${pasTxt(cur)}</p></div></div>`}
  else curH=`<div class="pcur none"><p>同行的寵物不見了，請重新選一隻。</p></div>`;
  const eggs=[1,2,3,4].map(ch=>{const n=P.eggs[ch]||0,on=C==='e'+ch;return `<div class="pegg${n?'':' off'}"><img src="${petIcon('e'+ch,2)}" alt=""><b>${EGG_DEF[ch].n}</b><small>×${n}${P.ek[ch]?`・進度 ${P.ek[ch]}/${EGG_NEED[ch]}`:''}</small><button data-act="pegg" data-v="${ch}" ${n&&!on?'':'disabled'}>${on?'孵化中':'帶著孵化'}</button></div>`}).join('');
  const dex=PET_IDS.map(id=>{const n=L.filter(o=>o.id===id).length,D=PET_DEF[id];if(!n)return `<div class="pdx no" title="${D.ev?'聖誕活動：用拐杖糖兌換':D.rare?'稀有寵物：任何蛋都有機會孵出':EGG_DEF[D.ch].n+'孵化'}"><span>？</span><small>${D.ev?'活動':D.rare?'稀有':'第 '+D.ch+' 章'}</small></div>`;
    const best=L.filter(o=>o.id===id).reduce((a,o)=>o.st>a.st?o:a);return `<button class="pdx${id===petSp?' sel':''}${cur&&cur.id===id?' on':''}${best.st>=5?' gold':''}" data-act="psp" data-v="${id}"><img src="${petIcon(id+'.'+best.st,2)}" alt=""><b>${D.n}</b><small>×${n}</small></button>`}).join('');
  let ins='';if(petSp&&sp.includes(petSp)){const D=PET_DEF[petSp],G=L.filter(o=>o.id===petSp).sort((a,b)=>b.st-a.st||b.lv-a.lv),main=petSel&&petGet(petSel)&&petGet(petSel).id===petSp?petGet(petSel):null,need=petStarCost(main);petMat=petMat.filter(u=>G.some(o=>o.u===u)&&u!==(main&&main.u));
    ins=`<h4>${D.n}<span>共 ${G.length} 隻・點一隻來帶著或升星</span></h4><div class="pins">${G.map(o=>{const isM=main&&o.u===main.u,isMat=petMat.includes(o.u),canMat=main&&!isM&&need&&o.u!==C;return `<div class="pin${isM?' sel':''}${isMat?' mat':''}${o.u===C?' on':''}${o.st>=5?' gold':''}"><button class="pinb" data-act="pins" data-v="${o.u}"><img src="${petIcon(o.id+'.'+o.st,2)}" alt="">${o.nm?`<i class="pinm">${escH(o.nm)}</i>`:''}<b>Lv${o.lv} ${o.st?'★'.repeat(o.st):'☆'}</b><small>${pasShort(o)}</small>${o.u===C?'<em>同行中</em>':''}</button>${canMat?`<button class="pmat" data-act="pmat" data-v="${o.u}">${isMat?'✔ 當材料':'當材料'}</button>`:''}</div>`}).join('')}</div>`;
    if(main)ins+=`<div class="pdet"><b>${escH(petName(main))}</b><span class="pst">${'★'.repeat(main.st)}${'☆'.repeat(5-main.st)}</span><small>Lv ${main.lv}・✨ ${pasTxt(main)}${C===main.u?'<em class="pon">生效中</em>':'<em class="poff">帶上場才有效果</em>'}</small><div class="acts"><button data-act="pcarry" data-v="${main.u}" ${C===main.u?'disabled':''}>${C===main.u?'同行中':'帶著牠'}</button>${need?`<button class="pri" data-act="pstar" data-v="${main.u}" ${petMat.length===need?'':'disabled'}>升星（選 ${need} 隻相同寵物當材料：已選 ${petMat.length}）</button>`:'<button disabled>已滿 5 星</button>'}${C?`<button data-act="poff">讓寵物休息</button>`:''}</div><div class="pren"><input id="petNm" maxlength="8" placeholder="幫牠取名字（最多 8 字）" value="${escH(petNmDraft!=null&&petNmFor===main.u?petNmDraft:(main.nm||''))}" data-u="${main.u}"><button data-act="pren" data-v="${main.u}">改名</button></div>${need&&G.length-1<need?`<p class="hint2">還需要 ${need-(G.length-1)} 隻「${D.n}」才能升星（同行中的那隻可以先換下來再當材料）</p>`:''}</div>`}
  return `<div class="petw"><div class="petL">${curH}<h4>寵物蛋</h4><div class="peggs">${eggs}</div></div><div class="petR"><h4>寵物圖鑑 <span>${sp.length} / ${PET_IDS.length} 種・共 ${L.length} 隻</span></h4><div class="pdex">${dex}</div>${ins}${petMsg?`<p class="limsg">${petMsg}</p>`:''}</div></div>`}
MENUS.pet={title:'寵物',tabs:['寵物與圖鑑'],r:[rPet]};
document.getElementById('bPet').addEventListener('click',()=>menuOpen==='pet'?closeMenu():openMenu('pet'));
addEventListener('keydown',e=>{if(e.code!=='KeyY'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;if(talk||(menuOpen&&menuOpen!=='pet'))return;menuOpen==='pet'?closeMenu():openMenu('pet')});
let petNmDraft=null,petNmFor=null;mB.addEventListener('input',e=>{if(e.target.id==='petNm'){petNmDraft=e.target.value;petNmFor=e.target.dataset.u}});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='pet')return;const a=b.dataset.act,v=b.dataset.v,P=PST();
  if(a==='pegg'){P.carry='e'+v;petPos=null;petMsg=`帶著${EGG_DEF[v].n}，打倒魔物就會慢慢孵化～`}
  else if(a==='psp'){petSp=v;petSel=null;petMat=[];petMsg=''}
  else if(a==='pins'){petSel=petSel===v?null:v;petMat=[];petMsg=''}
  else if(a==='pmat'){petMat.includes(v)?petMat.splice(petMat.indexOf(v),1):petMat.push(v);const need=petStarCost(petGet(petSel));if(petMat.length>need)petMat.shift()}
  else if(a==='pcarry'){P.carry=v;petPos=null;petMat=petMat.filter(u=>u!==v);petMsg=`${petName(petGet(v))} 跟在你身邊了！`;sfx('ui')}
  else if(a==='poff'){P.carry=null;petMsg='寵物回去休息了'}
  else if(a==='pren'){const o=petGet(v),nm=(petNmDraft||'').replace(/[<>&"']/g,'').trim().slice(0,8);if(!o)return;if(petNmFor!==v)return;petNmDraft=null;if(nm)o.nm=nm;else delete o.nm;petMsg=nm?`${PET_DEF[o.id].n} 改名為「${nm}」！`:'已恢復原本的名字'}
  else if(a==='pstar'){const o=petGet(v);petMsg=petStarUp(v,petMat.slice())?`${PET_DEF[o.id].n} 升到 ${o.st} 星！被動變成 ${pasTxt(o)}`:'材料數量不對喔';petMat=[]}
  else return;cloudSave();renderMenu()});
ACH.push(['pet','寵物收藏家','收集不同種類的寵物',()=>new Set(((STA.pet&&STA.pet.list)||[]).map(o=>o.id)).size,[1,4,8,14],[3000,10000,30000,80000],' 種','col'],
 ['pet5','寵物大師','培養 5 星寵物',()=>((STA.pet&&STA.pet.list)||[]).filter(o=>o.st>=5).length,[1,3],[20000,60000],' 隻','grow'],
 ['petlv','寵物訓練師','寵物升到 Lv 10',()=>((STA.pet&&STA.pet.list)||[]).filter(o=>o.lv>=10).length,[1,5],[10000,40000],' 隻','grow']);
