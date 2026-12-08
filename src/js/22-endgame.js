/* ===== 破關後內容：困難模式、今日挑戰、無盡裂隙 =====
   MOD 是這一趟地下城的難度／獎勵倍率；floorTune() 套用血量與傷害，dropGold／gainExp 套用金幣與經驗。 */
let MOD=null,hardOn=false;
const twWeek=()=>{const d=new Date(Date.now()+8*3600e3),day=(d.getUTCDay()+6)%7,mon=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-day));return mon.toISOString().slice(0,10)};
const chDone=c=>!!({1:cleared,2:cleared2,3:cleared3,4:cleared4}[c]||{})[10];
const fourMat=()=>[BOSSMAT[10],BOSSMAT2[10],BOSSMAT3[10],BOSSMAT4[10]][Math.random()*4|0];
function modApply(){if(!MOD)return;for(const m of slimes){if(m.hp<=0||m.kind==='wboss')continue;m.hp=m.max=m.ghost=Math.max(1,Math.round((MOD.kind==='rift'&&m.kind==='boss'?Math.max(m.hp,RIFT_BOSS_HP):m.hp)*MOD.hp));if(m.dmg)m.dmg=Math.round(m.dmg*MOD.dmg);if(m.kind==='boss')m.dmgMul=(m.dmgMul||1)*MOD.dmg}}
/* 今日挑戰：每天固定一隻魔王（依台灣日期），血量 ×1.6、傷害 ×1.4，每天第一次打倒有大獎 */
/* 今日挑戰：從玩家已經打過的樓層中挑一層（每天固定，當天之內不會變） */
function dailyPick(){const day=twDay();const K=STA.dailyPk;if(K&&K.day===day)return K;let h=7;for(const c of day+(NET.me||''))h=(h*131+c.charCodeAt(0))%100003;
  const L=[];for(const ch of[1,2,3,4]){const CL={1:cleared,2:cleared2,3:cleared3,4:cleared4}[ch];for(let f=1;f<=10;f++)if(CL[f])L.push([ch,f])}const p=L.length?L[h%L.length]:[1,1];STA.dailyPk={ch:p[0],f:p[1],day};return STA.dailyPk}
function floorUnlocked(ch,f){const CL={1:cleared,2:cleared2,3:cleared3,4:cleared4}[ch];return chOpen(ch)&&(f===1||CL[f-1]||CL[f])}
/* 無盡裂隙：全破後開放，一層比一層強（第四章地圖隨機），每週排名 */
const RIFT_BOSS_HP=583200*1.05;/* 4-10 阿偉的血量；裂隙第 1 層魔王約是它的 1.2 倍，之後每層再加 */
function riftEnter(n,run){const f=1+Math.random()*9|0;run=run||{b:{}};run.c=riftCurseRoll(n);MOD={kind:'rift',n,hp:1.15+.16*(n-1),dmg:1.1+.08*(n-1),gold:1+.12*n,exp:1+.1*n,run};
  if(run.c==='flesh')MOD.hp*=1.35;if(run.c==='claw')MOD.dmg*=1.25;if(run.c)MOD.gold*=1.5;closeMenu();enterDungeon(f,4);
  setTimeout(()=>{if(!MOD||MOD.kind!=='rift')return;say(`🌀 無盡裂隙 第 ${n} 層：打倒這層的魔王就能繼續深入（敵人血量 ×${MOD.hp.toFixed(2)}、傷害 ×${MOD.dmg.toFixed(2)}）`);if(run.c){const C=RCURSE[run.c];say(`☠ 這一層的詛咒：${C.ic} ${C.n}（${C.d}），金幣 +50%`)}},1400)}
function riftBest(){const R=STA.rift||{};return{best:R.best||0,wb:R.w===twWeek()?R.wb||0:0}}
function modBossDead(){if(!MOD)return;const M=MOD,key=curCh+'-'+curFloor;
  if(M.kind==='hard'){STA.hard=STA.hard||{};const first=!STA.hard[key];STA.hard[key]=1;const mt=fourMat();if(Math.random()<.5||first){pl.mats[mt]=(pl.mats[mt]||0)+1;logLoot('困難模式額外掉落：'+matN(mt))}say(`🔥 困難模式 ${key} ${first?'首次':''}通關！`)}
  else if(M.kind==='daily'){if(STA.dailyBoss!==M.day){STA.dailyBoss=M.day;STA.dailyN=(STA.dailyN||0)+1;const g=Math.round(30000*(1+pl.lv/25));pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;STA.scr=STA.scr||{s:0,l:0};STA.scr.l=(STA.scr.l||0)+2;const mt=fourMat();pl.mats[mt]=(pl.mats[mt]||0)+1;logLoot(`🏅 今日挑戰完成！獲得 ${g.toLocaleString()} G、祝福卷軸（大）×2、${matN(mt)}`);sfx('level')}else say('今天的挑戰獎勵已經領過了，明天再來！')}
  else if(M.kind==='rift'){const n=M.n,R=STA.rift=STA.rift||{};R.best=Math.max(R.best||0,n);if(R.w!==twWeek()){R.w=twWeek();R.wb=0}R.wb=Math.max(R.wb||0,n);const g=Math.round(4000*n*(1+pl.lv/50));pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;const got=[g.toLocaleString()+' G'];STA.scr=STA.scr||{s:0,l:0};
    if(n%5===0){STA.scr.l=(STA.scr.l||0)+1;got.push('祝福卷軸（大）×1')}else{STA.scr.s=(STA.scr.s||0)+1;got.push('祝福卷軸（小）×1')}if(n%10===0){const mt=fourMat();pl.mats[mt]=(pl.mats[mt]||0)+1;got.push(matN(mt))}logLoot(`🌀 裂隙第 ${n} 層突破！獲得 ${got.join('、')}`);cloudSave();setTimeout(()=>{if(MOD&&MOD.kind==='rift')say(`🌀 樓梯出現了！走上樓梯選一個祝福、前往第 ${n+1} 層，或按「退出」回村`)},1600)}}
function riftAsk(n){if(scene!=='dungeon'||!MOD||MOD.kind!=='rift')return;const R=MOD.run=MOD.run||{b:{}},el=document.getElementById('exitDlg');menuOpen='exitdlg';const off=riftOffer(n);
  el.innerHTML=`<div class="dbox rfBox"><h3>🌀 裂隙第 ${n} 層突破！</h3><p>本週最佳：第 ${riftBest().wb} 層・歷史最佳：第 ${riftBest().best} 層</p><p class="rfT">選一個祝福帶進第 ${n+1} 層（這趟冒險都有效，可以重複疊加）</p><div class="rfC">`+
    off.map(k=>{const B=RBOON[k],v=R.b[k]||0;return `<button type="button" class="rfCard" data-k="${k}"><i>${B.ic}</i><b>${B.n}${v?` <small>Lv ${v}→${v+1}</small>`:''}</b><span>${B.d}</span></button>`}).join('')+
    `</div><div class="rfHave"><small>目前的祝福</small>${riftBoonList(R)}</div><p class="hint2">第 2 層起每層會隨機附一個詛咒（那層金幣 +50%）。回村就結束這趟冒險，下次從第 1 層重新開始。</p><div class="dbt"><button type="button" id="rfBack">🏠 回村（結束冒險）</button></div></div>`;el.hidden=false;
  const close=()=>{el.hidden=true;if(menuOpen==='exitdlg')menuOpen=null};
  for(const b of el.querySelectorAll('.rfCard'))b.onclick=()=>{const k=b.dataset.k;R.b[k]=(R.b[k]||0)+1;delete R.off;close();sfx('level');logLoot(`🌀 獲得裂隙祝福：<b class="ac">${RBOON[k].ic} ${RBOON[k].n}</b>（${RBOON[k].d}）`);riftEnter(n+1,R)};
  document.getElementById('rfBack').onclick=()=>{close();exitDungeon(false)}}
/* 地城樓層選單上方的「挑戰」區 */
function rChallenge(){const D=dailyPick(),dOk=floorUnlocked(D.ch,D.f),dDone=STA.dailyBoss===D.day,rb=riftBest(),full=fullClear(),C=floorCh,hOk=chDone(C);
  return `<div class="chl">
  <button class="chl1" data-act="chdaily" ${dOk&&!dDone?'':'disabled'} title="今日挑戰：${D.ch}-${D.f} ${bossNm(D.f,D.ch)}（血量 ×1.6、傷害 ×1.4）。每天第一次打倒可得金幣、祝福卷軸（大）×2、四大魔王素材"><span>🏅</span><b>今日挑戰 ${D.ch}-${D.f}</b><small>${dDone?'✓ 今日已完成':dOk?bossNm(D.f,D.ch)+'・強化版':'🔒 尚未解鎖這一層'}</small></button>
  <button class="chl1 rift" data-act="chrift" ${full?'':'disabled'} title="無盡裂隙：一層比一層強，每層都有獎勵，每週排名"><span>🌀</span><b>無盡裂隙</b><small>${full?`本週 ${rb.wb} 層・最佳 ${rb.best} 層`:'🔒 四章全破後開放'}</small></button>
  <button class="chl1 hard${hardOn&&hOk?' on':''}" data-act="chhard" ${hOk?'':'disabled'} title="困難模式：血量 ×2.2、傷害 ×1.7；金幣 ×2、經驗 ×1.6，魔王有機會額外掉落四大魔王素材"><span>🔥</span><b>困難模式：${hardOn&&hOk?'開啟':'關閉'}</b><small>${hOk?(hardOn?'點下方樓層以困難模式進入':'敵人 ×2.2 血・獎勵加倍'):'🔒 打倒本章大魔王後開放'}</small></button></div>`}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='floor')return;const a=b.dataset.act;
  if(a==='chhard'){hardOn=!hardOn;sfx('ui');renderMenu();e.stopImmediatePropagation();return}
  if(a==='chdaily'){const D=dailyPick();MOD={kind:'daily',day:D.day,hp:1.6,dmg:1.4,gold:1.3,exp:1.3};closeMenu();enterDungeon(D.f,D.ch);e.stopImmediatePropagation();return}
  if(a==='chrift'){riftEnter(1);e.stopImmediatePropagation();return}
  if(a==='floor'){const[C,f]=b.dataset.v.split('-').map(Number);MOD=hardOn&&chDone(C)?{kind:'hard',hp:2.2,dmg:1.7,gold:2,exp:1.6}:null}},true);

