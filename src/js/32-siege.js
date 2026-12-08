/* ===== 魔物攻城（v14.1） =====
   每週一、三、五、日 台灣時間 16:00～16:15。魔物從東邊石門沿著大路攻向噴水池廣場。
   每位在村莊裡的玩家，自己的畫面會生出一批魔物（只在有在玩時才生，掛機不會害大家）；
   魔物走到廣場＝「攻破」，扣全村共用的城門耐久。15 分鐘結束時耐久 > 0 就算守住。
   共用資料：siege/{日期}/{帳號} = {n 名字, k 擊退數, b 被攻破數, t}；每個人只寫自己的那一格，大家讀加總。
   攻城魔物不掉金幣和素材（只給經驗）；結束後依結果發獎勵（每場只能領一次）。
   管理員可在 阿瓈 → 活動設定 關閉（evcfg/siegeOff）。 */
const SG={day:'',all:{},me:{k:0,b:0},sent:'',sendT:0,spT:0,un:null,act:0,res:null,lastPh:''};
let SG_FORCE=null;/* 測試用：'live' 強制進行中、'pre' 強制預告、false 強制關閉 */
const SG_DAYS=[0,1,3,5],SG_H=16,SG_LEN=15*60e3,SG_PRE=10*60e3;
const SG_WP=[[780,292],[700,296],[610,268],[520,240],[440,256],[350,262],[260,306]];/* 石門 → 廣場（沿大路） */
const SG_K=['skel','rat','spider','beetle','ghost','bat'];
function sgStart(now=Date.now()){const d=new Date(now+8*3600e3);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),SG_H)-8*3600e3}
function sgDayOk(now=Date.now()){return SG_DAYS.includes(new Date(now+8*3600e3).getUTCDay())}
function sgPhase(now=Date.now()){if(SG_FORCE!==null)return SG_FORCE||'off';if(typeof EVCFG!=='undefined'&&EVCFG&&EVCFG.siegeOff)return 'off';if(!sgDayOk(now))return 'off';const s=sgStart(now);
  if(now>=s-SG_PRE&&now<s)return 'pre';if(now>=s&&now<s+SG_LEN)return 'live';if(now>=s+SG_LEN&&now<s+SG_LEN+3*3600e3)return 'done';return 'off'}
const siegeLive=()=>sgPhase()==='live';
function sgTot(){let k=0,b=0,n=0;const A=Object.assign({},SG.all||{},{[NET.me||'_me']:SG.me});/* 自己的用本機最新值 */for(const v of Object.values(A)){if(!v)continue;k+=v.k||0;b+=v.b||0;if((v.k||0)+(v.b||0)>0)n++}return{k,b,n:Math.max(1,n)}}
/* 城門耐久：每個參戰者大約能承受 30 隻攻破 */
function sgHP(){const T=sgTot();return Math.max(0,Math.round(100-T.b*100/(30*T.n)))}
function sgListen(){const day=twDay();if(SG.day===day&&SG.un)return;if(SG.un){try{SG.un()}catch(_){}}SG.day=day;SG.all={};SG.me={k:0,b:0};SG.sent='';
  if(ONLINE&&NET.kvOn)SG.un=NET.kvOn('siege/'+day,v=>{SG.all=v||{};const m=SG.all[NET.me];if(m&&(m.k||0)>=SG.me.k){SG.me.k=m.k||0;SG.me.b=m.b||0}})}
function sgSend(force){if(!ONLINE||!NET.me)return;const s=SG.me.k+'/'+SG.me.b;if(s===SG.sent&&!force)return;SG.sent=s;const v={n:PNAME,k:SG.me.k,b:SG.me.b,t:Date.now()};SG.all[NET.me]=v;try{NET.kvSet('siege/'+SG.day+'/'+NET.me,v)}catch(_){}}
/* 每幀：生魔物、行軍、同步、公告 */
function sgUpdate(dt){const ph=sgPhase();if(ph!==SG.lastPh){sgPhaseChange(SG.lastPh,ph);SG.lastPh=ph}{const sv=ph==='live'&&scene==='village';if(SG.vis!==sv){SG.vis=sv;document.body.classList.toggle('siege',sv)}}
  if(ph==='off'){if(SG.bar)SG.bar.hidden=true;return}sgListen();sgBar(ph);if(ph!=='live')return;
  SG.sendT-=dt;if(SG.sendT<=0){SG.sendT=4;sgSend()}
  if(scene!=='village')return;if(Math.hypot(pad.x,pad.y)>.1||pl.moving||pl.atk>0)SG.act=time;
  const el=Math.max(0,Math.min(SG_LEN,Date.now()-sgStart()))/* 開打後經過的時間（強制開啟時可能是負的，夾在 0～15 分） */,mine=slimes.filter(s=>s.siege&&s.hp>0).length,cap=10+Math.min(10,Math.floor(el/90e3));SG.spT-=dt;
  if(mine<cap&&SG.spT<=0&&time-SG.act<60){SG.spT=Math.max(.5,1.6-el/SG_LEN);sgSpawn()}}
function sgSpawn(){const k=SG_K[Math.random()*SG_K.length|0],m=mob(k,0,0),lv=pl.lv,el=Math.random()<.06;m.x=RX(GX-10+(Math.random()-.5)*30)*F;m.y=(300+(Math.random()-.5)*36)*F;
  m.max=m.hp=m.ghost=Math.round((40+lv*26)*(el?4:1));m.dmg=Math.round(8+lv*2.2);m.exp=Math.round((10+lv*3)*(el?3:1));m.siege=1;m.wp=0;m.aggro=false;if(el){m.elite=1;m.dmg=Math.round(m.dmg*1.5)}slimes.push(m);
  if(Math.abs(m.x-pl.x)<VW)fxRing(m.x,m.y-8,'#ff5040',4,24,.5,2)}
/* 攻城魔物：主角或隊友靠近（170 內）就照一般 AI 打架；否則沿大路走向廣場。回傳 true＝這幀已處理 */
function siegeMarch(s,dt){const near=Math.hypot(pl.x-s.x,pl.y-s.y)<170||allies.some(a=>a.ko<=0&&Math.hypot(a.x-s.x,a.y-s.y)<120);if(near||s.hurt>0){s.aggro=true;return false}
  const W=SG_WP[s.wp]||SG_WP[SG_WP.length-1],tx=RX(W[0])*F,ty=W[1]*F,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy);s.t+=dt;s.hurt=Math.max(0,s.hurt-dt);
  if(d<14){if(s.wp>=SG_WP.length-1){sgBreach(s);return true}s.wp++;return true}const sp=(s.kind==='bat'?60:38)*dt;s.x+=dx/d*sp;s.y+=dy/d*sp;s.face=dx<0?-1:1;if(s.kind==='bat')s.z=12+Math.sin(s.t*6)*3;return true}
function sgBreach(s){s.hp=0;const i=slimes.indexOf(s);if(i>=0)slimes.splice(i,1);SG.me.b+=s.elite?3:1;burst(s.x,s.y-10,['#ff4030','#ffa040','#401010'],16,90);fxRing(s.x,s.y,'#ff3020',6,40,.5,3);sfx('hurt');
  if(Math.random()<.4)say('⚠ 魔物攻進廣場了！城門耐久 '+sgHP()+'%')}
function siegeKill(s){if(!s.siege)return;SG.me.k+=s.elite?3:1}
function sgPhaseChange(a,b){if(b==='pre')say('📯 魔物大軍正在逼近！16:00 開始攻城，到村莊東邊石門集合防守');
  if(b==='live'){sfx('boss');say('🏰 魔物攻城開始！擋住從東邊石門沿大路來的魔物，別讓牠們攻進廣場（15 分鐘）');if(scene==='dungeon')setTimeout(()=>say('🏰 村莊正在被攻城！回村一起防守'),2500)}
  if(a==='live'&&b!=='live'){for(let i=slimes.length-1;i>=0;i--)if(slimes[i].siege)slimes.splice(i,1);sgSend(true);setTimeout(sgResult,2500)}}
/* 結算：守住（耐久 > 0）或失守；每場只領一次 */
function sgResult(){const day=SG.day||twDay();STA.siege=STA.siege||{};if(STA.siege[day])return;const mk=SG.me.k;if(mk<=0)return;const win=sgHP()>0,lvM=1+pl.lv/25;STA.siege[day]=win?2:1;STA.siegeN=(STA.siegeN||0)+1;
  const got=[];let g;if(win&&mk>=10){g=Math.round(20000*lvM);STA.scr=STA.scr||{s:0,l:0};STA.scr.l=(STA.scr.l||0)+2;const mt=fourMat();pl.mats[mt]=(pl.mats[mt]||0)+1;got.push('祝福卷軸（大）×2',matN(mt))}else g=Math.round((win?8000:4000)*lvM);
  pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;got.unshift(g.toLocaleString()+' G');SG.res={win,mk,got};logLoot(`🏰 魔物攻城${win?'<b class="ac">守住了</b>':'失守了'}！你擊退 ${mk} 隻，獲得 ${got.join('、')}`);sfx(win?'level':'ui');cloudSave()}
/* 畫面上方的攻城狀態列 */
function sgBar(ph){let el=SG.bar;if(!el){el=SG.bar=document.createElement('div');el.id='sgBar';document.getElementById('wrap').appendChild(el)}
  if(ph==='done'&&!(SG.res||(STA.siege&&STA.siege[SG.day]))){el.hidden=true;return}el.hidden=false;const now=Date.now(),s=sgStart(),hp=sgHP(),T=sgTot();
  const mm=t=>{t=Math.max(0,Math.ceil(t/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
  const top=Object.values(SG.all||{}).filter(v=>v&&v.k>0).sort((a,b)=>b.k-a.k).slice(0,3).map((v,i)=>`${'🥇🥈🥉'[i*2]+'🥇🥈🥉'[i*2+1]}${v.n} ${v.k}`).join('　');
  const h=ph==='pre'?`<b>📯 魔物攻城</b><span>${mm(s-now)} 後開始・到東邊石門集合</span>`:ph==='live'?`<b>🏰 魔物攻城</b><i class="sgHp"><em style="width:${hp}%"></em><u>城門 ${hp}%</u></i><span>剩 ${mm(s+SG_LEN-now)}・你擊退 ${SG.me.k}・全村 ${T.k}</span>${top?`<small>${top}</small>`:''}`
    :`<b>🏰 攻城${hp>0?'守住了！':'失守了'}</b><span>全村擊退 ${T.k} 隻・你 ${SG.me.k} 隻</span>`;
  if(el._h!==h){el.innerHTML=h;el._h=h}el.classList.toggle('live',ph==='live')}
/* ===== 登入時的攻城公告（攻城日、還沒結束才跳；接在聖誕公告後面、世界王公告前面） ===== */
let sgShown=false;
function sgNoticeOk(now=Date.now()){if(SG_FORCE!==null)return SG_FORCE==='pre'||SG_FORCE==='live'||SG_FORCE==='notice';if(EVCFG&&EVCFG.siegeOff)return false;return sgDayOk(now)&&now<sgStart(now)+SG_LEN}
function sgShowNotice(){sgShown=true;const el=document.getElementById('sgNote')||Object.assign(document.createElement('div'),{id:'sgNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const now=Date.now(),s=sgStart(now),live=now>=s&&now<s+SG_LEN,left=Math.max(0,s-now),hh=Math.floor(left/36e5),mm=Math.ceil(left%36e5/6e4);
  const when=live?'<b class="sgLive">🔥 正在攻城中！快回村防守</b>':`距離開始還有 <b>${hh?hh+' 小時 ':''}${mm} 分鐘</b>`;
  el.innerHTML=`<div class="sgN0"><div class="sgRib">🏰 魔物攻城・今天 ${SG_H}:00</div><div class="sgNb">
    <p class="sgLead">魔物大軍將從<b>東邊石門</b>沿著大路攻向<b>噴水池廣場</b>！所有在村莊的冒險者一起守住城門 15 分鐘。</p>
    <div class="sgCards"><div><span>⏰</span><b>${SG_H}:00～${SG_H}:15</b><em>每週一、三、五、日</em></div><div><span>🛡</span><b>守住城門</b><em>別讓魔物攻進廣場</em></div><div><span>🎁</span><b>守城獎勵</b><em>擊退 10 隻以上：祝福卷軸（大）×2＋魔王素材</em></div></div>
    <p class="sgWhen">${when}</p></div><button class="sgOk" type="button">知道了，準備守城！</button></div>`;
  el.hidden=false;el.querySelector('.sgOk').onclick=()=>{el.hidden=true;sfx('ui')};el.onclick=e=>{if(e.target===el)el.hidden=true}}
setInterval(()=>{if(/autotest/.test(location.search)&&SG_FORCE===null)return;if(sgShown||!ONLINE||typeof evShown==='undefined'||!evShown)return;const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};
  if(menuOpen||talk||vis('gate')||vis('tut')||vis('evNote')||vis('xmNote')||vis('wbNote')||vis('death'))return;if(typeof xmActive==='function'&&xmActive()&&!xmShown)return;if(!sgNoticeOk()){sgShown=true;return}sgShowNotice()},800);
