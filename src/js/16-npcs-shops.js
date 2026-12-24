/* --- 村莊新建築與 NPC（使用玩家提供的角色圖） --- */
const SMITHY={x:84,y:176},TAILOR={x:396,y:170},LIPOS={x:446,y:244};
const CN_SRC={li:ASSET.i5a191e842f,tailor:ASSET.i6c303d157c,smith:ASSET.if52881d8ed},CN_FACE={li:ASSET.i4c5408186b,tailor:ASSET.i948895160f,smith:ASSET.i40c5f13499};
const FORGE_IMG=(()=>{const c=cv(26,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#0c0806',1,6,24,18);Rr('#5a5464',2,7,22,16);Rr('#7a7484',2,7,22,3);Rr('#1a1010',6,11,14,9);Rr('#ff6a10',7,14,12,6);Rr('#ffd040',9,16,8,3);Rr('#fff4c0',11,17,4,1);Rr('#3a3438',0,4,26,3);Rr('#0c0806',10,0,6,5);Rr('#4a4450',11,1,4,4);return c})();
const SIGN_SMITH=(()=>{const c=cv(12,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#3a2414',5,6,2,18);Rr('#0c0806',0,0,12,10);Rr('#7a2a2a',1,1,10,8);Rr('#d8c8a0',3,3,6,1);Rr('#d8c8a0',5,2,2,6);Rr('#b8b8c0',2,4,3,2);return c})();
const SIGN_TAILOR=(()=>{const c=cv(12,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#3a2414',5,6,2,18);Rr('#0c0806',0,0,12,10);Rr('#8a2a4a',1,1,10,8);Rr('#f0e0c0',4,2,4,2);Rr('#f0e0c0',3,4,6,4);Rr('#ffd040',5,4,2,1);return c})();
const MANNEQ=(()=>{const c=cv(12,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#3a2414',5,16,2,7);Rr('#3a2414',3,22,6,2);Rr('#0c0806',3,1,6,4);Rr('#e8dcc0',4,2,4,2);Rr('#0c0806',2,5,8,12);Rr('#5a6ad0',3,6,6,10);Rr('#ffd040',3,10,6,1);Rr('#8a9af0',4,6,2,4);return c})();
const QBOARD=(()=>{const c=cv(20,26),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#0c0806',2,4,3,22);Rr('#0c0806',15,4,3,22);Rr('#6a4a30',3,5,1,21);Rr('#6a4a30',16,5,1,21);Rr('#0c0806',0,1,20,15);Rr('#6a4a30',1,2,18,13);Rr('#8a2a3a',6,3,8,10);Rr('#ffd040',9,5,2,4);Rr('#ffd040',9,10,2,1);Rr('#e8d8b0',2,4,3,4);Rr('#e8d8b0',15,7,3,5);return c})();
const CNPCS=[{id:'li',name:'服務員 阿瓈',x:LIPOS.x,y:LIPOS.y,act:'li',line:'需要幫忙嗎？每日任務和登入獎勵都在我這裡喔！'},{id:'smith',name:'鐵匠 阿鋼',x:SMITHY.x+20,y:SMITHY.y+20,act:'smith',line:'要強化裝備還是打造詞條？交給我吧！'},{id:'tailor',name:'服飾店 阿繡',x:TAILOR.x+12,y:TAILOR.y+20,act:'tailor',line:'歡迎光臨～今天想換什麼樣的打扮呢？'}];
let CN_C={};const cnReady=Promise.all(Object.entries(CN_SRC).map(([k,src])=>loadImg(src).then(im=>{if(im)CN_C[k]=buildCustom(im,{cols:4,rows:4,order:'dlru',scale:1,foot:1})})));
cnReady.then(()=>{for(const n of CNPCS){if(n.x==null)continue;n.wx=RX(n.x)*F;n.wy=n.y*F;n.hx=n.wx;n.hy=n.wy;n.dir='down';n.walk=0;n.moving=false;n.t=2+Math.random()*3;n.obj={cnpc:n,x:n.wx,y:n.wy,box:null,r:10}}});
function updCN(dt){if(scene!=='village')return;for(const n of CNPCS){if(n.wx==null)continue;const dp=Math.hypot(pl.x-n.wx,pl.y-n.wy);if(dp<70){n.moving=false;const dx=pl.x-n.wx,dy=pl.y-n.wy;n.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');continue}
  if(n.still){n.moving=false;n.dir='down';continue}n.t-=dt;if(n.t<=0){if(n.tx==null){const a=Math.random()*7,r=8+Math.random()*22;n.tx=n.hx+Math.cos(a)*r;n.ty=n.hy+Math.sin(a)*r*.6}else{n.tx=null;n.dir='down'}n.t=n.tx==null?3+Math.random()*4:2}
  if(n.tx!=null){const dx=n.tx-n.wx,dy=n.ty-n.wy,d=Math.hypot(dx,dy);if(d<1.5){n.tx=null;n.moving=false;n.dir='down';n.t=3+Math.random()*3}else{const v=Math.min(d,28*dt);n.wx+=dx/d*v;n.wy+=dy/d*v;n.moving=true;n.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}}else n.moving=false;
  n.walk=n.moving?n.walk+dt:0}}
function drawCN(n){const C=CN_C[n.id];if(!C)return;const X=Math.round(n.wx)-camX,Y=Math.round(n.wy)-camY;ctx.drawImage(SH.p,X-11,Y-4);drawCustom(C,X,Y,n.dir,n.moving,n.walk,0);drawExcl(n)}
function nearCN(){if(scene!=='village')return null;let best=null,bd=40;for(const n of CNPCS){if(n.wx==null)continue;const d=Math.hypot(pl.x-n.wx,pl.y-n.wy);if(d<bd){bd=d;best=n}}return best}

function openCN(n){if(n.id==='xmas'){openXmas();return}if(n.id==='li'){openLi();return}if(n.id==='smith'){openSmith();return}if(n.id==='tailor'){openTailor();return}}


/* --- 服務員 阿瓈：每日任務／7 天登入獎勵；祝福卷軸的資料與使用（卷軸在英雄祝福使用）；管理員另有大聲公分頁 --- */
STA.scr=STA.scr||{s:0,l:0};
const SCR={s:{n:'祝福卷軸（小）',exp:800},l:{n:'祝福卷軸（大）',exp:3000}};
function twDay(off=0){const d=new Date(Date.now()+8*3600e3+off*864e5);return d.toISOString().slice(0,10).replace(/-/g,'')}
const DTASK={kills:['擊殺魔物',l=>40+l*2,()=>STA.kills||0],boss:['擊倒魔王',l=>l<40?1:2,()=>STA.boss||0],hearts:['撿起愛心',()=>2,()=>STA.hearts||0],ults:['施放必殺技',()=>3,()=>STA.ults||0],
  bless:['繳交素材給英雄祝福',()=>5,()=>STA.blessN||0],chests:['打開寶箱',()=>2,()=>STA.chests||0],chat:['在聊天室和大家打招呼',()=>1,()=>STA.chat||0],gold:['賺取金幣',l=>3000+l*250,()=>STA.goldTotal||0],
  exp:['獲得經驗值',l=>Math.round(needBase(Math.min(l,MAX_LV-1))*.5),()=>STA.expGain||0],dg:['進入地城',()=>3,()=>STA.dgIn||0],mats:['撿起素材',()=>15,()=>STA.mats||0]};
const DT_N=10,DT_SCR=[2,5,8];/* 每天 10 項；第 3、6、9 項送小祝福卷軸，其餘送金幣（單項 = goldRw 的一半） */
function dailyInit(){const day=twDay();let D=STA.dly;if(D&&D.d===day){if(D.t.length<DT_N){const have=D.t.map(t=>t.k),pool=Object.keys(DTASK).filter(k=>!have.includes(k)&&(k!=='ults'||pl.lv>=60));while(D.t.length<DT_N&&pool.length){const k=pool.shift(),i=D.t.length;D.t.push({k,n:DTASK[k][1](pl.lv),b:DTASK[k][2](),done:0,rw:DT_SCR.includes(i)?'s':'g'})}}return D}let h=0;for(const ch of day)h=(h*31+ch.charCodeAt(0))%9973;
  const pool=Object.keys(DTASK).filter(k=>k!=='ults'||pl.lv>=60);const pick=[];while(pick.length<Math.min(DT_N,pool.length)){h=(h*1103+12345)%9973;const k=pool[h%pool.length];if(!pick.includes(k))pick.push(k)}
  const old=STA.dly||{};STA.dly={d:day,t:pick.map((k,i)=>({k,n:DTASK[k][1](pl.lv),b:DTASK[k][2](),done:0,rw:DT_SCR.includes(i)?'s':'g'})),all:0,streak:old.streak||0,last:old.last||'',got:old.last===day};return STA.dly}
function taskProg(t){return Math.min(t.n,DTASK[t.k][2]()-t.b)}
const goldRw=()=>Math.round((1000+pl.lv*150)/100)*100,taskGold=()=>Math.round(goldRw()/200)*100;
const LOGIN7=[['g',1000],['s',1],['g',3000],['s',2],['g',5000],['l',1],['g',10000,'l',1]];
function giveRw(type,n){STA.scr=STA.scr||{s:0,l:0};if(type==='g'){const g=n;pl.gold+=g;return `${g.toLocaleString()} G`}STA.scr[type]=(STA.scr[type]||0)+n;return `${SCR[type].n} ×${n}`}
let liMsg='';
function rLiDaily(){const D=dailyInit();const all=D.t.every(t=>t.done);
  return `<div class="libox"><div class="lihd"><img src="${CN_FACE.li}" alt=""><div><b>阿瓈</b><p>「今天的 ${D.t.length} 項任務在這裡！全部完成還有額外驚喜喔～」</p></div></div>`+
  '<div class="litkg">'+D.t.map((t,i)=>{const p=taskProg(t),ok=p>=t.n,rw=t.rw==='s'?'祝福卷軸（小）':taskGold().toLocaleString()+' G';return `<div class="litk${t.done?' got':ok?' ok':''}"><span class="lin">${['🌸','🍀','⭐','🍄','🔥','💎','🌙','🎯','🪙','🌈','🧭'][i]||'✨'}</span><div class="lit"><b>${DTASK[t.k][0]} ${t.n.toLocaleString()}</b><i><em style="width:${(p/t.n*100).toFixed(0)}%"></em></i><small>${p.toLocaleString()} / ${t.n.toLocaleString()}・${rw.replace('祝福卷軸（小）','小卷軸')}</small></div><button data-act="litask" data-v="${i}" ${ok&&!t.done?'':'disabled'}>${t.done?'已領取':ok?'領取':'進行中'}</button></div>`}).join('')+'</div>'+
  `<div class="litk bonus${D.all?' got':all?' ok':''}"><span class="lin">🎁</span><div class="lit"><b>全部完成獎勵</b><small>祝福卷軸（大）×1</small></div><button data-act="liall" ${all&&!D.all?'':'disabled'}>${D.all?'已領取':all?'領取':'未完成'}</button></div>${liMsg?`<p class="limsg">${liMsg}</p>`:''}</div>`}
function rLiLogin(){const D=dailyInit(),today=twDay(),canGet=D.last!==today,next=canGet?(D.last===twDay(-1)?D.streak%7+1:1):(D.streak-1)%7+1;
  return `<div class="libox"><p class="lih2">連續登入第 <b>${canGet?next:D.streak}</b> 天${canGet?'，今天的獎勵還沒領喔！':'，明天再來領下一份～'}</p><div class="lidays">`+
  LOGIN7.map((r,i)=>{const day=i+1,txt=r.length>2?`${Math.round(r[1]*(1+pl.lv/25)).toLocaleString()} G＋大卷軸`:r[0]==='g'?`${Math.round(r[1]*(1+pl.lv/25)).toLocaleString()} G`:`${SCR[r[0]].n.replace('祝福卷軸','卷軸')}×${r[1]}`;
    const st=canGet?(day<next?'got':day===next?'now':''):(day<=((D.streak-1)%7+1)?'got':'');return `<div class="lid ${st}"><b>第 ${day} 天</b><span>${r[0]==='g'?'💰':'📜'}</span><small>${txt}</small></div>`}).join('')+
  `</div><div class="svrow"><button data-act="lilogin" ${canGet?'':'disabled'}>${canGet?'領取今天的登入獎勵':'今天已領取'}</button></div>${liMsg?`<p class="limsg">${liMsg}</p>`:''}</div>`}
function rLiScroll(){STA.scr=STA.scr||{s:0,l:0};return `<div class="libox"><p class="lih2">祝福卷軸可以直接轉換成「英雄祝福」經驗，每升一級依序提升力量、體力、智力、敏捷。</p><div class="liscr">`+
  ['s','l'].map(k=>`<div class="lisc"><span>📜</span><b>${SCR[k].n}</b><small>祝福經驗 +${SCR[k].exp.toLocaleString()}</small><em>持有 ${STA.scr[k]||0}</em><button data-act="liuse" data-v="${k}" ${(STA.scr[k]||0)>0?'':'disabled'}>使用 1 張</button><button data-act="liuseall" data-v="${k}" ${(STA.scr[k]||0)>1?'':'disabled'}>全部使用</button></div>`).join('')+`</div>${liMsg?`<p class="limsg">${liMsg}</p>`:''}</div>`}
function useScroll(k,n){STA.scr=STA.scr||{s:0,l:0};n=Math.min(n,STA.scr[k]||0);if(n<=0)return;STA.scr[k]-=n;const B=pl.bless,lv0=B.lv;B.exp+=SCR[k].exp*n;const ups=[];while(B.exp>=blessNeed(B.lv)){B.exp-=blessNeed(B.lv);ups.push(BLESS_ORDER[B.lv%4]);B.lv++}recalc(false);
  liMsg=`使用 ${SCR[k].n} ×${n}，祝福經驗 +${(SCR[k].exp*n).toLocaleString()}`+(ups.length?`，祝福等級 ${lv0} → ${B.lv}`:'');sfx(ups.length?'level':'ui');if(ups.length)fxPillar(pl.x,pl.y,'#ffd060',1.2)}
function openLi(){if(!cleared[10]&&!isAdmin()){say('阿瓈：「等你打倒第一章的大魔王，我再來幫你安排每日任務和登入獎勵喔！」');return}liMsg='';const M=MENUS.li;M.tabs=isAdmin()?['每日任務','登入獎勵','大聲公','世界王']:['每日任務','登入獎勵'];M.r=isAdmin()?[rLiDaily,rLiLogin,rMega,rWbAdmin]:[rLiDaily,rLiLogin];const D=dailyInit();openMenu('li',D.last!==twDay()?1:0)}
MENUS.li={title:'服務員 阿瓈',tabs:['每日任務'],r:[rLiDaily]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||(menuOpen!=='li'&&!(menuOpen==='bless'&&/^liuse/.test(b.dataset.act))))return;const a=b.dataset.act,v=b.dataset.v,D=dailyInit();
  if(a==='litask'){const t=D.t[+v];if(t&&!t.done&&taskProg(t)>=t.n){t.done=1;liMsg='獲得 '+(t.rw==='s'?giveRw('s',1):giveRw('g',taskGold()));sfx('level')}}
  else if(a==='liall'){if(!D.all&&D.t.every(t=>t.done)){D.all=1;liMsg='獲得 '+giveRw('l',1);sfx('level')}}
  else if(a==='lilogin'){const today=twDay();if(D.last!==today){D.streak=D.last===twDay(-1)?D.streak+1:1;D.last=today;const r=LOGIN7[(D.streak-1)%7];let t=[giveRw(r[0],r[0]==='g'?Math.round(r[1]*(1+pl.lv/25)):r[1])];if(r.length>2)t.push(giveRw(r[2],r[3]));liMsg='第 '+D.streak+' 天登入獎勵：'+t.join('、');sfx('level');burst(pl.x,pl.y-20,['#ffd040','#ff8ab0','#7ad0ff'],24,90)}}
  else if(a==='liuse')useScroll(v,1);else if(a==='liuseall')useScroll(v,STA.scr[v]||0);else return;cloudSave();renderMenu()});


/* --- 鐵匠 阿鋼：裝備強化（+1～+5）與詞條 --- */
STA.enh=STA.enh||{};
function enhE(id){try{return STA.enh&&STA.enh[id]||null}catch(e){return null}}function enhLv(id){const e=enhE(id);return e&&e.lv||0}function enhAf(id){const e=enhE(id);return e&&e.af||null}function enhAf2(id){const e=enhE(id);return e&&e.af2&&isMax(id)?e.af2:null}/* 第二詞條：+5 且 5 星（MAX）才有 */
function isMax(id){return enhLv(id)>=5&&eqSt(id)>=5}
function afTxt(id,sep){const a=enhAf(id),b=enhAf2(id);return[a,b].filter(Boolean).map(k=>'✦ '+AFX[k]).join(sep||'　')}
/* 裝備星數：用重複取得的同件裝備升星（1/2/3/4/5 件），每星能力 +8% */
const EQ_STAR_NEED=[1,2,3,4,5];function eqSt(id){return STA.eqst&&STA.eqst[id]||0}
/* 重複取得的裝備是獨立的一件（編號「原本id#數字」），可以分別裝備、強化、升星；ITEMS 用不可列舉的別名指到同一筆資料 */
const baseId=id=>String(id).split('#')[0];
function itemAlias(id){if(!id||ITEMS[id])return;const b=baseId(id);if(b!==id&&ITEMS[b])Object.defineProperty(ITEMS,id,{value:ITEMS[b],enumerable:false,configurable:true})}
function newCopy(b){const own=new Set(allMyItems());let id;do{STA.eqn=(STA.eqn||1)+1;id=b+'#'+STA.eqn}while(own.has(id)||pl.bag.includes(id));itemAlias(id);return id}
function eqMigrate(){for(const e of aeqArr())for(const k in e)itemAlias(e[k]);const D=STA.eqdup||{};for(const b in D)for(let i=0;i<D[b];i++)if(ITEMS[b])pl.bag.push(newCopy(b));delete STA.eqdup}
const eqUsedBy=id=>Object.values(pl.eq).includes(id)?'主角':allyUsing(id)>=0?((ALLY_DEF[pl.party[allyUsing(id)]]||{}).name||'隊友'):'';
function itemStat(id,k){const it=ITEMS[id];if(!it||!it[k])return 0;return Math.round(it[k]*(1+.15*enhLv(id))*(1+.08*eqSt(id)))}
const AFX={gold:'金幣獲取量 +50%',dbl:'一般攻擊變成兩連發',chain:'一般攻擊附帶連鎖閃電，額外電擊 2 名敵人',dodge:'10% 機率閃避攻擊',exp:'經驗值獲取量 +30%',leech:'造成傷害時吸血 5%',crit:'暴擊率 +15%（暴擊傷害 ×2）',cdr:'技能與必殺冷卻 -20%',
  ultmp:'必殺技耗魔 -30%',spd:'移動速度 +12%',tough:'受到的傷害 -10%',killheal:'擊殺魔物回復 3% 生命',mat:'素材掉落率 +30%',mpreg:'魔力自然回復 ×2',team:'隊友造成的傷害 +15%',
  /* v15.2 新詞條 */aspd:'攻擊速度 +25%（一般攻擊更快）',split:'分裂攻擊：一般攻擊額外射出 2 發扇形子彈（各 50% 傷害）',pierce:'一般攻擊穿透：子彈可以再穿過 1 名敵人',bossdmg:'對魔王的傷害 +20%'};
function AF(k){let n=0;for(const id of Object.values(pl.eq))if(id){if(enhAf(id)===k)n++;if(enhAf2(id)===k)n++}return n}
const ENH_REQ=[null,{mats:Object.values(BOSSMAT).slice(0,9),g:1e4,nm:'第一章魔王素材（1～9 層）'},{mats:Object.values(BOSSMAT2).slice(0,9),g:2e4,nm:'第二章魔王素材（1～9 層）'},{mats:Object.values(BOSSMAT3).slice(0,9),g:3e4,nm:'第三章魔王素材（1～9 層）'},{mats:Object.values(BOSSMAT4).slice(0,9),g:4e4,nm:'第四章魔王素材（1～9 層）'},{mats:[BOSSMAT[10],BOSSMAT2[10],BOSSMAT3[10],BOSSMAT4[10]],g:5e4,nm:'四大魔王素材（任一章第 10 層）'}];
const AFX_COST=1e4,ENH_COL=['','#ffffff','#5cff7a','#4aa8ff','#c060ff','#ffc840'];
function reqMat(req){let best=null,bc=0;for(const m of req.mats){const c=pl.mats[m]||0;if(c>bc){bc=c;best=m}}return[best,bc]}
function itemTag(id,short){const it=ITEMS[id];if(!it)return '';const cp=String(id).includes('#')?`<small class="cpy">#${String(id).split('#')[1]}</small>`:'';const lv=enhLv(id);const st=eqSt(id);if(lv>=5&&st>=5)return `<span class="itg emax">${itemIco(id)}<b>${it.name} <em>MAX</em>${cp}</b></span>`;return `<span class="itg e${lv}">${itemIco(id)}<b>${it.name}${lv?` <em>+${lv}</em>`:''}${st?` <i class="eqs">${'★'.repeat(st)}</i>`:''}${cp}</b></span>`}
function allMyItems(){const S=new Set(pl.bag);for(const id of Object.values(pl.eq))if(id)S.add(id);if(typeof allyEqAll==='function')for(const id of allyEqAll())S.add(id);return[...S].filter(id=>ITEMS[id])}
let smSel=null,smMsg='';
let smMat=[];
function rSmith(){const L=allMyItems().sort((a,b)=>enhLv(b)-enhLv(a)||itemVal(b)-itemVal(a));if(!smSel||!L.includes(smSel))smSel=L[0]||null;
  const list=`<div class="smlist">`+(L.length?L.map(id=>`<button class="smi${id===smSel?' on':''}" data-act="smsel" data-v="${id}">${itemTag(id)}<span class="smtg">${enhAf(id)?'<i>詞</i>':''}${enhAf2(id)?'<i>詞</i>':''}${Object.values(pl.eq).includes(id)?'<u>裝備中</u>':allyUsing(id)>=0?`<u class="al">${ALLY_DEF[pl.party[allyUsing(id)]]?.name||'隊友'}</u>`:''}</span></button>`).join(''):'<p class="hint2">還沒有任何裝備</p>')+`</div>`;
  if(!smSel)return `<div class="smwrap">${list}<div class="smd"><p class="lead">把裝備交給我，我能讓它變得更強！</p></div></div>`;
  const it=ITEMS[smSel],lv=enhLv(smSel),nx=lv+1,req=ENH_REQ[nx],stats=['atk','def','str','vit','int','agi','mp'].filter(k=>it[k]).map(k=>{const cur=itemStat(smSel,k),nv=Math.round(it[k]*(1+.15*nx)*(1+.08*eqSt(smSel)));return `<span>${STN2[k]||k} ${cur}${nx<=5?` → <b>${nv}</b>`:''}</span>`}).join('');
  let enh='';if(nx>5)enh='<p class="smok">已強化到最高 +5！</p>';else{const[m,c]=reqMat(req),okM=c>0,okG=pl.gold>=req.g;enh=`<div class="smreq"><div class="${okM?'ok':'no'}">📦 ${req.nm}<small>${okM?`將使用：${matN(m)}（持有 ${c}）`:'持有 0'}</small></div><div class="${okG?'ok':'no'}">💰 ${req.g.toLocaleString()} G<small>持有 ${pl.gold.toLocaleString()} G</small></div></div><button class="smbtn" data-act="smenh" ${okM&&okG?'':'disabled'}>強化到 +${nx}</button>`}
  const af=enhAf(smSel);
  return `<div class="smwrap">${list}<div class="smd"><div class="smh">${itemTag(smSel)}<small>${{weapon:'武器',armor:'防具',acc:'飾品'}[it.slot]}</small></div><div class="smst">${stats}</div>${enh}
    ${(()=>{const st=eqSt(smSel),need=EQ_STAR_NEED[st],C=L.filter(x=>x!==smSel&&baseId(x)===baseId(smSel));smMat=smMat.filter(x=>C.includes(x));return `<div class="smaf smstar"><b>升星 <span class="eqs">${'★'.repeat(st)}${'☆'.repeat(5-st)}</span></b><p>${st>=5?'已經 5 星，能力 +40%！':`目前能力 +${st*8}%，升星後 +${(st+1)*8}%`}</p>${st<5?`<small>選 ${need} 件相同的裝備當材料（材料會消失，強化與星數不會轉移）：</small><div class="smmats">${C.length?C.map(x=>{const u=eqUsedBy(x),on=smMat.includes(x);return `<button class="smm${on?' on':''}" data-act="smmat" data-v="${x}" ${u?'disabled':''}>${itemTag(x)}${u?`<u>${u}使用中</u>`:on?'<em>✔ 材料</em>':''}</button>`}).join(''):'<small>還沒有第二件，打倒魔王再拿到同一件就能升星</small>'}</div><button class="smbtn sub" data-act="smstar" ${smMat.length===need?'':'disabled'}>升到 ${st+1} 星（已選 ${smMat.length} / ${need}）</button>`:''}</div>`})()}
    <div class="smaf"><b>詞條</b><p>${af?`✦ ${AFX[af]}`:'尚未打造詞條'}</p><small>重新打造會覆蓋原本的詞條。詞條只在主角裝備時生效。</small><button class="smbtn sub" data-act="smafx" ${pl.gold>=AFX_COST?'':'disabled'}>${af?'重新打造':'打造詞條'}（${AFX_COST.toLocaleString()} G）</button></div>
     ${(()=>{const mx=isMax(smSel),a2=enhAf2(smSel);return `<div class="smaf smaf2${mx?'':' off'}"><b>第二詞條 <span class="mxTag">MAX 限定</span></b><p>${!mx?'裝備強化到 +5 並升到 5 星（MAX）後解鎖':a2?`✦ ${AFX[a2]}`:'尚未打造第二詞條'}</p><small>${mx?'第二詞條不會和第一個詞條重複，兩個詞條同時生效。':'MAX 裝備可以多擁有一個詞條。'}</small>${mx?`<button class="smbtn sub" data-act="smafx2" ${pl.gold>=AFX_COST*2&&af?'':'disabled'}>${a2?'重新打造':'打造第二詞條'}（${(AFX_COST*2).toLocaleString()} G）</button>${af?'':'<small>要先打造第一個詞條</small>'}`:''}</div>`})()}
    ${smMsg?`<p class="smmsg">${smMsg}</p>`:''}</div></div>`}
const STN2={atk:'攻擊',def:'防禦',str:'力量',vit:'體力',int:'智力',agi:'敏捷',mp:'魔力'};
MENUS.smith={title:'鐵匠鋪',tabs:['強化與詞條'],r:[rSmith]};
function openSmith(){smMsg='';openMenu('smith')}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='smith')return;const a=b.dataset.act;
  if(a==='smsel'){smSel=b.dataset.v;smMsg='';smMat=[]}
  else if(a==='smmat'){const v=b.dataset.v;smMat.includes(v)?smMat.splice(smMat.indexOf(v),1):smMat.push(v);const need=EQ_STAR_NEED[eqSt(smSel)]||0;if(smMat.length>need)smMat.shift()}
  else if(a==='smstar'){const st=eqSt(smSel),need=EQ_STAR_NEED[st];if(st>=5||smMat.length!==need||smMat.some(x=>eqUsedBy(x)||baseId(x)!==baseId(smSel)||x===smSel))return;for(const x of smMat){const i=pl.bag.indexOf(x);if(i>=0)pl.bag.splice(i,1);if(STA.enh)delete STA.enh[x];if(STA.eqst)delete STA.eqst[x]}smMat=[];(STA.eqst=STA.eqst||{})[smSel]=st+1;recalc(false);if(typeof syncParty==='function')syncParty();smMsg=`★ ${ITEMS[smSel].name} 升到 ${st+1} 星！能力 +${(st+1)*8}%`;sfx('level');burst(pl.x,pl.y-20,['#ffd040','#ffffff'],30,110);fxPillar(pl.x,pl.y,'#ffd040',1.2)}
  else if(a==='smenh'){const lv=enhLv(smSel),nx=lv+1,req=ENH_REQ[nx];if(!req)return;const[m,c]=reqMat(req);if(c<=0||pl.gold<req.g)return;pl.gold-=req.g;pl.mats[m]--;if(!pl.mats[m])delete pl.mats[m];(STA.enh=STA.enh||{})[smSel]=Object.assign(STA.enh[smSel]||{},{lv:nx});STA.enhN=(STA.enhN||0)+1;recalc(false);if(typeof syncParty==='function')syncParty();smMsg=`✦ ${ITEMS[smSel].name} 強化成功！現在是 +${nx}`;sfx('level');burst(pl.x,pl.y-20,[ENH_COL[nx],'#ffffff'],30,110);fxPillar(pl.x,pl.y,ENH_COL[nx],1.2)}
  else if(a==='smafx'){if(pl.gold<AFX_COST)return;pl.gold-=AFX_COST;const cur=enhAf(smSel),keys=Object.keys(AFX).filter(k=>k!==cur&&k!==enhAf2(smSel)),k=keys[Math.random()*keys.length|0];(STA.enh=STA.enh||{})[smSel]=Object.assign(STA.enh[smSel]||{lv:0},{af:k});STA.afxN=(STA.afxN||0)+1;recalc(false);smMsg=`✦ 打造出詞條：${AFX[k]}`;sfx('level')}
  else if(a==='smafx2'){if(!smSel||!isMax(smSel)||!enhAf(smSel)||pl.gold<AFX_COST*2)return;pl.gold-=AFX_COST*2;const a1=enhAf(smSel),cur=enhAf2(smSel),keys=Object.keys(AFX).filter(k=>k!==a1&&k!==cur),k=keys[Math.random()*keys.length|0];STA.enh[smSel].af2=k;STA.afxN=(STA.afxN||0)+1;recalc(false);smMsg=`✦✦ 打造出第二詞條：${AFX[k]}`;sfx('level');burst(pl.x,pl.y-20,['#ff70d0','#70d0ff','#ffe070','#ffffff'],30,110)}
  else return;cloudSave();renderMenu()});
/* 連鎖閃電與雙擊 */
function chainLightning(src){let from=src;const hit=new Set([src]);for(let n=0;n<2;n++){let best=null,bd=110;for(const s of slimes){if(s.hp<=0||hit.has(s))continue;const d=Math.hypot(s.x-from.x,s.y-from.y);if(d<bd){bd=d;best=s}}if(!best)break;hit.add(best);
  FX.push({k:'bolt',x:from.x,y:from.y-14,x2:best.x,y2:best.y-14,dur:.28,t:0,col:'#9ad8ff'});hitSlime(best,.5,from.x,from.y,'#9ad8ff');from=best}}


/* --- 服飾店 阿繡：紙娃娃（帽子／上衣／褲子 各 30 種） --- */
const WPAL=[['紅','#4a0c18','#b02838','#f06a78'],['藍','#0c2452','#2a5ab0','#78b0f4'],['綠','#0e3a1a','#2a8a3a','#82dc82'],['黃','#5a3c06','#d0a020','#ffe680'],['紫','#341050','#7a3ab0','#cc98f4'],['黑','#101014','#2e2e36','#62626e'],
  ['白','#7a7a84','#cfd0d8','#ffffff'],['粉','#7a2848','#e070a0','#ffc4dc'],['橘','#5e2406','#d06020','#ffa868'],['青','#08403f','#20a0a0','#88f0e8'],['棕','#34200e','#7a5030','#bc9068'],['卡其','#4e4628','#a09060','#dccc9c']];
const W_ACC=['#ffffff','#ffe070','#1a1a22','#ff6a8a','#7ae0ff','#c8ff70'];
const WPAT=[['素色',()=>0],['橫條紋',(x,y)=>(y>>1)%2],['直條紋',(x,y)=>(x>>1)%2],['格紋',(x,y)=>((x>>1)+(y>>1))%2],['圓點',(x,y)=>(x%4===1&&y%4===1)||(x%4===3&&y%4===3)?1:0],
  ['星星',(x,y)=>{const a=x%7,b=y%7;return(a===3&&b>=2&&b<=4)||(b===3&&a>=2&&a<=4)?1:0}],['漸層',(x,y)=>-1],['雙色',(x,y,c)=>x<c?1:0],['迷彩',(x,y)=>{const h=Math.sin((x>>1)*12.99+(y>>1)*78.23)*43758.5;return h-Math.floor(h)>.62?1:0}],['菱格',(x,y)=>((x+y)%6===0||(x-y+60)%6===0)?1:0]];
const HATS=[['棒球帽'],['毛線帽'],['巫師帽'],['王冠'],['草帽'],['高禮帽'],['頭巾'],['貝雷帽'],['貓耳髮箍'],['廚師帽'],['兔耳髮箍'],['維京角盔'],['花冠'],['聖誕帽'],['天使光環']];
const HATPAL=[[0,1],[7,9],[4,5],[3,6],[11,3],[5,0],[0,1],[0,4],[5,7],[6,6],[6,7],[10,5],[7,3],[0,2],[3,6]];
const WDR={h:[],t:[],p:[]};
HATS.forEach(([n],i)=>HATPAL[i].forEach((pi,v)=>{let P=WPAL[pi];if(i===9&&v)P=WPAL[7];if(i===14&&v)P=['銀','#8a8a90','#d8dce8','#ffffff'];WDR.h.push({k:i,n:(i===14&&!v?'金':P[0])+'色'+n,P,a:W_ACC[(i+v*3)%W_ACC.length]})}));
for(let i=0;i<30;i++){const pt=Math.floor(i/3),P=WPAL[(i*5+pt)%12],a=W_ACC[(i*7+1)%W_ACC.length];WDR.t.push({k:pt,n:P[0]+'色'+WPAT[pt][0]+'上衣',P,a})}
for(let i=0;i<30;i++){const pt=Math.floor(i/3),P=WPAL[(i*7+pt*3+2)%12],a=W_ACC[(i*5+2)%W_ACC.length];WDR.p.push({k:pt,n:P[0]+'色'+WPAT[pt][0]+'褲',P,a})}
const WPRICE=5000,HPAD=18;
const wHx=h=>parseInt(h.slice(1),16),wRgb=h=>[wHx(h)>>16&255,wHx(h)>>8&255,wHx(h)&255];
function wLerp(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function wRecolor(g,w,h,oy,dir,top,pan){if(!top&&!pan)return;const D=g.getImageData(0,oy,w,h),d=D.data,cx=w/2;
  const mk=it=>it&&{d:wRgb(it.P[1]),m:wRgb(it.P[2]),l:wRgb(it.P[3]),a:wRgb(it.a),f:WPAT[it.k][1]};const T=mk(top),Pn=mk(pan);
  for(let y=17;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,r=d[i],gg=d[i+1],b=d[i+2];if(d[i+3]<100)continue;const L=r*.3+gg*.59+b*.11;let shirt=false;if(!(b>=r-3&&L>26&&L<160)){const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);if(dir==='down'&&T&&y>=20&&y<=31&&x>=8&&x<=20&&(mx-mn)/(mx+1)<.42&&L>60)shirt=true;else continue}
    const S=shirt?T:y<35?T:Pn;if(!S)continue;let t=shirt?Math.max(0,Math.min(1,(L-40)/150)):Math.max(0,Math.min(1,(L-34)/80)),c=t<.5?wLerp(S.d,S.m,t*2):wLerp(S.m,S.l,(t-.5)*2);const pv=S.f(x,y,cx);
    if(pv===-1)c=wLerp(c,wLerp(S.a,c,.4),Math.max(0,Math.min(1,(y-17)/(y<35?18:10)))*.75);else if(pv)c=wLerp(c,S.a,t<.25?.45:.8);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}
  g.putImageData(D,0,oy)}
function hatRects(k,c,T,f,dir){const R=[],r=(x,y,w,h,col)=>R.push([x,y,w,h,col]),tri=(x,y,hh,flip,col)=>{for(let j=0;j<hh;j++)r(flip?x-j:x,y+j,j+1,1,col)};let noOut=0;
  switch(k){
  case 0:r(c-9,T-1,18,3,'m');r(c-10,T+2,20,4,'m');r(c-6,T,6,1,'l');r(c-1,T-2,2,1,'a');if(dir==='down')r(c-10,T+6,20,2,'a');else if(dir!=='up')r(f>0?c+5:c-15,T+5,10,2,'a');break;
  case 1:r(c-8,T-3,16,3,'m');r(c-10,T,20,5,'m');r(c-11,T+5,22,3,'a');r(c-6,T,1,4,'l');r(c,T-2,1,6,'l');r(c+5,T,1,4,'l');r(c-2,T-7,4,4,'l');break;
  case 2:r(c-14,T+4,28,2,'m');r(c-8,T,16,4,'m');r(c-6,T-4,12,4,'m');r(c-4,T-8,8,4,'m');r(c-2,T-12,5,4,'m');r(c+(f||1),T-15,3,3,'m');r(c-8,T+2,16,2,'a');r(c-1,T-5,2,2,'a');r(c-5,T-3,1,5,'l');break;
  case 3:r(c-8,T,16,4,'m');r(c-8,T-3,3,3,'m');r(c-2,T-4,4,4,'m');r(c+5,T-3,3,3,'m');r(c-7,T,14,1,'l');r(c-1,T+1,2,2,'a');if(dir!=='up'){r(c-6,T+1,2,2,'a');r(c+4,T+1,2,2,'a')}break;
  case 4:r(c-16,T+4,32,3,'m');r(c-8,T-3,16,7,'m');r(c-8,T+2,16,2,'a');r(c-6,T-2,8,1,'l');r(c-16,T+6,32,1,'d');break;
  case 5:r(c-7,T-10,14,12,'m');r(c-7,T-1,14,3,'a');r(c-11,T+2,22,2,'m');r(c-5,T-9,2,8,'l');break;
  case 6:r(c-9,T-1,18,2,'m');r(c-11,T+1,22,5,'m');for(const[a,b]of[[-7,2],[-2,4],[4,2],[8,4],[-9,4],[1,1]])r(c+a,T+b,1,1,'l');if(dir==='up')r(c-2,T+6,4,4,'a');else if(dir!=='down')r(f>0?c-14:c+10,T+2,4,5,'a');break;
  case 7:r(c-10,T-2,20,3,'m');r(c-12+(f>0?1:0),T+1,23,3,'m');r(c-1,T-4,2,2,'d');r(c-8,T-1,8,1,'l');break;
  case 8:r(c-11,T+3,22,1,'d');tri(c-9,T-4,6,0,'m');tri(c+8,T-4,6,1,'m');tri(c-8,T-2,3,0,'a');tri(c+7,T-2,3,1,'a');break;
  case 9:r(c-9,T-3,18,6,'m');r(c-10,T-9,7,7,'m');r(c-4,T-11,8,8,'m');r(c+3,T-9,7,7,'m');r(c-7,T-8,3,2,'l');r(c-2,T-10,4,2,'l');r(c-9,T+2,18,1,'d');break;
  case 10:r(c-11,T+2,22,2,'m');r(c-7,T-12,4,14,'m');r(c+3,T-12,4,14,'m');r(c-6,T-10,2,10,'a');r(c+4,T-10,2,10,'a');break;
  case 11:r(c-10,T-2,20,8,'m');r(c-11,T+5,22,2,'a');r(c-7,T-1,5,1,'l');r(c-15,T-1,4,4,'l');r(c-16,T-5,2,4,'l');r(c+11,T-1,4,4,'l');r(c+14,T-5,2,4,'l');if(dir==='down')r(c-1,T+7,2,3,'a');break;
  case 12:r(c-11,T+3,22,2,'d');for(const k2 of[-9,-4,1,6])if(dir!=='up'||k2%2){r(c+k2,T+1,4,3,'m');r(c+k2+1,T+2,2,1,'a')}break;
  case 13:r(c-9,T-1,18,4,'m');r(c-7,T-4,14,3,'m');r(c-4,T-6,9,2,'m');r(c+1,T-8,7,2,'m');r(c+6,T-7,3,3,'m');r(c-11,T+3,22,3,'a');r(c+7,T-6,4,4,'a');break;
  case 14:noOut=1;r(c-7,T-7,14,1,'l');r(c-9,T-6,2,1,'l');r(c+7,T-6,2,1,'l');r(c-7,T-5,14,1,'m');break}
  return[R,noOut]}
function wDrawHat(g,it,c,T,f,dir){const[R,no]=hatRects(it.k,Math.round(c),T,f,dir);const P={d:it.P[1],m:it.P[2],l:it.P[3],a:it.a};
  if(!no){g.fillStyle='#1a1210';for(const[x,y,w,h]of R)g.fillRect(x-1,y-1,w+2,h+2)}else{g.save();g.shadowColor=P.l;g.shadowBlur=4}
  for(const[x,y,w,h,col]of R){g.fillStyle=P[col];g.fillRect(x,y,w,h)}if(no)g.restore()}
function wHead(cvs,oy){const g=cvs.getContext('2d'),w=cvs.width,D=g.getImageData(0,oy,w,Math.min(14,cvs.height-oy)).data;let top=null,mn=w,mx=0;
  for(let y=0;y<14;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>100){if(top===null)top=y;if(y>=top&&y<=top+8){mn=Math.min(mn,x);mx=Math.max(mx,x)}}return{top:top||0,c:(mn+mx)/2}}
const OUTC=new Map();
function myOutfit(){const W=STA.wd||{};return[W.h??-1,W.t??-1,W.p??-1].join('.')}
function wParts(code){const[hi,ti,pi]=String(code).split('.').map(Number);return[WDR.h[hi],WDR.t[ti],WDR.p[pi]]}
function wMk(src,dir,H,Tp,Pn){const c=cv(src.width,src.height+HPAD),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(src,0,HPAD);wRecolor(g,src.width,src.height,HPAD,dir,Tp,Pn);if(H){const hi2=wHead(c,HPAD);wDrawHat(g,H,hi2.c,HPAD+hi2.top,dir==='left'?-1:dir==='right'?1:0,dir)}return c}
const W_FR=new Map();
function outfitFrame(code,dir){const key=code+'|'+dir;if(W_FR.has(key))return W_FR.get(key);if(!DEFAULT_HERO)return null;const src=DEFAULT_HERO.dirs[dir][0];let c;if(!code||code==='-1.-1.-1'){c=cv(src.width,src.height+HPAD);c.getContext('2d').drawImage(src,0,HPAD)}else if(OUTC.has(code))c=OUTC.get(code).dirs[dir][0];else{const[H,Tp,Pn]=wParts(code);c=wMk(src,dir,H,Tp,Pn)}if(W_FR.size>600)W_FR.clear();W_FR.set(key,c);return c}
function outfitC(code){if(!DEFAULT_HERO||!code||code==='-1.-1.-1')return DEFAULT_HERO;if(OUTC.has(code))return OUTC.get(code);const[hi,ti,pi]=code.split('.').map(Number),H=WDR.h[hi],Tp=WDR.t[ti],Pn=WDR.p[pi];
  const B=DEFAULT_HERO,mk=(src,dir)=>wMk(src,dir,H,Tp,Pn);
  const dirs={};for(const d of['down','left','right','up'])dirs[d]=B.dirs[d].map(fr=>mk(fr,d));
  const C=Object.assign({},B,{dirs});if(B.atk){C.atk=mk(B.atk,'right')}if(OUTC.size>48)OUTC.delete(OUTC.keys().next().value);OUTC.set(code,C);return C}
function applyOutfit(){if(!DEFAULT_HERO)return;if(!pl.custom||pl.custom===DEFAULT_HERO||pl.custom.isOutfit){const C=outfitC(myOutfit());if(C!==DEFAULT_HERO)C.isOutfit=1;pl.custom=C}}
heroReady.then(()=>setTimeout(applyOutfit,50));
/* 商店 UI */
const W_PV=new Map();let wdTry=null,wdMsg='';const WK=['h','t','p'],WKN=['帽子','上衣','褲子'];
const W_THUMB=new Map();
function wThumb(k,i){const key=k+i;if(W_THUMB.has(key))return W_THUMB.get(key);const code=k==='h'?i+'.-1.-1':k==='t'?'-1.'+i+'.-1':'-1.-1.'+i,im=outfitFrame(code,k==='t'?'up':'down');if(!im)return '';[y0,y1]=k==='h'?[0,36]:k==='t'?[34,56]:[50,64],c=cv(im.width*2,(y1-y0)*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,y0,im.width,y1-y0,0,0,c.width,c.height);const u=c.toDataURL();W_THUMB.set(key,u);return u}
function codeWith(k,i){const a=myOutfit().split('.');a[WK.indexOf(k)]=i;return a.join('.')}
function wdPrev(btns){const tryC=wdTry||myOutfit();return `<div class="wdpv"><div class="wdfig">${['down','left','right','up'].map(d=>{const key=tryC+'|'+d;let u=W_PV.get(key);if(!u){const im=outfitFrame(tryC,d);if(!im)return '';const c=cv(im.width*2,im.height*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,c.width,c.height);u=c.toDataURL();if(W_PV.size>200)W_PV.clear();W_PV.set(key,u)}return `<img src="${u}" alt="">`}).join('')}</div>${wdMsg?`<p class="wdmsg">${wdMsg}</p>`:'<p class="wdmsg dim">點選衣服可以先試穿喔～</p>'}<div class="svrow">${btns}</div></div>`}
/* 衣櫃：買過的服飾（以及未來活動送的特殊服飾）都在這裡換穿 */
function wdGrant(id){STA.wd=STA.wd||{};STA.wd.own=STA.wd.own||[];if(!STA.wd.own.includes(id))STA.wd.own.push(id)}
function rWardrobe(){STA.wd=STA.wd||{};const own=STA.wd.own||[],tryC=wdTry||myOutfit();
  const sec=WK.map((k,ki)=>{const L=own.filter(id=>id[0]===k&&WDR[k]&&WDR[k][+id.slice(1)]).map(id=>+id.slice(1)).sort((a,b)=>a-b),cur=STA.wd[k]??-1;
    return `<div class="wdsec"><div class="wdsh"><b>${WKN[ki]}</b><small>${L.length} 件</small><button data-act="wdoff" data-v="${k}" ${cur>=0?'':'disabled'}>脫下</button></div>${L.length?`<div class="wdgrid">${L.map(i=>{const it=WDR[k][i],on=cur===i,tc=codeWith(k,i);return `<div class="wdi${on?' on':''}${tryC===tc?' try':''}"><button class="wdth" data-act="wdtry" data-v="${k}.${i}"><img src="${wThumb(k,i)}" alt=""></button><small>${it.ev?'<i class="wdev">活動</i>':''}${it.n}</small>${on?'<button disabled>穿著中</button>':`<button data-act="wdwear" data-v="${k}.${i}">穿上</button>`}</div>`}).join('')}</div>`:`<p class="hint2">還沒有${WKN[ki]}，可以到前面的分頁購買</p>`}</div>`}).join('');
  const evN=own.filter(id=>{const k=id[0],it=WDR[k]&&WDR[k][+id.slice(1)];return it&&it.ev}).length;
  return `<div class="wdwrap"><div class="wdrobe">${sec}<p class="wdnote">✨ ${evN?`已收藏 ${evN} 件活動服飾`:'未來活動的特殊服飾也會放進衣櫃'}</p></div>${wdPrev('<button data-act="wdreset">取消試穿</button>')}</div>`}
function rWdShop(k){return()=>{STA.wd=STA.wd||{};const own=STA.wd.own||[],cur=STA.wd[k]??-1,tryC=wdTry||myOutfit();
  const prev=`<div class="wdpv"><div class="wdfig">${['down','left','right','up'].map(d=>{const key=tryC+'|'+d;let u=W_PV.get(key);if(!u){const im=outfitFrame(tryC,d);if(!im)return '';const c=cv(im.width*2,im.height*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,c.width,c.height);u=c.toDataURL();if(W_PV.size>200)W_PV.clear();W_PV.set(key,u)}return `<img src="${u}" alt="">`}).join('')}</div>${wdMsg?`<p class="wdmsg">${wdMsg}</p>`:'<p class="wdmsg dim">點選衣服可以先試穿喔～</p>'}<div class="svrow"><button data-act="wdoff" data-v="${k}" ${cur>=0?'':'disabled'}>脫下${WKN[WK.indexOf(k)]}</button><button data-act="wdreset">取消試穿</button></div></div>`;
  const grid=`<div class="wdgrid">`+WDR[k].map((it,i)=>{if(it.ev)return '';const id=k+i,has=own.includes(id),on=cur===i,tc=codeWith(k,i);return `<div class="wdi${on?' on':''}${tryC===tc?' try':''}"><button class="wdth" data-act="wdtry" data-v="${k}.${i}"><img src="${wThumb(k,i)}" alt=""></button><small>${it.n}</small>${on?'<button disabled>穿著中</button>':has?`<button data-act="wdwear" data-v="${k}.${i}">穿上</button>`:`<button data-act="wdbuy" data-v="${k}.${i}" ${pl.gold>=WPRICE?'':'disabled'}>💰5,000</button>`}</div>`}).join('')+`</div>`;
  return `<div class="wdwrap">${grid}${prev}</div>`}}
MENUS.tailor={title:'服飾店',tabs:[...WKN,'衣櫃'],r:[...WK.map(rWdShop),rWardrobe]};
function openTailor(){wdTry=null;wdMsg='';openMenu('tailor')}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='tailor')return;const a=b.dataset.act;STA.wd=STA.wd||{};STA.wd.own=STA.wd.own||[];const[k,i]=(b.dataset.v||'').split('.');const n=+i;
  if(a==='wdtry'){wdTry=codeWith(k,n);wdMsg=`試穿：${WDR[k][n].n}`}
  else if(a==='wdbuy'){if(pl.gold<WPRICE)return;pl.gold-=WPRICE;STA.wd.own.push(k+n);STA.wd[k]=n;wdTry=null;applyOutfit();wdMsg=`買下並穿上「${WDR[k][n].n}」！`;sfx('level');cloudSave()}
  else if(a==='wdwear'){STA.wd[k]=n;wdTry=null;applyOutfit();wdMsg=`換上「${WDR[k][n].n}」`;sfx('ui');cloudSave()}
  else if(a==='wdoff'){STA.wd[k]=-1;wdTry=null;applyOutfit();wdMsg='已脫下';sfx('ui');cloudSave()}
  else if(a==='wdreset'){wdTry=null;wdMsg=''}else return;renderMenu()});


