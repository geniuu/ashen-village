/* ===================== 線上功能（以下都依賴 net.js 的 NET 物件） ===================== */
function netBlk(){const ae=document.activeElement,tu=document.getElementById('tut');return !!(GATE&&!GATE.hidden)||!!(tu&&!tu.hidden)||!!(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))}
var PNAME='阿祥',ONLINE=false,loginAt=0,myBub=null;
const GATE=document.getElementById('gate'),chatI=document.getElementById('chatI'),chatRow=document.getElementById('chatRow'),OPS=new Map();
const escH=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function setPName(n){PNAME=n||'阿祥';const e=document.getElementById('pnm');if(e)e.textContent=PNAME;const L=LBL.get('me');if(L)L.textContent=PNAME}
/* --- 排行榜告示牌 --- */
const RANKB=(()=>{const c=cv(28,30),g=c.getContext('2d'),R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R('#0c0806',2,8,4,22);R('#0c0806',22,8,4,22);R('#4a3020',3,9,2,20);R('#2e1e14',23,9,2,20);R('#6a4a30',3,9,1,20);
  R('#0c0806',0,2,28,6);R('#5a2a1c',1,3,26,4);R('#8a3e26',1,3,26,1);R('#3a1a10',1,6,26,1);R('#0c0806',4,1,20,1);
  R('#0c0806',1,8,26,15);R('#6a4a30',2,9,24,13);R('#4a3020',3,10,22,11);
  const paper=(x,y,w,h,pin)=>{R('#1a120c',x+1,y+1,w,h);R('#e8d8b0',x,y,w,h);R('#c8b488',x,y+h-1,w,1);for(let i=2;i<h-1;i+=2)R('#9a8460',x+1,y+i,w-2,1);R(pin,x+(w>>1),y,1,1)};
  paper(4,11,6,8,'#c83a3a');paper(11,10,6,10,'#ffd040');paper(18,11,6,7,'#4a8ad8');
  R('#ffd040',12,11,4,1);R('#ffe890',13,12,2,1);
  return c})();
function rankProg(){const cs=[cleared,cleared2,cleared3,cleared4];let pr='尚未通關';for(let c=0;c<4;c++){const f=Object.keys(cs[c]).filter(k=>cs[c][k]).map(Number);if(f.length)pr=`第${'一二三四'[c]}章 ${c+1}-${Math.max(...f)}`}const H=Object.keys(STA.hard||{}).map(k=>k.split('-').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).pop();if(H)pr+=` ・困難 ${H[0]}-${H[1]}`;return pr}
const rankProgN=()=>totalCleared()+Object.keys(STA.hard||{}).length;
function boardEntry(){return{ap:STA.arena&&STA.arena.pts||0,aw:STA.arena&&STA.arena.w||0,pt:petTag(),ptn:petCur()?petName(petCur()):'',rw:(STA.rift&&STA.rift.w)||'',rf:riftBest().wb,o:myOutfit(),g:fullClear()?1:0,n:PNAME,lv:pl.lv,exp:pl.exp,prog:rankProgN(),pr:rankProg(),gold:STA.goldTotal||0,kills:STA.kills||0,boss:STA.boss||0,wbk:(STA.wbKill||0)+(STA.mwbKill||0),wbj:STA.wbJoin||0,at:Date.now()}}
let RANK=null,rankErr='';
/* 多久沒上線：在線中→綠字；否則依排行資料最後存檔時間（在線時每 30 秒更新一次） */
function rkSeen(e){if(e.k===NET.me||ONL.has(e.k))return '<small class="rkon">● 在線中</small>';if(!e.at)return '<small class="rkoff">很久沒上線</small>';const m=Math.max(0,(Date.now()-e.at)/6e4);
  const t=m<5?'剛剛上線過':m<60?Math.floor(m)+' 分鐘前上線':m<1440?Math.floor(m/60)+' 小時前上線':m<43200?Math.floor(m/1440)+' 天前上線':Math.floor(m/43200)+' 個月前上線';return `<small class="rkoff${m>=10080?' old':''}">${t}</small>`}
const RKS=[['lv','等級',e=>`<b>Lv ${e.lv||1}</b>${rkSeen(e)}`,(a,b)=>(b.lv||0)-(a.lv||0)||(b.exp||0)-(a.exp||0)],['prog','冒險進度',e=>`<b>${escH(e.pr||'尚未通關')}</b><small>Lv ${e.lv||1}</small>`,(a,b)=>(b.prog||0)-(a.prog||0)||(b.lv||0)-(a.lv||0)],
  ['gold','累積金幣',e=>`<b>${(e.gold||0).toLocaleString()} G</b>`,(a,b)=>(b.gold||0)-(a.gold||0)],
  ['kills','擊殺魔物',e=>`<b>${(e.kills||0).toLocaleString()} 隻</b>`,(a,b)=>(b.kills||0)-(a.kills||0)],
  ['boss','擊殺魔王',e=>`<b>${(e.boss||0).toLocaleString()} 次</b>`,(a,b)=>(b.boss||0)-(a.boss||0)],
  ['wbk','世界王討伐',e=>`<b>${(e.wbk||0).toLocaleString()} 次</b><small>參加 ${e.wbj||0} 次</small>`,(a,b)=>(b.wbk||0)-(a.wbk||0)||(b.wbj||0)-(a.wbj||0)],
  ['arena','競技場',e=>`<b>${e.ap||0} 分</b><small>${e.aw||0} 勝・Lv ${e.lv||1}</small>`,(a,b)=>(b.ap||0)-(a.ap||0)||(b.aw||0)-(a.aw||0)],
  ['rift','裂隙週排行',e=>`<b>第 ${e.rf||0} 層</b><small>Lv ${e.lv||1}</small>`,(a,b)=>(b.rf||0)-(a.rf||0)||(b.lv||0)-(a.lv||0)]];
const RKAV=new Map();function rankAv(o){o=/^-?\d+\.-?\d+\.-?\d+$/.test(o||'')?o:'-1.-1.-1';if(RKAV.has(o))return RKAV.get(o);const im=outfitFrame(o,'down');if(!im)return '';const D=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let y0=0;outer:for(;y0<im.height;y0++)for(let x=0;x<im.width;x++)if(D[(y0*im.width+x)*4+3]>20)break outer;y0=Math.max(0,y0-1);const h=im.height-y0,c=cv(im.width*3,h*3),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,y0,im.width,h,0,0,c.width,c.height);const u=c.toDataURL();RKAV.set(o,u);return u}
function rRankT(i){const[,t,fmt,cmp]=RKS[i];if(!RANK)return `<p class="lead">${rankErr||'讀取排行榜中……'}</p>`;
  const SRC=RKS[i][0]==='arena'?RANK.filter(e=>(e.ap||0)>0&&((e.aw||0)>0||e.ap!==1000)):RKS[i][0]==='rift'?RANK.filter(e=>e.rw===twWeek()&&e.rf>0):RANK,L=SRC.slice().sort(cmp).slice(0,50),mi=SRC.slice().sort(cmp).findIndex(e=>e.k===NET.me);
  return `<p class="lead">依「${t}」排名，前 50 名。${mi>=0?`你目前是第 <b style="color:#ffd870">${mi+1}</b> 名。`:''}</p><div class="rk">`+(L.length?L.map((e,j)=>`<div class="rr${e.k===NET.me?' me':''}"><span class="no n${j<3?j+1:0}">${j+1}</span><span class="nm">${i===0?`<img class="rkav${e.g?' gl':''}" src="${rankAv(e.o)}" alt="">${e.pt&&petIcon(e.pt)?`<span class="rkpw"><img class="rkpet" src="${petIcon(e.pt)}" alt="">${e.ptn?`<small>${escH(String(e.ptn).slice(0,8))}</small>`:''}</span>`:''}`:''}${escH(e.n||'無名')}</span><span class="v">${fmt(e)}</span></div>`).join(''):'<p class="hint2">還沒有任何紀錄</p>')+`</div>`}
MENUS.rank={title:'灰燼村排行榜',tabs:RKS.map(r=>r[1]),r:RKS.map((r,i)=>()=>rRankT(i))};
async function openRank(tab){RANK=null;rankErr='';openMenu('rank',tab);try{await cloudSave();RANK=await NET.board()}catch(e){rankErr='❌ 排行榜讀取失敗：'+e.message}if(menuOpen==='rank')renderMenu()}
/* --- 雲端存檔 --- */
let lastCloud=0,cloudMsg='';
async function cloudSave(){if(!ONLINE||SESS.kicked||SESS.hold)return;/* 被別台登入或剛切回前景時不存 */const S=snap();try{await NET.save(S,boardEntry());lastCloud=Date.now();bkMaybe(S)}catch(e){
  /* 資料庫拒絕＝雲端已經有更新的進度（別台裝置存過）→ 這台停止存檔，避免舊進度蓋回去 */if(/PERMISSION_DENIED|permission/i.test(e.message||'')){sessKick('雲端已經有比這台更新的進度（可能在別台裝置玩過）。');return}cloudMsg='❌ 雲端存檔失敗：'+e.message}}
/* 雲端備份（v15.3）：每小時存一格，共 5 格，保留最近 5 小時；可在「帳號與存檔 → 雲端備份」還原 */
let bkLast=0;function bkMaybe(S){const h=Math.floor(Date.now()/36e5);if(h===bkLast)return;bkLast=h;NET.backup(h%5,{d:JSON.stringify(S),at:Date.now(),lv:S.lv||0,rev:NET.rev||0,n:PNAME}).catch(()=>{})}
let BKL=null,bkMsg='',bkAsk=-1;function rBackup(){if(BKL===null){NET.backups().then(v=>{BKL=Object.values(v||{}).filter(Boolean).sort((a,b)=>b.at-a.at);if(menuOpen==='save')renderMenu()}).catch(e=>{BKL=[];bkMsg='讀取失敗：'+e.message});return '<p class="lead">讀取雲端備份中……</p>'}
  const f=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
  return `<p class="lead">遊戲每小時會自動把進度備份到雲端（保留最近 5 份）。如果進度出了問題，可以選一份還原；還原後會立刻存回雲端。</p>${bkMsg?`<p class="lead" style="color:#9cf0a0">${bkMsg}</p>`:''}<div class="bkl">${BKL.length?BKL.map((b,i)=>`<div class="bki"><b>${f(b.at)}</b><span>Lv ${b.lv}</span><small>${escH(b.n||'')}</small><button data-act="bkres" data-i="${i}" class="${bkAsk===i?'pri':''}">${bkAsk===i?`確定還原到 Lv ${b.lv}？`:'還原'}</button></div>`).join(''):'<p class="lead">目前還沒有備份（玩滿一段時間後會自動產生）。</p>'}</div>`}
setInterval(()=>{if(ONLINE&&pl.hp>0)cloudSave()},30000);
addEventListener('visibilitychange',()=>{if(document.hidden&&!SESS.hold)cloudSave()});addEventListener('pagehide',()=>{cloudSave()});
MENUS.save.title='帳號與存檔';MENUS.save.r=[()=>{const m=Math.floor(time/60),t=lastCloud?new Date(lastCloud):null;
  return `<div class="cur"><small>帳號 ${escH(NET.acc||'')}</small><b>${escH(PNAME)}　Lv ${pl.lv}　金幣 ${pl.gold} G</b><span>${rankProg()}・遊玩 ${m} 分</span></div>`+
  `<p class="lead">進度會自動存到雲端（每 30 秒，以及離開遊戲時）。${t?`上次儲存：${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}:${String(t.getSeconds()).padStart(2,'0')}`:''}${NET.mode==='local'?'<br><b style="color:#ffb070">目前是本機測試模式：資料只存在這個瀏覽器。</b>':''}</p>`+
  (cloudMsg?`<p class="lead" style="color:#9cf0a0">${cloudMsg}</p>`:'')+`<div class="svrow"><button data-act="cloudsave">立即存檔</button><button data-act="logout">儲存並登出</button></div>`}];
mB.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='cloudsave'){cloudMsg='儲存中……';renderMenu();await cloudSave();if(!cloudMsg.startsWith('❌'))cloudMsg='✔ 已存到雲端';sfx('level');if(menuOpen==='save')renderMenu()}
  else if(a==='logout'){await cloudSave();NET.presence(null);location.reload()}
  else if(a==='bkres'){const B=BKL&&BKL[+b.dataset.i];if(!B)return;if(bkAsk!==+b.dataset.i){bkAsk=+b.dataset.i;renderMenu();return}bkAsk=-1;try{applySnap(JSON.parse(B.d));recalc(false);await cloudSave();bkMsg=`✔ 已還原到 ${new Date(B.at).toLocaleString()} 的進度（Lv ${B.lv}）`;sfx('level')}catch(err){bkMsg='❌ 還原失敗：'+err.message}renderMenu()}});
MENUS.save.tabs=['儲存紀錄','雲端備份'];MENUS.save.r.push(()=>rBackup());
/* --- 其他玩家 --- */
const ONL=new Map();function updOnl(){const now=Date.now();for(const[k,o]of ONL)if(now-o.t>15000)ONL.delete(k);const e=document.getElementById('onl');if(e){const n=(ONLINE?1:0)+ONL.size,t=`<i></i>在線 ${n} 人`;if(e.innerHTML!==t)e.innerHTML=t}
  const L=document.getElementById('onlL');if(L){const small=matchMedia('(pointer:coarse),(max-width:620px)').matches,show=ONLINE&&(scene==='village'||!small);L.hidden=!show;if(show){const dmOn=!document.getElementById('dmeter').hidden,mx=small?4:dmOn?5:8,arr=[{n:PNAME,lv:pl.lv,me:1}].concat([...ONL.values()].sort((a,b)=>a.dg-b.dg||b.lv-a.lv));let h=arr.slice(0,mx).map(o=>`<div class="${o.me?'me':''}${o.dg?' dg':''}"><b>${escH(o.n)}</b><span>${o.dg?'地城':'Lv'+o.lv}</span></div>`).join('');if(arr.length>mx)h+=`<div class="more">…還有 ${arr.length-mx} 人</div>`;if(L.innerHTML!==h)L.innerHTML=h}}}setInterval(updOnl,1000);
/* 已離線但伺服器還留著的舊在線資料（最後心跳超過 12 秒）直接忽略，登入時不會短暫看到不在線的人 */
NET.onPresence((k,d)=>{if(k===NET.me)return;if(!d||(d.t&&Date.now()-d.t>12000)){OPS.delete(k);ONL.delete(k);updOnl();return}ONL.set(k,{t:Date.now(),n:d.n||'旅人',lv:d.lv||1,dg:!!d.dg});if(d.dg){OPS.delete(k);return}let o=OPS.get(k);if(!o){o={k,x:d.x,y:d.y,walk:0,bub:null};OPS.set(k,o)}Object.assign(o,{tx:d.x,ty:d.y,dir:d.d||'down',mv:!!d.m,oc:d.o||'',gl:!!d.g,pt:d.pt||'',n:d.n||'旅人',lv:d.lv||1,rt:Date.now()})});
let opT=performance.now();
function stepOPS(){const now=performance.now(),dt=Math.min(.1,(now-opT)/1000);opT=now;for(const[k,o]of OPS){if(Date.now()-o.rt>15000){OPS.delete(k);continue}const dx=o.tx-o.x,dy=o.ty-o.y,dd=Math.hypot(dx,dy);if(dd>300){o.x=o.tx;o.y=o.ty}else{const f=Math.min(1,dt*10);o.x+=dx*f;o.y+=dy*f}o.moving=o.mv||dd>2;o.walk=o.moving?o.walk+dt:0}}
function drawOP(o){const X=Math.round(o.x)-camX,Y=Math.round(o.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);pRing(X,Y,'#60d0ff');if(o.gl)goldAura(X,Y,0);if(DEFAULT_HERO)if(o._ock!==o.oc){o._ock=o.oc;o._C=outfitC(o.oc)}drawCustom(o._C||DEFAULT_HERO,X,Y,o.dir,o.moving,o.walk,0);if(o.gl)goldAura(X,Y,1)}
function opItems(items){const now=Date.now(),H=DEFAULT_HERO?DEFAULT_HERO.h-DEFAULT_HERO.foot:48;
  for(const[k,el]of LBL)if(((k.startsWith('op_')||k.startsWith('ob_'))&&(scene!=='village'||!OPS.has(k.slice(3))))||(k.startsWith('cn_')&&scene!=='village'))el.style.display='none';
  const bubs=[];if(scene==='village'){for(const o of OPS.values()){let le=LBL.get('op_'+o.k);if(!le){le=document.createElement('span');le.className='op';labelsEl.appendChild(le);LBL.set('op_'+o.k,le)}const nt=o.n+'　Lv'+o.lv;if(le.textContent!==nt)le.textContent=nt;items.push(['op_'+o.k,nt,o.x,o.y+5,true]);if(o.bub&&o.bub.until>now)bubs.push(['ob_'+o.k,o.bub.m,o.x,o.y-H-16]);else{const el=LBL.get('ob_'+o.k);if(el)el.style.display='none'}}}
  const mb=LBL.get('ob_me');if(myBub&&myBub.until>now)bubs.push(['ob_me',myBub.m,pl.x,pl.y-H-16]);else if(mb)mb.style.display='none';
  for(const[k,t,wx,wy]of bubs){let el=LBL.get(k);if(!el){el=document.createElement('span');el.className='bub';labelsEl.appendChild(el);LBL.set(k,el)}if(el.textContent!==t)el.textContent=t;const[sx,sy]=scrXY(wx,wy);el.style.display='';el.style.left=sx.toFixed(1)+'px';el.style.top=sy.toFixed(1)+'px'}}
let lastP=null,lastPT=0,presOn=false;
setInterval(()=>{if(!ONLINE)return;
  const d=scene!=='village'?{n:PNAME,lv:pl.lv,dg:1}:{n:PNAME,x:Math.round(pl.x),y:Math.round(pl.y),d:pl.dir,m:pl.moving?1:0,lv:pl.lv,o:myOutfit(),g:fullClear()?1:0,pt:petTag()},s=JSON.stringify(d),now=Date.now();
  if(s!==lastP||now-lastPT>4000){d.t=now;NET.presence(d);lastP=s;lastPT=now;presOn=true}},150);
/* --- 聊天 --- */
NET.onChat(m=>{if(!m||!m.m)return;const old=(m.t||0)<loginAt-2000;const own=m.k===NET.me;const el=document.createElement('div');el.className='cm'+(old?' old':'');const t=new Date(m.t||Date.now());
  el.innerHTML=`<span class="tm">${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}</span><b class="${own?'pme':'pn'}">${escH(m.n||'旅人')}</b>：${escH(m.m)}`;
  const atB=chatL.scrollHeight-chatL.scrollTop-chatL.clientHeight<30;chatTag(el,'chat');chatL.appendChild(el);chatTrim();if(atB||own)chatL.scrollTop=chatL.scrollHeight;
  if((m.t||0)>loginAt-3000){const b={m:m.m.length>24?m.m.slice(0,24)+'…':m.m,until:Date.now()+5000};if(own)myBub=b;else{const o=OPS.get(m.k);if(o)o.bub=b}}});
function chatOpen(on){chatRow.hidden=!on;if(!on){const ee=document.getElementById('chatEm');if(ee)ee.hidden=true}document.getElementById('chat').classList.toggle('typing',on);if(on){for(const d in K2)K2[d]=false;pad.x=pad.y=0;chatI.focus()}else{chatI.blur();try{wrap.focus({preventScroll:true})}catch(_){}}}
function chatSend(){const v=chatI.value.trim();if(v){NET.chat(v);STA.chat=(STA.chat||0)+1;chatI.value=''}chatOpen(false)}
{const EM='😀 😂 🤣 😊 😍 😎 🤔 😅 😭 😡 😱 🥳 😴 🤗 🙏 👍 👎 👏 💪 👋 ❤️ 💔 🔥 ⭐ ✨ 🎉 💰 ⚔️ 🛡️ 🏆 👑 💀 🐉 🍀 🌙 ☀️ 🍺 🍰 ❓ ❗'.split(' '),ee=document.getElementById('chatEm');ee.innerHTML=EM.map(e=>`<button type="button">${e}</button>`).join('');
  document.getElementById('chatE').addEventListener('click',e=>{e.stopPropagation();ee.hidden=!ee.hidden;chatI.focus()});
  ee.addEventListener('pointerdown',e=>e.preventDefault());ee.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const st=chatI.selectionStart??chatI.value.length,v=chatI.value;if((v+b.textContent).length>100)return;chatI.value=v.slice(0,st)+b.textContent+v.slice(st);const p=st+b.textContent.length;chatI.focus();try{chatI.setSelectionRange(p,p)}catch(_){}})}
document.getElementById('chatB').addEventListener('click',e=>{e.stopPropagation();chatOpen(chatRow.hidden)});
document.getElementById('chatS').addEventListener('click',e=>{e.stopPropagation();chatSend()});
chatI.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();chatSend()}else if(e.key==='Escape'){e.preventDefault();chatOpen(false)}});
addEventListener('keydown',e=>{if(!ONLINE||netBlk()||menuOpen||talk)return;const c=codeOf(e);if((c==='Enter'&&!e.repeat&&!e.isComposing)||c==='KeyT'||e.key==='/'){e.preventDefault();e.stopImmediatePropagation();chatOpen(true)}},true);

/* --- 背景音樂（WebAudio 即時合成） --- */
const BGM={on:false,trk:null,step:0,next:0,fade:0,bus:null};
const mf=m=>440*Math.pow(2,(m-69)/12);
function bgmCtx(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*.5;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  if(!BGM.bus){const c=AC.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=3;c.connect(AC.destination);BGM.bus=AC.createGain();BGM.bus.gain.value=0;BGM.bus.connect(c);
    const dl=AC.createDelay(1.5),fb=AC.createGain(),wet=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;fb.gain.value=.38;wet.gain.value=.32;dl.connect(lp).connect(fb).connect(dl);lp.connect(wet).connect(BGM.bus);BGM.send=AC.createGain();BGM.send.connect(dl);BGM.dl=dl}
  if(AC.state==='suspended')AC.resume()}
const bvol=()=>SET.master/100*SET.music/100*.55;
function vOsc(type,f,t,d,vol,o2){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(o2&&o2.det)o.detune.value=o2.det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o2&&o2.a||.008));
  if(o2&&o2.hold){g.gain.setValueAtTime(vol,t+d-.05);g.gain.linearRampToValueAtTime(0,t+d+(o2.r||.25))}else g.gain.exponentialRampToValueAtTime(.0008,t+d);
  let out=g;if(o2&&o2.lp){const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o2.lp;g.connect(f2);out=f2}o.connect(g);out.connect(BGM.bus);if(o2&&o2.send){const s=AC.createGain();s.gain.value=o2.send;out.connect(s).connect(BGM.send)}o.start(t);o.stop(t+d+(o2&&o2.r||.3)+.05)}
const V={
  pluck:(m,t,d,v)=>{vOsc('triangle',mf(m),t,d*1.6,v*.9,{send:.55});vOsc('square',mf(m),t,Math.min(.35,d),v*.12,{lp:1800,send:.3})},
  lead:(m,t,d,v)=>{vOsc('triangle',mf(m),t,d+.25,v,{hold:1,a:.02,r:.35,send:.5});vOsc('sine',mf(m+12),t,d*.8,v*.18,{send:.4})},
  bass:(m,t,d,v)=>vOsc('triangle',mf(m),t,d,v,{hold:1,a:.02,r:.2}),
  sub:(m,t,d,v)=>{vOsc('sine',mf(m),t,d,v,{hold:1,a:.5,r:.8});vOsc('triangle',mf(m+12),t,d,v*.25,{hold:1,a:.8,r:.8,lp:400})},
  pad:(ms,t,d,v,lp)=>{for(const m of ms)for(const det of[-8,8])vOsc('sawtooth',mf(m),t,d,v/ms.length*.5,{hold:1,a:.7,r:.9,det,lp:lp||800,send:.2})},
  bell:(m,t,v)=>{vOsc('sine',mf(m),t,1.6,v,{send:.9});vOsc('sine',mf(m)*2.76,t,.5,v*.3,{send:.9})},
  tick:(t,v)=>{const s=AC.createBufferSource(),hp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;hp.type='highpass';hp.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);s.connect(hp).connect(g).connect(BGM.bus);s.start(t,Math.random()*.3);s.stop(t+.07)},
  kick:(t,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(BGM.bus);o.start(t);o.stop(t+.32)}};
/* 村莊：D 大調 3/4，溫暖懷舊的民謠 */
const VIL={bpm:100,per:6,chords:[[50,54,57],[45,49,52],[47,50,54],[42,45,49],[43,47,50],[50,54,57],[40,43,47],[45,49,52],[50,54,57],[45,49,52],[47,50,54],[42,45,49],[43,47,50],[45,49,52],[50,54,57],[50,54,57]],
  mel:[[[0,66,3],[3,64,1],[4,62,2]],[[0,61,2],[2,64,2],[4,69,2]],[[0,66,4],[4,64,1],[5,62,1]],[[0,61,6]],[[0,59,2],[2,62,2],[4,67,2]],[[0,66,3],[3,64,1],[4,62,1],[5,66,1]],[[0,67,2],[2,66,2],[4,64,2]],[[0,64,4],[4,61,2]],
    [[0,69,3],[3,66,1],[4,69,2]],[[0,64,2],[2,61,2],[4,64,2]],[[0,62,2],[2,66,2],[4,71,2]],[[0,69,3],[3,66,3]],[[0,67,2],[2,69,2],[4,71,2]],[[0,69,2],[2,67,2],[4,64,2]],[[0,66,3],[3,64,1],[4,62,2]],[[0,62,6]]],
  play(i,t,sd){const bar=Math.floor(i/6)%16,s=i%6,C=this.chords[bar],r=C[0];
    if(s===0){V.bass(r-12,t,sd*3.6,.32);V.pad(C.map(m=>m+12),t,sd*6,.11,900)}if(s===3)V.bass(r-5,t,sd*2.6,.22);
    const arp=[C[0]+12,C[1]+12,C[2]+12,C[0]+24,C[2]+12,C[1]+12];V.pluck(arp[s],t,sd*1.2,s===0?.13:.09);
    for(const[st,m,l]of this.mel[bar])if(st===s)V.lead(m,t,sd*l*.92,.2);
    if(s%2===1)V.tick(t,.025)}};
/* 地下城：D 小調，低沉的持續音與回聲琶音；魔王戰時加入鼓點 */
const DUN={bpm:72,per:8,chords:[[38,41,45],[38,41,45],[34,38,41],[33,37,40],[38,41,45],[31,34,38],[34,38,41],[33,37,40]],
  mot:{1:[[0,69,3],[3,70,1],[4,69,4]],3:[[0,73,2],[2,72,2],[4,69,4]],5:[[0,67,3],[3,69,1],[4,65,4]],7:[[0,64,2],[2,65,2],[4,61,4]]},
  play(i,t,sd){const bar=Math.floor(i/8)%8,s=i%8,C=this.chords[bar],r=C[0],fight=!!(boss&&boss.active&&boss.hp>0);
    if(s===0){V.sub(r-12,t,sd*8,.34);V.pad([C[0]+12,C[1]+12,C[2]+12],t,sd*8,.09,520);if(!fight)V.kick(t,.22)}
    if(s===0||s===3||s===6)V.pluck([C[0]+24,C[2]+24,C[1]+24][s/3],t,sd,.075);
    if(s===4&&bar%2===0&&Math.random()<.7)V.bell([62,65,69,72,74,77][Math.random()*6|0]+12,t,.05);
    const M=this.mot[bar];if(M)for(const[st,m,l]of M)if(st===s)V.lead(m-12,t,sd*l*.9,fight?.1:.13);
    if(fight){if(s%4===0)V.kick(t,.42);if(s%2===1)V.tick(t,.05);if(s===2||s===6)V.pluck(r+12,t,sd*.6,.09)}}};
function bgmTick(){if(!BGM.on||!AC||AC.state!=='running')return;const want=scene==='village'?VIL:DUN,now=AC.currentTime,g=BGM.bus.gain;
  if(BGM.trk!==want){if(!BGM.fade){BGM.fade=now+(BGM.trk?.9:.05);g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,BGM.fade)}
    if(now<BGM.fade)return;BGM.trk=want;BGM.step=0;BGM.next=now+.1;BGM.fade=0;g.cancelScheduledValues(now);g.setValueAtTime(0,now);g.linearRampToValueAtTime(bvol(),now+1.5);BGM.rampEnd=now+1.6;BGM.lv=bvol()}
  else if(!BGM.fade&&now>(BGM.rampEnd||0)&&BGM.lv!==bvol()){BGM.lv=bvol();g.cancelScheduledValues(now);g.setTargetAtTime(BGM.lv,now,.15)}
  const T=BGM.trk,sd=60/T.bpm/2;if(BGM.next<now-.5)BGM.next=now+.05;
  while(BGM.next<now+.35){if(bvol()>0)T.play(BGM.step,BGM.next,sd);BGM.step++;BGM.next+=sd}}
setInterval(bgmTick,90);
function bgmStart(){try{bgmCtx();BGM.on=true}catch(e){}}
addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
addEventListener('pointerdown',()=>{if(BGM.on&&AC&&AC.state==='suspended')AC.resume()},true);


