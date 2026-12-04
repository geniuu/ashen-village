/* ===== 世界王：深淵魔龍・尼德拉斯 =====
   管理員在阿瓈設定開始時間（伺服器 wboss 節點）→ 時間到，魔龍出現在村莊東北的「龍之祭壇」。
   所有在村莊的玩家一起攻擊：每個人的傷害每 1.2 秒以交易（transaction）扣伺服器血量，並累計到 wboss/dmg 排名。
   魔龍的招式在每個玩家自己的畫面上獨立運算（瞄準自己），傷害以「最大生命的百分比」計算，所有等級都能參加。 */
const WBA={cx:800,cy:168,rx:78,ry:62};                     // 祭壇（RX 後的邏輯座標）與半徑
const WBX=()=>WBA.cx*F,WBY=()=>WBA.cy*F;
const wbInArena=(x,y,k=1)=>((x-WBX())/(WBA.rx*F*k))**2+((y-WBY())/(WBA.ry*F*k))**2<1;
const WBIMG={};for(const k of['idle','move','roar','claw','breath','summon','hurt','death','bar','icon','beam','meteor','crater','spike','vortex','circle','art','banner'])(WBIMG[k]=new Image()).src='img/wb/'+k+'.webp';
const WB_FW=119,WB_FH=97,WB_SC=1.9;
const WB_ATK={claw:['暗晶爪擊',.85],breath:['暗炎吐息',1.6],summon:['召喚隕石',1.7],roar:['深淵咆哮',1.2],vortex:['深淵漩渦',1.2],spike:['晶刺爆裂',1.1]};
let WBS=null,WBE=null,wbUn=null,wbPend=0,wbFlushT=0,wbSeen='',wbEndShown='';
function wbPhase(){const S=WBS;if(!S||!S.start||S.st==='cancel')return 'none';if(S.st==='dead')return 'dead';const now=Date.now();if(now<S.start)return 'sched';if(now>S.start+(S.dur||9e5)||S.st==='fail')return 'fail';return 'live'}
function wbRanks(){const D=(WBS&&WBS.dmg)||{};return Object.entries(D).map(([k,v])=>({k,n:(v&&v.n)||'?',d:(v&&v.d)||0})).filter(e=>e.d>0).sort((a,b)=>b.d-a.d)}
const wbHpNow=()=>Math.max(0,((WBS&&WBS.hp)||0)-wbPend);
const wbFmtT=ms=>{const d=new Date(ms+8*3600e3);return `${d.getUTCMonth()+1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`};
const wbClock=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
/* 生成／移除場上的魔龍（它是 slimes 裡 kind='wboss' 的特殊魔物，攻擊、鎖定、傷害數字都沿用原本系統） */
function wbSpawn(){WBE={kind:'wboss',x:WBX(),y:WBY(),hp:wbHpNow()||1,max:WBS.max||1,ghost:1,dmg:40,rad:70,z:0,kx:0,ky:0,st:'idle',at:0,cd:3,face:-1,fr:0,hurtT:0,active:true,aggro:true,name:'深淵魔龍・尼德拉斯'};WBE.lastHp=WBE.hp;if(!slimes.includes(WBE))slimes.push(WBE)}
function wbRemove(){if(WBE){const i=slimes.indexOf(WBE);if(i>=0)slimes.splice(i,1)}WBE=null;SIGE.length=0}
/* 伺服器同步：累積的傷害定時送出 */
function wbFlush(){if(wbPend<1||!NET.kvTx)return;const d=Math.round(wbPend);wbPend-=d;STA.wbDmg=(STA.wbDmg||0)+d;
  NET.kvTx('wboss/hp',v=>v===null||v===undefined?v:Math.max(0,v-d)).then(r=>{if(r&&r.committed&&r.v===0&&WBS&&WBS.st!=='dead')NET.kvUpd('wboss',{st:'dead',dead:Date.now(),killer:PNAME})}).catch(()=>{});
  NET.kvTx('wboss/dmg/'+NET.me,o=>({n:PNAME,d:((o&&o.d)||0)+d})).catch(()=>{})}
/* 每一格呼叫：狀態轉換、魔龍 AI、傷害統計 */
function wbTick(dt){if(!ONLINE||!NET.me)return;if(!wbUn&&NET.kvOn)wbUn=NET.kvOn('wboss',v=>{WBS=v});const ph=wbPhase(),id=WBS&&WBS.id;
  if(ph==='live'){if(wbSeen!==id){wbSeen=id;wbAnnounceLive()}
    if(scene==='village'){if(!WBE)wbSpawn();else if(!slimes.includes(WBE))slimes.push(WBE)}else if(WBE)wbRemove()}
  else if(WBE&&ph!=='dead')wbRemove();
  if(WBE){const E=WBE;const delta=E.lastHp-E.hp;if(delta>0){wbPend+=delta;E.hurtT=.12}E.max=WBS.max||E.max;E.hp=Math.max(1,wbHpNow());E.lastHp=E.hp;E.x=WBX();E.y=WBY();E.kx=E.ky=0;E.stun=0;E.wet=0;
    if(ph==='dead'){if(E.st!=='death'){E.st='death';E.at=0;SIGE.length=0;sfx('boss')}E.at+=dt;if(E.at>3.2)wbRemove()}else wbAI(E,dt)}
  if((wbFlushT-=dt)<=0){wbFlushT=1.2;wbFlush()}
  if((ph==='dead'||ph==='fail')&&id&&wbEndShown!==id&&WBS){wbEndShown=id;wbClaim(ph)}
  wbNotice(ph);wbHud(ph)}
/* 魔龍 AI：固定在祭壇中央，輪流施放六種招式；血量低於 35% 進入狂暴，出招更快 */
function wbAI(E,dt){E.hurtT=Math.max(0,E.hurtT-dt);E.face=pl.x<E.x?-1:1;const d=Math.hypot(pl.x-E.x,pl.y-E.y),rage=E.hp<E.max*.35;
  if(E.st!=='idle'){E.at+=dt;if(E.at>=WB_ATK[E.st][1]){E.st='idle';E.at=0}return}
  if(d>520)return;E.cd-=dt*(rage?1.35:1);if(E.cd>0)return;
  const pool=d<170?['claw','claw','roar','spike','vortex']:['breath','summon','spike','vortex','roar','breath'];const k=pool[Math.random()*pool.length|0];E.st=k;E.at=0;E.cd=rage?2.2:3;wbCast(E,k,rage)}
function wbCast(E,k,rage){const nm=WB_ATK[k][0];SIGBAN={t:0,txt:nm,col:'#c070ff'};sfx(k==='roar'?'judge':'warnBig');const D=sgD,mx=E.x+E.face*70,my=E.y-50,aP=Math.atan2(pl.y-12-my,pl.x-mx);
  if(k==='claw'){for(let i=0;i<(rage?2:1);i++)sgLater(i*.45,()=>{const a=Math.atan2(pl.y-E.y,pl.x-E.x);tele(E.x+Math.cos(a)*95,E.y+Math.sin(a)*60,90,.65,D(1.1),null,'#b060ff')})}
  else if(k==='breath'){sgBeam(mx,my,aP,560,44,1,.55,D(1.2),'#b050ff',{eff:'burn',img:'beam'});if(rage)sgLater(.5,()=>sgBeam(mx,my,Math.atan2(pl.y-12-my,pl.x-mx),560,44,1,.55,D(1.2),'#b050ff',{eff:'burn',img:'beam'}))}
  else if(k==='summon'){const n=rage?10:7;for(let i=0;i<n;i++){const tgt=i<2;const a=Math.random()*PI*2,r=tgt?Math.random()*40:60+Math.random()*190,x=(tgt?pl.x:E.x)+Math.cos(a)*r,y=(tgt?pl.y:E.y+20)+Math.sin(a)*r*.7;
      sgLater(.3+i*.12,()=>{tele(x,y,52,1.25,D(.95),'burn','#ff70d0');SIGE.push({k:'fall',x,y,t:0,delay:1.25,img:'meteor'})})}}
  else if(k==='roar'){const g=Math.random()*PI*2;sgRing(E.x,E.y,520,D(.8),'#c070ff',{gapA:g,gapW:1.1,eff:'slow',delay:.35,dur:1.3,band:24});if(rage)sgRing(E.x,E.y,520,D(.8),'#c070ff',{gapA:g+PI,gapW:1.1,eff:'slow',delay:1.3,dur:1.3,band:24})}
  else if(k==='vortex'){sgPull(E.x,E.y,2.4,rage?105:85,'#a040ff',{dmg:D(.5),img:'vortex'});sgLater(2.2,()=>tele(E.x,E.y,120,.5,D(1.2),null,'#a040ff'))}
  else if(k==='spike'){const o=Math.random()*PI;for(let r=0;r<(rage?8:6);r++)for(let j=1;j<=6;j++){const a=o+r*PI*2/(rage?8:6);sgLater(j*.11,()=>tele(E.x+Math.cos(a)*j*52,E.y+Math.sin(a)*j*36,30,.6,D(.8),null,'#d090ff'))}}}
/* 繪製魔龍（面向玩家左右翻轉）與祭壇地面 */
function drawWB(s){const X=Math.round(s.x)-camX,Y=Math.round(s.y)-camY,key=s.st==='idle'?(s.hurtT>0?'hurt':'idle'):s.st==='spike'||s.st==='vortex'?'roar':s.st,im=WBIMG[key];if(!im||!im.complete||!im.width)return;
  const dur=s.st==='idle'?.9:s.st==='death'?3:WB_ATK[s.st][1],fr=s.st==='idle'?Math.floor(time*4.5)%4:Math.min(3,Math.floor(s.at/dur*4));const w=WB_FW*WB_SC,h=WB_FH*WB_SC;
  ctx.save();ctx.globalAlpha=s.st==='death'?Math.max(0,1-(s.at-2.2)):1;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X,Y,w*.36,22,0,0,7);ctx.fill();ctx.translate(X,Y);if(s.face<0)ctx.scale(-1,1);ctx.imageSmoothingEnabled=true;
  if(s.hurtT>0)ctx.filter='brightness(1.6)';ctx.drawImage(im,fr*WB_FW,0,WB_FW,WB_FH,-w/2,-h+8,w,h);ctx.restore()}
function drawWBArena(){if(scene!=='village')return;const X=WBX()-camX,Y=WBY()-camY;if(X<-400||X>VW+400||Y<-300||Y>VH+300)return;const live=!!WBE,im=WBIMG.circle;ctx.save();
  ctx.globalAlpha=live?.55+.15*Math.sin(time*3):.22;if(im&&im.complete&&im.width){const w=WBA.rx*F*2.1,h=w*im.height/im.width*.62;ctx.drawImage(im,X-w/2,Y-h/2,w,h)}else{ctx.strokeStyle='#a060ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(X,Y,WBA.rx*F,WBA.ry*F,0,0,7);ctx.stroke()}ctx.restore()}
/* 世界王 HUD：血條、倒數、你的傷害與排名 */
function wbHud(ph){const el=document.getElementById('wbHud');if(!el)return;let html='';const S=WBS;
  if(ph==='sched'&&S.start-Date.now()<=6e5)html=`<div class="wbn">🐉 <span class="wbsep">世界王 </span><b>${wbFmtT(S.start)}</b> 降臨<span class="wbsep">・倒數</span> <small>${wbCountdown(S.start-Date.now())}</small></div>`;
  else if(ph==='live'){if(scene!=='village')html=`<div class="wbn hot">🐉 世界王討伐中！回到村莊東北的龍之祭壇參戰</div>`;else{const R=wbRanks(),me=R.findIndex(e=>e.k===NET.me),hp=wbHpNow(),mx=S.max||1;
    html=`<div class="wbbar"><img class="wbi" src="img/wb/icon.webp" alt=""><div class="wbm"><div class="wbt"><b>深淵魔龍・尼德拉斯</b><span>${Math.ceil(hp).toLocaleString()} / ${mx.toLocaleString()}</span><em>⏱ ${wbClock((S.start+(S.dur||9e5)-Date.now())/1000)}</em></div><div class="wbg"><i style="width:${(hp/mx*100).toFixed(2)}%"></i></div>
      <div class="wbr">${R.slice(0,3).map((e,i)=>`<span>${['🥇','🥈','🥉'][i]} ${escH(e.n)} ${Math.round(e.d).toLocaleString()}</span>`).join('')}<span class="me">你：${me>=0?`第 ${me+1} 名・${Math.round(R[me].d).toLocaleString()}`:'尚未造成傷害'}</span></div></div></div>`}}
  if(menuOpen||!document.getElementById('wbRes').hidden)html='';if(el._h!==html){el._h=html;el.innerHTML=html;el.hidden=!html}}
function wbAnnounceLive(){logLoot('🐉 世界王「深淵魔龍・尼德拉斯」降臨了！到村莊東北的龍之祭壇一起討伐！');sfx('judge');if(scene==='village')SIGBAN={t:0,txt:'世界王降臨',col:'#c070ff'}}
/* 結算獎勵（每個活動只領一次；依傷害排名） */
function wbClaim(ph){const S=WBS,R=wbRanks(),me=R.findIndex(e=>e.k===NET.me);STA.wbClaim=STA.wbClaim||{};if(!S||STA.wbClaim[S.id]||me<0)return;STA.wbClaim[S.id]=1;const rk=me+1,got=[];let g=0;STA.scr=STA.scr||{s:0,l:0};
  if(ph==='dead'){g=50000;STA.scr.l=(STA.scr.l||0)+1;got.push('祝福卷軸（大）×1');if(rk<=10)g+=50000;if(rk<=3){STA.scr.l+=2;got.push('祝福卷軸（大）×2');const M=[BOSSMAT[10],BOSSMAT2[10],BOSSMAT3[10],BOSSMAT4[10]][Math.random()*4|0];pl.mats[M]=(pl.mats[M]||0)+1;got.push(matN(M)+' ×1')}if(rk===1){g+=100000;STA.wbMvp=(STA.wbMvp||0)+1}STA.wbKill=(STA.wbKill||0)+1}
  else{g=5000;STA.scr.s=(STA.scr.s||0)+1;got.push('祝福卷軸（小）×1')}
  STA.wbJoin=(STA.wbJoin||0)+1;pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;got.unshift(g.toLocaleString()+' G');cloudSave();wbShowResult(ph,R,rk,got)}
function wbShowResult(ph,R,rk,got){const el=document.getElementById('wbRes');el.innerHTML=`<div class="dbox wbbox"><img class="wbban" src="img/wb/banner.webp" alt=""><h3>${ph==='dead'?'討伐成功！':'魔龍飛走了……'}</h3><p>${ph==='dead'?`深淵魔龍・尼德拉斯 被擊倒了${WBS.killer?`（最後一擊：${escH(WBS.killer)}）`:''}`:'時間內沒能擊倒魔龍，下次再一起挑戰！'}</p>
  <ol class="wbrk">${R.slice(0,8).map((e,i)=>`<li class="${e.k===NET.me?'me':''}"><b>${i+1}</b><span>${escH(e.n)}</span><em>${Math.round(e.d).toLocaleString()}</em></li>`).join('')}</ol><p class="wbgot">你是第 <b>${rk}</b> 名，獲得：${got.join('、')}</p><div class="dbt"><button type="button" class="pri" id="wbOk">太好了</button></div></div>`;el.hidden=false;sfx('level');document.getElementById('wbOk').onclick=()=>{el.hidden=true}}
/* 管理員：在阿瓈的「世界王」分頁設定開始時間（會發出公告） */
let wbDraft=null,wbAdmMsg='';
function rWbAdmin(){const S=WBS,ph=wbPhase();if(!wbDraft){const t=new Date(Date.now()+8*3600e3+30*60e3);wbDraft={dt:t.toISOString().slice(0,16),hp:3000000,dur:15}}
  const st={none:'目前沒有活動',sched:'已排定',live:'討伐進行中',dead:'已被擊倒',fail:'已結束（時間到）'}[ph];
  return `<div class="libox"><div class="lihd"><img src="img/wb/icon.webp" alt=""><div><b>世界王：深淵魔龍・尼德拉斯</b><p>狀態：${st}${S&&S.start&&ph!=='none'?`（${wbFmtT(S.start)} 開始，血量 ${(S.hp||0).toLocaleString()} / ${(S.max||0).toLocaleString()}）`:''}</p></div></div>
  <div class="wbadm"><label>開始時間（台灣時間）<input id="wbT" type="datetime-local" value="${wbDraft.dt}"></label><label>魔龍血量<input id="wbH" type="number" min="10000" step="100000" value="${wbDraft.hp}"></label><label>討伐時間（分鐘）<input id="wbD" type="number" min="3" max="120" value="${wbDraft.dur}"></label></div>
  <p class="hint2">血量參考：每位 Lv70 玩家（含隊友）每分鐘約可造成 10～30 萬傷害。設定後所有玩家會收到公告，時間一到魔龍就會出現在村莊東北的龍之祭壇。</p>
  <div class="svrow"><button data-act="wbset">設定並發出公告</button><button data-act="wbnow">立即開始</button><button data-act="wbcancel" ${ph==='none'?'disabled':''}>取消活動</button></div>${wbAdmMsg?`<p class="limsg">${wbAdmMsg}</p>`:''}<p class="hint2">這台裝置的管理員代碼：<b style="user-select:all;-webkit-user-select:all">${escH((typeof NET.uid==='function'&&NET.uid())||'（本機測試模式）')}</b><br>每台手機、電腦（甚至不同瀏覽器）的代碼都不一樣；要在這台裝置設定世界王或用大聲公，請把這串代碼加到 Firebase 的 admins。</p></div>`}
function wbTwToMs(v){const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v||'');if(!m)return NaN;return Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5])-8*3600e3}
mB.addEventListener('input',e=>{if(!wbDraft)return;const t=e.target;if(t.id==='wbT')wbDraft.dt=t.value;else if(t.id==='wbH')wbDraft.hp=+t.value;else if(t.id==='wbD')wbDraft.dur=+t.value});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='li'||!isAdmin())return;const a=b.dataset.act;if(!/^wb/.test(a))return;
  if(a==='wbcancel'){NET.kvUpd('wboss',{st:'cancel'});wbAdmMsg='已取消活動';NET.sendAnnounce('🐉 本次世界王討伐活動已取消').catch(()=>{});renderMenu();return}
  const hp=Math.max(10000,Math.round(wbDraft.hp||0)),dur=Math.min(120,Math.max(3,Math.round(wbDraft.dur||15)))*60e3,start=a==='wbnow'?Date.now()+3000:wbTwToMs(wbDraft.dt);
  if(!(start>Date.now()-60e3)){wbAdmMsg='❌ 開始時間要設定在未來';renderMenu();return}
  const id='wb'+Date.now();NET.kvSet('wboss',{id,start,dur,hp,max:hp,st:'sched',by:PNAME}).then(()=>{wbAdmMsg=`✔ 已設定：${wbFmtT(start)} 開始`;renderMenu()}).catch(err=>{wbAdmMsg=/permission/i.test(String(err&&(err.code||err.message)))?'❌ 這台裝置還沒有管理員權限：請把下方「管理員代碼」加到 Firebase 的 admins（電腦上設定過的那台不受影響）':'❌ 設定失敗：'+(err&&err.message||err);renderMenu()});
  NET.sendAnnounce(a==='wbnow'?'🐉 世界王「深淵魔龍・尼德拉斯」現在降臨灰燼村東北的龍之祭壇！快回村一起討伐！':`🐉 世界王「深淵魔龍・尼德拉斯」將於 ${wbFmtT(start)} 降臨灰燼村東北的龍之祭壇，準時回村一起討伐！`).catch(()=>{});sfx('level')});



/* --- 世界王預告：登入（或活動公布）時跳出預告視窗；開打前 10 分鐘、1 分鐘提醒 --- */
const wbCountdown=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),d=s/86400|0,h=s%86400/3600|0,m=s%3600/60|0,ss=s%60,p=n=>String(n).padStart(2,'0');return d?`${d} 天 ${h} 小時 ${p(m)} 分`:h?`${h}:${p(m)}:${p(ss)}`:`${p(m)}:${p(ss)}`};
let wbNoticeId=null,wbRemind={},wbDlgT=null;
function wbNotice(ph){const S=WBS;if(!S||(ph!=='sched'&&ph!=='live'))return;const left=S.start-Date.now();
  const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};if(wbNoticeId!==S.id+ph&&!menuOpen&&!talk&&!vis('gate')&&!vis('tut')&&!vis('evNote')&&evShown&&!vis('death')&&!vis('exitDlg')&&!vis('wbRes')){wbNoticeId=S.id+ph;wbShowNotice()}
  if(ph==='sched')for(const[k,t,msg]of[['10',6e5,'10 分鐘'],['1',6e4,'1 分鐘']])if(left<=t&&left>t-5e3&&!wbRemind[S.id+k]){wbRemind[S.id+k]=1;showAnn('世界王即將降臨',`深淵魔龍・尼德拉斯 再 ${msg}就要出現在龍之祭壇！快到村莊東北集合`);logLoot(`🐉 世界王再 ${msg}降臨！`);sfx('judge')}}
function wbShowNotice(){const S=WBS,el=document.getElementById('wbNote')||Object.assign(document.createElement('div'),{id:'wbNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const draw=()=>{const ph=wbPhase();if(ph!=='sched'&&ph!=='live'){close();return}const live=ph==='live';
    el.querySelector('.wbcd').innerHTML=live?`⚔ 討伐進行中・剩餘 <b>${wbCountdown(S.start+(S.dur||9e5)-Date.now())}</b>`:`距離降臨還有 <b>${wbCountdown(S.start-Date.now())}</b>`};
  const close=()=>{el.hidden=true;clearInterval(wbDlgT)};
  const live=wbPhase()==='live';
  el.innerHTML=`<div class="wbnb"><img src="img/wb/art.webp" alt=""><div class="wbnt"><small>WORLD BOSS・世界王${live?'討伐中':'預告'}</small><h3>深淵魔龍・尼德拉斯</h3>
    <p>${live?'已經降臨在村莊東北的「龍之祭壇」！':'將於 <b>'+wbFmtT(S.start)+'</b>（台灣時間）降臨在村莊東北的「龍之祭壇」'}<br>討伐時間 ${Math.round((S.dur||9e5)/6e4)} 分鐘，全服玩家一起攻擊、共用血量</p>
    <div class="wbcd"></div><p class="rw">🏆 參加 5 萬 G＋大祝福卷軸・前 10 名 +5 萬 G・前 3 名再送大祝福卷軸 ×2 與四大魔王素材・第 1 名再 +10 萬 G</p>
    <div class="dbt"><button type="button" class="pri" id="wbnOk">${live?'⚔ 前往龍之祭壇':'知道了'}</button></div></div></div>`;
  el.hidden=false;draw();clearInterval(wbDlgT);wbDlgT=setInterval(draw,1000);
  el.querySelector('#wbnOk').onclick=()=>{close();if(wbPhase()==='live'&&scene==='village')say('沿著小地圖前往東北的「龍之祭壇」！')};el.onclick=e=>{if(e.target===el)close()}}
