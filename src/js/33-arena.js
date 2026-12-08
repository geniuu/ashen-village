/* ===== 影子競技場（v14.2） =====
   非同步 PvP：每個玩家的「影子」（主角＋上場隊友的能力、陣型）存在 arena/{帳號}。
   挑戰時雙方都由 AI 控制；開戰前畫面分上下：上半部是對手的影子陣型，下半部可以用滑鼠／手指拖曳擺放自己的隊伍。
   你擺的陣型同時也是你的防守陣型。贏了加積分，輸了扣積分（只有挑戰方的積分會變）。每天 10 場。
   戰鬥在獨立的畫布上跑，不會動到地城、村莊的任何狀態。 */
const AR={el:null,cv:null,g:null,st:'list',opp:null,list:null,U:[],fx:[],t:0,raf:0,drag:null,res:null,W:640,H:360,un:null};
const AR_DAY=10,AR_LEN=60;
function arSt(){const A=STA.arena=STA.arena||{pts:1000,w:0,l:0,day:'',n:0};if(A.day!==twDay()){A.day=twDay();A.n=0;A.fw=0}return A}
/* 預設陣型（下半部的 0～1 座標）：主角在中間前排，隊友散開 */
const AR_FORM0={h:[.5,.3],a:[[.25,.55],[.75,.55],[.5,.8]]};
function arForm(){const A=arSt();return A.form&&A.form.h?A.form:JSON.parse(JSON.stringify(AR_FORM0))}
/* 自己的影子資料（主角能力是當下的實際數值） */
function arMine(){const d=derive(totals()),atkP=1+petP('atk'),al=pl.party.filter(Boolean).map(id=>{const a={id};allyStats(a,true);return{id,lv:a.lv,max:Math.round(a.max),atk:Math.round(a.atk*atkP),def:Math.round(a.def||0)}});
  return{n:PNAME,lv:pl.lv,o:myOutfit(),h:{max:Math.round(d.max),atk:Math.round(Math.max(d.atk,d.matk)*atkP),def:Math.round(d.def*(1+petP('def')))},al,form:arForm(),pts:arSt().pts,t:Date.now()}}
function arPublish(){if(!ONLINE||!NET.me)return;try{NET.kvSet('arena/'+NET.me,arMine())}catch(_){}}
/* 沒有其他玩家時的練習影子 */
function arBot(i){const lv=Math.max(1,pl.lv+[-3,0,3][i]),R=ROSTER.slice().sort(()=>Math.random()-.5).slice(0,3),f=1+lv/12;
  return{bot:1,n:['見習影子','老練影子','菁英影子'][i],lv,o:'-1.-1.-1',h:{max:Math.round((60+lv*14)*1.2),atk:Math.round((6+lv*3.2)),def:Math.round(lv*.8)},al:R.map(id=>({id,lv,max:Math.round(75+lv*11),atk:Math.round(7+lv*2.7),def:Math.round(2+lv)})),form:{h:[.5,.3],a:[[.2,.5],[.8,.5],[.5,.75]]},pts:arSt().pts+[-60,0,60][i]}}
/* 對手名單：依積分接近程度挑 3 位，不足補練習影子 */
function arLoad(cb){if(!ONLINE||!NET.kvOn){cb([]);return}let done=false;const un=NET.kvOn('arena',v=>{if(done)return;done=true;setTimeout(()=>{try{un()}catch(_){}},0);const me=arSt().pts;
  cb(Object.entries(v||{}).filter(([k,e])=>k!==NET.me&&e&&e.h&&Array.isArray(e.al)).map(([k,e])=>Object.assign({k},e)).sort((a,b)=>Math.abs(a.pts-me)-Math.abs(b.pts-me)))});setTimeout(()=>{if(!done){done=true;cb([])}},4000)}
function arPick(all){const L=all.slice(0,8).sort(()=>Math.random()-.5).slice(0,3);for(let i=L.length;i<3;i++)L.push(arBot(i));return L.sort((a,b)=>a.pts-b.pts)}
/* ---------- 介面 ---------- */
function arOpen(){if(menuOpen&&menuOpen!=='arena')closeMenu();arSt();menuOpen='arena';let el=AR.el;if(!el){el=AR.el=document.createElement('div');el.id='arena';document.body.appendChild(el)}el.hidden=false;AR.st='list';AR.list=null;arRender();arLoad(all=>{AR.list=arPick(all);if(AR.st==='list')arRender()});arPublish()}
function arClose(){cancelAnimationFrame(AR.raf);AR.raf=0;if(AR.el)AR.el.hidden=true;if(menuOpen==='arena')menuOpen=null;AR.st='list'}
function arRender(){const A=arSt(),el=AR.el,left=AR_DAY-A.n;
  if(AR.st==='list'){const L=AR.list;el.innerHTML=`<div class="arBox"><div class="arHd"><b>⚔ 影子競技場</b><span>積分 <em>${A.pts}</em>・${A.w} 勝 ${A.l} 敗・今日剩 <em>${left}</em> 場</span><button class="arX" data-ar="close">✕</button></div>
    <p class="arTip">挑戰其他玩家的「影子」：雙方都由 AI 戰鬥。開戰前可以拖曳擺放自己的隊伍，這個陣型也會成為你的防守陣型。</p>
    <div class="arL">${L?L.map((o,i)=>`<button class="arO" data-ar="pick" data-i="${i}" ${left>0?'':'disabled'}><img src="${rankAv(o.o)}" alt=""><span><b>${esc(o.n)}${o.bot?' <small>練習</small>':''}</b><small>Lv ${o.lv}・積分 ${o.pts}</small><i>${o.al.map(a=>ALLY_DEF[a.id]?ALLY_DEF[a.id].name:'').join('・')||'單獨作戰'}</i></span><em>挑戰</em></button>`).join(''):'<p class="arTip">尋找對手中……</p>'}</div>
    <div class="arF"><button data-ar="refresh">🔄 換一批對手</button><button data-ar="form">🛡 防守陣型</button><button data-ar="rank">🏆 排行</button></div></div>`;return}
  const o=AR.opp,setup=AR.st==='setup'||AR.st==='form';el.innerHTML=`<div class="arStage"><div class="arTop"><b>${AR.st==='form'?'🛡 防守陣型':esc(o.n)+' 的影子・Lv '+o.lv}</b><span id="arInfo">${setup?'拖曳下半部的隊友擺好位置':''}</span><button class="arX" data-ar="back">✕</button></div><canvas id="arCv" width="${AR.W}" height="${AR.H}"></canvas>
    <div class="arBt">${AR.st==='setup'?'<button class="pri" data-ar="go">⚔ 開戰</button><button data-ar="reset">重設陣型</button>':AR.st==='form'?'<button class="pri" data-ar="save">儲存陣型</button><button data-ar="reset">重設陣型</button>':AR.st==='end'?'<button class="pri" data-ar="again">再挑戰</button><button data-ar="back">返回名單</button>':'<button data-ar="skip">⏩ 加速</button>'}</div></div>`;
  AR.cv=document.getElementById('arCv');AR.g=AR.cv.getContext('2d');AR.g.imageSmoothingEnabled=false;arBindDrag();if(!AR.raf)AR.raf=requestAnimationFrame(arLoop)}
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ar]');if(!b||!AR.el||AR.el.hidden)return;const a=b.dataset.ar;sfx('ui');
  if(a==='close')arClose();else if(a==='rank'){arClose();openRank(RKS.findIndex(r=>r[0]==='arena'))}else if(a==='refresh'){AR.list=null;arRender();arLoad(all=>{AR.list=arPick(all);arRender()})}
  else if(a==='pick'){AR.opp=AR.list[+b.dataset.i];arSetup('setup')}else if(a==='form'){AR.opp=null;arSetup('form')}
  else if(a==='reset'){const F=JSON.parse(JSON.stringify(AR_FORM0));arPlace(AR.U.filter(u=>u.side===0),F)}
  else if(a==='save'){arSaveForm();AR.st='list';arRender();arLoad(all=>{AR.list=arPick(all);if(AR.st==='list')arRender()})}
  else if(a==='go')arGo();else if(a==='skip')AR.fast=AR.fast?0:1;else if(a==='again'){if(arSt().n<AR_DAY)arSetup('setup');else{AR.st='list';arRender()}}
  else if(a==='back'){cancelAnimationFrame(AR.raf);AR.raf=0;AR.st='list';arRender();if(!AR.list)arLoad(all=>{AR.list=arPick(all);arRender()})}});
/* ---------- 單位 ---------- */
const AR_TINT=new WeakMap();
function arTint(img){if(!img)return null;let c=AR_TINT.get(img);if(c)return c;c=cv(img.width,img.height);const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(70,30,130,.5)';g.fillRect(0,0,c.width,c.height);AR_TINT.set(img,c);return c}
function arImgs(kind,o){if(kind==='hero')return{down:outfitFrame(o||'-1.-1.-1','down'),up:outfitFrame(o||'-1.-1.-1','up')};const C=ALLY_C[kind];if(!C)return{};const f=d=>{const fr=C.dirs[d]||C.dirs.down;return fr[Math.min(C.idle||0,fr.length-1)]};return{down:f('down'),up:f('up')}}
function arUnits(S,side){const U=[],mk=(kind,nm,st,role,pos)=>{const im=arImgs(kind,S.o);U.push({side,kind,nm,role,tank:kind!=='hero'&&ALLY_DEF[kind]&&ALLY_DEF[kind].tank,max:st.max*3,hp:st.max*3/* 競技場血量 ×3，戰鬥約 20～40 秒 */,atk:st.atk,def:st.def||0,im,x:0,y:0,cd:Math.random()*.5,sk:3+Math.random()*2,hurt:0,dead:false})};
  mk('hero',S.n,S.h,'hero');for(const a of S.al)if(ALLY_DEF[a.id])mk(a.id,ALLY_DEF[a.id].name,a,ALLY_DEF[a.id].role);arPlace(U,S.form||AR_FORM0);return U}
function arPlace(U,F){const H=AR.H,W=AR.W;U.forEach((u,i)=>{const p=i===0?F.h:(F.a[i-1]||[.2+.3*i,.6]);const x=Math.max(.06,Math.min(.94,p[0])),y=Math.max(.08,Math.min(.92,p[1]));u.fx=x;u.fy=y;u.x=x*W;u.y=u.side===0?H/2+y*(H/2):H/2-y*(H/2)})}
function arSetup(st){AR.st=st;AR.res=null;AR.fx=[];AR.fast=0;AR.t=0;const me=arMine();AR.U=arUnits(me,0);if(AR.opp)AR.U=AR.U.concat(arUnits(AR.opp,1));arRender()}
function arSaveForm(){const M=AR.U.filter(u=>u.side===0),F={h:[M[0].fx,M[0].fy],a:M.slice(1).map(u=>[u.fx,u.fy])};arSt().form=F;arPublish();say('🛡 已儲存陣型（也是你的防守陣型）')}
function arBindDrag(){const c=AR.cv,P=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*AR.W,(e.clientY-r.top)/r.height*AR.H]};
  c.onpointerdown=e=>{if(AR.st!=='setup'&&AR.st!=='form')return;const[x,y]=P(e);let best=null,bd=34;for(const u of AR.U)if(u.side===0){const d=Math.hypot(u.x-x,u.y-18-y);if(d<bd){bd=d;best=u}}if(best){AR.drag=best;try{c.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}};
  c.onpointermove=e=>{const u=AR.drag;if(!u)return;const[x,y]=P(e);u.x=Math.max(AR.W*.06,Math.min(AR.W*.94,x));u.y=Math.max(AR.H/2+AR.H*.04+18,Math.min(AR.H*.96,y+18));u.fx=u.x/AR.W;u.fy=(u.y-AR.H/2)/(AR.H/2);e.preventDefault()};
  c.onpointerup=c.onpointercancel=()=>{if(AR.drag){AR.drag=null;sfx('ui')}}}
/* ---------- 戰鬥 AI ---------- */
function arGo(){const A=arSt();if(A.n>=AR_DAY)return;A.n++;arSaveForm();AR.st='fight';AR.t=0;arRender()}
function arStep(dt){AR.t+=dt;for(const u of AR.U){if(u.dead)continue;u.hurt=Math.max(0,u.hurt-dt);u.cd-=dt;u.sk-=dt;
    const foes=AR.U.filter(v=>v.side!==u.side&&!v.dead),mates=AR.U.filter(v=>v.side===u.side&&!v.dead);if(!foes.length)break;
    const heal=u.role==='heal'||u.role==='mana',low=heal?mates.filter(v=>v.hp<v.max*.7).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]:null;
    const tank=foes.find(v=>v.tank&&Math.hypot(v.x-u.x,v.y-u.y)<170);let T=low||tank||foes.reduce((b,v)=>Math.hypot(v.x-u.x,v.y-u.y)<Math.hypot(b.x-u.x,b.y-u.y)?v:b);
    const rng=u.role==='atk'?34:u.role==='hero'?70:140,d=Math.hypot(T.x-u.x,T.y-u.y);
    if(d>rng){const sp=(u.role==='atk'?78:64)*dt;u.x+=(T.x-u.x)/d*sp;u.y+=(T.y-u.y)/d*sp;u.mv=1;continue}u.mv=0;if(u.cd>0)continue;
    const sk=u.sk<=0;if(sk)u.sk=u.role==='hero'?5:6;u.cd=u.role==='hero'?.8:1;
    if(low){const h=Math.round(u.atk*(sk?3.5:2.2));low.hp=Math.min(low.max,low.hp+h);arPop(low,'+'+h,'#7aff9a');AR.fx.push({k:'beam',x:u.x,y:u.y-20,tx:low.x,ty:low.y-20,c:'#7aff9a',t:.3});continue}
    const m=sk?(u.role==='hero'?2.6:1.9):1,col=u.role==='magic'?'#7ad0ff':u.role==='range'?'#f0e0b0':u.role==='hero'?'#ffd27a':'#ffffff';
    const hit=v=>{const dmg=Math.max(1,Math.round((u.atk*m-v.def*.5)*(.9+Math.random()*.2)));v.hp-=dmg;v.hurt=.15;arPop(v,dmg,sk?'#ffb040':'#ffffff');if(v.hp<=0){v.hp=0;v.dead=true;AR.fx.push({k:'boom',x:v.x,y:v.y-16,t:.5})}};
    if(rng>40)AR.fx.push({k:'shot',x:u.x,y:u.y-20,tx:T.x,ty:T.y-20,c:col,t:.25});else AR.fx.push({k:'slash',x:T.x,y:T.y-18,t:.25});
    hit(T);if(sk&&(u.role==='magic'||u.role==='hero'))for(const v of foes)if(v!==T&&!v.dead&&Math.hypot(v.x-T.x,v.y-T.y)<60)hit(v)}
  for(const f of AR.fx)f.t-=dt;AR.fx=AR.fx.filter(f=>f.t>0);
  const alive=s=>AR.U.some(u=>u.side===s&&!u.dead),pct=s=>{const L=AR.U.filter(u=>u.side===s);return L.reduce((a,u)=>a+u.hp/u.max,0)/L.length};
  if(!alive(0)||!alive(1)||AR.t>=AR_LEN)arEnd(alive(0)&&(!alive(1)||pct(0)>=pct(1)))}
function arPop(u,t,c){AR.fx.push({k:'pop',x:u.x+(Math.random()-.5)*10,y:u.y-44,s:String(t),c,t:.8})}
function arEnd(win){if(AR.st!=='fight')return;AR.st='end';const A=arSt(),o=AR.opp,diff=(o.pts-A.pts)/40,dp=win?Math.round(Math.max(8,Math.min(32,20+diff))):-Math.round(Math.max(4,Math.min(20,12+diff)));
  A.pts=Math.max(0,A.pts+dp);if(win)A.w++;else A.l++;const got=[];if(win){const g=Math.round(3000*(1+pl.lv/25));pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;got.push(g.toLocaleString()+' G');if(!A.fw){A.fw=1;STA.scr=STA.scr||{s:0,l:0};STA.scr.s=(STA.scr.s||0)+1;got.push('祝福卷軸（小）×1（今日首勝）')}}
  AR.res={win,dp,got};logLoot(`⚔ 影子競技場${win?'勝利':'落敗'}（對手 ${esc(o.n)}）：積分 ${dp>0?'+':''}${dp}${got.length?'，獲得 '+got.join('、'):''}`);sfx(win?'level':'hurt');arPublish();cloudSave();arRender()}
/* ---------- 繪圖 ---------- */
addEventListener('keydown',e=>{if(e.key==='Escape'&&AR.el&&!AR.el.hidden){arClose();e.stopImmediatePropagation()}},true);
function arLoop(ts){AR.raf=0;if(!AR.el||AR.el.hidden||AR.st==='list')return;if(menuOpen!=='arena'){arClose();return}if(AR.lt&&ts/1000-AR.lt<(SET.hfps?.013:.031)){AR.raf=requestAnimationFrame(arLoop);return}/* 跟遊戲一樣：省電模式 30fps */const now=ts/1000,dt=Math.min(.05,now-(AR.lt||now));AR.lt=now;
  if(AR.st==='fight'){const n=AR.fast?3:1;for(let i=0;i<n;i++)arStep(dt)}arDraw();AR.raf=requestAnimationFrame(arLoop)}
function arDraw(){const g=AR.g,W=AR.W,H=AR.H;if(!g)return;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2a1838');bg.addColorStop(.5,'#3a2a30');bg.addColorStop(1,'#2a2420');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;for(let x=0;x<W;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  g.fillStyle=AR.st==='setup'||AR.st==='form'?'rgba(255,210,122,.08)':'rgba(0,0,0,0)';g.fillRect(0,H/2,W,H/2);g.strokeStyle='rgba(255,200,120,.45)';g.setLineDash([6,6]);g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();g.setLineDash([]);
  if(AR.st==='form'){g.fillStyle='rgba(255,255,255,.35)';g.font='14px "Noto Serif TC",serif';g.textAlign='center';g.fillText('對手會從上方進攻',W/2,H/4)}
  const L=AR.U.slice().sort((a,b)=>a.y-b.y);for(const u of L){const im=u.side===0?u.im.up:arTint(u.im.down);g.globalAlpha=u.dead?.25:1;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(u.x,u.y,13,5,0,0,7);g.fill();
    if(im){const s=u.kind==='hero'?1:1,w=im.width*s,h=im.height*s,bob=u.mv?Math.sin(AR.t*14+u.x)*1.5:0;g.drawImage(im,Math.round(u.x-w/2),Math.round(u.y-h+2+bob),w,h);if(u.hurt>0){g.globalCompositeOperation='lighter';g.globalAlpha=.4;g.drawImage(im,Math.round(u.x-w/2),Math.round(u.y-h+2),w,h);g.globalCompositeOperation='source-over';g.globalAlpha=1}}
    if(!u.dead){const bw=30,r=u.hp/u.max;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(u.x-bw/2,u.y+4,bw,4);g.fillStyle=u.side===0?'#7adf6a':'#c070ff';g.fillRect(u.x-bw/2,u.y+4,bw*r,4)}
    g.font='11px "Noto Serif TC",serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(u.nm,u.x,u.y+18);g.fillStyle=u.side===0?'#f4e8d0':'#d8b8ff';g.fillText(u.nm,u.x,u.y+18);g.globalAlpha=1;
    if(AR.drag===u){g.strokeStyle='#ffd27a';g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y,18,7,0,0,7);g.stroke()}}
  for(const f of AR.fx){const a=Math.min(1,f.t*4);g.globalAlpha=a;if(f.k==='shot'||f.k==='beam'){g.strokeStyle=f.c;g.lineWidth=f.k==='beam'?3:2;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.tx,f.ty);g.stroke()}
    else if(f.k==='slash'){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(f.x,f.y,14,-.8+f.t*6,.8+f.t*6);g.stroke()}else if(f.k==='boom'){g.fillStyle='rgba(255,160,80,.5)';g.beginPath();g.arc(f.x,f.y,(1-f.t*2)*26+4,0,7);g.fill()}
    else if(f.k==='pop'){g.font='bold 13px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.8)';const y=f.y-(.8-f.t)*30;g.strokeText(f.s,f.x,y);g.fillStyle=f.c;g.fillText(f.s,f.x,y)}}g.globalAlpha=1;
  const inf=document.getElementById('arInfo');if(inf&&AR.st==='fight')inf.textContent=`剩 ${Math.max(0,Math.ceil(AR_LEN-AR.t))} 秒${AR.fast?'・加速中':''}`;
  if(AR.st==='end'&&AR.res){const R=AR.res;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,H/2-46,W,92);g.textAlign='center';g.font='bold 30px "Noto Serif TC",serif';g.fillStyle=R.win?'#ffd27a':'#c8b0b0';g.fillText(R.win?'勝利！':'落敗……',W/2,H/2-6);
    g.font='14px "Noto Serif TC",serif';g.fillStyle='#f4e8d0';g.fillText(`積分 ${R.dp>0?'+':''}${R.dp}（目前 ${arSt().pts}）${R.got.length?'・'+R.got.join('、'):''}`,W/2,H/2+24)}}
