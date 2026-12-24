/* ================= 狀態：主角 pl、目前場景、相機等共用變數 ================= */
const cvs=document.getElementById('game'),ctx=cvs.getContext('2d'),wrap=document.getElementById('wrap'),msg=document.getElementById('msg');
const dlg=document.getElementById('dlg'),dn=document.getElementById('dn'),dt=document.getElementById('dt'),ab=document.getElementById('atk');
let S=3,VW=240,VH=150;
/* HD-2D 狀態（31-hd2d.js）：VW0／ox0 是螢幕上實際顯示的寬度與位移；HD 開啟時 2D 畫布左右會多畫一些 */
const HD={on:false,ok:null,gl:null,cv:null,t:.24,Yp:.52,VW0:240,ox0:0};
let CS=3;const fxB=document.getElementById('fxBlur').getContext('2d'),fxL=document.getElementById('fxBloom').getContext('2d');
function fit(){const dpr=window.devicePixelRatio||1,w=wrap.clientWidth,h=wrap.clientHeight,wd=Math.round(w*dpr),hd=Math.round(h*dpr);
  S=Math.max(1,Math.floor(Math.min(wd,hd)/520*4)/4,wd/MW,hd/MH);VW=Math.ceil(wd/S);VH=Math.ceil(hd/S);CS=S/dpr;HD.VW0=VW;HD.ox0=(w-VW*CS)/2;if(HD.on)VW=Math.ceil(VW/hdDp());HD.k=null;cvs.width=VW;cvs.height=VH;cvs.style.width=VW*CS+'px';cvs.style.height=VH*CS+'px';ctx.imageSmoothingEnabled=false;offX=(w-VW*CS)/2;offY=(h-VH*CS)/2;
  for(const[c,k]of[[fxB.canvas,1],[fxL.canvas,2]]){c.width=Math.ceil(VW/k);c.height=Math.ceil(VH/k);c.style.width=cvs.style.width;c.style.height=cvs.style.height}fxB.imageSmoothingEnabled=false}
let offX=0,offY=0;
/* 世界座標 → 畫面上的 px（HD-2D 開啟時經過鏡頭換算） */
function scrXY(wx,wy){let u=(wx-camX)/VW,v=(wy-camY)/VH;if(!HD.on)return[u*VW*CS+offX,v*VH*CS+offY];[u,v]=hdFwd(u,v);return[u*HD.VW0*CS+HD.ox0,v*VH*CS+offY]}
const ro=new ResizeObserver(fit);ro.observe(wrap);
const ATK=.26,BASE={down:PI/2,up:-PI/2,right:0,left:PI},PIV={down:[-7,-19],up:[7,-19],right:[1,-19],left:[-1,-19]};
const pl={x:SPX,y:SPY,dir:'down',walk:0,moving:false,atk:0,hp:100,max:100,ghost:100,mp:40,maxMp:40,lv:1,exp:0,inv:0,calm:0,kx:0,ky:0,hits:null};
const slimes=[],parts=[],flies=[];let shake=0,time=0,camX=0,camY=0,near=null,talk=null,archMsg=0;
function spawnSlime(){const r=Math.random;for(let i=0;i<300;i++){const x=RX(560+r()*404)*F,y=(70+r()*594)*F;if(Math.hypot(x-pl.x,y-pl.y)>260&&!blocked(x,y,8,4)&&pondE(x,y)>1.3&&((x/F-800)/100)**2+((y/F-168)/80)**2>=1){const P=typeof totalCleared==='function'?totalCleared():0,hp=Math.round(30*(1+.5*P));slimes.push({x,y,hp,max:hp,ghost:hp,dmg:Math.round(18*(1+.25*P)),exp:Math.round(12*(1+.5*P)),z:0,hop:0,timer:r()*1.5,vx:0,vy:0,kx:0,ky:0,hurt:0});return}}}
const PART_MAX=450,FX_MAX=90,POP_MAX=45;
function burst(x,y,cols,n,sp){if(parts.length>PART_MAX*.6)n=Math.ceil(n*(parts.length>PART_MAX*.85?.25:.5));for(let i=0;i<n;i++){const a=Math.random()*PI*2,v=sp*(.4+Math.random());parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.35+Math.random()*.35,col:cols[i%cols.length]})}}
for(let i=0;i<50;i++)flies.push({x:RX(560+Math.random()*440)*F,y:(60+Math.random()*620)*F,ph:Math.random()*9});

/* ================= 輸入：鍵盤、滑鼠、觸控搖桿與按鈕 ================= */
const K2={};let actQ=false;const pad={x:0,y:0};
const KM={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
const KM2={w:'up',a:'left',s:'down',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'},KC={87:'up',65:'left',83:'down',68:'right',38:'up',37:'left',40:'down',39:'right'};
const dirOf=e=>KM[e.code]||KM2[(e.key||'').toLowerCase()]||KC[e.keyCode];
const codeOf=e=>{if(e.code&&e.code!=='Unidentified')return e.code;const k=(e.key||'').toLowerCase();return({j:'KeyJ',k:'KeyK',l:'KeyL',c:'KeyC',p:'KeyP',' ':'Space',enter:'Enter',escape:'Escape'})[k]||({74:'KeyJ',75:'KeyK',76:'KeyL',67:'KeyC',80:'KeyP',32:'Space',13:'Enter',27:'Escape'})[e.keyCode]||''};
addEventListener('keydown',e=>{if(netBlk()||menuOpen)return;const dd=dirOf(e),cc=codeOf(e);if(dd){K2[dd]=true;e.preventDefault()}if(cc==='KeyJ'||cc==='Space'||cc==='Enter'){if(!e.repeat)actQ=true;e.preventDefault()}});
addEventListener('keyup',e=>{const dd=dirOf(e);if(dd)K2[dd]=false});addEventListener('blur',()=>{for(const d in K2)K2[d]=false;showFocusHint()});addEventListener('focus',showFocusHint);
const joy=document.getElementById('joy'),knob=joy.querySelector('i');let joyId=null,jx=0,jy=0;
function showFocusHint(){document.getElementById('fhint').hidden=document.hasFocus()}
wrap.addEventListener('pointerdown',()=>{try{wrap.focus({preventScroll:true})}catch(_){}setTimeout(showFocusHint,0)},true);
let mouseAim=null;function aimAt(e){const r=(HD.on&&HD.cv?HD.cv:cvs).getBoundingClientRect();let u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;if(HD.on)[u,v]=hdInv(u,v);mouseAim={x:camX+u*VW,y:camY+v*VH+14,t:time}}
wrap.addEventListener('contextmenu',e=>{if(!e.target.closest('#menu,#imp'))e.preventDefault()});
wrap.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&mouseAim)aimAt(e)});
wrap.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===2)releaseCharge(0)});
wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button,#dlg,.top,#imp,#menu,#chat'))return;if(e.pointerType==='mouse'){if(menuOpen||talk)return;aimAt(e);if(e.button===0){actQ=true;actMouse=true}else if(e.button===2){startCharge(0);if(charge)charge.viaM=true}e.preventDefault();return}if(SET.joy==='left'){const r0=wrap.getBoundingClientRect();if(e.clientX-r0.left>r0.width/2)return}if(joyId!==null||(e.pointerType==='mouse'&&e.button!==0))return;
  {const ce=document.getElementById('chat');if(ce&&e.pointerType!=='mouse'&&e.clientY>ce.getBoundingClientRect().top)return}joyId=e.pointerId;jx=e.clientX;jy=e.clientY;const r=wrap.getBoundingClientRect();joy.style.left=(jx-r.left)+'px';joy.style.top=(jy-r.top)+'px';knob.style.transform='';joy.hidden=false;try{wrap.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
wrap.addEventListener('pointermove',e=>{if(e.pointerId!==joyId)return;let dx=e.clientX-jx,dy=e.clientY-jy;const l=Math.hypot(dx,dy),RR=46;if(l>RR){dx*=RR/l;dy*=RR/l}
  knob.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';if(l<8){pad.x=pad.y=0}else{const m=Math.min(1,l/RR);pad.x=dx/Math.hypot(dx,dy)*Math.max(.55,m);pad.y=dy/Math.hypot(dx,dy)*Math.max(.55,m)}});
const endJoy=e=>{if(e.pointerId!==joyId)return;joyId=null;pad.x=pad.y=0;joy.hidden=true};
wrap.addEventListener('pointerup',endJoy);wrap.addEventListener('pointercancel',endJoy);
ab.addEventListener('pointerdown',e=>{actQ=true;e.preventDefault()});
dlg.addEventListener('pointerdown',e=>{actQ=true;e.preventDefault()});

/* ================= 對話 ================= */
const FACE_SRC={"traveler": {"通常": ASSET.i93e99eda87, "微笑": ASSET.i373af2d63d, "大笑": ASSET.i30a08d9c03, "驚訝": ASSET.i554bf7b2fd, "生氣": ASSET.i8a85f22be1, "擔心": ASSET.i26c6a7d665, "思考": ASSET.i3fa47758e2, "開心": ASSET.i08e5acb69e},"chef": {"通常": ASSET.i54f13afc69, "微笑": ASSET.ic3592ed5a4, "大笑": ASSET.i8459a76577, "驚訝": ASSET.i346ac91e8c, "困惑": ASSET.i594f0030e5, "擔心": ASSET.ia28c8f5ded, "開心": ASSET.i3759cc9ab7},"guard": {"通常": ASSET.i2e3ea44a00, "興奮": ASSET.i396b927bfc, "開心": ASSET.id78f62707f, "大笑": ASSET.i34549a4c00, "滿足": ASSET.i5a4f21feca, "生氣": ASSET.i2a67602e4e, "嚴肅": ASSET.i0a66325365, "驚訝": ASSET.ie422216ccd, "困惑": ASSET.i02b0ae46f6, "思考": ASSET.id2e7e7e0e0, "微笑": ASSET.ie09fa5e6e7},"elder": {"通常": ASSET.i000b5cdd53, "開心": ASSET.i0126be2f67, "驚訝": ASSET.ic627f71d97, "思考": ASSET.id0e55a21ba, "閉眼": ASSET.i522c82c33c, "擔心": ASSET.ia310ba2018}, "merchant": {"通常": ASSET.i945b42da45, "大笑": ASSET.i4c8306c09d, "開心": ASSET.ifee00236c5, "滿足": ASSET.iac1b8b5dcb, "興奮": ASSET.i562a4dc574, "微笑": ASSET.i40d28d23a5, "安心": ASSET.i857a0a0cca, "驚訝": ASSET.ifdff820fe6, "思考": ASSET.i501921703b, "閉眼": ASSET.i1c1b631faf, "困惑": ASSET.ie22f2e3e89}, "man": {"通常": ASSET.ie4d46ddcf1, "微笑": ASSET.i64dd604e32, "驚訝": ASSET.id176eca0c5, "開心": ASSET.i4d0cbf62f2, "思考": ASSET.i6c9c9cabf9, "困惑": ASSET.i3be438526a, "閉眼": ASSET.ie2a3ed291b, "驚慌": ASSET.i5de73fe1e6}, "woman": {"通常": ASSET.ic71436a394, "微笑": ASSET.if1f0e09f1f, "驚訝": ASSET.i20c9393038, "開心": ASSET.i22eaaba8bd, "思考": ASSET.ide8e054ecd, "困惑": ASSET.iccf76dfa98, "閉眼": ASSET.i5e0ab00b65, "驚慌": ASSET.ic96e3325a8}, "granny": {"通常": ASSET.i05475f1b59}, "grandpa": {"通常": ASSET.i8f2435c6b4}, "boy": {"通常": ASSET.i378b9f9d53}, "girl": {"通常": ASSET.i8fef6dc479}},FACE_IMG={};for(const[id,m]of Object.entries(FACE_SRC)){FACE_IMG[id]={};for(const[e,u]of Object.entries(m)){const im=new Image();im.src=u;FACE_IMG[id][e]=im}}
const FALLBACK={微笑:['開心','通常'],開心:['微笑','通常'],驚訝:['驚慌','通常'],驚慌:['驚訝','擔心','通常'],擔心:['困惑','驚慌','思考','通常'],困惑:['思考','擔心','通常'],思考:['困惑','通常'],閉眼:['思考','通常'],生氣:['困惑','通常']};
const parseLine=L=>{const m=/^\[(.+?)\]([\s\S]*)$/.exec(L);return m?[m[1],m[2]]:['通常',L]};
function setDlgFace(n,ex){const c=document.getElementById('dface'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,56,56);const set=FACE_IMG[n.id];
  if(set){for(const e of[ex,...(FALLBACK[ex]||[]),'通常',Object.keys(set)[0]]){const im=set[e];if(im&&im.complete&&im.naturalWidth){g.drawImage(im,0,0,56,56);return}}}
  const C=n.custom,im=C?C.dirs.down[C.idle]:n.img;if(!im)return;const sw=Math.min(im.width,Math.round(im.height*.48));g.fillStyle='#1e243a';g.fillRect(0,0,56,56);g.drawImage(im,(im.width-sw)>>1,0,sw,sw,0,0,56,56)}
function showLine(){const[ex,txt]=parseLine(talk.lines[talk.i]);talk.txt=txt.replace(/阿祥/g,PNAME);setDlgFace(talk.n,ex)}
function openTalk(n){sfx('talk');document.getElementById('keys').style.opacity=0;let L=n.lines;if(cleared[1]&&n.after&&!n.afterSeen){L=n.after;n.afterSeen=1}else{const sets=[n.lines,...(n.more||[])];L=sets[(n.ti2||0)%sets.length];n.ti2=(n.ti2||0)+1}talk={n,i:0,c:0,lines:L};dn.textContent=n.name;dt.textContent='';dlg.hidden=false;showLine()}
function stepTalk(){sfx('talk');const L=talk.txt;if(talk.c<L.length){talk.c=L.length;dt.textContent=L;return}talk.i++;talk.c=0;if(talk.i>=talk.lines.length){const wasT=talk.n.id==='traveler',wasM=talk.n.id==='merchant',wasE=talk.n.id==='elder';if(wasE)setTimeout(()=>{chiefMsg='';openMenu('chief')},60);talk=null;dlg.hidden=true;if(wasT)setTimeout(()=>openMenu('achv'),60);if(wasM)setTimeout(()=>openMenu('shop'),60);return}dt.textContent='';showLine()}

/* ================= 更新：每一格（frame）的遊戲邏輯，移動、攻擊、魔物、掉落等 ================= */
function updateNPCs(dtm){for(const n of NPCS){n.blinkT-=dtm;if(n.blinkT<0)n.blinkT=2.5+Math.random()*3;const dx0=pl.x-n.x,dy0=pl.y-n.y,dpl=Math.hypot(dx0,dy0),engaged=(talk&&talk.n===n)||dpl<46;
  if(engaged){n.moving=false;n.walk=0;if(dpl>1)n.dir=Math.abs(dx0)>Math.abs(dy0)?(dx0>0?'right':'left'):(dy0>0?'down':'up');continue}
  if(n.route.length<2||n.wait>0){n.wait-=dtm;n.moving=false;n.walk=0;n.lookT-=dtm;if(n.lookT<0){n.lookT=1.4+Math.random()*2.6;const opts=['down','down','left','right','up'].filter(d=>d!==n.dir);n.dir=opts[Math.random()*opts.length|0]}continue}
  const[tx,ty]=n.route[(n.ti+1)%n.route.length],dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);
  if(d<1){n.ti=(n.ti+1)%n.route.length;n.wait=1.5+Math.random()*2.5;n.moving=false;continue}
  const st=Math.min((n.spd||30)*dtm,d),mx=dx/d*st,my=dy/d*st;
  if(blocked(n.x+mx,n.y+my,8,3,n.obj)){n.ti=(n.ti+1)%n.route.length;n.wait=.6;continue}
  n.x+=mx;n.y+=my;n.obj.x=n.x;n.obj.y=n.y;n.moving=true;n.walk+=dtm;n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}}
/* 等級上限 300（v15.2）：299→300 的經驗需求 ×20，300 等之後不再累積經驗 */
const MAX_LV=300,needBase=lv=>Math.round(40+lv*25+lv*lv*6),need=lv=>lv>=MAX_LV?Infinity:needBase(lv)*(lv===MAX_LV-1?20:1);
function gainExp(v){v=Math.round(v*EVM('exp')*(1+petP('exp')));STA.expGain=(STA.expGain||0)+v;if(MOD&&MOD.exp)v=Math.round(v*MOD.exp);if(AF('exp'))v=Math.round(v*(1+.3*AF('exp')));for(const a of allies)allyGain(a,v);pl.exp+=v;if(pl.lv>=MAX_LV)pl.exp=0;pop(pl.x,pl.y-62,'EXP +'+v,'#f4d878');while(pl.exp>=need(pl.lv)){pl.exp-=need(pl.lv);pl.lv++;pl.pts+=3;if(pl.lv>=MAX_LV)pl.exp=0;recalc(true);sfx('level');if(pl.lv===5){updateSkillBtns();setTimeout(()=>say('學會了技能「彈鼻屎」！'+(matchMedia('(pointer:coarse)').matches?'按右下技能鈕蓄力':'按住右鍵或 K 蓄力')),2600)}say('升級！Lv '+pl.lv+'　獲得 3 點屬性點，到「角色」分配');burst(pl.x,pl.y-30,['#ffd27a','#ffffff','#f0a030'],26,100)}}
const HB={};for(const c of['hp','mp','xp']){const el=document.getElementById('s'+c);HB[c]={el,v:el.querySelector('strong'),m:el.querySelector('small'),pc:el.querySelector('.pc'),fl:el.querySelector('.fl'),gh:el.querySelector('.gh'),last:''}}
const lvEl=document.getElementById('lv');let lastLv=0;
function setBar(k,v,m,g){const b=HB[k],f=Math.max(0,Math.min(1,v/m)),gv=g===undefined?v:g,key=Math.round(v)+'/'+m+'/'+Math.round(gv*2);if(key===b.last)return;b.last=key;
  b.fl.style.width=(f*100).toFixed(1)+'%';b.gh.style.width=(Math.min(1,gv/m)*100).toFixed(1)+'%';b.v.textContent=Math.round(v);b.m.textContent='/ '+m;b.pc.textContent=Math.floor(f*100)+'%';
  if(k==='hp')b.el.className='stat'+(f<=.25?' low':f<=.5?' mid':'')}
function updateHud(){updateInfo();setBar('hp',pl.hp,pl.max,pl.ghost);setBar('mp',pl.mp,pl.maxMp);if(pl.lv>=MAX_LV){setBar('xp',1,1);const x=document.querySelector('#sxp strong');if(x)x.textContent='MAX';const sm=document.querySelector('#sxp small');if(sm)sm.textContent='滿等'}else setBar('xp',pl.exp,need(pl.lv));if(lastLv!==pl.lv){lastLv=pl.lv;lvEl.textContent='Lv '+pl.lv}}
const ANI={},critters=[],DEFAULT_NPC={};
function aniSheet(img){const w=img.width/4,h=img.height/4,d={};['down','left','right','up'].forEach((dir,r)=>{d[dir]=[0,1,2,3].map(c=>{const o=cv(w,h);o.getContext('2d').drawImage(img,c*w,r*h,w,h,0,0,w,h);return o})});return{d}}
function toCanvas(img){const c=cv(img.width,img.height);c.getContext('2d').drawImage(img,0,0);return c}
function addCritter(img,n,R,spd,o){R=[RX(R[0])*F,R[1]*F,RX(R[2])*F,R[3]*F];spd*=1.3;for(let i=0;i<n;i++){let x,y,t=0;do{x=R[0]+Math.random()*(R[2]-R[0]);y=R[1]+Math.random()*(R[3]-R[1])}while((blocked(x,y,5,3)||pondE(x,y)<1.15)&&++t<60);
  const c=Object.assign({img,x,y,R,spd,vx:0,vy:0,t:Math.random()*3,walk:false,face:Math.random()<.5?-1:1,walkT:0},o||{});c.obj=add({critter:c,x,y,box:null,r:4});critters.push(c)}}
function placeCritters(){if(!ANI.dog)return;
  addCritter(ANI.dog,1,[150,200,340,330],34);addCritter(ANI.cat,2,[60,180,420,470],14);
  addCritter(ANI.chickena,3,[40,340,135,430],12);addCritter(ANI.chickenb,3,[40,340,135,430],10,{hop:1});
  addCritter(ANI.sheepa,3,[42,514,204,658],8);addCritter(ANI.sheepb,2,[42,514,204,658],8);
  addCritter(ANI.ducka,2,[700,470,925,650],9);addCritter(ANI.duckb,3,[700,470,925,650],9);
  addCritter(ANI.rabbit,3,[480,60,1000,680],28,{shy:1});addCritter(ANI.squirrel,2,[480,60,1000,400],32,{shy:1});
  addCritter(ANI.deera,1,[600,380,1000,680],16,{shy:1});addCritter(ANI.deerb,1,[600,380,1000,680],16,{shy:1});
  addCritter(ANI.foxa,1,[560,60,1000,300],24,{shy:1});addCritter(ANI.boara,1,[560,560,1000,690],14);addCritter(ANI.boarb,1,[560,560,1000,690],14);
  addCritter(ANI.birda,2,[450,60,1000,680],22,{hop:1,shy:1});addCritter(ANI.birdb,2,[40,60,440,500],22,{hop:1,shy:1})}
function updateCritters(dt){for(const c of critters){c.t-=dt;if(c.t<0){c.walk=Math.random()<.55;c.t=c.walk?1+Math.random()*2.5:1.5+Math.random()*3.5;const a=Math.random()*PI*2;c.vx=Math.cos(a)*c.spd;c.vy=Math.sin(a)*c.spd*.7}
  if(c.shy&&Math.hypot(pl.x-c.x,pl.y-c.y)<64){const a=Math.atan2(c.y-pl.y,c.x-pl.x);c.vx=Math.cos(a)*c.spd*1.7;c.vy=Math.sin(a)*c.spd*1.2;c.walk=true;c.t=Math.max(c.t,.5)}
  if(c.walk){const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt,R=c.R;if(nx>R[0]&&nx<R[2]&&ny>R[1]&&ny<R[3]&&!blocked(nx,ny,5,3)){c.x=nx;c.y=ny;c.walkT+=dt}else c.t=0;if(Math.abs(c.vx)>.5)c.face=c.vx<0?-1:1}
  c.obj.x=c.x;c.obj.y=c.y}}
function drawCritter(c){const X=Math.round(c.x)-camX,Y=Math.round(c.y)-camY;let img,flip=false,bob=0;const k=Math.floor(c.walkT*8);
  if(c.img.d){if(c.walk){c.dir=Math.abs(c.vx)>=Math.abs(c.vy)?(c.vx<0?'left':'right'):(c.vy<0?'up':'down')}img=c.img.d[c.dir||'down'][c.walk?k%4:0]}
  else if(c.img.side){if(c.walk&&Math.abs(c.vy)>Math.abs(c.vx)*1.2){img=c.vy>0?c.img.down:c.img.up;bob=k%2}else{img=c.walk?c.img.side[k%3]:c.img.side[1];flip=c.face>0}}
  else{img=c.img;flip=c.face>0;if(c.walk)bob=c.hop?(k%2)*2:k%2}
  ctx.drawImage(SH.sl,X-9,Y-3);const y0=Y-img.height+1-bob;if(flip){ctx.save();ctx.translate(X+(img.width>>1),y0);ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,X-(img.width>>1),y0)}
function updateSheep(dtm){for(const sh of sheep){sh.t-=dtm;if(sh.t<0){sh.walk=Math.random()<.5;sh.t=1.5+Math.random()*3;const a=Math.random()*PI*2;sh.vx=Math.cos(a)*9;sh.vy=Math.sin(a)*6;if(sh.vx)sh.dir=sh.vx<0?-1:1}
  if(sh.walk){const nx=sh.x+sh.vx*dtm,ny=sh.y+sh.vy*dtm;if(nx>40&&nx<205&&ny>512&&ny<660&&!blocked(nx,ny,4,2)){sh.x=nx;sh.y=ny}else sh.t=0}sh.obj.x=sh.x;sh.obj.y=sh.y}}
function update(dtm){
  time+=dtm;const fr=Math.pow(.002,dtm);updateClock(dtm);sgUpdate(dtm);wxUpdate(dtm);updateCoins(dtm);updateMats(dtm);if(Math.floor(time*2)!==Math.floor((time-dtm)*2))checkAch();if(scene==='village'){updateNPCs(dtm);updateSheep(dtm);updateCritters(dtm);if(WBE)updateHazards(dtm)}else updateHazards(dtm);
  if(talk){if(actQ)stepTalk();else if(talk){const L=talk.txt;if(talk.c<L.length){talk.c=Math.min(L.length,talk.c+dtm*28);dt.textContent=L.slice(0,Math.floor(talk.c))}}actQ=false;pl.moving=false;return}
  if(pl.blind>0)pl.blind-=dtm;autoUpdate(dtm);let ix=(K2.right?1:0)-(K2.left?1:0)+pad.x+AUTO.ix,iy=(K2.down?1:0)-(K2.up?1:0)+pad.y+AUTO.iy;if(pl.stun>0){pl.stun-=dtm;ix=iy=0;actQ=false;if(charge)charge=null;if(Math.random()<dtm*8)parts.push({x:pl.x+(Math.random()-.5)*16,y:pl.y-52,vx:0,vy:-10,life:.4,col:'#ffe040'})}const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
  pl.moving=l>.15;
  if(pl.moving&&pl.atk<=0)pl.dir=Math.abs(ix)>Math.abs(iy)?(ix>0?'right':'left'):(iy>0?'down':'up');
  const sp=pl.spd*(1+petP('spd'))*(1+.12*AF('spd'))*(TB.agi>0?1+(TB.agiP||.25):1)*(pl.atk>0?.25:charge?.55:1)*(pl.slow>0?.5:1),nx=pl.x+(pl.moving?ix*sp:0)*dtm+pl.kx*dtm,ny=pl.y+(pl.moving?iy*sp:0)*dtm+pl.ky*dtm;
  pl.cd=Math.max(0,pl.cd-dtm);updateNose(dtm);updateAllies(dtm);sepAllies(dtm);if(pl.spin>0)pl.spin-=dtm;if(pl.dash>0){pl.dash-=dtm;const b=BASE[pl.dir],dx=Math.cos(b)*420*dtm,dy=Math.sin(b)*420*dtm;if(!blocked(pl.x+dx,pl.y,8,4))pl.x+=dx;if(!blocked(pl.x,pl.y+dy,8,4))pl.y+=dy;if(Math.random()<.6)parts.push({x:pl.x+(Math.random()-.5)*14,y:pl.y-Math.random()*40,vx:-Math.cos(b)*40,vy:-10,life:.3,col:'#cfe6ff'})}
  const stuck=blocked(pl.x,pl.y,8,4);if(stuck||!blocked(nx,pl.y,8,4))pl.x=nx;if(stuck||!blocked(pl.x,ny,8,4))pl.y=ny;pl.kx*=fr;pl.ky*=fr;
  pl.walk=pl.moving?pl.walk+dtm:0;pl.inv=Math.max(0,pl.inv-dtm);pl.calm+=dtm;pl.mp=Math.min(pl.maxMp,pl.mp+dtm*(scene==='village'&&pl.x<RX(450)*F?4:.2)*(1+AF('mpreg')));for(const k in pl.cds)pl.cds[k]=Math.max(0,pl.cds[k]-dtm*(1+.25*AF('cdr'))*(1+riftB('cd')));updCdBtns();if(pl.calm>3&&pl.hp<pl.max)pl.hp=Math.min(pl.max,pl.hp+dtm*(scene==='village'&&pl.x<RX(450)*F?16:2));pl.ghost=pl.ghost>pl.hp?Math.max(pl.hp,pl.ghost-dtm*40):pl.hp;for(const s of slimes)s.ghost=s.ghost>s.hp?Math.max(s.hp,s.ghost-dtm*25):s.hp;
  near=null;let best=40;sceneInteract();if(scene==='village')for(const n of NPCS){const d=Math.hypot(n.x-pl.x,n.y-pl.y);if(d<best){best=d;near=n}}
  ab.textContent=near?'談':nearAct?nearAct.l:'攻';ab.classList.toggle('talk',!!(near||nearAct));
  if(SET.autoAtk&&!AUTO.hold&&(scene==='dungeon'||WBE||(scene==='village'&&siegeLive()))&&!actQ&&!menuOpen&&pl.atk<=0&&!charge&&!nearAct&&time>=(pl.autoT||0)&&nearestFoe(ATK_RANGE)){actQ=true;actMouse=false;pl.autoT=time+.333/(1+.25*AF('aspd'))}
  if(actQ&&pl.atk<=0&&!charge){if(near){openTalk(near);actQ=false;return}if(doInteract()){actQ=false;return}pl.atk=ATK/(1+.25*AF('aspd'));pl.atkD=pl.atk;pl.shot=0;const viaM=actMouse;actMouse=false;const T0=viaM?pickTargetR(ATK_RANGE):nearestFoe(ATK_RANGE);if(!T0&&viaM&&mouseAim&&time-mouseAim.t<4){const dx=mouseAim.x-pl.x,dy=mouseAim.y-pl.y;pl.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}if(T0)pl.dir=Math.abs(T0.x-pl.x)>Math.abs(T0.y-pl.y)?(T0.x>pl.x?'right':'left'):(T0.y>pl.y?'down':'up');pl.shotT=T0;engage(null)}actQ=false;
  if(pl.atk>0){pl.atk-=dtm;const p=1-Math.max(0,pl.atk)/(pl.atkD||ATK);if(p>.3&&!pl.shot){pl.shot=1;fireShot(pl.shotT)}}
  updateShots(dtm);mobGuard(dtm);
  for(const s of slimes){if(s.hp<=0)continue;if(s.kind!=='boss'){if(s.wet>0&&s._ox!==undefined){s.x=s._ox+(s.x-s._ox)*.45;s.y=s._oy+(s.y-s._oy)*.45}else if(weather==='snow'&&s._ox!==undefined){s.x=s._ox+(s.x-s._ox)*.8;s.y=s._oy+(s.y-s._oy)*.8}s._ox=s.x;s._oy=s.y}if(s.burn>0){s.burn-=dtm;s.bacc+=dtm;if(Math.random()<dtm*10)parts.push({x:s.x+(Math.random()-.5)*14,y:s.y-10-Math.random()*10,vx:0,vy:-40,life:.4,col:Math.random()<.5?'#ff6a20':'#ffd040'});if(s.bacc>=1){s.bacc=0;const bd=Math.max(2,Math.round((s.burnA?s.burnA.atk:8)*.45));s.hp-=bd;s.hurt=.1;pop(s.x,s.y-26,bd,'#ff9a40');if(s.hp<=0){killSlime(s);continue}}}if(s.wet>0){s.wet-=dtm;if(Math.random()<dtm*8)parts.push({x:s.x+(Math.random()-.5)*14,y:s.y-14,vx:0,vy:30,life:.4,col:'#7ad0ff'})}if(s.dumb>0){s.dumb-=dtm;if(s.kind!=='boss'){dumbWander(s,dtm);continue}}if(s.kind&&s.kind!=='slime'&&s.kind!=='gslime'){updateMob(s,dtm);continue}s.hurt=Math.max(0,s.hurt-dtm);s.timer-=dtm;let mx=s.kx,my=s.ky;
    if(s.stun>0){s.stun-=dtm;s.z=0;s.hop=0}else if(s.hop>0){s.hop-=dtm;s.z=Math.sin(PI*(1-s.hop/.45))*9;mx+=s.vx;my+=s.vy}
    else{s.z=0;if(s.timer<=0){const dx=pl.x-s.x,dy=pl.y-s.y,d=Math.hypot(dx,dy),a=d<150?Math.atan2(dy,dx)+(Math.random()-.5)*.6:Math.random()*PI*2;s.vx=Math.cos(a)*46;s.vy=Math.sin(a)*46;s.hop=.45;s.timer=.95+Math.random()*.9}}
    const ex=s.x+mx*dtm,ey=s.y+my*dtm;if(!blocked(ex,s.y,8,3)&&(scene!=='village'||ex>RX(540)*F))s.x=ex;if(!blocked(s.x,ey,8,3))s.y=ey;s.kx*=fr;s.ky*=fr;
    if(pl.inv<=0&&s.z<3&&!(s.stun>0)&&Math.hypot(pl.x-s.x,pl.y-s.y)<18){engage(s);const dm=Math.round(Math.max(3,(s.dmg||18)*dmM(pl)-pl.defP));pl.hp=Math.max(0,pl.hp-dm);pop(pl.x,pl.y-54,dm,'#ff9a8a');sfx('hurt');pl.calm=0;pl.inv=1.1;const a=Math.atan2(pl.y-s.y,pl.x-s.x);pl.kx=Math.cos(a)*160;pl.ky=Math.sin(a)*160;shake=.2;burst(pl.x,pl.y-14,['#ff8080','#ffffff'],6,50);
      if(pl.hp<=0){pl.hp=pl.ghost=pl.max;pl.x=SPX;pl.y=SPY;trail.length=0;for(const a of allies){a.x=SPX-20;a.y=SPY+14;a.combat=0;a.ko=0;a.hp=a.max}pl.kx=pl.ky=0;say('倒下了……醒來時回到村子廣場')}}}
  for(let i=slimes.length-1;i>=0;i--)if(slimes[i].hp<=0)slimes.splice(i,1);
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.life-=dtm;q.x+=q.vx*dtm;q.y+=q.vy*dtm;q.vy+=120*dtm;q.vx*=.95;if(q.life<=0)parts.splice(i,1)}
  shake=Math.max(0,shake-dtm);
}
function swing(dir,p){const e=1-(1-p)*(1-p),a0=dir==='left'?1.25:-1.25;return[a0,a0-2*a0*e]}

/* ================= 繪製：場景、角色、特效、光影與 HUD ================= */
function dot(g,x,y,c,a){g.globalAlpha=a===undefined?1:a;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1)}
function drawSword(g,cx,cy,dir,p,noBlade){const base=BASE[dir],[sa,ca]=swing(dir,p),a=base+ca,co=Math.cos(a),si=Math.sin(a);
  if(p<.85){const step=.05*Math.sign(ca-sa);for(let t=sa;step>0?t<ca:t>ca;t+=step){const k=Math.abs(ca-t)/1.4;if(k>1)continue;for(let r=20;r<=31;r++)dot(g,cx+Math.cos(base+t)*r,cy+Math.sin(base+t)*r,r>27?'#a8d8ff':'#ffffff',(1-k)*(r===31?.4:.8))}}
  if(noBlade){g.globalAlpha=1;return}
  for(let r=0;r<=29;r++){const x=cx+co*r,y=cy+si*r;
    if(r===0)dot(g,x,y,'#d8a838');else if(r<=4)dot(g,x,y,r%2?'#6a4228':'#432818');
    else if(r===5){for(let q=-4;q<=4;q++)dot(g,x-si*q,y+co*q,Math.abs(q)===4?'#120e16':q<0?'#d8a838':'#9a6c20')}
    else{dot(g,x,y,r>=26?'#ffffff':'#d4dce8');if(r<27)dot(g,x+si,y-co,'#7a8496');if(r<24&&r>7)dot(g,x-si,y+co,'#eef4ff',.6)}}
  g.globalAlpha=1}
function frameFor(){const d=pl.dir==='left'||pl.dir==='right'?'side':pl.dir;if(!pl.moving||pl.atk>0)return[d,0];const n=Math.floor(pl.walk*7);return[d,d==='side'?(n%2?0:1):[1,0,2,0][n%4]]}
function getPiv(){if(!pl.custom)return PIV[pl.dir];const y=-Math.round((pl.custom.h-pl.custom.foot)*.42);return{down:[-5,y],up:[5,y],right:[3,y],left:[-3,y]}[pl.dir]}
function drawSliced(img,X,top,breath,step){const w=img.width,h=img.height,x0=X-(w>>1),hb=Math.round(h*.46),fy=Math.round(h*.78),hw=w>>1;
  ctx.drawImage(img,0,fy,hw,h-fy,x0,top+fy-(step===0?2:0),hw,h-fy);ctx.drawImage(img,hw,fy,w-hw,h-fy,x0+hw,top+fy-(step===1?2:0),w-hw,h-fy);
  ctx.drawImage(img,0,hb,w,fy-hb,x0,top+hb-(step>=0?1:0),w,fy-hb);ctx.drawImage(img,0,0,w,hb,x0,top+breath-(step>=0?1:0),w,hb)}
function drawCustom(C,X,Y,dir,moving,walk,p,npc){const fr=C.dirs[dir]||C.dirs.down;const fi=moving?C.cycle[Math.floor(walk*7)%C.cycle.length]:C.idle;let img=fr[Math.min(fi,fr.length-1)];
  if(npc&&p===0){const blink=npc.blinkT<.13&&C.blink&&(C.still||C.front||dir==='down');if(blink&&(C.still||!moving))img=C.blink;const breath=!moving&&(time+npc.ph)%2.4<.8?1:0;
    if(C.still){drawSliced(img,X,Y-img.height+C.foot,breath,moving?Math.floor(walk*6)%2:-1);return}
    if(!moving){drawSliced(img,X,Y-img.height+C.foot,breath,-1);return}}
  const lunge=p>.15&&p<.7?1:0,b=BASE[dir],lx=Math.round(Math.cos(b))*lunge,ly=Math.round(Math.sin(b))*lunge,[px,py]=C===pl.custom?getPiv():[0,0];
  if(p>0&&C.atk&&(dir==='left'||dir==='right')){const a=C.atk,ax=C.atkX;if(dir==='left'){ctx.save();ctx.translate(X+ax+lx,Y-a.height+C.foot+ly);ctx.scale(-1,1);ctx.drawImage(a,0,0);ctx.restore()}else ctx.drawImage(a,X-ax+lx,Y-a.height+C.foot+ly);return}
  ctx.drawImage(img,X-(img.width>>1)+lx,Y-img.height+C.foot+ly)}
function pRing(X,Y,col){const a=.75+.25*Math.sin(time*3.2);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=col;ctx.globalAlpha=a*.3;ctx.beginPath();ctx.ellipse(X,Y,13,5,0,0,7);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.globalAlpha=a;ctx.beginPath();ctx.ellipse(X,Y,13,5,0,0,7);ctx.stroke();ctx.globalAlpha=a*.5;ctx.beginPath();ctx.ellipse(X,Y,15.5,6,0,0,7);ctx.stroke();ctx.restore()}
function fullClear(){return!!(cleared[10]&&cleared2[10]&&cleared3[10]&&cleared4[10])}
function goldAura(X,Y,front){const t=time,a=.55+.25*Math.sin(t*2.6);ctx.save();ctx.globalCompositeOperation='lighter';if(!front){const g=ctx.createRadialGradient(X,Y-22,2,X,Y-22,30);g.addColorStop(0,`rgba(255,220,110,${a*.55})`);g.addColorStop(1,'rgba(255,190,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(X,Y-22,26,34,0,0,7);ctx.fill()}else{for(let i=0;i<4;i++){const ph=(t*.7+i/4)%1,ax=X+Math.sin(t*1.7+i*2.1)*12,ay=Y-6-ph*44;ctx.globalAlpha=(1-ph)*.9;ctx.fillStyle=i%2?'#fff0a0':'#ffc840';ctx.fillRect(ax,ay,i%2?1:2,i%2?1:2)}}ctx.restore()}
function drawPlayer(){
  const X=Math.round(pl.x)-camX,Y=Math.round(pl.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);if(ONLINE)pRing(X,Y,'#ffcc50');const GA=fullClear();if(GA)goldAura(X,Y,0);
  if(pl.inv>0&&Math.floor(pl.inv*18)%2)return;
  if(pl.custom){drawCustom(pl.custom,X,Y,pl.dir,pl.moving&&pl.atk<=0,pl.walk,pl.atk>0?1-Math.max(0,pl.atk)/ATK:0);if(GA)goldAura(X,Y,1);drawEmote();return}
  const[d,fi]=frameFor();let img=SPR[d][fi][pl.atk>0?0:1];if(d==='down'&&fi===0&&pl.atk<=0&&time%3.2<.13)img=BLINK;
  const p=pl.atk>0?1-Math.max(0,pl.atk)/ATK:0,lunge=p>.15&&p<.7?1:0,b=BASE[pl.dir],lx=Math.round(Math.cos(b))*lunge,ly=Math.round(Math.sin(b))*lunge;
  const[px,py]=getPiv(),sx=X+px+lx,sy=Y+py+ly;
  if(pl.atk>0&&pl.dir==='up')drawSword(ctx,sx,sy,'up',p);
  if(pl.dir==='left'){ctx.save();ctx.translate(X+lx+16,Y-47+ly);ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,X-16+lx,Y-47+ly);
  if(pl.atk>0&&pl.dir!=='up')drawSword(ctx,sx,sy,pl.dir,p)}
const lc=cv(1,1),lg=lc.getContext('2d');
/* 光影（v13 重寫）：光罩用一半解析度計算（像素量只剩 1/4），放大時自然柔化成光暈；
   看不到的光源、白天的螢火蟲不計算；光源顏色光暈只畫在畫面內 */
function lighting(){const LW=Math.ceil(VW/2),LH=Math.ceil(VH/2);
  if(lc.width!==LW||lc.height!==LH){lc.width=LW;lc.height=LH}
  lg.globalCompositeOperation='source-over';lg.globalAlpha=1;lg.clearRect(0,0,LW,LH);lg.fillStyle=scene==='dungeon'?'rgba(10,6,18,.42)':ambientFill();lg.fillRect(0,0,LW,LH);
  lg.globalCompositeOperation='destination-out';lg.fillStyle='#000';const nf=scene==='village'?nightF():1;
  const mobL=scene==='dungeon'?slimes.filter(m=>m.hp>0&&m.x>camX-120&&m.x<camX+VW+120&&m.y>camY-120&&m.y<camY+VH+140).map(m=>({x:m.x,y:m.y-12-(m.z||0),r:m.kind==='boss'?90:34,f:0})):[];
  const all=lights.concat([{x:pl.x,y:pl.y-24,r:(scene==='dungeon'?190:150)*riftDark(),f:-1}],mobL,allies.filter(a=>a.ko<=0).map(a=>({x:a.x,y:a.y-20,r:60,f:0})),(scene==='village'&&nf>.05?flies:[]).map(f=>({x:f.x+Math.sin(time*.7+f.ph)*12,y:f.y+Math.cos(time*.5+f.ph)*8,r:7,f:3})));
  const vis=[];
  for(const L of all){const x=Math.round(L.x-camX),y=Math.round(L.y-camY);if(x<-L.r||y<-L.r||x>VW+L.r||y>VH+L.r)continue;
    const fl=L.f===1?Math.round(Math.sin(time*13+L.x)*1.2+Math.sin(time*7.3+L.y)):L.f===3?Math.round(Math.sin(time*2+L.x)*1.5):L.f===4?Math.round(Math.sin(time*5.1+L.x*.7)*1.1+Math.sin(time*11.3+L.y)*.7+(Math.sin(time*.9+L.x)>.93?-2:0)):0;vis.push([L,x,y,fl]);
    for(const[k,a]of[[1,.28],[.74,.36],[.5,.55]]){lg.globalAlpha=a;lg.beginPath();lg.arc(x/2,y/2,Math.max(1,(L.r*k+fl)/2),0,7);lg.fill()}}
  lg.globalAlpha=1;const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.drawImage(lc,0,0,LW,LH,0,0,LW*2,LH*2);ctx.imageSmoothingEnabled=sm;
  ctx.globalCompositeOperation='lighter';
  for(const[L,x,y,fl]of vis){if(!L.col)continue;ctx.fillStyle=L.col;for(const[k,a]of[[.7,.08],[.4,.1]]){ctx.globalAlpha=a*(L.purple?2:1);ctx.beginPath();ctx.arc(x,y,Math.round(L.r*k+fl),0,7);ctx.fill()}}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
function hpBar(wx,wy,w,f,gf,me){const x=Math.round(wx)-camX-(w>>1),y=Math.round(wy)-camY+3;
  ctx.fillStyle='#05040a';ctx.fillRect(x-1,y-1,w+2,me?5:4);const ih=me?3:2;ctx.fillStyle='#2a2030';ctx.fillRect(x,y,w,ih);
  const gw=Math.round(w*gf),fw=Math.round(w*f);ctx.fillStyle='#f0e4d0';ctx.fillRect(x,y,gw,ih);
  const col=me?(f>.5?['#5ec05a','#a8f080']:f>.25?['#d8b030','#ffe080']:['#c83a3a','#ff9080']):['#c040a0','#f090d8'];
  ctx.fillStyle=col[0];ctx.fillRect(x,y,fw,ih);ctx.fillStyle=col[1];ctx.fillRect(x,y,fw,1);}
const labelsEl=document.getElementById('labels'),LBL=new Map();
function label(key,text,me){let el=LBL.get(key);if(!el){el=document.createElement('span');el.textContent=text;el.className=me?'me':'npc';labelsEl.appendChild(el);LBL.set(key,el)}return el}
function placeLabels(){if(scene!=='village')for(const n of NPCS){const el=LBL.get(n.id);if(el){el.style.display='none';el._d='none'}}for(const[k,el]of LBL)if(k.startsWith('al_')&&!allies.find(a=>'al_'+a.id===k)){el.style.display='none';el._d='none'}const items=(scene==='village'?NPCS:[]).map(n=>[n.id,n.name,n.x,n.y+3,false]);for(const a of allies)items.push(['al_'+a.id,a.name,a.x,a.y+8,true]);items.push(['me',PNAME,pl.x,pl.y+8,true]);for(const[k,el]of LBL)if((k.startsWith('bd_')||k.startsWith('rh_'))&&(scene!=='village'||(k.startsWith('rh_')&&!RESTERS.find(r=>'rh_'+r.id===k)))){el.style.display='none';el._d='none'}if(scene==='village'){items.push(['bd_altar','英雄祭壇',RX(42)*F,212*F,false],['bd_rank','排行榜',RX(378)*F,300*F,false],['bd_rest','英雄休憩所',RX(120)*F,520*F,false],['bd_bless','英雄祝福',RX(BLESS.x)*F,(BLESS.y-48)*F,false],['bd_arena','影子競技場',RX(ARP.x)*F,(ARP.y+14)*F,false],['bd_train','英雄練功場',RX((TF.x0+TF.x1)/2)*F,(TF.y0-26)*F,false],['bd_chief','村長家',RX(240)*F,52*F,false],['bd_smithy','鐵匠鋪',RX(SMITHY.x)*F,(SMITHY.y-74)*F,false],['bd_tailor','服飾店',RX(TAILOR.x)*F,(TAILOR.y-72)*F,false]);for(const n of CNPCS)if(n.wx!=null)items.push(['cn_'+n.id,n.name,n.wx,n.wy+3,false]);for(const r of RESTERS)items.push(['rh_'+r.id,r.name,r.x,r.y+8,true])}
  stepOPS();opItems(items);const WW=wrap.clientWidth,WH=wrap.clientHeight;for(const[k,t,wx,wy,me]of items){const el=label(k,t,me),[sx,sy]=scrXY(wx,wy),on=!(talk&&!me&&talk.n.id!==k)&&sx>-60&&sx<WW+60&&sy>-20&&sy<WH+40;
    const dsp=on?'':'none';if(el._d!==dsp){el.style.display=dsp;el._d=dsp}if(on){const L=sx.toFixed(1)+'px',T=sy.toFixed(1)+'px';if(el._l!==L){el.style.left=L;el._l=L}if(el._t!==T){el.style.top=T;el._t=T}}}}
function drawFire(X,Y,w){const t=Math.floor(time*12);for(let y=0;y<11;y++){const half=Math.max(0,Math.round((w/2)*(1-y/11)*(1+.25*Math.sin(t*1.3+y))));const sway=Math.round(Math.sin(t*.9+y*.7)*(y/6));
  for(let x=-half;x<=half;x++){const e=Math.abs(x)/(half+.01);if(hash(x+t*3,y,t)<.12*(y/4))continue;ctx.fillStyle=e<.35&&y<6?'#fff0b0':e<.7&&y<9?'#f8b040':'#d85a1c';ctx.fillRect(X+x+sway,Y-1-y,1,1)}}
  if(Math.random()<.08)parts.push({x:X+camX+(Math.random()-.5)*4,y:Y+camY-8,vx:(Math.random()-.5)*10,vy:-30-Math.random()*20,life:.6,col:'#ffc060'})}
const dust=Array.from({length:70},()=>({x:Math.random()*700,y:Math.random()*400,vx:.04+Math.random()*.08,vy:-.03-Math.random()*.06,ph:Math.random()*9,c:Math.random()<.7?'#ffe2a8':'#fff6e0'}));
function dgCam(){const px=pl.x,py=pl.y-14;let room=null;for(const r of Object.values(DG.R)){const x=r[0]*TS,y=r[1]*TS,w=r[2]*TS,h=r[3]*TS;if(px>=x-6&&px<=x+w+6&&py>=y-20&&py<=y+h+10){room=[x,y,w,h];break}}
  let tx=px-VW/2,ty=py-VH/2;if(room){const[x,y,w,h]=room,pad=TS;const ax=(lo,len,view,p)=>len+2*pad<=view?lo+len/2-view/2:Math.min(Math.max(p-view/2,lo-pad),lo+len+pad-view);tx=ax(x,w,VW,px);ty=ax(y-TS,h+TS,VH,py)}return[tx,ty]}
let camS={k:null,x:0,y:0};
function render(){const R0=PROF?performance.now():0;
  if(scene==='dungeon'&&DG){const t=dgCam();if(camS.k!==DG){camS={k:DG,x:t[0],y:t[1]}}else{const k=Math.min(1,(RDT||.016)*9);camS.x+=(t[0]-camS.x)*k;camS.y+=(t[1]-camS.y)*k}camX=Math.round(camS.x);camY=Math.round(camS.y)}
  else{camS.k=null;let fx=pl.x,fy=pl.y-14;if(WBE){const d=Math.hypot(WBE.x-pl.x,WBE.y-pl.y),w=Math.max(0,Math.min(1,(650-d)/250))*.45;fx+=(WBE.x-fx)*w*.6;fy+=(WBE.y-100-fy)*w}camX=Math.round(Math.min(Math.max(fx-VW/2,0),MW-VW));camY=Math.round(Math.min(Math.max(fy-VH/2,0),MH-VH))}
  if(shake>0&&SET.shake){camX+=Math.round((Math.random()-.5)*2);camY+=Math.round((Math.random()-.5)*2)}
  ctx.globalAlpha=1;if(scene==='dungeon'){ctx.fillStyle='#07060a';ctx.fillRect(0,0,VW,VH)}ctx.drawImage(ground,camX,camY,VW,VH,0,0,VW,VH);if(PROF)pfa('r.ground',R0);
  if(scene==='village'){drawWBArena();drawWBZones()}
  if(scene==='village')for(const[x,y,ph,len]of shimmer){const v=Math.sin(time*1.6+ph);if(v>.6&&x>=camX-4&&x<camX+VW&&y>=camY&&y<camY+VH){ctx.fillStyle=v>.88?'#7aa8c8':'#3a6680';ctx.fillRect(x-camX,y-camY,len,1)}}
  const vis=(xmDecoObjs()?objs.concat(XM_DECO):objs).filter(o=>o.x>camX-200&&o.x<camX+VW+200&&o.y>camY-40&&o.y<camY+VH+320);
  for(const o of vis)if(o.sh){const s=SH[o.sh];ctx.drawImage(s,o.x-camX-(s.width>>1),o.y-camY+o.sy)}
  /* 2.5D：白天每個高的物件依照自己的形狀投出斜影，太陽方向跟著遊戲時間（早上影子往西、傍晚往東） */
  const D25=!!SET.d25,sunA=D25&&scene==='village'?(1-nightF())*.38:0;
  if(sunA>.02){const h=Math.max(7,Math.min(17,gMin/60)),c=(h-12)/5*-.85,d=-(.26+.22*Math.abs(c));ctx.save();ctx.globalAlpha=sunA;const T0=ctx.getTransform();
    for(const o of vis)if(o.img&&!o.xd&&o.img.height>=40){ctx.setTransform(T0);ctx.translate(o.x-camX,o.y-camY);ctx.transform(1,0,c,d,0,0);ctx.drawImage(silOf(o.img),o.ox,o.oy)}ctx.restore()}
  const midX=camX+VW/2;
  for(const s of slimes)if(s.x>camX-30&&s.x<camX+VW+30&&s.y>camY-10&&s.y<camY+VH+30)ctx.drawImage(SH.sl,Math.round(s.x)-camX-9,Math.round(s.y)-camY-3);
  const list=vis.map(o=>({y:o.y,f:o.xd?()=>o.xd(o):o.npc?()=>{const n=o.npc,X=Math.round(n.x)-camX,Y=Math.round(n.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);if(n.custom){drawCustom(n.custom,X,Y,n.dir,n.moving,n.walk,0,n);return}const v=n.dir==='left'||n.dir==='right'?'side':n.dir;let fi=0;if(n.moving){const k=Math.floor(n.walk*6);fi=v==='side'?(k%2?0:1):[1,0,2,0][k%4]}let img=n.spr[v][fi];if(!n.moving){if(n.blinkT<.13)img=n.idle[v].blink;else if((time+n.ph)%2.2<.75)img=n.idle[v].breathe}if(n.dir==='left'){ctx.save();ctx.translate(X+12,Y-43);ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,X-12,Y-43);}
    :o.fount?()=>drawFount(o):o.brazier?()=>{const X=o.x-camX,Y=o.y-camY;ctx.drawImage(up2c(BRAZ),X-12,Y-16);drawFire(X,Y-16,13)}
    :o.critter?()=>drawCritter(o.critter)
    :o.sheep?()=>{const sh=o.sheep,X=Math.round(sh.x)-camX,Y=Math.round(sh.y)-camY-(sh.walk&&Math.sin(time*12)>0?1:0);ctx.drawImage(SH.sl,X-5,Y-2);if(sh.dir<0){ctx.save();ctx.translate(X+7,Y-9);ctx.scale(-1,1);ctx.drawImage(SHEEP,0,0);ctx.restore()}else ctx.drawImage(SHEEP,X-7,Y-9)}
    :o.chest?()=>drawChest(o):o.stairs?()=>drawStairsObj(o)
    :o.torch?()=>{const X=o.x-camX,Y=o.y-camY-52;ctx.drawImage(up2c(BRACKET),X-5,Y+10);ctx.drawImage(up2c(FLAME[Math.floor(time*10+o.x)%3]),X-5,Y-2)}
    :o.mailbox?()=>{ctx.drawImage(o.img,o.x-camX+o.ox,o.y-camY+o.oy);ctx.save();ctx.font='700 13px "Noto Serif TC",serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.fillStyle='#f4e8d0';ctx.strokeText('信箱',o.x-camX,o.y-camY+18);ctx.fillText('信箱',o.x-camX,o.y-camY+18);ctx.restore();if(mailUnread())drawExcl({excl:1,wx:o.x,wy:o.y+16})}
    :D25&&o.img&&o.img.height>=60?()=>{/* 2.5D：高的建築和樹，上半部跟著鏡頭微微透視（離畫面中心越遠越斜） */const k=Math.max(-.08,Math.min(.08,(o.x-midX)/VW*.16));ctx.save();ctx.translate(o.x-camX,o.y-camY);ctx.transform(1,0,-k,1,0,0);ctx.drawImage(o.img,o.ox,o.oy);ctx.restore()}
    :()=>ctx.drawImage(o.img,o.x-camX+o.ox,o.y-camY+o.oy)}));
  const inV=(x,y,m=60)=>x>camX-m&&x<camX+VW+m&&y>camY-m&&y<camY+VH+m*2;
  for(const s of slimes)if(inV(s.x,s.y,90))list.push({y:s.y,f:s.kind&&s.kind!=='slime'&&s.kind!=='gslime'?()=>drawMob(s):()=>{const bob=s.hop<=0&&Math.sin(time*7+s.x)>.3?1:0;ctx.drawImage(s.hurt>0?up2c(SLIME_W):s.poison?SLIME_P:s.kind==='gslime'?MOBIMG.gslime:up2c(SLIME),Math.round(s.x)-camX-12,Math.round(s.y-s.z)-camY-19+bob)}});
  list.push({y:pl.y,f:drawPlayer});for(const a of allies)list.push({y:a.y,f:()=>drawAlly(a)});if(scene==='village')for(const r of RESTERS)if(inV(r.x,r.y))list.push({y:r.y,f:()=>{const X=Math.round(r.x)-camX,Y=Math.round(r.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);const b=BASE[r.dir],lx=r.punch>0?Math.round(Math.cos(b)*3):0,ly=r.punch>0?Math.round(Math.sin(b)*3):0;drawCustom(r.custom,X+lx,Y+ly,r.dir,r.moving,r.walk,0,r)}});if(scene==="village")for(const m of TRN)if(inV(m.x,m.y))list.push({y:m.y,f:()=>trnDraw(m)});if(zkids.length&&(!boss||boss.hp<=0||scene!=='dungeon'))zkids.length=0;for(const k of zkids)list.push({y:k.y,f:()=>drawKid(k)});
  petDrawItems(list);
  if(scene==='village'){for(const o of OPS.values())if(inV(o.x,o.y))list.push({y:o.y,f:()=>drawOP(o)});for(const n of CNPCS)if(n.wx!=null)list.push({y:n.wy,f:()=>drawCN(n)})}const RS=PROF?performance.now():0;if(PROF)pfa('r.pre',R0);list.sort((a,b)=>a.y-b.y);for(const it of list)it.f();if(PROF){pfa('r.draw',RS);pfa('r.world',R0);PFT.items=(PFT.items||0)+list.length}const R1=PROF?performance.now():0;
  /* 2.5D：主角或隊友走到建築、樹後面時，淡淡顯示人物 */
  if(D25){const behind=c=>vis.some(o=>o.img&&!o.xd&&o.img.height>=40&&o.y>c.y+2&&c.x>o.x+o.ox+6&&c.x<o.x+o.ox+o.img.width-6&&c.y-22>o.y+o.oy&&c.y-22<o.y);
    ctx.save();ctx.globalAlpha=.42;if(behind(pl))drawPlayer();for(const a of allies)if(!a.dead&&behind(a))drawAlly(a);ctx.restore();ctx.globalAlpha=1}
  drawCrowns();
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life*3);ctx.fillStyle=q.col;ctx.fillRect(Math.round(q.x)-camX,Math.round(q.y)-camY,1,1)}
  drawCoins();drawMats();ctx.globalAlpha=1;const RL=PROF?performance.now():0;lighting();if(PROF)pfa('r.light',RL);drawMotes();drawWeather();drawWx(RDT);xmSnow();drawBlind();
  for(const f of flies){const x=Math.round(f.x+Math.sin(time*.7+f.ph)*12)-camX,y=Math.round(f.y+Math.cos(time*.5+f.ph)*8)-camY;if(Math.sin(time*3+f.ph)>-.3){ctx.fillStyle='#b8ffe8';ctx.fillRect(x,y,1,1)}}
  for(const d of dust){d.x+=d.vx;d.y+=d.vy;if(d.x>VW+2)d.x=-2;if(d.y<-2)d.y=VH+2;const a=(Math.sin(time*1.7+d.ph)+1)/2;if(a<.25)continue;ctx.globalAlpha=a*.85;ctx.fillStyle=d.c;ctx.fillRect(Math.round(d.x),Math.round(d.y),1,1)}ctx.globalAlpha=1;
  drawFX();if(scene==='village')drawTShots();drawHazards();drawShots();drawHearts(RDT);drawYT(RDT);drawSplash(RDT);for(const a of allies){if(!a.chg)continue;const c=a.chg,k=Math.min(1,c.t/c.dur),X=Math.round(a.x)-camX,Y=Math.round(a.y)-camY;ctx.fillStyle=c.col;for(let an=0;an<k*PI*2;an+=.09)ctx.fillRect(Math.round(X+Math.sin(an)*16),Math.round(Y+2-Math.cos(an)*6),1,1);ctx.globalAlpha=.25+k*.3;ctx.beginPath();ctx.ellipse(X,Y+2,10+k*6,4+k*2,0,0,7);ctx.fill();ctx.globalAlpha=1}drawNose();drawArrows();drawStun();drawHealFx(RDT);drawPops(RDT);for(const a of allies)if(a.ko<=0)hpBar(a.x,a.y,20,a.hp/a.max,a.ghost/a.max,true);
  hpBar(pl.x,pl.y,24,pl.hp/pl.max,pl.ghost/pl.max,true);
  for(const s of slimes)if(s.kind!=='boss'&&(s.hp<s.max||s.ghost>s.hp+.01))hpBar(s.x,s.y,22,s.hp/s.max,s.ghost/s.max,false);
  placeLabels();updateHud();
  if(!HD.on){if(SET.dof)fxB.drawImage(cvs,0,0);if(SET.bloom)fxL.drawImage(cvs,0,0,fxL.canvas.width,fxL.canvas.height)}
}
let sayT;function say(t){msg.textContent=t;msg.style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>msg.style.opacity=0,2800)}
let last=0,RDT=0;

/* ===== v13 畫面升級 ===== */
/* 魔王登場演出：上下黑邊滑入、魔王名稱大字橫幅，2.6 秒後淡出（只是畫面演出，不暫停、不影響戰鬥） */
function bossIntro(name,ch,f){const w=document.getElementById('wrap');let el=document.getElementById('bIntro');if(!el){el=document.createElement('div');el.id='bIntro';const c0=w.querySelector('canvas');w.insertBefore(el,c0?c0.nextSibling:w.firstChild)}
  const fl=typeof RF!=='undefined'&&RF?'無盡裂隙':`第 ${ch||1} 章・地下 ${f} 層`;el.innerHTML=`<i class="lb t"></i><i class="lb b"></i><div class="bn"><small>${fl}</small><b>${name}</b><em></em></div>`;
  el.classList.remove('go');void el.offsetWidth;el.classList.add('go');clearTimeout(bossIntro.t);bossIntro.t=setTimeout(()=>el.classList.remove('go'),2900)}
/* 環境微粒：地城裡緩緩飄浮的火光塵埃、白天村莊的光點（螢幕空間，數量固定、很便宜） */
const MOTES=Array.from({length:34},()=>({x:Math.random(),y:Math.random(),s:.3+Math.random()*.7,p:Math.random()*6.28}));
function drawMotes(){if(!SET.d25)return;const dun=scene==='dungeon',day=scene==='village'&&nightF()<.3;if(!dun&&!day)return;const dt=RDT||0;ctx.save();ctx.globalCompositeOperation='lighter';
  for(const m of MOTES){m.p+=dt*.8*m.s;m.y-=dt*.012*m.s;m.x+=Math.sin(m.p)*dt*.004;if(m.y<-.02){m.y=1.02;m.x=Math.random()}const X=((m.x-camX*.00025*m.s)%1+1)%1*VW,Y=m.y*VH,a=(.18+.22*Math.sin(m.p*1.7))*(dun?1:.7);if(a<=0)continue;
    ctx.fillStyle=dun?`rgba(255,180,100,${a.toFixed(3)})`:`rgba(255,250,210,${(a*.8).toFixed(3)})`;ctx.fillRect(Math.round(X),Math.round(Y),m.s>.75?2:1,m.s>.75?2:1)}
  ctx.restore()}
