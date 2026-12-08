/* ===== 英雄練功場（v13.2） =====
   英雄祝福東邊的空地會一直生出練功用的魔物，沒帶上場的隊友（休憩所裡的）會自己過去打。
   經驗是「依時間」給的：線上每分鐘約 3% 的升級經驗（落後主角每 10 級再多 1 倍），離線（或畫面關掉超過 90 秒）減半、最多算 12 小時。
   隊友最多只會練到主角的等級。只給經驗：不會掉金幣、素材、裝備、寵物蛋。
   練功魔物不在 slimes 裡：主角打不到、也不會攻擊主角。 */
const TRN=[],TSHOT=[];let trnSpT=0;
const TRN_MAX=18,IDLE_RATE=.03/60,IDLE_OFF=.5,IDLE_CAP=12*3600,IDLE_GAP=90;
const TRN_K=['slime','slime','gslime','bat','mush','skel'];
function trnBox(){return{x0:RX(TF.x0+16)*F,x1:RX(TF.x1-10)*F,y0:(TF.y0+16)*F,y1:(TF.y1-8)*F}}
function trnSpawn(){const B=trnBox(),k=TRN_K[Math.random()*TRN_K.length|0];
  const m={kind:k,x:B.x0+Math.random()*(B.x1-B.x0),y:B.y0+Math.random()*(B.y1-B.y0),hp:k==='skel'?4:3,hurt:0,t:Math.random()*3,mt:Math.random()*2,tx:0,ty:0,born:.5};m.max=m.hp;m.tx=m.x;m.ty=m.y;TRN.push(m);
  if(inView(m.x,m.y))fxRing(m.x,m.y-6,'#c080ff',4,22,.45,2)}
const inView=(x,y)=>x>camX-40&&x<camX+VW+40&&y>camY-40&&y<camY+VH+80;
function trnUpdate(dt){if(scene!=='village')return;
  const want=RESTERS.length?TRN_MAX:6;trnSpT-=dt;if(TRN.length<want&&trnSpT<=0){trnSpawn();trnSpT=TRN.length<want/2?.15:.7}
  const B=trnBox();for(const m of TRN){m.t+=dt;m.hurt=Math.max(0,m.hurt-dt);m.born=Math.max(0,m.born-dt);m.mt-=dt;
    if(m.mt<=0){m.mt=1.5+Math.random()*2.5;m.tx=Math.max(B.x0,Math.min(B.x1,m.x+(Math.random()-.5)*90));m.ty=Math.max(B.y0,Math.min(B.y1,m.y+(Math.random()-.5)*70))}
    const dx=m.tx-m.x,dy=m.ty-m.y,d=Math.hypot(dx,dy);if(d>2&&m.hurt<=0){const sp=(m.kind==='bat'?40:16)*dt;m.x+=dx/d*Math.min(sp,d);m.y+=dy/d*Math.min(sp,d)}}
  for(let i=TSHOT.length-1;i>=0;i--){const s=TSHOT[i],T=s.T;if(!T||T.hp<=0||!TRN.includes(T)){TSHOT.splice(i,1);continue}const dx=T.x-s.x,dy=T.y-14-s.y,d=Math.hypot(dx,dy),st=s.sp*dt;if(d<=st+4){TSHOT.splice(i,1);trnHit(s.r,T,s.dmg)}else{s.x+=dx/d*st;s.y+=dy/d*st}}}
/* 休憩所隊友：找最近的練功魔物 → 走過去 → 打。回傳 true 表示這一幀已經處理過（不再閒晃） */
function trnRester(r,dt){if(!TRN.length)return false;const role=ALLY_DEF[r.id].role,far=role!=='atk',rng=far?110:24;r.atkT=(r.atkT||Math.random())-dt;r.punch=Math.max(0,(r.punch||0)-dt);
  if(!r.T||r.T.hp<=0||!TRN.includes(r.T)){let bd=1e9,bt=null;for(const m of TRN){if(m.born>0)continue;const n=RESTERS.filter(q=>q!==r&&q.T===m).length,d=Math.hypot(m.x-r.x,m.y-r.y)+n*80;if(d<bd){bd=d;bt=m}}r.T=bt;if(!bt)return false}
  const T=r.T,dx=T.x-r.x,dy=T.y-r.y,d=Math.hypot(dx,dy);
  if(d>rng){const sp=(d>200?95:62)*dt;r.x+=dx/d*sp;r.y+=dy/d*sp;r.moving=true;r.walk+=dt;r.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');return true}
  r.moving=false;r.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
  if(r.atkT<=0){r.atkT=.85+Math.random()*.35;r.punch=.2;const col=role==='heal'?'#9effb0':role==='mana'?'#7ac8ff':role==='magic'?(ALLY_DEF[r.id].el==='fire'?'#ff9a40':'#7ad0ff'):role==='range'?'#e8e0c0':'#ffffff';
    if(far)TSHOT.push({r,T,x:r.x,y:r.y-22,sp:role==='range'?380:260,col,dmg:1});else{if(inView(T.x,T.y))fxSlash(T.x,T.y-10,18,'#ffffff');trnHit(r,T,1.5)}}
  return true}
function trnHit(r,T,dmg){if(T.hp<=0)return;T.hp-=dmg;T.hurt=.12;if(!inView(T.x,T.y)){if(T.hp<=0)trnKill(r,T);return}burst(T.x,T.y-10,['#ffffff','#ffd080'],3,50);if(T.hp<=0)trnKill(r,T)}
function trnKill(r,T){const i=TRN.indexOf(T);if(i>=0)TRN.splice(i,1);if(inView(T.x,T.y)){burst(T.x,T.y-8,T.kind==='gslime'?['#7aff8a','#d0ffd0']:T.kind==='skel'?['#e8e0d0','#a09880']:['#b0e0ff','#ffffff'],10,80);
    if(r&&r.acc>=1){pop(r.x,r.y-56,'+'+Math.round(r.acc)+' EXP','#ffd27a');r.acc=0}}}
const TRN_IMG=m=>{const H=m.hurt>0;if(m.kind==='slime')return H?up2c(SLIME_W):up2c(SLIME);if(m.kind==='bat')return(H?MOBW.bat:MOBIMG.bat)[Math.floor(m.t*10)%2];return H?MOBW[m.kind]:MOBIMG[m.kind]};
function trnDraw(m){const img=TRN_IMG(m);if(!img)return;const X=Math.round(m.x)-camX,Y=Math.round(m.y)-camY,fly=m.kind==='bat'?14+Math.sin(m.t*5)*3:0,bob=!fly&&Math.sin(m.t*6+m.x)>.4?1:0;
  ctx.globalAlpha=.5;ctx.drawImage(SH.sl,X-5,Y-2);ctx.globalAlpha=m.born>0?1-m.born/.5:1;ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2-fly+bob));ctx.globalAlpha=1}
function drawTShots(){if(!TSHOT.length)return;ctx.save();ctx.globalCompositeOperation='lighter';for(const s of TSHOT){const X=s.x-camX,Y=s.y-camY;ctx.fillStyle=s.col;ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(X,Y,6,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillRect(X-2,Y-2,4,4)}ctx.restore()}

/* ===== 依時間累積經驗（線上、離線都算） ===== */
function idleIds(){return pl.owned.filter(id=>!pl.party.includes(id)&&ALLY_LV[id])}
/* 給一位隊友 s 秒的練功經驗；回傳獲得的經驗（會跨等級，最多到主角等級） */
function idleGive(id,s,mul){const L=ALLY_LV[id];STA.idleF=STA.idleF||{};let f=STA.idleF[id]||0,g=0;
  while(s>0&&L.lv<pl.lv){const nd=need(L.lv),ps=nd*IDLE_RATE*mul*(1+Math.min(4,(pl.lv-L.lv)/10))/* 落後主角越多練越快，最多 5 倍 */,left=nd-L.exp-f;if(left<=ps*s){s-=left/ps;g+=left;L.lv++;L.exp=0;f=0}else{f+=ps*s;g+=ps*s;s=0}}
  const w=Math.floor(f);L.exp+=w;f-=w;if(L.lv>=pl.lv)f=0;STA.idleF[id]=f;return g}
function idleRun(now){const last=STA.idleAt;STA.idleAt=now;if(!last||now<=last)return null;let s=(now-last)/1000;const off=s>IDLE_GAP;if(off)s=Math.min(s,IDLE_CAP);
  const rep=[];for(const id of idleIds()){const lv0=ALLY_LV[id].lv,g=idleGive(id,s,off?IDLE_OFF:1);if(g>0){rep.push({id,lv0,lv:ALLY_LV[id].lv,g});const r=RESTERS.find(q=>q.id===id);if(r){r.acc=(r.acc||0)+g;if(ALLY_LV[id].lv>lv0&&scene==='village'){pop(r.x,r.y-70,'Lv '+ALLY_LV[id].lv+'！','#ffd27a');burst(r.x,r.y-30,['#ffd27a','#ffffff'],14,90)}}}}
  if(rep.some(e=>e.lv>e.lv0))ahudC._k='';
  if(off&&s>=300&&rep.length)idleReport(s,rep);return{off,s,rep}}
setInterval(()=>{if(ONLINE&&document.visibilityState==='visible')idleRun(Date.now())},5000);
function idleReport(s,rep){if(/[?&]autotest\b/.test(location.search)&&!window.__idleShow)return;const el=document.getElementById('exitDlg');if(!el||menuOpen)return;
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),dur=(h?h+' 小時 ':'')+m+' 分鐘';
  el.innerHTML=`<div class="dbox idleRep"><h3>⚔ 英雄練功場・離線報告</h3><p>你不在的這 <b>${dur}</b>，休憩所的隊友在練功場打怪練功：</p><div class="irl">`+rep.map(e=>`<div class="iri"><img src="${ALLY_SRC[e.id][2]}" alt=""><b>${ALLY_DEF[e.id].name}</b><span>${e.lv>e.lv0?`Lv ${e.lv0} → <em>Lv ${e.lv}</em>`:'Lv '+e.lv}</span><small>+${Math.round(e.g).toLocaleString()} EXP</small></div>`).join('')+`</div><p class="hint2">落後主角越多練得越快；離線時經驗減半，最多累積 12 小時；隊友最高練到主角等級。練功場只給經驗，不會有掉落物。</p><div class="row"><button id="irOk">太好了</button></div></div>`;
  el.hidden=false;menuOpen='exitdlg';document.getElementById('irOk').onclick=()=>{el.hidden=true;if(menuOpen==='exitdlg')menuOpen=null;sfx('ui')};sfx('level')}
