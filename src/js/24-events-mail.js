/* ===== 每日活動加倍、世界王每週排程、信箱、阿瓈改版、登入活動公告（v9.8） =====
   每日活動（台灣時間）：週一、四 經驗 ×1.5｜週二、五 金幣 ×1.5｜週三、六 素材掉落率 ×1.5｜週日 三種全部 ×1.5
   世界王排程：管理員在阿瓈設定「每週哪幾天＋同一時間」，存在 wbsched；任何在線玩家的遊戲都會自動建立下一場（資料庫規則會檢查跟排程一致）。
   信箱：噴水池前方；管理員在阿瓈發信（全服或指定帳號），可附金幣與祝福卷軸，領取紀錄存在 STA.mailGot。 */
const EV_DEF={exp:{n:'經驗值',ic:'📘',col:'#7ad0ff'},gold:{n:'金幣',ic:'💰',col:'#ffd860'},mat:{n:'素材掉落率',ic:'💎',col:'#d0a0ff'}};
const EV_WEEK=[['exp','gold','mat'],['exp'],['gold'],['mat'],['exp'],['gold'],['mat']];/* 索引＝星期（0＝週日） */
const WDN=['日','一','二','三','四','五','六'];
function twDow(off=0){return new Date(Date.now()+8*3600e3+off*864e5).getUTCDay()}
function twMD(off=0){const d=new Date(Date.now()+8*3600e3+off*864e5);return (d.getUTCMonth()+1)+'/'+d.getUTCDate()}
const evToday=()=>EV_WEEK[twDow()];
function EVM(k){return evToday().includes(k)?1.5:1}
function evLabel(list){return list.length===3?'經驗・金幣・素材 全部 ×1.5':list.map(k=>EV_DEF[k].n+' ×1.5').join('、')}
function evChip(){const L=evToday();return `<span class="evc" title="今日活動">${L.length===3?'🎉 全部 ×1.5':EV_DEF[L[0]].ic+' '+EV_DEF[L[0]].n.replace('素材掉落率','素材')+' ×1.5'}</span>`}

/* --- 世界王每週排程 --- */
let wbsOpen=false;document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('lidt'))wbsOpen=e.target.open},true);
let WBSCH=null,wbsUn=null,wbsDraft=null,wbsMsg='',wbAutoT=0;
function wbSlotList(n=15){const C=WBSCH;if(!C||!C.on||!(C.days||[]).length||!/^\d\d:\d\d$/.test(C.time||''))return[];const[hh,mm]=C.time.split(':').map(Number),b=new Date(Date.now()+8*3600e3),out=[];
  for(let i=-1;i<n;i++){const t=Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()+i,hh,mm)-8*3600e3;if(C.days.includes(new Date(t+8*3600e3).getUTCDay()))out.push(t)}return out}
function wbNextSlot(){const dur=(WBSCH&&WBSCH.dur||15)*60e3;return wbSlotList().find(t=>t+dur>Date.now())}
const wbSchedTxt=C=>C&&C.on&&(C.days||[]).length?'每週'+[1,2,3,4,5,6,0].filter(d=>C.days.includes(d)).map(d=>WDN[d]).join('、')+' '+C.time:'未設定';
function wbAutoMake(st){const C=WBSCH,hp=Math.max(10000,Math.round(C.hp||3e6)),dur=Math.round(C.dur||15)*60e3;return{id:'S'+st,start:st,dur,hp,max:hp,st:'sched',by:'auto',auto:true}}
function wbAuto(){if(!ONLINE||!NET.me||Date.now()<wbAutoT)return;wbAutoT=Date.now()+5000;const C=WBSCH;if(!C||!C.on)return;const st=wbNextSlot();if(!st)return;const id='S'+st,S=WBS,busy=c=>c&&c.st!=='cancel'&&c.start&&c.start+(c.dur||9e5)+6e5>Date.now();
  if(S&&S.id===id||busy(S))return;
  NET.kvTx('wboss',cur=>{if(cur&&(cur.id===id||busy(cur)))return;return wbAutoMake(st)}).catch(()=>{})}
function rWbSched(){const C=WBSCH||{};if(!wbsDraft)wbsDraft={on:C.on!==false&&!!(C.days||[]).length,days:(C.days||[6]).slice(),time:C.time||'20:30',hp:C.hp||3000000,dur:C.dur||15};const D=wbsDraft,nx=wbNextSlot();
  return `<div class="libox"><div class="lihd"><img src="img/wb/icon.webp" alt=""><div><b>世界王每週排程</b><p>勾選每週開打的日子，同一時間（台灣時間）自動開打。<br>目前：<b style="color:#ffd870">${wbSchedTxt(C)}</b>${nx&&C.on?`　下一場：${wbFmtT(nx)}`:''}</p></div></div>
  <div class="wsdays">${[1,2,3,4,5,6,0].map(d=>`<button data-act="wsday" data-v="${d}" class="${D.days.includes(d)?'on':''}">週${WDN[d]}</button>`).join('')}</div>
  <div class="wbadm"><label>開打時間<input id="wsT" type="time" value="${D.time}"></label><label>魔龍血量<input id="wsH" type="number" min="10000" step="100000" value="${D.hp}"></label><label>討伐時間（分鐘）<input id="wsD" type="number" min="3" max="120" value="${D.dur}"></label></div>
  <div class="svrow"><button data-act="wssave" class="pri">儲存排程並公告</button><button data-act="wsoff" ${C.on?'':'disabled'}>停用排程</button></div>${wbsMsg?`<p class="limsg">${wbsMsg}</p>`:''}
  <details class="lidt"${wbsOpen?' open':''}><summary>單場活動（臨時加開／立即開始）</summary>${rWbAdmin().replace(/^<div class="libox">/,'<div class="libox sub">')}</details></div>`}
function wsSave(on){if(!isAdmin())return;const D=wbsDraft;if(on&&(!D.days.length||!/^\d\d:\d\d$/.test(D.time))){wbsMsg='❌ 請至少勾選一天並設定時間';renderMenu();return}
  const C={on:!!on,days:D.days.slice().sort(),time:D.time,hp:Math.max(10000,Math.round(D.hp||0)),dur:Math.min(120,Math.max(3,Math.round(D.dur||15)))};
  NET.kvSet('wbsched',C).then(()=>{WBSCH=C;wbsMsg=on?'✔ 已儲存：'+wbSchedTxt(C):'✔ 已停用每週排程';
    if(WBS&&WBS.auto&&wbPhase()==='sched'){const st=on&&wbNextSlot();NET.kvSet('wboss',st?wbAutoMake(st):Object.assign({},WBS,{st:'cancel'})).catch(()=>{})}wbAutoT=0;renderMenu()})
  .catch(err=>{wbsMsg=admErr(err);renderMenu()});
  if(on)NET.sendAnnounce(`🐉 世界王固定討伐時段：${wbSchedTxt(C)}（台灣時間），準時到村莊東北的龍之祭壇集合！`).catch(()=>{})}
const admErr=err=>/permission/i.test(String(err&&(err.code||err.message)))?'❌ 這台裝置還沒有管理員權限：請把世界王排程頁最下方的「管理員代碼」加到 Firebase 的 admins':'❌ 失敗：'+(err&&err.message||err);

/* --- 信箱 --- */
let MAILS={},mailUn=null,mailMsg='',mailDraft=null,mailAdmMsg='';
const MBX=276,MBY=318;
const MAILB=(()=>{const c=cv(16,26),g=c.getContext('2d'),R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R('#3a2412',7,14,3,12);R('#6a4424',7,14,2,12);R('#2a1a0c',5,24,7,2);
  R('#5a0e12',2,5,12,10);R('#c8282e',3,4,10,10);R('#e04048',4,3,8,2);R('#e86a70',4,5,2,7);R('#8a161c',11,6,2,8);R('#5a0e12',3,14,10,1);
  R('#1a0a0a',5,8,6,1);R('#fff4d8',6,6,4,2);R('#d8c8a0',6,7,4,1);R('#3a2412',13,2,1,8);R('#ffd040',14,2,2,3);R('#c89a20',14,4,2,1);return c})();
function mailList(){const me=NET.me,now=Date.now();return Object.values(MAILS||{}).filter(m=>m&&m.id&&(!m.to||!m.to.length||m.to.includes(me))&&(!m.exp||m.exp>now)&&(!m.t||m.t<=now+6e4)).sort((a,b)=>(b.t||0)-(a.t||0))}
function mailUnread(){STA.mailGot=STA.mailGot||{};return mailList().filter(m=>!STA.mailGot[m.id]).length}
const mailRw=m=>[m.g?`💰 ${(+m.g).toLocaleString()} G`:'',m.s?`📜 小祝福卷軸 ×${m.s}`:'',m.l?`📜 大祝福卷軸 ×${m.l}`:'',m.eg&&m.en?`🥚 ${EGG_DEF[m.eg]?EGG_DEF[m.eg].n:'寵物蛋'} ×${m.en}`:''].filter(Boolean);
function mailClaim(m){STA.mailGot=STA.mailGot||{};if(!m||STA.mailGot[m.id])return[];STA.mailGot[m.id]=1;const got=[];if(m.g>0)got.push(giveRw('g',Math.round(m.g)));if(m.s>0)got.push(giveRw('s',+m.s));if(m.l>0)got.push(giveRw('l',+m.l));if(m.eg>=1&&m.eg<=4&&m.en>0){petEggGive(+m.eg,+m.en,'信件附上');got.push(EGG_DEF[m.eg].n+' ×'+m.en)}return got}
function rMail(){const L=mailList(),un=mailUnread();STA.mailGot=STA.mailGot||{};
  return `<div class="libox"><div class="lihd mbhd"><canvas class="mbic"></canvas><div><b>灰燼村信箱</b><p>${L.length?`共 ${L.length} 封信件，${un?`<b style="color:#ffd870">${un} 封還沒領取</b>`:'全部都領過了'}`:'目前沒有信件'}</p></div></div>
  ${un>1?`<div class="acts" style="margin:0"><button class="pri" data-act="mlall">全部領取（${un} 封）</button></div>`:''}
  <div class="mll">${L.map(m=>{const got=!!STA.mailGot[m.id],rw=mailRw(m);return `<div class="mli${got?' got':''}"><span class="mlic">${got?'📭':'💌'}</span><div class="mlt"><b>${escH(m.title||'（無標題）')}</b><small>${m.by?escH(m.by)+'・':''}${m.t?wbFmtT(m.t):''}${m.exp?'・'+wbFmtT(m.exp)+' 前有效':''}</small><p>${escH(m.body||'').replace(/\n/g,'<br>')}</p>${rw.length?`<div class="mlrw">${rw.map(x=>`<span>${x}</span>`).join('')}</div>`:''}</div><button data-act="mlget" data-v="${escH(m.id)}" ${got?'disabled':''}>${got?(rw.length?'已領取':'已讀'):(rw.length?'領取':'已讀')}</button></div>`}).join('')||'<p class="hint2">信箱空空的～有活動或補償時，信件會寄到這裡。</p>'}</div>${mailMsg?`<p class="limsg">${mailMsg}</p>`:''}</div>`}
MENUS.mail={title:'信箱',tabs:['信件'],r:[rMail]};
function openMail(){mailMsg='';openMenu('mail');const c=document.querySelector('#mB .mbic');if(c){c.width=32;c.height=52;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}}
function rMailAdmin(){if(!mailDraft)mailDraft={all:1,to:'',title:'',body:'',g:0,s:0,l:0,eg:0,en:0,days:7};const D=mailDraft,sent=Object.values(MAILS||{}).filter(m=>m&&m.id).sort((a,b)=>(b.t||0)-(a.t||0)).slice(0,8);
  return `<div class="libox"><p class="lih2 mlhint">寄信給玩家，可以附上金幣和祝福卷軸。玩家到噴水池前的信箱領取，每封信每個帳號只能領一次。</p>
  <div class="wsdays"><button data-act="mlto" data-v="1" class="${D.all?'on':''}">全服玩家</button><button data-act="mlto" data-v="0" class="${D.all?'':'on'}">指定帳號</button></div>
  <div class="mladm">${D.all?'':`<label class="w2">收件帳號（登入用的帳號，多個用逗號分開）<input id="mlTo" value="${escH(D.to)}" placeholder="例如：andy80104s, abc123"></label>`}
   <label class="w2t">標題<input id="mlTi" maxlength="40" value="${escH(D.title)}" placeholder="例如：維修補償"></label>
   <label class="w2">內容<textarea id="mlBo" maxlength="400" rows="2" placeholder="想對玩家說的話">${escH(D.body)}</textarea></label>
   <label>金幣<input id="mlG" type="number" min="0" step="1000" value="${D.g}"></label><label>小祝福卷軸<input id="mlS" type="number" min="0" max="99" value="${D.s}"></label><label>大祝福卷軸<input id="mlL" type="number" min="0" max="99" value="${D.l}"></label><label>寵物蛋<select id="mlE"><option value="0">不附蛋</option>${[1,2,3,4].map(c=>`<option value="${c}" ${D.eg==c?'selected':''}>${EGG_DEF[c].n}</option>`).join('')}</select></label><label>蛋數量<input id="mlEN" type="number" min="0" max="20" value="${D.en||0}"></label><label>有效天數<input id="mlD" type="number" min="1" max="60" value="${D.days}"></label></div>
  <div class="svrow"><button data-act="mlsend" class="pri">寄出信件</button></div>${mailAdmMsg?`<p class="limsg">${mailAdmMsg}</p>`:''}
  ${sent.length?`<details class="lidt"><summary>最近寄出的信件（${sent.length}）</summary><div class="mll">${sent.map(m=>`<div class="mli"><span class="mlic">✉️</span><div class="mlt"><b>${escH(m.title||'')}</b><small>${m.t?wbFmtT(m.t):''}・${m.to&&m.to.length?'給 '+escH((m.toN||[]).join('、')||'指定帳號'):'全服'}</small><div class="mlrw">${mailRw(m).map(x=>`<span>${x}</span>`).join('')}</div></div><button data-act="mldel" data-v="${escH(m.id)}">刪除</button></div>`).join('')}</div></details>`:''}</div>`}
function mailSend(){const D=mailDraft;if(!isAdmin())return;if(!D.title.trim()){mailAdmMsg='❌ 請輸入標題';renderMenu();return}
  const names=D.all?[]:D.to.split(/[,，、\s]+/).map(s=>s.trim()).filter(Boolean);if(!D.all&&!names.length){mailAdmMsg='❌ 請輸入收件帳號';renderMenu();return}
  const id='m'+Date.now(),m={id,t:Date.now(),title:D.title.trim().slice(0,40),body:D.body.trim().slice(0,400),g:Math.max(0,Math.round(D.g||0)),s:Math.max(0,Math.round(D.s||0)),l:Math.max(0,Math.round(D.l||0)),eg:D.eg||0,en:D.eg?Math.max(0,Math.min(20,Math.round(D.en||0))):0,exp:Date.now()+Math.max(1,Math.min(60,D.days||7))*864e5,by:PNAME};
  if(names.length){m.to=names.map(n=>NET.keyOf(n));m.toN=names}
  NET.kvSet('mail/'+id,m).then(()=>{MAILS[id]=m;mailAdmMsg=`✔ 已寄出「${m.title}」給${names.length?names.join('、'):'全服玩家'}`;mailDraft=null;renderMenu()}).catch(err=>{mailAdmMsg=admErr(err);renderMenu()});
  if(!names.length)NET.sendAnnounce(`📬 灰燼村寄來新信件「${m.title}」，請到噴水池前的信箱領取！`).catch(()=>{})}

/* --- 阿瓈改版：每週日程｜登入獎勵｜每日任務｜（管理員）世界王排程｜發信獎勵｜廣播系統 --- */
function rLiWeek(){const td=twDow(),mon=-((td+6)%7),slots=wbSlotList(16),dayOf=t=>{const d=new Date(t+8*3600e3);return d.getUTCFullYear()*1e4+(d.getUTCMonth()+1)*100+d.getUTCDate()},S=WBS,ph=wbPhase();
  const rows=[0,1,2,3,4,5,6].map(i=>{const off=mon+i,dw=twDow(off),dk=+twDay(off),L=EV_WEEK[dw],wb=WBSCH&&WBSCH.on&&(WBSCH.days||[]).includes(dw)?[WBSCH.time]:[];
    if(S&&(ph==='sched'||ph==='live')&&!S.auto&&dayOf(S.start)===dk)wb.push(wbFmtT(S.start).split(' ').pop()+'（加開）');
    return `<div class="wkr${off===0?' today':''}${off<0?' past':''}"><div class="wkd"><b>週${WDN[dw]}</b><small>${twMD(off)}${off===0?'・今天':''}</small></div><div class="wke">${L.map(k=>`<span class="evb ${k}">${EV_DEF[k].ic} ${EV_DEF[k].n} ×1.5</span>`).join('')}${wb.map(t=>`<span class="evb wb">🐉 世界王 ${t}</span>`).join('')}</div></div>`});
  return `<div class="libox"><div class="lihd"><img src="${CN_FACE.li}" alt=""><div><b>阿瓈</b><p>「今天是週${WDN[td]}，<b style="color:#ffd870">${evLabel(evToday())}</b>！這週的活動都排在下面囉～」</p></div></div><div class="wkl">${rows.join('')}</div>
  <p class="hint2">活動依台灣時間每天 0:00 切換。世界王固定時段：${wbSchedTxt(WBSCH)}。</p></div>`}
openLi=function(){if(!cleared[10]&&!isAdmin()){say('阿瓈：「等你打倒第一章的大魔王，我再來幫你安排每日任務和登入獎勵喔！」');return}liMsg='';wbsDraft=null;const M=MENUS.li,A=isAdmin();
  M.tabs=['每週日程','登入獎勵','每日任務'].concat(A?['世界王排程','發信獎勵','廣播系統']:[]);M.r=[rLiWeek,rLiLogin,rLiDaily].concat(A?[rWbSched,rMailAdmin,rMega]:[]);
  const D=dailyInit();openMenu('li',D.last!==twDay()?1:0)};
mB.addEventListener('input',e=>{const t=e.target,v=t.value;if(wbsDraft){if(t.id==='wsT')wbsDraft.time=v;else if(t.id==='wsH')wbsDraft.hp=+v;else if(t.id==='wsD')wbsDraft.dur=+v}
  if(mailDraft){const k={mlTo:'to',mlTi:'title',mlBo:'body',mlG:'g',mlS:'s',mlL:'l',mlD:'days',mlE:'eg',mlEN:'en'}[t.id];if(k)mailDraft[k]=/^(g|s|l|days|eg|en)$/.test(k)?+v:v}});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.v;
  if(menuOpen==='mail'){if(a==='mlget'){const m=mailList().find(x=>x.id===v),got=mailClaim(m);mailMsg=got.length?'獲得 '+got.join('、'):'已讀';if(got.length){sfx('level');burst(pl.x,pl.y-20,['#ffd040','#ff8ab0'],18,80)}else sfx('ui')}
    else if(a==='mlall'){const got=[];for(const m of mailList())got.push(...mailClaim(m));mailMsg=got.length?'獲得 '+got.join('、'):'全部已讀';sfx('level')}else return;cloudSave();renderMenu();openMailIcon();return}
  if(menuOpen!=='li'||!isAdmin())return;
  if(a==='wsday'){const d=+v,L=wbsDraft.days;L.includes(d)?L.splice(L.indexOf(d),1):L.push(d);renderMenu()}else if(a==='wssave')wsSave(true);else if(a==='wsoff')wsSave(false);
  else if(a==='mlto'){mailDraft.all=v==='1';renderMenu()}else if(a==='mlsend')mailSend();
  else if(a==='mldel'){NET.kvSet('mail/'+v,null).then(()=>{delete MAILS[v];mailAdmMsg='已刪除信件';renderMenu()}).catch(err=>{mailAdmMsg=admErr(err);renderMenu()})}});
function openMailIcon(){const c=document.querySelector('#mB .mbic');if(c){c.width=32;c.height=52;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}}

/* --- 登入時的今日活動公告（圖文） --- */
let evShown=false,mailToast=false,evReadyAt=0;
function evShowNotice(){evShown=true;const td=twDow(),L=evToday(),mon=-((td+6)%7),nx=wbNextSlot(),S=WBS,ph=wbPhase(),un=mailUnread();
  const wbT=(S&&(ph==='sched'||ph==='live'))?S.start:nx;const el=document.getElementById('evNote')||Object.assign(document.createElement('div'),{id:'evNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const talkTxt=L.length===3?'今天是週日超級加倍日！經驗、金幣、素材掉落全部 1.5 倍，衝呀～':`今天是「${EV_DEF[L[0]].n}加倍日」！${L[0]==='exp'?'打魔物和魔王拿到的經驗':L[0]==='gold'?'魔物和魔王掉的金幣':'魔物和魔王掉素材的機率'}都變成 1.5 倍喔～`;
  el.innerHTML=`<div class="evb0"><div class="evrib">今日活動・${twMD()}（週${WDN[td]}）</div>
   <div class="evtalk"><img src="${CN_FACE.li}" alt=""><p><b>阿瓈</b>${talkTxt}</p></div>
   <div class="evcards">${['exp','gold','mat'].map(k=>{const on=L.includes(k),D=EV_DEF[k];return `<div class="evcd ${k}${on?' on':''}"><span>${D.ic}</span><b>${D.n}</b><em>${on?'×1.5':'週'+[1,2,3,4,5,6,0].filter(d=>EV_WEEK[d].includes(k)&&d!==0).map(d=>WDN[d]).join('、')}</em></div>`}).join('')}</div>
   <div class="evwk">${[0,1,2,3,4,5,6].map(i=>{const dw=twDow(mon+i),LL=EV_WEEK[dw];return `<div class="${mon+i===0?'now':''}"><b>${WDN[dw]}</b><span>${LL.length===3?'🎉':EV_DEF[LL[0]].ic}</span></div>`}).join('')}</div>
   ${wbT?`<div class="evx"><img src="img/wb/icon.webp" alt=""><p><b>世界王討伐</b>${ph==='live'?'正在龍之祭壇進行中！':wbFmtT(wbT)+' 降臨龍之祭壇'}${WBSCH&&WBSCH.on?`<small>固定時段：${wbSchedTxt(WBSCH)}</small>`:''}</p></div>`:''}
   ${un?`<div class="evx"><canvas class="evmb" width="32" height="52"></canvas><p><b>你有 ${un} 封新信件</b>到噴水池前的信箱領取${mailList().some(m=>!STA.mailGot[m.id]&&mailRw(m).length)?'，裡面有獎勵喔！':''}</p></div>`:''}
   <div class="dbt"><button type="button" id="evOk">出發冒險！</button></div></div>`;
  const mc=el.querySelector('.evmb');if(mc){const g=mc.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}
  el.hidden=false;sfx('ui');el.querySelector('#evOk').onclick=()=>{el.hidden=true;sfx('ui')};el.onclick=e=>{if(e.target===el)el.hidden=true}}
setInterval(()=>{if(!ONLINE||!NET.me)return;
  if(!wbsUn&&NET.kvOn)wbsUn=NET.kvOn('wbsched',v=>{WBSCH=v});if(!mailUn&&NET.kvOn)mailUn=NET.kvOn('mail',v=>{MAILS=v||{};if(menuOpen==='mail')renderMenu()});
  wbAuto();if(!evReadyAt)evReadyAt=Date.now()+2500;
  const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};
  if(!evShown&&Date.now()>evReadyAt&&!menuOpen&&!talk&&!vis('gate')&&!vis('tut')&&!vis('death'))evShowNotice();
  if(evShown&&!mailToast&&!vis('evNote')){mailToast=true;const n=mailUnread();if(n)logLoot(`📬 你有 <b>${n}</b> 封新信件，到噴水池前的信箱領取！`)}},800);
