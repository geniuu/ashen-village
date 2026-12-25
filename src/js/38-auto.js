/* ===== 內掛：自動掛機（v15.0） =====
   把「Ashen AFK 外掛」的功能做進遊戲裡，所有玩家都能用（成績照常計算）。
   模式：巡邏打怪／地城尋王／單層完整攻略（選難度、章、關、次數 1～50）／困難連續突破／今日挑戰／無盡裂隙。
   做法：遊戲內直接讀取地圖、魔物與所有招式範圍（不用看畫面猜），
     1. 移動：地城用格子 BFS 找路；村莊直接走＋繞障礙。
     2. 戰鬥：自動攻擊（沿用設定的自動攻擊）、保持射程距離風箏；技能／必殺可勾選。
     3. 閃避：每 0.1 秒在周圍 33 個落點評估危險度（預警圈、彈幕、光束、擴散環、地雷、隕石、審判綠圈、魔王本體），選安全又能接近目標的位置。
     4. 流程：開寶箱、走樓梯、選裂隙祝福、倒下時在魔王房門口重來（最多 3 次）。
   手動操作（方向鍵／搖桿）會暫時接手 1.5 秒；F8 啟動／停止。 */
const AUTO={skip:new Set(),prog:null,unstick:0,ux:0,uy:0,on:false,mode:'stage',sk:true,ult:true,diff:'normal',ch:1,f:1,rep:1,done:0,fail:0,ph:'',msg:'待機中',ix:0,iy:0,path:null,pathT:0,pathFor:'',decT:0,goal:null,man:0,stuckT:0,lastP:null,chT:0,retry:0,wasAtk:null,startedAt:0,deadT:0,busyT:0,riftStart:0};
const AUTO_MODES=[['patrol','巡邏打怪','在目前位置自動找怪打'],['boss','地城尋王','在目前的地城直接找魔王打'],['stage','單層完整攻略','選好章節與樓層，自動重複攻略（開寶箱、打王、回村再進）'],['hard','困難連續突破','依序挑戰還沒通過的困難樓層'],['daily','今日挑戰','自動完成今天的挑戰關卡'],['rift','無盡裂隙','一路往上爬，祝福自動選']];
const BOON_PRI=['atk','hp','vamp','def','cd','spd','exp','gold','mat'];
try{Object.assign(AUTO,JSON.parse(localStorage.getItem('ashenAuto')||'{}'),{on:false,done:0,fail:0})}catch(_){}
function autoSave(){try{localStorage.setItem('ashenAuto',JSON.stringify({mode:AUTO.mode,sk:AUTO.sk,ult:AUTO.ult,diff:AUTO.diff,ch:AUTO.ch,f:AUTO.f,rep:AUTO.rep}))}catch(_){}}
/* 樓層能不能進（跟樓層選單同一套規則） */
function floorOk(C,f,hard){const CL={1:cleared,2:cleared2,3:cleared3,4:cleared4}[C],OP={1:MAXF,2:CH2_OPEN,3:CH3_OPEN,4:CH4_OPEN},HD=STA.hard||{};if(!chOpen(C)||f>OP[C])return false;if(C===1?(f>unlockedFloor()&&!CL[f]):(f>1&&!CL[f-1]&&!CL[f]))return false;/* 跟樓層選單一致：上一層或這一層打過就能選（舊存檔可能只記到後面的樓層） */
  if(hard)return chDone(C)&&(f===1?(C===1||!!HD[(C-1)+'-'+MAXF]):!!HD[C+'-'+(f-1)]);return true}
function autoNextHard(){const HD=STA.hard||{};for(const C of[1,2,3,4])for(let f=1;f<=MAXF;f++)if(!HD[C+'-'+f]&&floorOk(C,f,true))return[C,f];return null}
function autoSay(m){if(AUTO.msg!==m){AUTO.msg=m;autoChip()}}
function autoStart(){if(AUTO.on)return;if(pl.hp<=0&&!menuOpen){say('倒下中，無法掛機');return}Object.assign(AUTO,{on:true,done:0,fail:0,retry:0,path:null,ph:'',startedAt:time,busyT:0,riftStart:0,prog:null,unstick:0});AUTO.skip.clear();AUTO.tmp=new Map();AUTO.gl=null;AUTO.pw=null;AUTO.tgt=null;AUTO.brave=0;AUTO.wn=0;AUTO.wk='';AUTO.wasAtk=SET.autoAtk;SET.autoAtk=1;if(menuOpen==='auto')closeMenu();say('🤖 開始掛機：'+AUTO_MODES.find(m=>m[0]===AUTO.mode)[1]+'（F8 或按「停止」結束）');sfx('level');autoChip()}
function autoStop(why){if(!AUTO.on)return;AUTO.on=false;AUTO.ix=AUTO.iy=0;if(AUTO.wasAtk!==null){SET.autoAtk=AUTO.wasAtk;AUTO.wasAtk=null}if(charge)releaseCharge(charge.slot);say('🤖 掛機結束'+(why?'：'+why:''));autoChip()}
/* ---------- 魔王專屬策略（v15.4，參考 Ashen AFK V3.2.1 的 40 隻魔王策略清冊） ----------
   [類型, 預警邊距 px, 閃避後停攻秒數]
   far＝離開危險區並與魔王拉開距離；lat＝直線／交叉預警優先橫移（光束邊距加大）；ring＝利用環形缺口；
   short＝密集預警只做短距離閃避、貼近輸出；safe＝安全圈優先；mark＝印記不盲目逃；refl＝反射／護盾姿態停攻 */
const BSTRAT={'1-1':['far',18,0.65],'1-2':['lat',16,0.65],'1-3':['far',22,0.85],'1-4':['ring',16,0.65],'1-5':['far',20,0.75],'1-6':['lat',16,0.6],'1-7':['lat',20,0.7],'1-8':['far',22,0.75],'1-9':['far',26,0.8],'1-10':['safe',20,0.65],'2-1':['lat',20,0.65],'2-2':['ring',18,0.65],'2-3':['lat',20,0.65],'2-4':['far',18,0.65],'2-5':['short',15,0.65],'2-6':['far',18,0.8],'2-7':['far',18,0.7],'2-8':['far',20,0.75],'2-9':['lat',22,0.7],'2-10':['safe',22,0.65],'3-1':['lat',18,0.65],'3-2':['far',24,0.75],'3-3':['short',18,0.65],'3-4':['far',24,0.8],'3-5':['far',18,0.75],'3-6':['lat',18,0.65],'3-7':['lat',22,0.7],'3-8':['far',20,0.7],'3-9':['lat',22,0.75],'3-10':['safe',16,0.4],'4-1':['lat',16,0.65],'4-2':['lat',18,0.65],'4-3':['short',14,0.65],'4-4':['far',20,0.75],'4-5':['short',18,0.65],'4-6':['lat',18,0.65],'4-7':['mark',20,0.65],'4-8':['far',18,0.7],'4-9':['ring',24,0.8],'4-10':['refl',20,0.65]};
function bossStrat(){if(window.__noStrat||scene!=='dungeon'||!boss||boss.hp<=0||!boss.active)return null;const S=BSTRAT[curCh+'-'+curFloor];return S?{t:S[0],m:S[1],rec:S[2]}:null}
/* 魔王姿態：反射之盾→完全停攻；鐵壁（物理無效）→停一般攻擊、改用技能；聖光護盾（魔法無效）→不放技能 */
function bossStance(){if(scene==='dungeon'&&boss&&boss.active&&boss.hp>0)return boss.stance||null;if(scene==='village'&&WBE&&typeof wbStance==='function')return wbStance()||null;return null}
/* ---------- 危險度：位置 (x,y) 在接下來 T 秒內會不會被打到（0 = 安全） ---------- */
function segD(px,py,x,y,ang,len){const dx=Math.cos(ang),dy=Math.sin(ang),t=Math.max(0,Math.min(len,(px-x)*dx+(py-y)*dy));return Math.hypot(px-x-dx*t,py-y-dy*t)}
function autoDanger(x,y){let d=0;const ST=AUTO.st,M=ST?ST.m:14,BM=ST&&ST.t==='lat'?10:0;
  for(const h of hazards){if(h.type==='tele'){if(!h.done&&Math.hypot(x-h.x,(y-h.y)*1.1)<h.r+M)d+=h.delay-h.t<.9?6:2}
    else if(h.type==='blob'||h.type==='banana'){const vx=h.vx||0,vy=h.vy||0;for(let k=0;k<=6;k++){const t=k*.1,X=h.type==='banana'?h.tx:h.x+vx*t,Y=h.type==='banana'?h.ty:h.y+vy*t+(h.type==='blob'?30:0);if(Math.hypot(x-X,y-Y)<(h.type==='banana'?36:22)){d+=4-k*.4;break}}}
    else if(h.type==='spore'){if(Math.hypot(x-h.x,y-h.y)<(h.r||50)+M)d+=3}}
  for(const e of SIGE){const t=e.t||0;switch(e.k){
    case'beam':if(t<(e.delay||0)+(e.dur||0)&&segD(x,y,e.x,e.y,e.ang+(e.rot||0)*Math.max(0,t-(e.delay||0)),e.len)<e.w/2+M+BM+(e.rot?18:0))d+=(e.delay||0)-t<.8?6:2;break;
    case'pool':if(t<(e.delay||0)+e.dur&&Math.hypot(x-e.x,y-e.y)<e.r+M)d+=4;break;
    case'orb':if(Math.hypot(x-e.x,y-e.y)<(e.r||12)+40)d+=3;break;
    case'ring':{const p=Math.max(0,t-(e.delay||0))/e.dur;if(p<1){const r=e.r0+(e.max-e.r0)*Math.min(1,p+.15),dd=Math.hypot(x-e.x,y-e.y);if(Math.abs(dd-r)<(e.band||20)/2+M+8&&dd>(e.r0+(e.max-e.r0)*p)-4){let inGap=false;if(e.gapA!=null){let da=Math.atan2(y-e.y,x-e.x)-e.gapA;da=Math.atan2(Math.sin(da),Math.cos(da));inGap=Math.abs(da)<(e.gapW||.95)/2}if(!inGap)d+=5}}break}
    case'mine':if(Math.hypot(x-e.x,y-e.y)<e.r+M)d+=4;break;
    case'fall':if(t<e.delay&&Math.hypot(x-e.x,y-e.y)<50)d+=e.delay-t<.7?6:2;break;
    case'mark':if(e.tg&&e.tg.x!=null&&e.delay-t<1.2&&Math.hypot(x-e.tg.x,y-e.tg.y)<e.r+10)d+=4;break;
    case'boom':if(Math.hypot(x-e.x,y-e.y)<46)d+=3;break}}
  if(JUD.on&&JUD.zones.length){const z=JUD.zones.reduce((a,b)=>Math.hypot(x-a.x,(y-a.y)*1.2)<Math.hypot(x-b.x,(y-b.y)*1.2)?a:b),dz=Math.hypot(x-z.x,(y-z.y)*1.2);if(dz>z.r-8)d+=8+dz/40}
  for(const s of slimes){if(s.hp<=0||s.kind==='wboss')continue;const big=s.kind==='boss',r=big?(s.rad||34)+30:30,dd=Math.hypot(x-s.x,y-s.y);if(dd<r)d+=big?3:1.2;if(big&&(s.state==='dash'||s.state==='charge'||s.dash>0)){const a=Math.atan2(s.vy||0,s.vx||0);if(segD(x,y,s.x,s.y,a,220)<40)d+=4}}
  if(scene==='village'&&WBE)for(const z of WBZ){if(z.r&&z.x!=null&&Math.hypot(x-z.x,y-z.y)<z.r+M)d+=3}
  return d}
/* ---------- 找路：地城用格子 BFS ---------- */
function autoWalk(x,y){return !blocked(x,y,8,4)}
function autoLine(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/10);for(let i=1;i<=n;i++){const t=i/n;if(!autoWalk(x0+(x1-x0)*t,y0+(y1-y0)*t))return false}return true}
function autoPath(tx,ty){if(scene!=='dungeon'||!DG||!DG.W)return null;const W=DG.W,H=DG.H,T=TS,si=Math.floor(pl.x/T),sj=Math.floor(pl.y/T),ti=Math.floor(tx/T),tj=Math.floor(ty/T);if(si===ti&&sj===tj)return[[tx,ty]];
  const ok=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!DG.solidAt((i+.5)*T,(j+.5)*T)&&(i===ti&&j===tj||!blocked((i+.5)*T,(j+.5)*T,8,4)),prev=new Int32Array(W*H).fill(-1),Q=new Int32Array(W*H);let qh=0,qt=0;const s0=sj*W+si,g=tj*W+ti;prev[s0]=s0;Q[qt++]=s0;
  while(qh<qt){const c=Q[qh++];if(c===g)break;const i=c%W,j=(c/W)|0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ni=i+di,nj=j+dj,n=nj*W+ni;if(!ok(ni,nj)||prev[n]>=0)continue;if(di&&dj&&(!ok(i+di,j)||!ok(i,j+dj)))continue;prev[n]=c;Q[qt++]=n}}
  if(prev[g]<0)return null;const P=[];for(let c=g;c!==s0;c=prev[c])P.push([(c%W+.5)*T,(((c/W)|0)+.5)*T]);P.reverse();P[P.length-1]=[tx,ty];return P}
/* 下一個要走去的點：沿路徑，能直線走到的就跳過中間點 */
function autoWaypoint(tx,ty){if(scene!=='dungeon')return[tx,ty];const key=Math.round(tx/24)+','+Math.round(ty/24);if(!AUTO.path||AUTO.pathFor!==key||time-AUTO.pathT>1.2){AUTO.path=autoPath(tx,ty);AUTO.pathFor=key;AUTO.pathT=time}
  const P=AUTO.path;if(!P||!P.length)return[tx,ty];while(P.length>1&&Math.hypot(P[0][0]-pl.x,P[0][1]-pl.y)<TS*.6)P.shift();let k=0;for(let i=Math.min(P.length-1,6);i>0;i--)if(autoLine(pl.x,pl.y,P[i][0],P[i][1])){k=i;break}return P[k]}
/* ---------- 選目標 ---------- */
const autoMobs=()=>slimes.filter(s=>s.hp>0&&s.kind!=='wboss'&&!(s.ghostOnly));
function autoNearestMob(maxD){let b=null,bd=maxD||1e9;for(const s of autoMobs()){if(s.kind==='boss'&&!s.active)continue;const d=Math.hypot(s.x-pl.x,s.y-pl.y);if(d<bd){bd=d;b=s}}return b}
function bossCenter(){const R=DG.R&&DG.R.boss;return R?[(R[0]+R[2]/2)*TS,(R[1]+R[3]/2)*TS]:null}
function autoChestTarget(){return(DG.chests||[]).find(c=>!c.hidden&&!c.open&&!AUTO.skip.has(c)&&!autoTmpSkip().has(c)&&autoPath(c.x,c.y))}
/* 暫時跳過（v15.6）：原地卡太久的目標先略過 12 秒 */
function autoTmpSkip(){const M=AUTO.tmp||(AUTO.tmp=new Map());for(const[k,v]of M)if(time>v)M.delete(k);return M}
/* 目標承諾（v15.6）：選定的小怪或寶箱至少追 1.5 秒，除非它沒了或魔王開打；避免兩個目標輪流把人往反方向拉 */
function autoCommit(g){const L=AUTO.gl,o=g&&(g.fight||g.ch);
  if(g&&g.kind!=='boss'&&L&&L.o&&L.o!==o&&time-L.t<1.5){const ok=L.k==='mob'?L.o.hp>0:L.k==='chest'?!L.o.open&&!L.o.hidden:false;if(ok)return L.k==='mob'?{x:L.o.x,y:L.o.y,kind:'mob',fight:L.o}:{x:L.o.x,y:L.o.y,kind:'chest',ch:L.o}}
  if(!L||L.o!==o)AUTO.gl={k:g&&g.kind,o,t:time};return g}
/* 原地看門狗（v15.6）：不論目標怎麼換，5 秒內移動不到 40 px（又沒有在打身邊的怪）就繞路並暫時跳過目前目標 */
function autoWatch(g){const W=AUTO.pw;if(g&&g.kind==='boss'){AUTO.pw=null;return false}if(!W||Math.hypot(pl.x-W.x,pl.y-W.y)>40){AUTO.pw={x:pl.x,y:pl.y,t:time};return false}
  const f=g&&g.fight;if(f&&Math.hypot(f.x-pl.x,f.y-pl.y)<Math.max(ATK_RANGE+30,170)){W.t=time;return false}
  if(time-W.t<5)return false;W.t=time;const gk=g?g.kind+Math.round(g.x/64)+','+Math.round(g.y/64):'';AUTO.wn=AUTO.wk===gk?(AUTO.wn||0)+1:1;AUTO.wk=gk;/* 同一個目標卡第 2 次起：接下來 4 秒無視危險度直接走過去（地上殘留的範圍、站在出口旁的怪都不再擋路） */if(AUTO.wn>=2&&!(g&&g.fight))AUTO.brave=time+4;const o=g&&(g.fight||g.ch);if(o&&g.kind!=='boss')autoTmpSkip().set(o,time+12);AUTO.gl=null;AUTO.prog=null;autoUnstick();return true}
/* 地城裡這一刻要做什麼：回傳 {x,y,kind,fight} */
function autoDungeonGoal(full){const B=boss&&boss.hp>0?boss:null;
  if(B&&B.active)return{x:B.x,y:B.y,kind:'boss',fight:B};
  /* 路上 200 px 內、或已經追著我們的小怪先清掉（巡邏模式才會整層清光） */const tk=autoTmpSkip(),near=autoMobs().filter(s=>{if(s.kind==='boss'||tk.has(s))return false;const d=Math.hypot(s.x-pl.x,s.y-pl.y),h=s===AUTO.tgt?80:0;/* 正在追的怪門檻放寬（遲滯），避免在門檻邊緣來回切換目標 */return d<200+h||(s.aggro&&d<360+h)}).sort((a,b)=>Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(b.x-pl.x,b.y-pl.y))[0];if(near&&autoPath(near.x,near.y)){AUTO.tgt=near;return{x:near.x,y:near.y,kind:'mob',fight:near}}AUTO.tgt=null;
  if(full){const c=autoChestTarget();if(c)return{x:c.x,y:c.y,kind:'chest',ch:c}}
  if(B){const c=bossCenter();return{x:c[0],y:c[1],kind:'bossroom'}}
  const bc=DG.chests&&DG.chests[1];if(bc&&!bc.hidden&&!bc.open&&!AUTO.skip.has(bc))return{x:bc.x,y:bc.y,kind:'chest',ch:bc};
  if(DG.exitB&&!DG.exitB.hidden)return{x:DG.exitB.x,y:DG.exitB.y,kind:'stairs'};return null}
/* ---------- 每幀 ---------- */
function autoUpdate(dt){AUTO.ix=AUTO.iy=0;if(!AUTO.on){AUTO.hold=false;AUTO.noAtk=AUTO.noSk=false;return}AUTO.busyT-=dt;AUTO.st=bossStrat();const stn=bossStance();AUTO.noAtk=stn==='refl'||stn==='phys';AUTO.noSk=stn==='refl'||stn==='mag';AUTO.holdT=Math.max(0,(AUTO.holdT||0)-dt);
  if(K2.up||K2.down||K2.left||K2.right||Math.hypot(pad.x,pad.y)>.2)AUTO.man=1.5;if(AUTO.man>0){AUTO.man-=dt;autoSay('手動操作中（放開後繼續掛機）');return}
  if(typeof CUT!=='undefined'&&CUT.on){cutEnd();return}
  if(talk||pl.hp<=0)return;
  if(scene==='village')return autoVillage(dt);autoDungeon(dt)}
/* 選單／對話框的自動處理（遊戲暫停時也會跑：由 setInterval 呼叫） */
function autoDialogs(){if(!AUTO.on)return;const ex=document.getElementById('exitDlg');
  if(menuOpen==='death'){AUTO.deadT+=.25;if(AUTO.deadT<1.2)return;AUTO.deadT=0;const c=document.getElementById('dCont');if(c&&AUTO.retry<3){AUTO.retry++;autoSay(`倒下了，從魔王房門口重來（第 ${AUTO.retry} 次）`);c.click()}else{AUTO.fail++;const x=document.getElementById('dExit');AUTO.retry=0;if(x)x.click();if(AUTO.fail>=3||AUTO.mode==='boss'||AUTO.mode==='daily')autoStop('連續失敗，先停下來（請強化隊伍再試）')}return}
  if(ex&&!ex.hidden&&ex.querySelector('.rfCard')){const C=[...ex.querySelectorAll('.rfCard')].sort((a,b)=>BOON_PRI.indexOf(a.dataset.k)-BOON_PRI.indexOf(b.dataset.k));autoSay('選擇裂隙祝福：'+(RBOON[C[0].dataset.k]||{}).n);C[0].click();return}
  if(ex&&!ex.hidden&&menuOpen==='exitdlg'){const ok=ex.querySelector('#irOk');if(ok){ok.click();return}}
  if(menuOpen&&menuOpen!=='auto'&&menuOpen!=='death'&&menuOpen!=='exitdlg'&&menuOpen!=='cut'&&time-AUTO.startedAt>2){/* 其他選單開著時不動作 */}}
setInterval(autoDialogs,250);
function autoVillage(dt){const m=AUTO.mode;
  if(m==='patrol'){const s=autoNearestMob(520);if(s){autoSay('攻擊附近的魔物');return autoSteer(s.x,s.y,s)}autoSay('巡邏中（附近沒有魔物，往村外野地走）');return autoSteer(RX(640)*F,300*F,null)}
  if(AUTO.busyT>0)return;
  if(m==='boss'){autoStop('不在地城裡（地城尋王要先進入地城）');return}
  if(m==='stage'){if(AUTO.done>=AUTO.rep){autoStop(`完成 ${AUTO.done} 次攻略`);return}const hard=AUTO.diff==='hard';if(!floorOk(AUTO.ch,AUTO.f,hard)){autoStop(`${AUTO.ch}-${AUTO.f}${hard?'（困難）':''} 還沒開放`);return}
    MOD=hard?{kind:'hard',hp:2.2,dmg:1.7,gold:2,exp:1.6}:null;AUTO.busyT=3;AUTO.retry=0;autoSay(`進入 ${AUTO.ch}-${AUTO.f}${hard?'（困難）':''}・第 ${AUTO.done+1}/${AUTO.rep} 次`);enterDungeon(AUTO.f,AUTO.ch);return}
  if(m==='hard'){const n=autoNextHard();if(!n){autoStop('所有開放的困難樓層都通過了');return}MOD={kind:'hard',hp:2.2,dmg:1.7,gold:2,exp:1.6};AUTO.busyT=3;AUTO.retry=0;AUTO.cur=n.join('-');autoSay(`困難突破：進入 ${n[0]}-${n[1]}`);enterDungeon(n[1],n[0]);return}
  if(m==='daily'){const D=dailyPick();if(STA.dailyBoss===D.day){autoStop('今日挑戰已經完成了');return}if(!floorUnlocked(D.ch,D.f)){autoStop('今日挑戰的樓層還沒開放');return}MOD={kind:'daily',day:D.day,hp:1.6,dmg:1.4,gold:1.3,exp:1.3};AUTO.busyT=3;autoSay(`今日挑戰：進入 ${D.ch}-${D.f}`);enterDungeon(D.f,D.ch);return}
  if(m==='rift'){if(AUTO.riftStart){autoStop('裂隙冒險結束');return}AUTO.riftStart=1;AUTO.busyT=3;autoSay('進入無盡裂隙');riftEnter(1)}}
function autoDungeon(dt){const m=AUTO.mode,full=m==='stage'||m==='hard'||m==='patrol';
  if(m==='patrol'){const s=autoNearestMob(1e9);if(s&&(s.kind!=='boss'||s.active)){autoSay('巡邏：攻擊魔物');return autoGo(s.x,s.y,s)}autoSay('這層的小怪都清完了');return}
  const g=autoCommit(autoDungeonGoal(full));if(g&&autoWatch(g))return;
  if(!g){/* 打完了 */if(m==='boss'){autoStop('魔王打倒了');return}if(m==='daily'){autoSay('今日挑戰完成，回村');AUTO.busyT=3;exitDungeon(false);return}
    autoAfterClear();return}
  if(g.kind==='chest'){autoSay('開寶箱');if(nearAct&&nearAct.k==='chest'){doInteract();return}if(Math.hypot(g.x-pl.x,g.y-pl.y)<44&&!g.ch.open){openChest(g.ch);return}return autoGo(g.x,g.y,null,g.ch)}
  if(g.kind==='stairs'){if(m==='rift'){autoSay('走上樓梯前往下一層');if(nearAct&&nearAct.k==='riftup'){doInteract();return}if(!(MOD&&MOD.kind==='rift')){autoStop('這趟裂隙已經結束了');return}if(Math.hypot(g.x-pl.x,g.y-pl.y)<80){const dx=g.x-pl.x,dy=g.y-pl.y,l=Math.hypot(dx,dy)||1;AUTO.ix=dx/l;AUTO.iy=dy/l;return}return autoGo(g.x,g.y,null)}autoAfterClear();return}
  autoSay(g.kind==='boss'?`討伐魔王（${Math.ceil(g.fight.hp/g.fight.max*100)}%）`:g.kind==='mob'?'清除路上的魔物':'前往魔王房');autoGo(g.x,g.y,g.fight)}
function autoAfterClear(){if(AUTO.busyT>0)return;const m=AUTO.mode;AUTO.retry=0;
  if(m==='stage'){AUTO.done++;autoChip();autoSay(`第 ${AUTO.done}/${AUTO.rep} 次完成，回村`);AUTO.busyT=3;exitDungeon(false);return}
  if(m==='hard'){AUTO.done++;autoSay(`${AUTO.cur||''} 困難突破成功，回村挑戰下一層`);AUTO.busyT=3;exitDungeon(false);return}
  if(m==='rift'){return}autoStop('完成')}
/* 走向目標並戰鬥：每 0.1 秒挑一個「安全又能靠近」的落點 */
/* 卡住偵測（v15.1）：3 秒內離目標沒有更近 20 px 就算卡住 → 往能走的方向繞 0.7 秒並重新找路；
   同一個寶箱卡 3 次就先跳過（之後還會回來試），不會整趟停在原地 */
function autoGo(tx,ty,foe,item){if(AUTO.unstick>0){AUTO.unstick-=RDT||.016;AUTO.ix=AUTO.ux;AUTO.iy=AUTO.uy;return}
  const key=Math.round(tx/40)+','+Math.round(ty/40),d=Math.hypot(tx-pl.x,ty-pl.y),P=AUTO.prog;
  if(!P||P.key!==key)AUTO.prog={key,best:d,t:time,n:0};else if(d<P.best-20){P.best=d;P.t=time}else if(time-P.t>(foe?6:3)&&!(foe&&d<ATK_RANGE)){P.t=time;P.best=d;P.n++;autoUnstick();if(item&&P.n>=3){AUTO.skip.add(item);AUTO.prog=null}return}
  const[wx,wy]=autoWaypoint(tx,ty);return autoSteer(wx,wy,foe,tx,ty)}
function autoUnstick(){AUTO.path=null;let bd=null,bs=-1;for(let i=0;i<12;i++){const a=i/12*PI*2+Math.random()*.4,x=pl.x+Math.cos(a)*70,y=pl.y+Math.sin(a)*70;if(!autoLine(pl.x,pl.y,x,y))continue;const s=Math.random()+(AUTO.lastUn&&Math.cos(a-AUTO.lastUn)>.5?-.6:0);if(s>bs){bs=s;bd=a}}if(bd===null)bd=Math.random()*PI*2;AUTO.lastUn=bd;AUTO.ux=Math.cos(bd);AUTO.uy=Math.sin(bd);AUTO.unstick=.7;autoSay('卡住了，換條路走')}
function autoSteer(wx,wy,foe,tx,ty){tx=tx??wx;ty=ty??wy;AUTO.decT-=RDT||.016;
  if(foe)autoSkills(foe);
  if(AUTO.decT>0&&AUTO.goal){const g=AUTO.goal,dx=g[0]-pl.x,dy=g[1]-pl.y,l=Math.hypot(dx,dy);if(l>6){AUTO.ix=dx/l;AUTO.iy=dy/l}return}AUTO.decT=.1;
  /* 看得到目標、而且在射程附近 → 保持射程距離風箏；否則沿著路徑走向下一個路點 */const los=foe&&Math.hypot(tx-pl.x,ty-pl.y)<ATK_RANGE+60&&autoLine(pl.x,pl.y,tx,ty),want=foe?(foe.kind==='boss'?Math.max(110,(foe.rad||34)+70)+(AUTO.st?(AUTO.st.t==='far'?50:AUTO.st.t==='short'?-15:0):0)+(AUTO.noAtk?60:0):120):0,
    dist=(x,y)=>{if(!los)return Math.hypot(x-wx,y-wy)*1.5;const d=Math.hypot(x-tx,y-ty);return Math.abs(d-want)+(d>ATK_RANGE-20?(d-ATK_RANGE+20)*3:0)};
  const DW=!foe&&AUTO.brave>time?0:400,dng=(x,y)=>DW?autoDanger(x,y)*DW:0;
  let best=[pl.x,pl.y],bs=dng(pl.x,pl.y)+dist(pl.x,pl.y)+(foe?0:12);
  if(JUD.on&&JUD.zones.length){/* 審判：直接把每個綠圈中心當候選落點（走得到的才算） */for(const z of JUD.zones){const x=z.x,y=z.y;if(Math.hypot(x-pl.x,y-pl.y)<300&&autoLine(pl.x,pl.y,x,y)){const s=autoDanger(x,y)*400+Math.hypot(x-pl.x,y-pl.y)*.5;if(s<bs){bs=s;best=[x,y]}}}}
  for(let i=0;i<16;i++){const a=i/16*PI*2;for(const r of[36,72]){const x=pl.x+Math.cos(a)*r,y=pl.y+Math.sin(a)*r;if(!autoLine(pl.x,pl.y,x,y))continue;const s=dng(x,y)+dist(x,y)+r*.05;if(s<bs){bs=s;best=[x,y]}}}
  /* 原地不動（推牆或找不到更好的落點）而且離路點還遠：1 秒後繞路 */if(AUTO.lastP&&Math.hypot(pl.x-AUTO.lastP[0],pl.y-AUTO.lastP[1])<3&&(Math.hypot(best[0]-pl.x,best[1]-pl.y)>10||(!los&&Math.hypot(wx-pl.x,wy-pl.y)>24))){AUTO.stuckT+=.1;if(AUTO.stuckT>1){AUTO.stuckT=0;autoUnstick();return}}else AUTO.stuckT=0;AUTO.lastP=[pl.x,pl.y];
  /* 危險或審判圈外：先別攻擊（攻擊時移動只剩 25% 速度），全速移動到安全處 */const dNow=autoDanger(pl.x,pl.y);if(dNow>=4&&Math.hypot(best[0]-pl.x,best[1]-pl.y)>10)AUTO.holdT=Math.max(AUTO.holdT,AUTO.st?AUTO.st.rec:.3);AUTO.hold=AUTO.holdT>0||AUTO.noAtk;
  AUTO.goal=best;const dx=best[0]-pl.x,dy=best[1]-pl.y,l=Math.hypot(dx,dy);if(l>6){AUTO.ix=dx/l;AUTO.iy=dy/l}}
/* 技能與必殺 */
function autoSkills(foe){if(!inCombatZone()||AUTO.holdT>0||AUTO.noSk)return;const d=Math.hypot(foe.x-pl.x,foe.y-pl.y);if(d>ATK_RANGE)return;
  if(AUTO.ult&&ultCd<=0&&pl.lv>=60&&pl.mp>=ULT.me.mp&&(foe.kind==='boss'||onScr().length>=3))castUlt();
  if(AUTO.ult&&foe.kind==='boss')allies.forEach((a,i)=>{const U=ULT[a.id];if(U&&(a.lv||1)>=60&&a.ko<=0&&!a.ult&&(a.sk3T||0)<=0&&a.mp>=U.mp)allyUltKey(i)});
  if(AUTO.sk&&!charge&&pl.cd<=0)for(let i=0;i<2;i++){const id=pl.slot[i],S=id&&SKILLS[id];if(!S||pl.lv<S.lv||(pl.cds[id]||0)>0||pl.mp<S.mp)continue;startCharge(i);setTimeout(()=>releaseCharge(i),600);break}}
/* ---------- 介面：設定面板（選單）＋畫面上的狀態條 ---------- */
MENUS.auto={title:'🤖 自動掛機',tabs:['掛機'],r:[rAuto]};
function rAuto(){const M=AUTO_MODES.find(m=>m[0]===AUTO.mode),hard=AUTO.diff==='hard',stg=AUTO.mode==='stage',ok=floorOk(AUTO.ch,AUTO.f,hard);
  return `<div class="auP"><p class="auTip">官方內掛：所有玩家都能用，打出來的成績照常計算。掛機時方向鍵／搖桿可以隨時手動接手，放開 1.5 秒後繼續；F8 啟動／停止。</p>
  <div class="auModes">${AUTO_MODES.map(([k,n,d])=>`<button data-act="aumode" data-v="${k}" class="${AUTO.mode===k?'on':''}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
  ${stg?`<div class="auStage"><div class="auRow"><span>難度</span><button data-act="audiff" data-v="normal" class="${hard?'':'on'}">普通</button><button data-act="audiff" data-v="hard" class="${hard?'on':''}">🔥 困難</button></div>
    <div class="auRow"><span>章節</span>${[1,2,3,4].map(c=>`<button data-act="auch" data-v="${c}" class="${AUTO.ch===c?'on':''}" ${chOpen(c)?'':'disabled'}>${c}</button>`).join('')}</div>
    <div class="auRow auFl"><span>樓層</span>${Array.from({length:MAXF},(_,i)=>i+1).map(f=>`<button data-act="aufl" data-v="${f}" class="${AUTO.f===f?'on':''}" ${floorOk(AUTO.ch,f,hard)?'':'disabled'}>${f}</button>`).join('')}</div>
    <div class="auRow"><span>次數</span><input type="range" min="1" max="50" step="1" value="${AUTO.rep}" data-act="aurep" aria-label="攻略次數"><output>${AUTO.rep} 次</output></div>
    <p class="auSel">${AUTO.ch}-${AUTO.f}・${flName(AUTO.f,AUTO.ch)}・王：${bossNm(AUTO.f,AUTO.ch)}${ok?'':'　<b class="auNo">🔒 還沒開放</b>'}</p></div>`:''}
  <div class="auRow auChk"><label><input type="checkbox" data-act="ausk" ${AUTO.sk?'checked':''}> 使用技能</label><label><input type="checkbox" data-act="auult" ${AUTO.ult?'checked':''}> 使用必殺</label></div>
  <button class="auGo ${AUTO.on?'stop':''}" data-act="${AUTO.on?'austop':'augo'}" ${!AUTO.on&&stg&&!ok?'disabled':''}>${AUTO.on?'■ 停止掛機':'▶ 開始掛機：'+M[1]}</button>${AUTO.on?`<p class="auSel">狀態：${AUTO.msg}</p>`:''}</div>`}
mB.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||menuOpen!=='auto')return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='aumode')AUTO.mode=v;else if(a==='audiff'){AUTO.diff=v;if(!floorOk(AUTO.ch,AUTO.f,v==='hard'))AUTO.f=1}else if(a==='auch'){AUTO.ch=+v;AUTO.f=1}else if(a==='aufl')AUTO.f=+v;else if(a==='ausk')AUTO.sk=b.checked;else if(a==='auult')AUTO.ult=b.checked;
  else if(a==='augo'){autoSave();autoStart();return}else if(a==='austop'){autoStop();renderMenu();return}else return;autoSave();sfx('ui');if(a!=='ausk'&&a!=='auult')renderMenu()});
mB.addEventListener('input',e=>{const r=e.target.closest('[data-act=aurep]');if(!r||menuOpen!=='auto')return;AUTO.rep=+r.value;const o=r.nextElementSibling;if(o)o.textContent=AUTO.rep+' 次';autoSave()});
function autoChip(){let el=document.getElementById('autoChip');if(!el){el=document.createElement('div');el.id='autoChip';el.innerHTML='<i>🤖</i><span></span><button type="button">停止</button>';document.getElementById('wrap').appendChild(el);el.querySelector('button').onclick=e=>{e.stopPropagation();autoStop()};el.onclick=()=>openMenu('auto')}
  el.hidden=!AUTO.on;if(!AUTO.on)return;const M=AUTO_MODES.find(m=>m[0]===AUTO.mode)[1],prog=AUTO.mode==='stage'?`　${Math.min(AUTO.done+1,AUTO.rep)}/${AUTO.rep}`:AUTO.mode==='rift'&&MOD&&MOD.kind==='rift'?`　第 ${MOD.n} 層`:'';el.querySelector('span').textContent=`${M}${prog}・${AUTO.msg}`}
addEventListener('keydown',e=>{if(e.key==='F8'){e.preventDefault();if(AUTO.on)autoStop();else if(!menuOpen||menuOpen==='auto'){if(menuOpen)closeMenu();autoStart()}}});
