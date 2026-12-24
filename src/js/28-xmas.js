/* ===== 聖誕活動（每年 12/1 ～ 12/31，台灣時間） =====
   聖誕少女 諾艾兒：站在噴水池前。分頁一「聖誕問答」10 題，全對一次可領 100 根拐杖糖（答錯可以重來）；
   分頁二「拐杖糖兌換」：聖誕老人帽／外套／褲子（放進服飾店的衣櫃）、聖誕麋鹿寵物，每樣一次。
   活動期間打倒任何魔物 70% 掉 1 根拐杖糖。
   村莊裝飾（下雪、聖誕樹、禮物、拐杖糖）：活動期間自動出現；管理員可在阿瓈「活動設定」關掉（存在 evcfg/xmasDeco）。
   存檔：STA.xm={y:年份,candy,quiz:完成,got:{h,t,p,deer}}，跨年自動歸零。
   注意：聖誕服飾是接在 WDR 最後面的「活動服飾」，之後新增商店服飾要加在它們後面以外的地方會改到編號，請不要插在前面。 */
let XM_FORCE=null,EVCFG={};
const twNow=()=>new Date(Date.now()+8*3600e3);
const xmActive=()=>XM_FORCE!==null?XM_FORCE:twNow().getUTCMonth()===11;
const xmDecoOn=()=>xmActive()&&EVCFG.xmasDeco!==false;
function XST(){const y=twNow().getUTCFullYear();let X=STA.xm;if(!X||X.y!==y)X=STA.xm={y,candy:0,quiz:0,got:{}};X.got=X.got||{};return X}

/* --- 聖誕服飾（活動限定：不在商店賣，只放衣櫃）與麋鹿寵物 --- */
WPAT.push(['聖誕',(x,y,cx)=>(Math.abs(x-cx)<=1&&y>=21)||y>=32?1:0]);const XM_PAT=WPAT.length-1;
WPAT.push(['聖誕褲',(x,y)=>y>=42?1:0]);const XM_PATP=WPAT.length-1;
const XM_RED=['紅','#6a0c10','#d0262a','#ff7070'];
const XM_OUT={h:'h'+WDR.h.length,t:'t'+WDR.t.length,p:'p'+WDR.p.length};
WDR.h.push({k:13,n:'聖誕老人帽',P:XM_RED,a:'#ffffff',ev:1});
WDR.t.push({k:XM_PAT,n:'聖誕老人外套',P:XM_RED,a:'#fff6ec',ev:1});
WDR.p.push({k:XM_PATP,n:'聖誕老人褲',P:XM_RED,a:'#fff6ec',ev:1});
PET_DEF.deer={n:'聖誕麋鹿',ch:'ev',ty:'deer',ev:1,p:['#a0683a','#5a3518','#fff0d8']};PET_IDS.push('deer');PET_ANCH.deer=[9,-1,7,8];
const XM_SHOP=[{id:'h',n:'聖誕老人帽',c:300},{id:'t',n:'聖誕老人外套',c:400},{id:'p',n:'聖誕老人褲',c:300},{id:'deer',n:'聖誕麋鹿（寵物）',c:600}];
const XM_QUIZ_REWARD=100;
/* v15.2：四樣都兌換完後，多的拐杖糖可以無限換祝福卷軸 */const XM_SCR=[{k:'s',n:'祝福卷軸（小）',c:50},{k:'l',n:'祝福卷軸（大）',c:200}];const xmAllGot=X=>XM_SHOP.every(it=>X.got[it.id]);

/* --- 問答（10 題，選項每次重新洗牌） --- */
const XM_Q=[
 ['聖誕節是每年的哪一天？','12 月 25 日',['12 月 24 日','1 月 1 日','12 月 31 日']],
 ['平安夜是哪一天？','12 月 24 日',['12 月 25 日','12 月 26 日','11 月 30 日']],
 ['聖誕老人送禮物時搭乘什麼？','麋鹿拉的雪橇',['熱氣球','南瓜馬車','魔法掃帚']],
 ['傳說中聖誕老人住在哪裡？','北極',['南極','月球','沙漠']],
 ['麋鹿魯道夫最有名的特徵是什麼？','發光的紅鼻子',['金色的角','會說話','藍色的毛']],
 ['聖誕老人通常從哪裡進到屋子裡送禮物？','煙囪',['窗戶','地下室','屋頂天窗']],
 ['孩子們會把什麼掛起來，等聖誕老人放禮物？','聖誕襪',['帽子','手套','雨傘']],
 ['拐杖糖最經典的條紋是什麼顏色？','紅白相間',['藍白相間','黃綠相間','黑白相間']],
 ['「Merry Christmas」的意思是？','聖誕快樂',['新年快樂','生日快樂','晚安好夢']],
 ['聖誕老人的形象，最早來自哪一位歷史人物？','聖尼古拉',['亞瑟王','哥倫布','拿破崙']]];
let XQ=null,xmMsg='';
function xqStart(){const ord=XM_Q.map((_,i)=>i).sort(()=>Math.random()-.5);XQ={ord,i:0,opts:null,wrong:null};xqOpts()}
function xqOpts(){const q=XM_Q[XQ.ord[XQ.i]];XQ.opts=[q[1],...q[2]].sort(()=>Math.random()-.5)}

/* --- NPC：聖誕少女 諾艾兒 --- */
CN_FACE.xmas=XM_IMG.face;{const r=document.documentElement.style;r.setProperty('--xmcane',`url(${XM_IMG.cane})`);r.setProperty('--xmwreath',`url(${XM_IMG.wreath})`);r.setProperty('--xmbell',`url(${XM_IMG.bell})`)}
const XM_NPC={id:'xmas',name:'聖誕少女 諾艾兒',act:'xmas',still:1,line:'聖誕快樂～答對聖誕問答、收集拐杖糖，就能換限定的聖誕服飾和麋鹿喔！'};CNPCS.push(XM_NPC);
let XM_POS=null;
loadImg(XM_IMG.npc).then(im=>{if(im)CN_C.xmas=buildCustom(im,{cols:4,rows:4,order:'dlru',scale:1,foot:1})});
function xmPlace(){if(!XM_POS){const fo=(VSTATE&&scene!=='village'?VSTATE.objs:objs).find(o=>o.fount);if(!fo)return;XM_POS={x:fo.x,y:fo.y+52,fx:fo.x,fy:fo.y}}
  const on=xmActive();if(on&&XM_NPC.wx==null){Object.assign(XM_NPC,{wx:XM_POS.x,wy:XM_POS.y,hx:XM_POS.x,hy:XM_POS.y,dir:'down',walk:0,moving:false,t:9})}
  else if(!on&&XM_NPC.wx!=null){XM_NPC.wx=null;const el=typeof LBL!=='undefined'&&LBL.get&&LBL.get('cn_xmas');if(el){el.style.display='none';el._d='none'}}}
setInterval(()=>{xmPlace();if(ONLINE&&NET.me&&NET.kvOn&&!xmPlace.sub){xmPlace.sub=1;NET.kvOn('evcfg',v=>{EVCFG=v||{}})}},1000);

/* --- 拐杖糖掉落 --- */
let xmPend=0,xmLogT=0;
function xmOnKill(s){if(!xmActive()||Math.random()>=.7)return;XST().candy++;xmPend++;if(s&&s.x!=null)pop(s.x,s.y-40,'+1 🍬','#ff8a9a');
  const now=Date.now();if(now-xmLogT>8000){xmLogT=now;const n=xmPend;xmPend=0;logLoot(`獲得 <b class="it" style="color:#ff8a9a">🍬 拐杖糖</b> ×${n}（共 ${XST().candy}）`)}}

/* --- 村莊裝飾：聖誕樹、禮物、拐杖糖、下雪 --- */
const XM_DECO=[];
function xmPix(w,h,fn){const c=cv(w,h),g=c.getContext('2d');fn((col,x,y,ww,hh)=>{g.fillStyle=col;g.fillRect(x,y,ww||1,hh||1)},g);return c}
function xmTreeImg(ph){return xmPix(64,100,(R)=>{
  const tri=(cy,hw,h,c1,c2)=>{for(let j=0;j<h;j++){const w=Math.round(hw*(j+2)/(h+1));R(c1,32-w,cy+j,w*2,1);R(c2,32-w,cy+j,Math.max(1,Math.round(w*.45)),1)}};
  R('#2a1608',29,80,6,8);R('#4a2a14',30,80,3,8);R('#7a3a1c',22,86,20,10);R('#a0522a',22,86,20,3);R('#4a2010',22,95,20,2);
  tri(56,26,26,'#1e4a26','#2f6a34');tri(36,21,24,'#22522a','#347a3c');tri(18,15,22,'#265a2e','#3c8a44');tri(6,8,14,'#2a6232','#44964a');
  for(let j=0;j<80;j+=1){/* 金色彩帶 */const y=14+j*.9,x=32+Math.sin(j*.32)*(6+j*.28);if(j%2===0)R('#f0c040',Math.round(x),Math.round(y))}
  const orn=[[26,30,'#e03040'],[38,26,'#3a7aff'],[22,48,'#f0c040'],[42,44,'#e03040'],[31,40,'#ffffff'],[18,66,'#3a7aff'],[46,64,'#f0c040'],[30,60,'#e03040'],[38,72,'#ffffff'],[24,74,'#e03040'],[33,18,'#e03040']];
  orn.forEach(([x,y,c],i)=>{const lit=(i+ph)%2===0;R(c,x,y,3,3);R(lit?'#ffffff':'rgba(255,255,255,.35)',x,y,1,1)});
  for(let i=0;i<26;i++){const y=12+i*2.6,x=32+Math.sin(i*1.7)*(4+i*.85);R(((i+ph)%3===0)?'#fff6a0':'#ff9a40',Math.round(x),Math.round(y),2,2)}
  R('#f8d040',29,0,7,7);R('#fff4a0',31,2,3,3);R('#f8d040',27,3,11,2);R('#f8d040',31,-1,3,10)})}
function xmCaneImg(){return xmPix(12,34,R=>{for(let y=8;y<34;y++){R(((y>>2)%2)?'#ffffff':'#d8202a',4,y,4,1)}for(let x=0;x<8;x++){R((x>>1)%2?'#ffffff':'#d8202a',x+1,3,1,4)}R('#d8202a',0,6,3,4);R('#ffffff',1,7,1,2);R('#1e6a2a',4,10,6,2);R('#2a8a3a',8,11,3,2);R('#1e6a2a',2,11,3,2)})}
function xmGiftImg(c1,c2){return xmPix(18,16,R=>{R('#1a1010',0,3,18,13);R(c1,1,4,16,11);R(xmShade(c1,-.25),1,12,16,3);R(c2,8,4,2,11);R(c2,1,8,16,2);R(c2,5,0,3,4);R(c2,10,0,3,4);R(xmShade(c2,.3),8,2,2,2)})}
function xmShade(h,k){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
let XM_TREE=null,XM_TREE2=null,XM_CANE=null,XM_GIFTS=null;
function xmBuildDeco(){if(XM_DECO.length||!XM_POS)return;XM_TREE=xmTreeImg(0);XM_TREE2=xmTreeImg(1);XM_CANE=xmCaneImg();XM_GIFTS=[xmGiftImg('#d02a30','#f0d050'),xmGiftImg('#2a8a3a','#f04050'),xmGiftImg('#3a6ad8','#f8f0e0'),xmGiftImg('#f0c040','#d02a30')];
  const{fx,fy}=XM_POS,big=(img,x,y,s)=>XM_DECO.push({x,y,tree:1,xd:o=>{const im=time%1<.5?XM_TREE:XM_TREE2,w=im.width*s,h=im.height*s;ctx.drawImage(SH.p,o.x-camX-22,o.y-camY-6,44,12);ctx.drawImage(im,Math.round(o.x-camX-w/2),Math.round(o.y-camY-h+4),w,h)}});
  big(XM_TREE,fx-215,fy+18,1.6);big(XM_TREE,fx+215,fy+18,1.6);
  const gifts=[[-245,30,0],[-190,34,1],[-226,40,2],[188,32,3],[240,36,0],[205,42,2],[-28,72,3],[30,74,1]];
  for(const[dx,dy,k]of gifts)XM_DECO.push({x:fx+dx,y:fy+dy,xd:o=>{const im=XM_GIFTS[k];ctx.drawImage(im,Math.round(o.x-camX-9),Math.round(o.y-camY-15))}});
  for(const[dx,dy]of[[-120,70],[120,70],[-120,-70],[120,-70],[-60,150],[60,150]])XM_DECO.push({x:fx+dx,y:fy+dy,xd:o=>{ctx.drawImage(XM_CANE,Math.round(o.x-camX-6),Math.round(o.y-camY-33))}})}
function xmDecoObjs(){if(scene!=='village'||!xmDecoOn())return null;xmBuildDeco();return XM_DECO.length?XM_DECO:null}
const SNOW=[];
/* 聖誕樹燈串：黃、紅、綠三色輪流閃爍；晚上更亮、還會有光暈（畫在光影之後，才不會被夜色蓋掉） */
const XM_BULBS=Array.from({length:30},(_,i)=>[32+Math.sin(i*1.7)*(4+i*.8),10+i*2.5,i]);
const XM_BCOL=[[255,214,90],[255,60,70],[70,230,110]];
function xmTreeLights(){const nf=typeof nightF==='function'?nightF():0,s=1.6;ctx.save();
  for(const o of XM_DECO){if(!o.tree)continue;const ox=o.x-camX-64*s/2,oy=o.y-camY-100*s+4;if(ox<-120||ox>VW+20||oy<-200||oy>VH+20)continue;
    /* 站在樹前面的角色會擋住燈泡 */const occ=[pl,...allies].filter(c=>c&&c.y>o.y).map(c=>[c.x-camX-14,c.y-camY-52,c.x-camX+14,c.y-camY+2]);
    if(nf>.15){ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(ox+32*s,oy+55*s,4,ox+32*s,oy+55*s,90);gr.addColorStop(0,`rgba(255,200,120,${.18*nf})`);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(ox-60,oy-40,32*s*2+120,100*s+80)}
    for(const[bx,by,i]of XM_BULBS){const ph=Math.floor(time*2.2+i*.37)%3,c=XM_BCOL[(i+ph)%3],tw=.55+.45*Math.sin(time*6+i*2.1);if(tw<.25)continue;const X=ox+bx*s,Y=oy+by*s;if(occ.some(r=>X>r[0]&&X<r[2]&&Y>r[1]&&Y<r[3]))continue;
      if(nf>.1){ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(X,Y,0,X,Y,7+5*nf);g.addColorStop(0,`rgba(${c[0]},${c[1]},${c[2]},${(.35+.55*nf)*tw})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(X-13,Y-13,26,26)}
      ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${.75+.25*tw})`;ctx.fillRect(Math.round(X)-1,Math.round(Y)-1,2,2);ctx.fillStyle=`rgba(255,255,255,${.6*tw})`;ctx.fillRect(Math.round(X)-1,Math.round(Y)-1,1,1)}
    /* 樹頂星星 */const sx=ox+32*s,sy=oy+3*s,sp=.6+.4*Math.sin(time*3);ctx.globalCompositeOperation='lighter';const g2=ctx.createRadialGradient(sx,sy,0,sx,sy,10+12*nf);g2.addColorStop(0,`rgba(255,230,120,${.35+.5*nf*sp})`);g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(sx-24,sy-24,48,48)}
  ctx.restore()}
function xmSnow(){if(scene!=='village'||!xmDecoOn())return;xmTreeLights();if(!SNOW.length)for(let i=0;i<90;i++)SNOW.push({x:Math.random(),y:Math.random(),s:.4+Math.random()*.9,w:Math.random()*6.28,r:Math.random()<.25?2:1});
  const dt=RDT||0;ctx.save();ctx.fillStyle='rgba(200,220,255,.05)';ctx.fillRect(0,0,VW,VH);
  for(const f of SNOW){f.y+=dt*.09*f.s;f.w+=dt*1.6;if(f.y>1.02){f.y=-.02;f.x=Math.random()}const X=((f.x+Math.sin(f.w)*.01)*VW+(-camX*.15*f.s)%VW+VW)%VW,Y=f.y*VH;ctx.fillStyle=f.r>1?'rgba(255,255,255,.95)':'rgba(240,246,255,.8)';ctx.fillRect(Math.round(X),Math.round(Y),f.r,f.r)}
  ctx.restore()}

/* --- NPC 選單 --- */
function xmCandyBar(){return `<div class="xmbar"><img src="${XM_IMG.cane}" alt=""><span>拐杖糖</span><b>${XST().candy.toLocaleString()}</b><small>活動期間打倒魔物 70% 會掉 1 根</small></div>`}
function rXmQuiz(){return `<div class="xmwrap"><img class="xmfull" src="img/xmas/noel.webp" alt="聖誕少女 諾艾兒"><div class="xmside">${rXmQuizIn()}</div></div>`}
function rXmQuizIn(){const X=XST();let h=`<div class="xmtop"><div><b>諾艾兒</b><p>${X.quiz?'「謝謝你陪我玩問答～聖誕快樂！」':'「來挑戰聖誕問答吧！10 題全部答對，就送你 '+XM_QUIZ_REWARD+' 根拐杖糖！答錯也沒關係，可以重新挑戰喔～」'}</p></div></div>`;
  if(X.quiz)return h+`<div class="xmdone">🎉 今年的聖誕問答已經全部答對！<br>已領取 ${XM_QUIZ_REWARD} 根拐杖糖</div>`+xmCandyBar();
  if(!XQ)return h+`<div class="xmq"><p class="xmql">共 10 題，每題四選一，要全部答對才算過關。</p><button class="xmgo" data-act="xqstart">開始挑戰</button></div>`;
  if(XQ.wrong){const q=XM_Q[XQ.wrong.q];return h+`<div class="xmq bad"><p class="xmn">第 ${XQ.i+1} / 10 題　答錯了！</p><p class="xmqt">${q[0]}</p><p class="xmans">你選的是「${escH(XQ.wrong.a)}」，正確答案是「${q[1]}」</p><button class="xmgo" data-act="xqstart">重新挑戰</button></div>`}
  const q=XM_Q[XQ.ord[XQ.i]];return h+`<div class="xmq"><div class="xmprog"><i style="width:${XQ.i*10}%"></i></div><p class="xmn">第 ${XQ.i+1} / 10 題</p><p class="xmqt">${q[0]}</p><div class="xmopts">${XQ.opts.map((o,k)=>`<button data-act="xqans" data-v="${k}">${'ABCD'[k]}. ${o}</button>`).join('')}</div>${xmMsg?`<p class="xmmsg">${xmMsg}</p>`:''}</div>`}
function rXmShop(){const X=XST();const thumb=it=>it.id==='deer'?`<img class="xmpet" src="${petIcon('deer.0',4)}" alt="">`:(()=>{const k=it.id,i=+XM_OUT[k].slice(1);return `<img src="${wThumb(k,i)}" alt="">`})();
  return xmCandyBar()+`<div class="xmshop">${XM_SHOP.map(it=>{const got=X.got[it.id];return `<div class="xmi${got?' got':''}"><div class="xmth">${thumb(it)}</div><b>${it.n}</b><small>${it.id==='deer'?'活動限定寵物・隨機稀有被動':'活動服飾・兌換後放進服飾店的衣櫃'}</small>${got?'<button disabled>已兌換</button>':`<button data-act="xmbuy" data-v="${it.id}" ${X.candy>=it.c?'':'disabled'}>🍬 ${it.c} 兌換</button>`}</div>`}).join('')}</div>${(()=>{const all=xmAllGot(X);return `<div class="xmscr${all?'':' off'}"><h4>🎁 拐杖糖無限兌換 ${all?'':'<small>（四樣都兌換完後開放）</small>'}</h4><div class="xmsr">${XM_SCR.map(r=>`<div><b>📜 ${r.n}</b><span>🍬 ${r.c} / 張</span><button data-act="xmscr" data-v="${r.k}" data-n="1" ${all&&X.candy>=r.c?'':'disabled'}>換 1 張</button><button data-act="xmscr" data-v="${r.k}" data-n="10" ${all&&X.candy>=r.c*10?'':'disabled'}>換 10 張</button></div>`).join('')}</div></div>`})()}${xmMsg?`<p class="xmmsg">${xmMsg}</p>`:''}`}
MENUS.xmas={title:'聖誕少女 諾艾兒',tabs:['聖誕問答','拐杖糖兌換'],r:[rXmQuiz,rXmShop]};
function openXmas(){xmMsg='';if(!xmActive()){say('諾艾兒：「明年聖誕節再見囉～」');return}openMenu('xmas')}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='xmas')return;const a=b.dataset.act,v=b.dataset.v,X=XST();
  if(a==='xmscr'){const r=XM_SCR.find(q=>q.k===v),n=+b.dataset.n||1;if(!r||!xmAllGot(X)||X.candy<r.c*n)return;X.candy-=r.c*n;STA.scr=STA.scr||{s:0,l:0};STA.scr[r.k]=(STA.scr[r.k]||0)+n;xmMsg=`兌換成功！獲得 📜 ${r.n} ×${n}`;sfx('coin');logLoot(`🎄 拐杖糖兌換：<b class="ac">${r.n}</b> ×${n}`);cloudSave();renderMenu();return}
  if(a==='xqstart'){if(X.quiz)return;xqStart();xmMsg='';sfx('ui')}
  else if(a==='xqans'){if(!XQ||XQ.wrong||X.quiz)return;const q=XM_Q[XQ.ord[XQ.i]],pick=XQ.opts[+v];
    if(pick===q[1]){XQ.i++;sfx('coin');if(XQ.i>=10){X.quiz=1;X.candy+=XM_QUIZ_REWARD;XQ=null;xmMsg='';sfx('level');logLoot(`聖誕問答全對！獲得 <b class="it" style="color:#ff8a9a">🍬 拐杖糖</b> ×${XM_QUIZ_REWARD}`);cloudSave()}else{xqOpts();xmMsg='答對了！下一題～'}}
    else{XQ.wrong={q:XQ.ord[XQ.i],a:pick};xmMsg='';sfx('hurt')}}
  else if(a==='xmbuy'){const it=XM_SHOP.find(s=>s.id===v);if(!it||X.got[v]||X.candy<it.c)return;X.candy-=it.c;X.got[v]=1;
    if(v==='deer'){const P=PST();P.n=(P.n||0)+1;P.list.push({u:'p'+P.n,id:'deer',lv:1,xp:0,st:0,pas:PAS_R[Math.random()*PAS_R.length|0]});xmMsg='聖誕麋鹿加入了！到「☰ → 寵物」把牠帶在身上吧～'}
    else{wdGrant(XM_OUT[v]);xmMsg=`「${it.n}」已放進服飾店的衣櫃，記得去換上喔！`}
    sfx('level');cloudSave()}
  else return;renderMenu()});

/* --- 管理員：活動設定（阿瓈） --- */
function rXmAdmin(){const on=EVCFG.xmasDeco!==false;return `<div class="xmadm"><h4>🎄 聖誕活動</h4><p>活動期間：每年 12/1 ～ 12/31（台灣時間），聖誕 NPC、問答、兌換、拐杖糖掉落會自動開始與結束。</p>
  <p>今天：<b>${xmActive()?'活動進行中':'非活動期間'}</b></p>
  <div class="xmrow"><span>村莊聖誕裝飾（下雪、聖誕樹、禮物、拐杖糖）</span><b class="${on?'on':''}">${on?'開啟':'關閉'}</b><button data-act="xmdeco">${on?'關閉裝飾':'開啟裝飾'}</button></div>
  <p class="dim">裝飾只在活動期間出現；關閉後全部玩家的村莊都會恢復原本的樣子。</p>
  <h4>🏰 魔物攻城</h4><p>每週一、三、五、日 16:00～16:15（台灣時間）自動舉行。</p><div class="xmrow"><span>魔物攻城</span><b class="${EVCFG.siegeOff?'':'on'}">${EVCFG.siegeOff?'關閉':'開啟'}</b><button data-act="sgtog">${EVCFG.siegeOff?'開啟攻城':'關閉攻城'}</button></div>${xmMsg?`<p class="xmmsg">${xmMsg}</p>`:''}</div>`}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act=sgtog]');if(!b||menuOpen!=='li')return;if(!isAdmin()){xmMsg='只有管理員可以設定';renderMenu();return}
  const nv=!EVCFG.siegeOff;NET.kvSet('evcfg/siegeOff',nv).then(()=>{EVCFG=Object.assign({},EVCFG,{siegeOff:nv});xmMsg=nv?'已關閉魔物攻城':'已開啟魔物攻城';renderMenu()}).catch(err=>{xmMsg='設定失敗：'+(err&&err.message||err)+'（請確認已發布最新的資料庫規則）';renderMenu()})});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act=xmdeco]');if(!b||menuOpen!=='li')return;if(!isAdmin()){xmMsg='只有管理員可以設定';renderMenu();return}
  const nv=EVCFG.xmasDeco===false;NET.kvSet('evcfg/xmasDeco',nv).then(()=>{EVCFG=Object.assign({},EVCFG,{xmasDeco:nv});xmMsg=nv?'已開啟村莊聖誕裝飾':'已關閉村莊聖誕裝飾';renderMenu()}).catch(err=>{xmMsg='設定失敗：'+(err&&err.message||err)+'（請確認已發布最新的資料庫規則）';renderMenu()})});

/* --- 登入時的聖誕活動公告（接在今日活動公告後面、世界王公告前面） --- */
let xmShown=false;
function xmShowNotice(){xmShown=true;const X=XST(),el=document.getElementById('xmNote')||Object.assign(document.createElement('div'),{id:'xmNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const left=XM_SHOP.filter(it=>!X.got[it.id]).length,d=twNow(),dl=31-d.getUTCDate();
  el.innerHTML=`<div class="xmb0"><div class="xmrib">🎄 聖誕活動・12/1 ～ 12/31</div><div class="xmbody"><img class="xmnfull" src="img/xmas/noel.webp" alt=""><div class="xmnr">
   <div class="xmtalk"><b>聖誕少女 諾艾兒</b><p>聖誕快樂～我在<b>噴水池前面</b>等你喔！答對問答、收集拐杖糖，就能換到限定的聖誕服飾和麋鹿！</p></div>
   <div class="xmcards"><div><span>🎅</span><b>聖誕問答</b><em>${X.quiz?'已完成 ✔':'10 題全對送 100 根'}</em></div><div><span><img src="${XM_IMG.cane}" alt=""></span><b>拐杖糖</b><em>打倒魔物 70% 掉落</em></div><div><span>🎁</span><b>兌換獎勵</b><em>${left?'還有 '+left+' 樣可換':'全部換到了！'}</em></div></div>
   <p class="xmhave">目前拐杖糖 <b>${X.candy.toLocaleString()}</b> 根・活動${dl>0?'剩 '+dl+' 天':'最後一天'}</p></div></div>
   <button class="xmok" type="button">知道了，聖誕快樂！</button></div>`;
  el.hidden=false;el.querySelector('.xmok').onclick=()=>{el.hidden=true;sfx('ui')};el.onclick=e=>{if(e.target===el){el.hidden=true}}}
setInterval(()=>{if(/autotest/.test(location.search)&&XM_FORCE===null)return;if(xmShown||!xmActive()||typeof evShown==='undefined'||!evShown)return;const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};if(menuOpen||talk||vis('gate')||vis('tut')||vis('evNote')||vis('death'))return;xmShowNotice()},700);
