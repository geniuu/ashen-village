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
let wbsOpen=false,wbsRwOpen=false;document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('lidt')){if(e.target.dataset.k==='rw')wbsRwOpen=e.target.open;else wbsOpen=e.target.open}},true);
/* 世界王獎勵（存在 wbsched/rw）：參加／前10名追加／前3名追加／第1名追加／失敗 */
const WB_RW_DEF={join:{g:50000,s:0,l:1,mat:0,egg:0},t10:{g:50000,s:0,l:0,mat:0,egg:0},t3:{g:0,s:0,l:2,mat:1,egg:0},t1:{g:100000,s:0,l:0,mat:0,egg:0},fail:{g:5000,s:1,l:0,mat:0,egg:0}};
const WB_RW_N={join:'擊倒・參加',t10:'前 10 名再加',t3:'前 3 名再加',t1:'第 1 名再加',fail:'時間內沒打倒'},WB_RW_C=[['g','金幣'],['s','小卷軸'],['l','大卷軸'],['mat','魔王素材'],['egg','寵物蛋']];
function wbRwCfg(){const R=WBSCH&&WBSCH.rw,out={};for(const k in WB_RW_DEF){out[k]={};for(const[c]of WB_RW_C)out[k][c]=R&&R[k]&&R[k][c]!==undefined?+R[k][c]||0:WB_RW_DEF[k][c]}return out}
function wbRwClean(r){const o={};for(const k in WB_RW_DEF){o[k]={};for(const[c]of WB_RW_C)o[k][c]=Math.max(0,Math.min(c==='g'?1e8:99,Math.round(+((r&&r[k]&&r[k][c])||0))))}return o}
function wbRwTxt(r,k){r=r||wbRwCfg();const x=r[k];return [x.g?(x.g>=10000&&x.g%10000===0?x.g/10000+' 萬':x.g.toLocaleString())+' G':'',x.s?'小祝福卷軸 ×'+x.s:'',x.l?'大祝福卷軸 ×'+x.l:'',x.mat?'四大魔王素材 ×'+x.mat:'',x.egg?'寵物蛋 ×'+x.egg:''].filter(Boolean).join('＋')||'無'}
function rWbRw(r){return `<div class="wbrwt"><div class="h"><span></span>${WB_RW_C.map(c=>`<b>${c[1]}</b>`).join('')}</div>${Object.keys(WB_RW_DEF).map(k=>`<div><span>${WB_RW_N[k]}</span>${WB_RW_C.map(([c])=>`<input type="number" min="0" data-rw="${k}.${c}" value="${r[k][c]}">`).join('')}</div>`).join('')}</div><div class="svrow"><button class="pri" data-act="wsrw">儲存獎勵</button><button data-act="wsrwdef">恢復預設</button></div><p class="hint2">寵物蛋會依活動當天隨機一個章節。名次獎勵會疊加（第 1 名＝參加＋前10＋前3＋第1）。</p>`}
let WBSCH=null,wbsUn=null,wbsDraft=null,wbsMsg='',wbAutoT=0;
const wbTimes=C=>(C&&(C.times&&C.times.length?C.times:C.time?[C.time]:[])||[]).filter(t=>/^\d\d:\d\d$/.test(t)).sort();
function wbSlotList(n=15){return slotsFor(WBSCH,n)}
function slotsFor(C,n=15){const TT=wbTimes(C);if(!C||!C.on||!(C.days||[]).length||!TT.length)return[];const b=new Date(Date.now()+8*3600e3),out=[];
  for(let i=-1;i<n;i++)for(const tm of TT){const[hh,mm]=tm.split(':').map(Number),t=Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()+i,hh,mm)-8*3600e3;if(C.days.includes(new Date(t+8*3600e3).getUTCDay()))out.push(t)}return out.sort((a,b)=>a-b)}
function wbNextSlot(){const dur=(WBSCH&&WBSCH.dur||15)*60e3;return wbSlotList().find(t=>t+dur>Date.now())}
const wbSchedTxt=C=>C&&C.on&&(C.days||[]).length?'每週'+[1,2,3,4,5,6,0].filter(d=>C.days.includes(d)).map(d=>WDN[d]).join('、')+' '+wbTimes(C).join('、'):'未設定';
function wbAutoMake(st){const C=WBSCH,hp=Math.max(10000,Math.round(C.hp||3e6)),dur=Math.round(C.dur||15)*60e3;return{id:'S'+st,start:st,dur,hp,max:hp,st:'sched',by:'auto',auto:true}}
function wbAuto(){wbAutoT=Date.now()+5000;const C=WBSCH;if(!C||!C.on)return;const st=wbNextSlot();if(!st)return;const id='S'+st,S=WBS,busy=c=>wbBusy(c,st);
  if(S&&S.id===id||busy(S))return;
  NET.kvTx('wboss',cur=>{if(cur&&(cur.id===id||busy(cur)))return;return wbAutoMake(st)}).catch(()=>{})}
/* 世界王與小世界王誰比較早就先排誰（同一時間只會有一場）；還沒開始、而且比較晚的那場會先讓出來，打完再自動排回去 */
const wbBusy=(c,st)=>!!(c&&c.st!=='cancel'&&c.start&&c.start+(c.dur||9e5)+6e5>Date.now()&&!(c.start>Date.now()&&c.start>st&&!c.dmg&&!c.dead));
function wbAutoAll(){if(!ONLINE||!NET.me||Date.now()<wbAutoT)return;const a=WBSCH&&WBSCH.on?wbNextSlot():null,m=WBSCH&&WBSCH.mini&&WBSCH.mini.on?mwbNextSlot():null;if(!a&&!m)return;
  if(a&&(!m||a<=m))return wbAuto();wbAutoT=Date.now()+5000;const id='M'+m,S=WBS,busy=c=>wbBusy(c,m);if(S&&S.id===id||busy(S))return;
  NET.kvTx('wboss',cur=>{if(cur&&(cur.id===id||busy(cur)))return;return mwbMake(m)}).catch(()=>{})}
function rWbSched(){const C=WBSCH||{};if(!wbsDraft)wbsDraft={on:C.on!==false&&!!(C.days||[]).length,days:(C.days||[6]).slice(),times:wbTimes(C).length?wbTimes(C):['20:30'],hp:C.hp||3000000,dur:C.dur||15,rw:JSON.parse(JSON.stringify(wbRwCfg()))};const D=wbsDraft,nx=wbNextSlot();
  return `<div class="libox"><div class="lihd"><img src="img/wb/icon.webp" alt=""><div><b>世界王每週排程</b><p>勾選每週開打的日子，同一時間（台灣時間）自動開打。<br>目前：<b style="color:#ffd870">${wbSchedTxt(C)}</b>${nx&&C.on?`　下一場：${wbFmtT(nx)}`:''}</p></div></div>
  <div class="wsdays">${[1,2,3,4,5,6,0].map(d=>`<button data-act="wsday" data-v="${d}" class="${D.days.includes(d)?'on':''}">週${WDN[d]}</button>`).join('')}</div>
  <div class="wstimes"><span>每天開打時間</span>${D.times.map((t,i)=>`<label class="wst"><input type="time" data-ti="${i}" value="${t}">${D.times.length>1?`<button data-act="wstdel" data-v="${i}">✕</button>`:''}</label>`).join('')}${D.times.length<6?'<button data-act="wstadd">＋ 加一場</button>':''}</div>
  <div class="wbadm"><label>魔龍血量<input id="wsH" type="number" min="10000" step="100000" value="${D.hp}"></label><label>討伐時間（分鐘）<input id="wsD" type="number" min="3" max="120" value="${D.dur}"></label></div>
  <div class="svrow"><button data-act="wssave" class="pri">儲存排程並公告</button><button data-act="wsoff" ${C.on?'':'disabled'}>停用排程</button></div>${wbsMsg?`<p class="limsg">${wbsMsg}</p>`:''}
  <details class="lidt"${wbsRwOpen?' open':''} data-k="rw"><summary>世界王獎勵設定</summary>${rWbRw(D.rw)}</details>
  <details class="lidt"${wbsOpen?' open':''}><summary>單場活動（臨時加開／立即開始）</summary>${rWbAdmin().replace(/^<div class="libox">/,'<div class="libox sub">')}</details></div>`}
function wsSave(on){if(!isAdmin())return;const D=wbsDraft,TT=[...new Set(D.times.filter(t=>/^\d\d:\d\d$/.test(t)))].sort();if(on&&(!D.days.length||!TT.length)){wbsMsg='❌ 請至少勾選一天並設定一個時間';renderMenu();return}
  const mins=TT.map(t=>+t.slice(0,2)*60+ +t.slice(3));for(let i=1;i<mins.length;i++)if(mins[i]-mins[i-1]<(D.dur||15)+15){wbsMsg=`❌ 同一天的兩場要間隔至少 ${(D.dur||15)+15} 分鐘（討伐時間＋15 分鐘）`;renderMenu();return}
  const C={on:!!on,days:D.days.slice().sort(),time:TT[0],times:TT,rw:wbRwClean(D.rw),hp:Math.max(10000,Math.round(D.hp||0)),dur:Math.min(120,Math.max(3,Math.round(D.dur||15)))};if(WBSCH&&WBSCH.mini)C.mini=WBSCH.mini;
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
function mailList(){const me=NET.me,now=Date.now(),del=STA.mailDel||{};return Object.values(MAILS||{}).filter(m=>m&&m.id&&!del[m.id]&&(!m.to||!m.to.length||m.to.includes(me))&&(!m.exp||m.exp>now)&&(!m.t||m.t<=now+6e4)).sort((a,b)=>(b.t||0)-(a.t||0))}
function mailUnread(){STA.mailGot=STA.mailGot||{};return mailList().filter(m=>!STA.mailGot[m.id]).length}
const mailRw=m=>[m.g?`💰 ${(+m.g).toLocaleString()} G`:'',m.s?`📜 小祝福卷軸 ×${m.s}`:'',m.l?`📜 大祝福卷軸 ×${m.l}`:'',m.eg&&m.en?`🥚 ${EGG_DEF[m.eg]?EGG_DEF[m.eg].n:'寵物蛋'} ×${m.en}`:''].filter(Boolean);
function mailClaim(m){STA.mailGot=STA.mailGot||{};if(!m||STA.mailGot[m.id])return[];STA.mailGot[m.id]=1;const got=[];if(m.g>0)got.push(giveRw('g',Math.round(m.g)));if(m.s>0)got.push(giveRw('s',+m.s));if(m.l>0)got.push(giveRw('l',+m.l));if(m.eg>=1&&m.eg<=4&&m.en>0){petEggGive(+m.eg,+m.en,'信件附上');got.push(EGG_DEF[m.eg].n+' ×'+m.en)}return got}
function rMail(){const L=mailList(),un=mailUnread();STA.mailGot=STA.mailGot||{};
  return `<div class="libox"><div class="lihd mbhd"><canvas class="mbic"></canvas><div><b>灰燼村信箱</b><p>${L.length?`共 ${L.length} 封信件，${un?`<b style="color:#ffd870">${un} 封還沒領取</b>`:'全部都領過了'}`:'目前沒有信件'}</p></div></div>
  <div class="acts" style="margin:0">${un>1?`<button class="pri" data-act="mlall">全部領取（${un} 封）</button>`:''}${L.some(m=>STA.mailGot[m.id])?'<button data-act="mldelall">🗑 刪除全部已領取／已讀</button>':''}</div>
  <div class="mll">${L.map(m=>{const got=!!STA.mailGot[m.id],rw=mailRw(m);return `<div class="mli${got?' got':''}"><span class="mlic">${got?'📭':'💌'}</span><div class="mlt"><b>${escH(m.title||'（無標題）')}</b><small>${m.by?escH(m.by)+'・':''}${m.t?wbFmtT(m.t):''}${m.exp?'・'+wbFmtT(m.exp)+' 前有效':''}</small><p>${escH(m.body||'').replace(/\n/g,'<br>')}</p>${rw.length?`<div class="mlrw">${rw.map(x=>`<span>${x}</span>`).join('')}</div>`:''}</div><div class="mlbt"><button data-act="mlget" data-v="${escH(m.id)}" ${got?'disabled':''}>${got?(rw.length?'已領取':'已讀'):(rw.length?'領取':'已讀')}</button>${got||!rw.length?`<button class="mldel" data-act="mldelme" data-v="${escH(m.id)}">🗑 刪除</button>`:''}</div></div>`}).join('')||'<p class="hint2">信箱空空的～有活動或補償時，信件會寄到這裡。</p>'}</div>${mailMsg?`<p class="limsg">${mailMsg}</p>`:''}</div>`}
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
function rLiWeek(){const td=twDow(),mon=-((td+6)%7),S=WBS,ph=wbPhase(),now=Date.now(),b=new Date(now+8*3600e3);
  const at=(off,tm)=>{const[hh,mm]=tm.split(':').map(Number);return Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()+off,hh,mm)-8*3600e3},hm=t=>{const d=new Date(t+8*3600e3);return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')};
  const C=WBSCH||{},M=C.mini||{};
  const rows=[0,1,2,3,4,5,6].map(i=>{const off=mon+i,dw=twDow(off),L=EV_WEEK[dw],ev=[];
    if(C.on&&(C.days||[]).includes(dw))for(const tm of wbTimes(C))ev.push({t:at(off,tm),wb:1,dur:(C.dur||15)*6e4});
    if(M.on&&(M.days||[]).includes(dw))for(const tm of wbTimes(M)){const t=at(off,tm);ev.push({t,mk:mwbKindAt(t),dur:(M.dur||10)*6e4})}
    if(S&&!S.auto&&(ph==='sched'||ph==='live')){const d0=at(off,'00:00');if(S.start>=d0&&S.start<d0+864e5&&!ev.some(e=>Math.abs(e.t-S.start)<6e4))ev.push({t:S.start,wb:!S.mk,mk:S.mk,dur:S.dur||9e5,extra:1})}
    if(SG_DAYS.includes(dw)&&!(EVCFG&&EVCFG.siegeOff))ev.push({t:at(off,SG_H+':00'),sg:1,dur:SG_LEN});
    ev.sort((a,b)=>a.t-b.t);
    const cells=ev.map(e=>{const st=now>e.t+e.dur?' done':now>=e.t?' live':'';if(e.sg)return `<div class="wkc sgc${st}"><i>${hm(e.t)}</i><span class="sgi">🏰</span><b>魔物攻城</b>${st===' live'?'<em>守城中</em>':''}</div>`;if(e.wb)return `<div class="wkc wbc${st}"><i>${hm(e.t)}</i><img src="img/wb/icon.webp" alt=""><b>世界王${e.extra?'（加開）':''}</b><small>深淵魔龍</small>${st===' live'?'<em>討伐中</em>':''}</div>`;
      const m=MWB[e.mk];return `<div class="wkc mwc${st}"><i>${hm(e.t)}</i><img src="${MWBICO[e.mk]}" alt=""><b>${m.n.split('・')[0]}${e.extra?'（加開）':''}</b>${st===' live'?'<em>討伐中</em>':''}</div>`}).join('');
    return `<div class="wkr2${off===0?' today':''}${off<0?' past':''}"><div class="wkd"><b>週${WDN[dw]}</b><small>${twMD(off)}</small>${off===0?'<em class="wktd">今天</em>':''}</div><div class="wkcs"><div class="wkev ${L.length===3?'all':L[0]}"><span>${L.length===3?'🎉':EV_DEF[L[0]].ic}</span><b>${L.length===3?'全部 ×1.5':EV_DEF[L[0]].n.replace('素材掉落率','素材').replace('經驗值','經驗')+' ×1.5'}</b></div>${cells||'<div class="wknone">沒有討伐活動</div>'}</div></div>`});
  return `<div class="libox"><div class="wkhd"><img src="${CN_FACE.li}" alt=""><p>今天是週${WDN[td]}，<b>${evLabel(evToday())}</b>！每天第一格是加倍活動，後面依時間排出世界王、小世界王與魔物攻城</p></div><div class="wkl2">${rows.join('')}</div></div>`}
openLi=function(){if(!cleared[10]&&!isAdmin()){say('阿瓈：「等你打倒第一章的大魔王，我再來幫你安排每日任務和登入獎勵喔！」');return}liMsg='';wbsDraft=null;const M=MENUS.li,A=isAdmin();
  mwsDraft=null;M.tabs=['每週日程','登入獎勵','每日任務'].concat(A?['世界王排程','小世界王','發信獎勵','廣播系統','活動設定']:[]);M.r=[rLiWeek,rLiLogin,rLiDaily].concat(A?[rWbSched,rMwbAdmin,rMailAdmin,rMega,rXmAdmin]:[]);
  const D=dailyInit();openMenu('li',D.last!==twDay()?1:0)};
mB.addEventListener('input',e=>{const t=e.target,v=t.value;if(wbsDraft){if(t.dataset.ti!==undefined)wbsDraft.times[+t.dataset.ti]=v;else if(t.dataset.rw){const[a,b]=t.dataset.rw.split('.');wbsDraft.rw[a][b]=Math.max(0,+v||0)}else if(t.id==='wsH')wbsDraft.hp=+v;else if(t.id==='wsD')wbsDraft.dur=+v}
  if(mailDraft){const k={mlTo:'to',mlTi:'title',mlBo:'body',mlG:'g',mlS:'s',mlL:'l',mlD:'days',mlE:'eg',mlEN:'en'}[t.id];if(k)mailDraft[k]=/^(g|s|l|days|eg|en)$/.test(k)?+v:v}});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.v;
  if(menuOpen==='mail'){if(a==='mlget'){const m=mailList().find(x=>x.id===v),got=mailClaim(m);mailMsg=got.length?'獲得 '+got.join('、'):'已讀';if(got.length){sfx('level');burst(pl.x,pl.y-20,['#ffd040','#ff8ab0'],18,80)}else sfx('ui')}
    else if(a==='mldelme'){(STA.mailDel=STA.mailDel||{})[v]=1;mailMsg='已刪除信件';sfx('ui')}
    else if(a==='mldelall'){STA.mailDel=STA.mailDel||{};let n=0;for(const m of mailList())if(STA.mailGot[m.id]){STA.mailDel[m.id]=1;n++}mailMsg=`已刪除 ${n} 封信件`;sfx('ui')}
    else if(a==='mlall'){const got=[];for(const m of mailList())got.push(...mailClaim(m));mailMsg=got.length?'獲得 '+got.join('、'):'全部已讀';sfx('level')}else return;cloudSave();renderMenu();openMailIcon();return}
  if(menuOpen!=='li'||!isAdmin())return;
  if(a==='wstadd'){wbsDraft.times.push('21:30');renderMenu()}else if(a==='wstdel'){wbsDraft.times.splice(+v,1);renderMenu()}else if(a==='wsrw'){NET.kvSet('wbsched/rw',wbRwClean(wbsDraft.rw)).then(()=>{WBSCH=Object.assign({},WBSCH||{},{rw:wbRwClean(wbsDraft.rw)});wbsMsg='✔ 已儲存世界王獎勵';renderMenu()}).catch(err=>{wbsMsg=admErr(err);renderMenu()})}else if(a==='wsrwdef'){wbsDraft.rw=JSON.parse(JSON.stringify(WB_RW_DEF));renderMenu()}
  else if(a==='wsday'){const d=+v,L=wbsDraft.days;L.includes(d)?L.splice(L.indexOf(d),1):L.push(d);renderMenu()}else if(a==='wssave')wsSave(true);else if(a==='wsoff')wsSave(false);
  else if(a==='mlto'){mailDraft.all=v==='1';renderMenu()}else if(a==='mlsend')mailSend();
  else if(a==='mldel'){NET.kvSet('mail/'+v,null).then(()=>{delete MAILS[v];mailAdmMsg='已刪除信件';renderMenu()}).catch(err=>{mailAdmMsg=admErr(err);renderMenu()})}});
function openMailIcon(){const c=document.querySelector('#mB .mbic');if(c){c.width=32;c.height=52;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}}

/* --- 登入時的今日活動公告（圖文） --- */
let evShown=false,mailToast=false,evReadyAt=0;
function evShowNotice(){evShown=true;const td=twDow(),L=evToday(),mon=-((td+6)%7),nx=wbNextSlot(),S=WBS,ph=wbPhase(),un=mailUnread();
  const nm=mwbNextSlot(),wbT=(S&&(ph==='sched'||ph==='live'))?S.start:nx;const el=document.getElementById('evNote')||Object.assign(document.createElement('div'),{id:'evNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const talkTxt=L.length===3?'今天是週日超級加倍日！經驗、金幣、素材掉落全部 1.5 倍，衝呀～':`今天是「${EV_DEF[L[0]].n}加倍日」！${L[0]==='exp'?'打魔物和魔王拿到的經驗':L[0]==='gold'?'魔物和魔王掉的金幣':'魔物和魔王掉素材的機率'}都變成 1.5 倍喔～`;
  el.innerHTML=`<div class="evb0"><div class="evrib">今日活動・${twMD()}（週${WDN[td]}）</div>
   <div class="evtalk"><img src="${CN_FACE.li}" alt=""><p><b>阿瓈</b>${talkTxt}</p></div>
   <div class="evcards">${['exp','gold','mat'].map(k=>{const on=L.includes(k),D=EV_DEF[k];return `<div class="evcd ${k}${on?' on':''}"><span>${D.ic}</span><b>${D.n}</b><em>${on?'×1.5':'週'+[1,2,3,4,5,6,0].filter(d=>EV_WEEK[d].includes(k)&&d!==0).map(d=>WDN[d]).join('、')}</em></div>`}).join('')}</div>
   <div class="evwk">${[0,1,2,3,4,5,6].map(i=>{const dw=twDow(mon+i),LL=EV_WEEK[dw];return `<div class="${mon+i===0?'now':''}"><b>${WDN[dw]}</b><span>${LL.length===3?'🎉':EV_DEF[LL[0]].ic}</span></div>`}).join('')}</div>
   ${wbT?`<div class="evx"><img src="${S&&(ph==='sched'||ph==='live')?wbIco():'img/wb/icon.webp'}" alt=""><p><b>${S&&(ph==='sched'||ph==='live')&&S.mk?'小世界王：'+wbNm():'世界王討伐'}</b>${ph==='live'?'正在龍之祭壇進行中！':wbFmtT(wbT)+' 降臨龍之祭壇'}${WBSCH&&WBSCH.on?`<small>固定時段：${wbSchedTxt(WBSCH)}</small>`:''}</p></div>`:''}${nm&&!(S&&S.mk&&(ph==='sched'||ph==='live'))?`<div class="evx mwbx"><img src="${MWBICO[mwbKindAt(nm)]}" alt=""><p><b>下一隻小世界王：${MWB[mwbKindAt(nm)].n}</b>${wbFmtT(nm)} 出現在龍之祭壇<small>小世界王時段：${wbSchedTxt(WBSCH.mini)}</small></p></div>`:''}
   ${un?`<div class="evx"><canvas class="evmb" width="32" height="52"></canvas><p><b>你有 ${un} 封新信件</b>到噴水池前的信箱領取${mailList().some(m=>!STA.mailGot[m.id]&&mailRw(m).length)?'，裡面有獎勵喔！':''}</p></div>`:''}
   <div class="dbt"><button type="button" id="evOk">出發冒險！</button></div></div>`;
  const mc=el.querySelector('.evmb');if(mc){const g=mc.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}
  el.hidden=false;sfx('ui');el.querySelector('#evOk').onclick=()=>{el.hidden=true;sfx('ui')};el.onclick=e=>{if(e.target===el)el.hidden=true}}
setInterval(()=>{if(!ONLINE||!NET.me)return;
  if(!wbsUn&&NET.kvOn)wbsUn=NET.kvOn('wbsched',v=>{WBSCH=v});if(!mailUn&&NET.kvOn)mailUn=NET.kvOn('mail',v=>{MAILS=v||{};if(menuOpen==='mail')renderMenu()});
  wbAutoAll();if(!evReadyAt)evReadyAt=Date.now()+2500;
  const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};
  if(!evShown&&Date.now()>evReadyAt&&!menuOpen&&!talk&&!vis('gate')&&!vis('tut')&&!vis('death'))evShowNotice();
  if(evShown&&!mailToast&&!vis('evNote')){mailToast=true;const n=mailUnread();if(n)logLoot(`📬 你有 <b>${n}</b> 封新信件，到噴水池前的信箱領取！`)}},800);
