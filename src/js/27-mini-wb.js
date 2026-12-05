/* ===== 小世界王（v10.3） =====
   八隻小世界王，跟世界王共用「龍之祭壇」與同一套活動流程（wboss 節點，多一個欄位 mk＝哪一隻）。
   排程存在 wbsched/mini：{on, days, times, kind('rand' 或指定), hp, dur, rw}；任何在線玩家的遊戲會自動建立下一場。
   傷害比世界王低（約最大 HP 的 13～22%），沒有護盾，血量 50% 以下進入狂暴（出招更快、加上走位招式）。 */
const MWB={
 dragon:{n:'炎龍・伊格尼斯',col:'#ff6a30',fr:1,h:150,mv:['breath','fireball','firering']},
 slime:{n:'巨型史萊姆王',col:'#5ab8ff',fr:0,h:110,mv:['splash','wave','hop']},
 orc:{n:'獸人戰將・格羅姆',col:'#a8c860',fr:0,h:140,mv:['smash','quake','charge']},
 wolf:{n:'暗影狼王・芬里',col:'#9aa8e0',fr:1,h:120,mv:['claw','howl','pounce']},
 skel:{n:'骷髏騎士團長',col:'#e8e0d0',fr:0,h:130,mv:['slash','souls','raise']},
 treant:{n:'古樹精・艾爾德',col:'#7ac050',fr:0,h:150,mv:['whip','roots','leaf']},
 ghost:{n:'幽魂鬼火・夜燈',col:'#b080ff',fr:-1,h:120,mv:['souls','vortex','blink']},
 golem:{n:'岩石巨像・泰坦',col:'#a8b0c0',fr:0,h:140,mv:['rock','quake','beam']}};
const MWB_IDS=Object.keys(MWB),MWBIMG={},MWBICO={};
for(const k of MWB_IDS){(MWBIMG[k]=new Image()).src='img/mwb/'+k+'.webp';MWBICO[k]='img/mwb/'+k+'_i.webp'}
for(const k of['breath','boom','drop','splash','wave','dust','rock','tornado','beam','ice','leaf','vortex','soul','whip'])(WBIMG['m_'+k]=new Image()).src='img/mwb/'+k+'.webp';
const wbMini=()=>WBS&&WBS.mk&&MWB[WBS.mk]?MWB[WBS.mk]:null;
const wbNm=()=>{const M=wbMini();return M?M.n:'深淵魔龍・尼德拉斯'};
const wbIco=big=>WBS&&WBS.mk&&MWB[WBS.mk]?(big?'img/mwb/'+WBS.mk+'.webp':MWBICO[WBS.mk]):big?'img/wb/art.webp':'img/wb/icon.webp';
const MWB_RW_DEF={join:{g:20000,s:1,l:0,mat:0,egg:0},t10:{g:10000,s:0,l:0,mat:0,egg:0},t3:{g:0,s:0,l:1,mat:0,egg:0},t1:{g:0,s:0,l:0,mat:0,egg:1},fail:{g:2000,s:1,l:0,mat:0,egg:0}};
function mwbRwCfg(){const R=WBSCH&&WBSCH.mini&&WBSCH.mini.rw,out={};for(const k in MWB_RW_DEF){out[k]={};for(const[c]of WB_RW_C)out[k][c]=R&&R[k]&&R[k][c]!==undefined?+R[k][c]||0:MWB_RW_DEF[k][c]}return out}
const wbCurRw=()=>wbMini()?mwbRwCfg():wbRwCfg();
function mwbSlots(n=15){const C=WBSCH&&WBSCH.mini;return C?slotsFor(C,n):[]}
function mwbNextSlot(){const C=WBSCH&&WBSCH.mini,dur=(C&&C.dur||10)*60e3;return mwbSlots().find(t=>t+dur>Date.now())}
function mwbKindAt(st){const C=WBSCH&&WBSCH.mini;if(C&&MWB[C.kind])return C.kind;let h=7;for(const c of String(st))h=(h*131+c.charCodeAt(0))%100003;return MWB_IDS[h%MWB_IDS.length]}
function mwbMake(st){const C=WBSCH.mini,hp=Math.max(10000,Math.round(C.hp||1e6)),dur=Math.round(C.dur||10)*60e3;return{id:'M'+st,start:st,dur,hp,max:hp,st:'sched',by:'auto',auto:true,mk:mwbKindAt(st)}}

/* --- 招式 --- */
const MFX=[];
function mfx(img,x,y,w,delay,dur){MFX.push({img:'m_'+img,x,y,w,t:-(delay||0),dur:dur||.7})}
function drawMFX(){if(scene!=='village'||!MFX.length)return;for(let i=MFX.length-1;i>=0;i--){const f=MFX[i];f.t+=RDT||.016;if(f.t>f.dur){MFX.splice(i,1);continue}if(f.t<0)continue;const im=WBIMG[f.img];if(!im||!im.complete||!im.width)continue;
  const p=f.t/f.dur,w=f.w*(.8+.35*Math.min(1,p*3)),h=w*im.height/im.width;ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*2.2);ctx.drawImage(im,Math.round(f.x-camX-w/2),Math.round(f.y-camY-h*.82),w,h);ctx.restore()}}
function mwbCast(E,k,rage){const M=MWB[E.mk],col=M.col,D=x=>sgD(x*(rage?1.12:1)),P={x:pl.x,y:pl.y},ang=Math.atan2(pl.y-12-(E.y-40),pl.x-E.x),near=(r,dl,k2,img,eff,fw)=>{tele(P.x,P.y,r,dl,D(k2),eff||null,col);if(img)mfx(img,P.x,P.y+6,fw||r*2.4,dl)};
  const NM={breath:'烈焰吐息',fireball:'火球雨',firering:'熔岩環',splash:'黏液噴濺',wave:'巨浪衝擊',hop:'重壓跳躍',smash:'碎地重擊',quake:'大地震盪',charge:'蠻牛衝鋒',claw:'影爪連擊',howl:'狼嚎',pounce:'飛撲',slash:'斷罪斬',souls:'怨靈墜落',raise:'亡者之環',whip:'藤鞭橫掃',roots:'樹根穿刺',leaf:'毒葉風暴',vortex:'冥界漩渦',blink:'鬼火包圍',rock:'落石',beam:'巨像光束'};
  SIGBAN={t:0,txt:NM[k]||k,col};sfx('warnBig');E.st='atk';E.at=0;
  const beam=(img,k2,eff,w)=>sgBeam(E.x+(pl.x<E.x?-50:50),E.y-40,ang,520,w||40,.9,.5,D(k2),col,{eff,img:'m_'+img});
  const fall=(img,n,k2,eff)=>{for(let i=0;i<n;i++){const tg=i<2,a=Math.random()*PI*2,r=tg?Math.random()*30:50+Math.random()*170,x=(tg?pl.x:E.x)+Math.cos(a)*r,y=(tg?pl.y:E.y+20)+Math.sin(a)*r*.7;
    sgLater(.2+i*.14,()=>{if(!sgFree(x,y))return;tele(x,y,44,1.1,D(k2),eff||null,col);SIGE.push({k:'fall',x,y,t:0,delay:1.1,img:'m_'+img});mfx(img==='soul'?'soul':img==='rock'?'rock':'boom',x,y+4,110,1.1)})}};
  const ring=(eff,k2)=>{const g=Math.random()*PI*2;sgRing(E.x,E.y,420,D(k2),col,{gapA:g,gapW:1.2,eff,delay:.3,dur:1.2,band:22});if(rage)sgRing(E.x,E.y,420,D(k2),col,{gapA:g+PI,gapW:1.2,eff,delay:1.2,dur:1.2,band:22})};
  const line=(k2,img,eff)=>{const a=Math.atan2(pl.y-E.y,pl.x-E.x);for(let j=1;j<=8;j++){const x=E.x+Math.cos(a)*j*46,y=E.y+Math.sin(a)*j*32;sgLater(j*.06,()=>{if(sgFree(x,y)){tele(x,y,30,.7,D(k2),eff||null,col);if(img&&j%2)mfx(img,x,y+4,80,.7)}})}};
  const around=(n,r,k2,img,eff)=>{const o=Math.random()*PI*2;for(let i=0;i<n;i++){const x=P.x+Math.cos(o+i*PI*2/n)*r,y=P.y+Math.sin(o+i*PI*2/n)*r*.7;sgLater(i*.08,()=>{if(sgFree(x,y)){tele(x,y,34,.9,D(k2),eff||null,col);if(img)mfx(img,x,y+4,80,.9)}})}sgLater(1,()=>near(46,.6,k2,img,eff,100))};
  if(k==='breath')beam('breath',1,'burn',46);else if(k==='fireball')fall('boom',rage?8:6,.8,'burn');else if(k==='firering')ring('burn',.75);
  else if(k==='splash'){near(70,.8,.85,'splash','slow');if(rage)sgLater(.6,()=>near(70,.8,.85,'splash','slow'))}else if(k==='wave')beam('wave',.9,'slow',54);else if(k==='hop'){near(92,1.1,1,'splash','slow');E.hop=1.1}
  else if(k==='smash'){const x=E.x+(pl.x<E.x?-80:80),y=E.y+30;tele(x,y,100,.8,D(1),null,col);mfx('dust',x,y,220,.8)}else if(k==='quake')ring(null,.8);else if(k==='charge')line(.9,'dust');
  else if(k==='claw'){for(let i=0;i<(rage?4:3);i++)sgLater(i*.38,()=>{tele(pl.x,pl.y,42,.5,D(.6),null,col)})}else if(k==='howl')ring('slow',.7);else if(k==='pounce')near(80,.9,1,'ice',null,140);
  else if(k==='slash')line(.9,'soul');else if(k==='souls')fall('soul',rage?7:5,.8);else if(k==='raise')around(rage?8:6,90,.7,'soul');
  else if(k==='whip')beam('whip',.9,'poison',44);else if(k==='roots'){const cx=pl.x,cy=pl.y;for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const x=cx+i*56,y=cy+j*46;if(sgFree(x,y)){const dl=(i+j)&1?1.5:.85;tele(x,y,30,dl,D(.7),'poison',col);mfx('leaf',x,y+4,70,dl)}}}else if(k==='leaf'){for(let i=0;i<3;i++)sgLater(i*.4,()=>near(50,.6,.6,'leaf','poison',110))}
  else if(k==='vortex'){sgPull(E.x,E.y,2.2,rage?90:75,col,{dmg:D(.4),img:'m_vortex'});sgLater(2,()=>{tele(E.x,E.y,110,.5,D(1),null,col);mfx('vortex',E.x,E.y,240,.5)})}else if(k==='blink')around(rage?8:6,80,.7,'soul');
  else if(k==='rock')fall('rock',rage?8:6,.8);else if(k==='beam')beam('beam',1,null,50)}
function mwbAI(E,dt){E.hurtT=Math.max(0,E.hurtT-dt);E.face=pl.x<E.x?-1:1;if(E.hop>0)E.hop-=dt;const d=Math.hypot(pl.x-E.x,pl.y-E.y),rage=E.hp<E.max*.5;
  if(rage&&!E.rg){E.rg=1;SIGBAN={t:0,txt:'狂暴！',col:'#ff4060'};sfx('boss');if(SET.shake)shake=.4;say(wbNm()+' 進入狂暴！出招變快了！');logLoot(`👾 小世界王「${wbNm()}」進入狂暴！`)}
  if(E.st!=='idle'){E.at+=dt;if(E.at>=.9){E.st='idle';E.at=0}return}if(d>520)return;E.cd-=dt;if(E.cd>0)return;
  const pool=MWB[E.mk].mv.concat(rage?['sweep','nova']:[]);const k=pool[Math.random()*pool.length|0];E.cd=rage?1.9:2.6;if(WBZ_ATK[k]){wbZoneCast(E,k);E.st='atk'}else mwbCast(E,k,rage)}
function drawMWB(s){const M=MWB[s.mk],im=MWBIMG[s.mk];if(!M||!im||!im.complete||!im.width)return;const X=Math.round(s.x)-camX,Y=Math.round(s.y)-camY,h=M.h,w=h*im.width/im.height;
  const dead=s.st==='death',bob=dead?0:Math.sin(time*2.6)*3,atk=s.st==='atk'?Math.sin(Math.min(1,s.at/.9)*PI):0,hop=s.hop>0?Math.sin((1.1-s.hop)/1.1*PI)*60:0,sx=1+atk*.08,sy=1-atk*.06;
  ctx.save();ctx.globalAlpha=dead?Math.max(0,1-(s.at-1.4)/1.6):1;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X,Y,w*.38,16,0,0,7);ctx.fill();
  if(s.rg&&!dead){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25+.15*Math.sin(time*8);const g=ctx.createRadialGradient(X,Y-h/2,10,X,Y-h/2,w*.7);g.addColorStop(0,'#ff4040');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y-h/2,w*.7,0,7);ctx.fill();ctx.restore()}
  ctx.translate(X,Y-hop+(dead?(s.at*12):0));const flip=M.fr&&s.face!==M.fr;ctx.scale((flip?-1:1)*sx,sy);if(s.hurtT>0)ctx.filter='brightness(1.7)';ctx.imageSmoothingEnabled=true;ctx.drawImage(im,-w/2,-h+bob,w,h);ctx.restore();
  ctx.save();ctx.font="900 15px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.fillStyle=M.col;ctx.strokeText(M.n,X,Y-h-14);ctx.fillText(M.n,X,Y-h-14);ctx.restore()}

/* --- 管理員：小世界王分頁（排程、獎勵、立即開始） --- */
let mwsDraft=null,mwsMsg='',mwsRwOpen=false;document.addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.k==='mrw')mwsRwOpen=e.target.open},true);
function rMwbAdmin(){const C=(WBSCH&&WBSCH.mini)||{};if(!mwsDraft)mwsDraft={days:(C.days||[0,1,2,3,4,5,6]).slice(),times:wbTimes(C).length?wbTimes(C):['12:30','18:30'],kind:C.kind||'rand',hp:C.hp||1000000,dur:C.dur||10,nk:'rand',rw:JSON.parse(JSON.stringify(mwbRwCfg()))};const D=mwsDraft,nx=mwbNextSlot();
  const sel=(id,v)=>`<select id="${id}"><option value="rand" ${v==='rand'?'selected':''}>🎲 每場隨機</option>${MWB_IDS.map(k=>`<option value="${k}" ${v===k?'selected':''}>${MWB[k].n}</option>`).join('')}</select>`;
  return `<div class="libox"><div class="mwrow">${MWB_IDS.map(k=>`<img src="${MWBICO[k]}" title="${MWB[k].n}" alt="">`).join('')}</div>
  <p class="lih2" style="margin:0">目前：<b style="color:#ffd870">${C.on?wbSchedTxt(C):'未設定'}</b>${C.on&&nx?`　下一場：${wbFmtT(nx)}（${MWB[mwbKindAt(nx)].n}）`:''}</p>
  <div class="wsdays">${[1,2,3,4,5,6,0].map(d=>`<button data-act="mwsday" data-v="${d}" class="${D.days.includes(d)?'on':''}">週${WDN[d]}</button>`).join('')}</div>
  <div class="wstimes"><span>每天開打時間</span>${D.times.map((t,i)=>`<label class="wst"><input type="time" data-mti="${i}" value="${t}">${D.times.length>1?`<button data-act="mwstdel" data-v="${i}">✕</button>`:''}</label>`).join('')}${D.times.length<8?'<button data-act="mwstadd">＋ 加一場</button>':''}</div>
  <div class="wbadm"><label>出現的小世界王${sel('mwK',D.kind)}</label><label>血量<input id="mwH" type="number" min="10000" step="100000" value="${D.hp}"></label><label>討伐時間（分鐘）<input id="mwD" type="number" min="3" max="60" value="${D.dur}"></label></div>
  <div class="svrow"><button data-act="mwssave" class="pri">儲存排程並公告</button><button data-act="mwsoff" ${C.on?'':'disabled'}>停用排程</button></div>
  <details class="lidt"${mwsRwOpen?' open':''} data-k="mrw"><summary>小世界王獎勵設定</summary>${rRwTable(D.rw,'mrw','mwsrw','mwsrwdef')}</details>
  <details class="lidt"><summary>立即開始一場</summary><div class="wbadm"><label>小世界王${sel('mwNK',D.nk)}</label></div><div class="svrow"><button data-act="mwnow" class="pri">立即開始（用上面的血量與時間）</button></div></details>
  ${mwsMsg?`<p class="limsg">${mwsMsg}</p>`:''}</div>`}
function rRwTable(r,attr,save,def){return `<div class="wbrwt"><div class="h"><span></span>${WB_RW_C.map(c=>`<b>${c[1]}</b>`).join('')}</div>${Object.keys(WB_RW_DEF).map(k=>`<div><span>${WB_RW_N[k]}</span>${WB_RW_C.map(([c])=>`<input type="number" min="0" data-${attr}="${k}.${c}" value="${r[k][c]}">`).join('')}</div>`).join('')}</div><div class="svrow"><button class="pri" data-act="${save}">儲存獎勵</button><button data-act="${def}">恢復預設</button></div>`}
mB.addEventListener('input',e=>{if(!mwsDraft||menuOpen!=='li')return;const t=e.target,v=t.value;if(t.dataset.mti!==undefined)mwsDraft.times[+t.dataset.mti]=v;else if(t.dataset.mrw){const[a,b]=t.dataset.mrw.split('.');mwsDraft.rw[a][b]=Math.max(0,+v||0)}
  else if(t.id==='mwK')mwsDraft.kind=v;else if(t.id==='mwNK')mwsDraft.nk=v;else if(t.id==='mwH')mwsDraft.hp=+v;else if(t.id==='mwD')mwsDraft.dur=+v});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='li'||!isAdmin()||!mwsDraft)return;const a=b.dataset.act,v=b.dataset.v,D=mwsDraft;if(!/^mw/.test(a))return;
  const err=x=>{mwsMsg=admErr(x);renderMenu()};
  if(a==='mwsday'){const d=+v;D.days.includes(d)?D.days.splice(D.days.indexOf(d),1):D.days.push(d);renderMenu()}
  else if(a==='mwstadd'){D.times.push('20:00');renderMenu()}else if(a==='mwstdel'){D.times.splice(+v,1);renderMenu()}
  else if(a==='mwsrw'){const rw=wbRwClean(D.rw);NET.kvSet('wbsched/mini/rw',rw).then(()=>{WBSCH=WBSCH||{};WBSCH.mini=Object.assign({},WBSCH.mini||{},{rw});mwsMsg='✔ 已儲存小世界王獎勵';renderMenu()}).catch(err)}
  else if(a==='mwsrwdef'){D.rw=JSON.parse(JSON.stringify(MWB_RW_DEF));renderMenu()}
  else if(a==='mwssave'||a==='mwsoff'){const on=a==='mwssave',TT=[...new Set(D.times.filter(t=>/^\d\d:\d\d$/.test(t)))].sort(),dur=Math.min(60,Math.max(3,Math.round(D.dur||10)));
    if(on&&(!D.days.length||!TT.length)){mwsMsg='❌ 請至少勾選一天並設定一個時間';renderMenu();return}
    const mins=TT.map(t=>+t.slice(0,2)*60+ +t.slice(3));for(let i=1;i<mins.length;i++)if(mins[i]-mins[i-1]<dur+15){mwsMsg=`❌ 同一天的兩場要間隔至少 ${dur+15} 分鐘`;renderMenu();return}
    const C={on,days:D.days.slice().sort(),times:TT,time:TT[0],kind:D.kind,hp:Math.max(10000,Math.round(D.hp||0)),dur,rw:wbRwClean(D.rw)};
    NET.kvSet('wbsched/mini',C).then(()=>{WBSCH=WBSCH||{};WBSCH.mini=C;mwsMsg=on?'✔ 已儲存：'+wbSchedTxt(C):'✔ 已停用小世界王排程';if(WBS&&WBS.auto&&WBS.mk&&wbPhase()==='sched'){const st=on&&mwbNextSlot();NET.kvSet('wboss',st?mwbMake(st):Object.assign({},WBS,{st:'cancel'})).catch(()=>{})}wbAutoT=0;renderMenu()}).catch(err);
    if(on)NET.sendAnnounce(`👾 小世界王固定出沒時段：${wbSchedTxt(C)}（台灣時間），到村莊東北的龍之祭壇一起討伐！`).catch(()=>{})}
  else if(a==='mwnow'){if(wbPhase()==='live'&&!confirm('現在有世界王活動正在進行，確定要直接換成小世界王嗎？'))return;const mk=MWB[D.nk]?D.nk:MWB_IDS[Math.random()*MWB_IDS.length|0],hp=Math.max(10000,Math.round(D.hp||0)),dur=Math.min(60,Math.max(3,Math.round(D.dur||10)))*60e3;
    NET.kvSet('wboss',{id:'M'+Date.now(),start:Date.now()+3000,dur,hp,max:hp,st:'sched',by:PNAME,mk}).then(()=>{mwsMsg=`✔ ${MWB[mk].n} 即將出現！`;renderMenu()}).catch(err);
    NET.sendAnnounce(`👾 小世界王「${MWB[mk].n}」現在出現在村莊東北的龍之祭壇！快回村一起討伐！`).catch(()=>{});sfx('level')}});
