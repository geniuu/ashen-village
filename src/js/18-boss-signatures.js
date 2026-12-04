/* ===== 魔王招牌技（各章 1～9 層，每隻獨特）：SIG 表定義招式，SIGE 為場上的光束／毒池／追蹤球等物件 ===== */
const SIGE=[];let SIGBAN=null;
const sgD=k=>scene==='village'&&WBE?Math.round(pl.max*.22*k+(pl.defP||0)):Math.round(((boss&&boss.dmg)||30)*k),sgRand=(a,b)=>a+Math.random()*(b-a);
function sgRoom(){const[bx,by,bw,bh]=DG.R.boss;return{x0:bx*TS+TS,y0:by*TS+TS,x1:(bx+bw)*TS-TS,y1:(by+bh)*TS-TS,cx:(bx+bw/2)*TS,cy:(by+bh/2)*TS}}
const sgBeam=(x,y,ang,len,w,delay,dur,dmg,col,o)=>SIGE.push(Object.assign({k:'beam',x,y,ang,len,w,delay,dur,dmg,col,t:0,hit:new Set(),rot:0},o));
const sgPool=(x,y,r,dur,dmg,eff,col,o)=>SIGE.push(Object.assign({k:'pool',x,y,r,dur,dmg,eff,col,t:0,tk:0,delay:.45},o));
const sgOrb=(x,y,dmg,col,o)=>SIGE.push(Object.assign({k:'orb',x,y,ang:Math.atan2(pl.y-y,pl.x-x),sp:90,turn:2.4,life:5,r:12,dmg,col,t:0},o));
const sgRing=(x,y,max,dmg,col,o)=>SIGE.push(Object.assign({k:'ring',x,y,max,r0:10,dmg,col,t:0,dur:1.5,band:20,gapA:null,gapW:.95,hit:new Set(),delay:0},o));
const sgMine=(x,y,dmg,col,o)=>SIGE.push(Object.assign({k:'mine',x,y,r:40,arm:.8,dur:7,dmg,col,t:0},o));
const sgPull=(x,y,dur,str,col,o)=>SIGE.push(Object.assign({k:'pull',x,y,dur,str,col,t:0,tk:0,dmg:0},o));
const sgBoom=(s,ang,dmg,col,o)=>SIGE.push(Object.assign({k:'boom',s,ang,sp:230,out:.9,dmg,col,t:0,cd:0,x:s.x,y:s.y},o));
const sgLater=(delay,fn)=>SIGE.push({k:'later',t:0,delay,fn});
const sgFree=(x,y)=>scene==='village'?wbInArena(x,y,2.4):!DG.solidAt(x,y)&&inBossRoom(x,y);
function sgTele(x,y,r,delay,dmg,eff,col){if(sgFree(x,y))tele(x,y,r,delay,dmg,eff,col)}
function sgDash(s,n,gap,trail){for(let i=0;i<n;i++)sgLater(i*gap,()=>{if(boss!==s||s.hp<=0)return;s.state='dash';s.st=.55;s.da=Math.atan2(pl.y-s.y,pl.x-s.x);s.trail=trail;sfx('swing')})}
function sgBlobAt(x,y,vx,vy,dmg,col,eff,life){hazards.push({type:'blob',x,y,vx,vy,t:0,life:life||3,col,eff:eff||null,dmg,src:boss})}
const SIG={
 1:['黏液沼澤','#7ad050',s=>{const px=pl.x,py=pl.y;for(let i=0;i<6;i++){const a=i/6*PI*2;sgPool(px+Math.cos(a)*72,py+Math.sin(a)*48,34,6,sgD(.3),'slow','#7ad050')}sgLater(1,()=>sgTele(pl.x,pl.y,62,.8,sgD(1.1),null,'#7ad050'))}],
 2:['蛛網囚籠','#e8e8f0',s=>{const cage=off=>{const px=pl.x,py=pl.y;for(const a of[off,off+PI/2])sgBeam(px-Math.cos(a)*240,py-Math.sin(a)*240,a,480,18,1,.45,sgD(.9),'#e8e8f0',{eff:'slow'})};cage(PI/4);sgLater(1.6,()=>cage(0))}],
 3:['熔岩噴發','#ff6020',s=>{for(let i=0;i<7;i++)sgLater(i*.35,()=>{const x=pl.x,y=pl.y;sgTele(x,y,40,.7,sgD(.8),'burn','#ff6020');sgLater(.75,()=>sgFree(x,y)&&sgPool(x,y,30,4,sgD(.22),'burn','#ff6020',{delay:0}))})}],
 4:['冰晶迴旋','#a8e0ff',s=>{const g=Math.random()*PI*2;sgRing(s.x,s.y,320,sgD(1),'#a8e0ff',{gapA:g,eff:'slow',delay:.3});sgRing(s.x,s.y,320,sgD(1),'#a8e0ff',{gapA:g+PI,eff:'slow',delay:1.5})}],
 5:['毒霧蔓延','#b070d0',s=>{for(let i=0;i<3;i++)sgOrb(s.x+Math.cos(i*2.1)*30,s.y-20,sgD(.9),'#b070d0',{eff:'poison',sp:85+i*12,life:4.5,end:o=>sgFree(o.x,o.y)&&sgPool(o.x,o.y,40,5,sgD(.22),'poison','#b070d0',{delay:0})})}],
 6:['骨刺地裂','#e8e0d0',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x);for(const da of[-.38,0,.38])for(let j=1;j<=9;j++)sgLater(j*.1,()=>sgTele(s.x+Math.cos(a0+da)*j*36,s.y+Math.sin(a0+da)*j*36,24,.55,sgD(.85),null,'#e8e0d0'))}],
 7:['稜鏡雷射','#7af0ff',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x)+.6,dir=Math.random()<.5?1:-1;for(let k=0;k<3;k++)sgBeam(s.x,s.y-20,a0+k*PI*2/3,380,22,1,2.4,sgD(.75),'#7af0ff',{rot:.85*dir,src:s})}],
 8:['暗影拉扯','#9040e0',s=>{sgPull(s.x,s.y,2.6,62,'#9040e0',{dmg:sgD(.45),src:s});for(const dl of[.7,1.5,2.3])sgLater(dl,()=>{const n=12,o=Math.random();for(let i=0;i<n;i++)shoot(s,(i+o)/n*PI*2,{col:'#9040e0',eff:null,dmg:sgD(.5),sp:120,h:30})})}],
 9:['核心過熱','#ff8a30',s=>{tele(s.x,s.y,112,1.3,sgD(1.2),'burn','#ff8a30');sgRing(s.x,s.y,300,sgD(1.1),'#ff8a30',{r0:112,band:30,dur:1,delay:1.75,eff:'burn'})}],
 21:['苔蘚黏軌','#7ad050',s=>{sgDash(s,3,.95,'slow')}],
 22:['沉鐘共鳴','#6ac8ff',s=>{const g=Math.random()*PI*2;for(let i=0;i<3;i++)sgRing(s.x,s.y,330,sgD(.85),'#6ac8ff',{gapA:g+i*1.15,delay:.2+i*.85,eff:'slow'})}],
 23:['掃射模式','#ffb040',s=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);sgBeam(s.x,s.y-20,a-.9,400,20,.9,2.1,sgD(.85),'#ffb040',{rot:.8,src:s});sgBeam(s.x,s.y-20,a+.9,400,20,1.3,2.1,sgD(.85),'#ffd080',{rot:-.8,src:s})}],
 24:['暴風雪','#a8e0ff',s=>{for(let i=0;i<10;i++){let x,y,k=0;do{const a=Math.random()*PI*2,r=sgRand(50,170);x=pl.x+Math.cos(a)*r;y=pl.y+Math.sin(a)*r*.75}while(!sgFree(x,y)&&++k<12);if(k<12)sgMine(x,y,sgD(.8),'#a8e0ff',{eff:'slow',arm:.6+i*.05})}sgLater(.8,()=>sgTele(pl.x,pl.y,44,.7,sgD(.8),'slow','#a8e0ff'))}],
 25:['樹根穿刺','#9ad050',s=>{const cx=pl.x,cy=pl.y;for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const x=cx+i*48,y=cy+j*40;sgTele(x,y,28,(i+j)&1?1.8:.9,sgD(.85),'poison','#9ad050')}}],
 26:['喪鐘十二響','#c8a040',s=>{const cx=pl.x,cy=pl.y,o=Math.random()*PI*2;for(let k=0;k<12;k++)sgLater(k*.2,()=>sgTele(cx+Math.cos(o+k*PI/6)*84,cy+Math.sin(o+k*PI/6)*58,40,.5,sgD(.8),null,'#c8a040'));sgLater(2.5,()=>sgTele(cx,cy,64,.6,sgD(1.2),null,'#c8a040'))}],
 27:['毒尾連刺','#d0a050',s=>{for(let i=0;i<4;i++)sgLater(i*.42,()=>{sgTele(pl.x,pl.y,32,.45,sgD(.9),'poison','#d0a050');sfx('swing')})}],
 28:['月蝕','#a080ff',s=>{for(let i=0;i<2;i++)sgOrb(s.x+(i?40:-40),s.y-30,sgD(1.3),'#a080ff',{r:16,sp:68,turn:1.6,life:6});for(let i=0;i<18;i++)sgLater(i*.1,()=>{for(const arm of[0,PI])shoot(s,i*.62+arm,{col:'#a080ff',eff:null,dmg:sgD(.45),sp:130,h:30})})}],
 29:['烈焰衝鋒','#ff7a30',s=>{sgDash(s,3,.85,'burn')}],
 41:['鐮刃交叉','#ffb030',s=>{const cut=off=>{const px=pl.x,py=pl.y;for(const a of[off,off+PI/2])sgBeam(px-Math.cos(a)*260,py-Math.sin(a)*260,a,520,20,.85,.35,sgD(.95),'#ffb030')};cut(PI/4);sgLater(1.2,()=>cut(0));sgLater(2.4,()=>cut(PI/4))}],
 42:['深海漩渦','#80d0ff',s=>{sgPull(s.x,s.y,2.2,80,'#80d0ff',{src:s});sgLater(2.1,()=>tele(s.x,s.y,96,.55,sgD(1.3),'slow','#80d0ff'))}],
 43:['落雷陣','#fff060',s=>{const R=sgRoom();for(let w=0;w<3;w++)sgLater(w*.75,()=>{for(let i=0;i<10;i++){const x=i<2?pl.x+sgRand(-30,30):sgRand(R.x0,R.x1),y=i<2?pl.y+sgRand(-20,20):sgRand(R.y0,R.y1);sgTele(x,y,30,.55,sgD(.8),'slow','#fff060')}})}],
 44:['流沙陷阱','#ffd040',s=>{const x=pl.x,y=pl.y;sgPool(x,y,78,4,sgD(.25),'slow','#d8b060');sgPull(x,y,2.6,48,'#d8b060',{dmg:sgD(.5)});sgLater(.6,()=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);for(let i=-3;i<=3;i++)shoot(s,a+i*.16,{col:'#ffd040',eff:null,dmg:sgD(.55),sp:200,h:30})})}],
 45:['狐火環','#ff80c0',s=>{for(let i=0;i<24;i++)sgLater(i*.08,()=>{for(let arm=0;arm<3;arm++)shoot(s,i*.33+arm*PI*2/3,{col:'#ff80c0',eff:'burn',dmg:sgD(.45),sp:140,h:30,life:2.6})})}],
 46:['提線操控','#e02040',s=>{const pull=()=>{const R=sgRoom(),px=pl.x,py=pl.y;for(const[x,y]of[[R.x0,R.y0],[R.x1,R.y0],[R.x0,R.y1],[R.x1,R.y1]]){const a=Math.atan2(py-y,px-x),L=Math.hypot(px-x,py-y)+140;sgBeam(x,y,a,L,16,1,.4,sgD(.85),'#e02040')}};pull();sgLater(1.5,pull)}],
 47:['九頭吐息','#a0d040',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x),dir=Math.random()<.5?1:-1;for(let i=0;i<9;i++)sgLater(i*.17,()=>sgBeam(s.x,s.y-20,a0+dir*(-1.2+i*.3),350,18,.6,.3,sgD(.8),'#a0d040',{eff:'poison'}))}],
 48:['鏡像迴刃','#a0f0ff',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x);for(let i=0;i<5;i++)sgBoom(s,a0+(i-2)*.32,sgD(.7),'#a0f0ff',{out:.85+Math.abs(i-2)*.1});sgLater(1.9,()=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);for(let i=0;i<4;i++)sgBoom(s,a+i*PI/2+PI/4,sgD(.7),'#a0f0ff',{out:1})})}],
 49:['雷炎雙息','#ff6a30',s=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);sgBeam(s.x,s.y-20,a-1.35,400,22,.9,1.7,sgD(.85),'#ff6a30',{rot:.8,eff:'burn',src:s});sgBeam(s.x,s.y-20,a+1.35,400,22,.9,1.7,sgD(.85),'#6ab0ff',{rot:-.8,eff:'slow',src:s})}],
 61:['黃昏斬','#ffb040',s=>{const R=sgRoom(),rows=[];for(let y=R.y0+20;y<R.y1;y+=58)rows.push(y);const off=Math.random()<.5?0:1;rows.forEach((y,i)=>sgBeam(R.x0-20,y,0,R.x1-R.x0+40,24,(i+off)%2?2.1:1,.35,sgD(.9),'#ffb040'))}],
 62:['天使羽雨','#e0f0ff',s=>{const R=sgRoom(),wave=dl=>sgLater(dl,()=>{const n=Math.floor((R.x1-R.x0)/26),g=Math.floor(sgRand(1,n-4));for(let i=0;i<n;i++)if(i<g||i>g+2)sgBlobAt(R.x0+13+i*26,R.y0-10,0,150,sgD(.7),'#e0f0ff','slow',(R.y1-R.y0+40)/150)});wave(0);wave(1.3);wave(2.6)}],
 63:['鐵鍊牢籠','#a0a0b0',s=>{const cx=pl.x,cy=pl.y,g=Math.floor(Math.random()*16);for(let k=0;k<16;k++)if(k!==g&&k!==(g+1)%16)sgTele(cx+Math.cos(k*PI/8)*96,cy+Math.sin(k*PI/8)*66,26,1.25,sgD(.9),'slow','#a0a0b0');sgTele(cx,cy,72,1.55,sgD(1.3),null,'#a0a0b0')}],
 64:['魔法書頁','#c080ff',s=>{for(let i=0;i<7;i++)sgOrb(s.x+Math.cos(i*.9)*40,s.y-30+Math.sin(i*.9)*20,sgD(.55),'#c080ff',{r:9,sp:105+i*6,turn:3,life:4.2,ang:i*.9})}],
 65:['冥河潮汐','#60e0d0',s=>{const R=sgRoom(),side=Math.random()<.5,half=(left,dl)=>{for(let x=R.x0+30;x<R.x1;x+=62)for(let y=R.y0+26;y<R.y1;y+=52)if((x<R.cx)===left)sgTele(x,y,40,dl,sgD(.9),'slow','#60e0d0')};half(side,1.2);sgLater(1.6,()=>half(!side,1.1))}],
 66:['星座連線','#ffe060',s=>{const pts=[];for(let i=0;i<6;i++){let x,y,k=0;do{const a=Math.random()*PI*2,r=sgRand(30,160);x=pl.x+Math.cos(a)*r;y=pl.y+Math.sin(a)*r*.7}while(!sgFree(x,y)&&++k<12);pts.push([x,y]);sgTele(x,y,26,1.5,sgD(.7),null,'#ffe060')}for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]];sgBeam(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1]),14,1.3+i*.08,.35,sgD(.8),'#ffe060')}}],
 67:['審判印記','#ffc040',s=>{SIGE.push({k:'mark',t:0,delay:2.6,col:'#ffc040',dmg:sgD(1.5),r:74});for(const a of allies)if(a.ko<=0){SIGE.push({k:'mark',t:0,delay:2.6,col:'#ffc040',dmg:sgD(1),r:56,tg:a});break}}],
 68:['樹蛇纏繞','#80e060',s=>{const cx=pl.x,cy=pl.y,o=Math.random()*PI*2;for(let i=0;i<20;i++)sgLater(i*.11,()=>{const rr=180-i*8.5,th=o+i*.72;sgTele(cx+Math.cos(th)*rr,cy+Math.sin(th)*rr*.7,30,.6,sgD(.8),'poison','#80e060')})}],
 69:['虛無黑洞','#c040ff',s=>{sgPull(s.x,s.y,3,90,'#c040ff',{dmg:sgD(.6),src:s});const g=Math.random()*PI*2;sgRing(s.x,s.y,320,sgD(.9),'#c040ff',{gapA:g,delay:.6});sgRing(s.x,s.y,320,sgD(.9),'#c040ff',{gapA:g+PI*.7,delay:1.8})}]
};
function sigBanner(s){const S=SIG[s.bk];if(!S)return;SIGBAN={t:0,txt:S[0],col:S[1]};sfx('warnBig');pop(s.x,s.y-110,'「'+S[0]+'」',S[1])}
function doSig(s){const S=SIG[s.bk];if(!S||scene!=='dungeon'||boss!==s||s.hp<=0)return;try{S[2](s)}catch(e){console.error(e)}}
function sgSegD(px,py,x,y,ang,len){const dx=Math.cos(ang),dy=Math.sin(ang),t=Math.max(0,Math.min(len,(px-x)*dx+(py-y)*dy));return Math.hypot(px-(x+dx*t),py-(y+dy*t))}
function sgHurt(o,dmg,eff){const S=scene==='village'&&WBE?WBE:boss;if(o===pl){if(eff)applyEff(eff);hurtPlayer(S||{x:pl.x,y:pl.y},dmg)}else hurtAlly(o,dmg,S)}
function updSig(dt){const wbOn=scene==='village'&&!!WBE;if(!wbOn&&(scene!=='dungeon'||!boss||boss.hp<=0||!boss.active)){SIGE.length=0;SIGBAN=null;return}if(SIGBAN&&(SIGBAN.t+=dt)>2)SIGBAN=null;
  const tg=[pl,...allies.filter(a=>a.ko<=0)];const B=wbOn?{}:boss;
  if(!wbOn&&B.trail>0&&B.state==='dash'){B.trT=(B.trT||0)-dt;if(B.trT<=0){B.trT=.09;sgPool(B.x,B.y,26,4.5,sgD(.22),B.trail,B.trail==='burn'?'#ff7a30':'#7ad050',{delay:.15})}}else if(B.state!=='dash')B.trail=0;
  if(!wbOn&&curCh===1&&B.bk<=3&&SIG[B.bk]){B.sigT=(B.sigT??6)-dt;if(B.sigT<=0){B.sigT=B.hp<B.max*.3?7:9.5;sigBanner(B);sgLater(.9,()=>doSig(B))}}
  for(let i=SIGE.length-1;i>=0;i--){const e=SIGE[i];e.t+=dt;let dead=false;
    if(e.k==='later'){if(e.t>=e.delay){SIGE.splice(i,1);e.fn();}continue}
    if(e.k==='beam'){if(e.t>=e.delay){e.ang+=e.rot*dt;if(e.src&&e.rot){e.x=e.src.x;e.y=e.src.y-20}for(const o of tg)if(!e.hit.has(o)&&Math.min(sgSegD(o.x,o.y-8,e.x,e.y,e.ang,e.len),sgSegD(o.x,o.y-28,e.x,e.y,e.ang,e.len))<e.w/2+3){e.hit.add(o);sgHurt(o,e.dmg,e.eff)}}dead=e.t>e.delay+e.dur+.15}
    else if(e.k==='pool'){if(e.t>=e.delay){e.tk-=dt;if(e.tk<=0){e.tk=.5;for(const o of tg)if(Math.hypot(o.x-e.x,(o.y-e.y)*1.5)<e.r)sgHurt(o,e.dmg,e.eff)}}dead=e.t>e.delay+e.dur}
    else if(e.k==='orb'){const want=Math.atan2(pl.y-12-e.y,pl.x-e.x);let df=want-e.ang;df=Math.atan2(Math.sin(df),Math.cos(df));e.ang+=Math.max(-e.turn*dt,Math.min(e.turn*dt,df));e.x+=Math.cos(e.ang)*e.sp*dt;e.y+=Math.sin(e.ang)*e.sp*dt;
      const hitO=tg.find(o=>bodyD(o,e.x,e.y)<e.r+5);if(hitO||e.t>e.life||solid(e.x,e.y+12)){tele(e.x,e.y+12,e.r*2.6,.01,e.dmg,e.eff||null,e.col);if(e.end)e.end(e);dead=true}}
    else if(e.k==='ring'){if(e.t>=e.delay){const p=Math.min(1,(e.t-e.delay)/e.dur),r=e.r0+(e.max-e.r0)*p;for(const o of tg){if(e.hit.has(o))continue;const dx=o.x-e.x,dy=(o.y-e.y)*1.5,dd=Math.hypot(dx,dy);if(Math.abs(dd-r)<e.band){if(e.gapA!==null){let df=Math.atan2(dy,dx)-e.gapA;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)<e.gapW/2)continue}e.hit.add(o);sgHurt(o,e.dmg,e.eff)}}}dead=e.t>e.delay+e.dur+.05}
    else if(e.k==='mine'){if(e.t>=e.arm&&(tg.some(o=>Math.hypot(o.x-e.x,(o.y-e.y)*1.5)<22)||e.t>e.dur)){tele(e.x,e.y,e.r,.01,e.dmg,e.eff||null,e.col);dead=true}}
    else if(e.k==='pull'){if(e.src){e.x=e.src.x;e.y=e.src.y}const dx=e.x-pl.x,dy=e.y-pl.y,L=Math.hypot(dx,dy);if(L>12){const mx=dx/L*e.str*dt,my=dy/L*e.str*dt;if(!solid(pl.x+mx,pl.y))pl.x+=mx;if(!solid(pl.x,pl.y+my))pl.y+=my}
      if(e.dmg){e.tk-=dt;if(e.tk<=0&&L<46){e.tk=.6;sgHurt(pl,e.dmg)}}dead=e.t>e.dur}
    else if(e.k==='boom'){const s=e.s,ph=e.t<e.out?e.t:2*e.out-e.t,d=e.sp*Math.max(0,ph);e.x=s.x+Math.cos(e.ang)*d;e.y=s.y-20+Math.sin(e.ang)*d;e.cd-=dt;if(e.cd<=0)for(const o of tg)if(bodyD(o,e.x,e.y)<11){sgHurt(o,e.dmg);e.cd=.45;break}dead=e.t>e.out*2}
    else if(e.k==='fall'){dead=e.t>e.delay+.05;if(dead){const c=WBIMG.crater;SIGE.push({k:'crater',x:e.x,y:e.y,t:0,dur:2.2})}}
    else if(e.k==='crater'){dead=e.t>e.dur}
    else if(e.k==='mark'){const T=e.tg||pl;if(e.t>=e.delay){if(!e.tg||e.tg.ko<=0)tele(T.x,T.y,e.r,.01,e.dmg,null,e.col);dead=true}}
    if(dead)SIGE.splice(i,1)}}
function drawSig(){if(scene!=='dungeon'&&!WBE)return;ctx.save();for(const e of SIGE){if(e.k==='later')continue;const X=Math.round(e.x)-camX,Y=Math.round(e.y)-camY;
  if(e.k==='fall'){const im=WBIMG[e.img],k=Math.min(1,e.t/e.delay);if(im&&im.complete&&im.width){const w=70,h=w*im.height/im.width;ctx.globalAlpha=1;ctx.drawImage(im,X-w/2+(1-k)*120,Y-h-(1-k)*380,w,h)}continue}
  if(e.k==='crater'){const im=WBIMG.crater;if(im&&im.complete&&im.width){const w=110,h=w*im.height/im.width;ctx.globalAlpha=Math.min(1,(e.dur-e.t)/.6);ctx.drawImage(im,X-w/2,Y-h*.6,w,h)}continue}
  if(e.k==='beam'&&e.img&&e.t>=e.delay){const im=WBIMG[e.img];if(im&&im.complete&&im.width){ctx.save();ctx.translate(X,Y);ctx.rotate(e.ang);ctx.globalAlpha=Math.min(1,(e.delay+e.dur+.15-e.t)/.15);ctx.drawImage(im,0,-e.w*.9,e.len,e.w*1.8);ctx.restore();continue}}
  if(e.k==='beam'){const on=e.t>=e.delay,x2=X+Math.cos(e.ang)*e.len,y2=Y+Math.sin(e.ang)*e.len;ctx.lineCap='round';if(!on){const k=e.t/e.delay;ctx.globalAlpha=.25+.35*k*(.6+.4*Math.sin(time*25));ctx.strokeStyle=e.col;ctx.lineWidth=Math.max(2,e.w*k);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=.8;ctx.strokeStyle='#ff4060';ctx.lineWidth=1;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([])}
    else{const f=Math.min(1,(e.delay+e.dur+.15-e.t)/.15);ctx.globalAlpha=.55*f;ctx.strokeStyle=e.col;ctx.lineWidth=e.w+8;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=.95*f;ctx.lineWidth=e.w*.55;ctx.strokeStyle='#ffffff';ctx.stroke()}}
  else if(e.k==='pool'){const on=e.t>=e.delay,a=on?.32+.08*Math.sin(time*6+e.x):.15;ctx.globalAlpha=a*Math.min(1,(e.delay+e.dur-e.t)/.5);ctx.fillStyle=e.col;ctx.beginPath();ctx.ellipse(X,Y,e.r,e.r/1.5,0,0,7);ctx.fill();if(on&&Math.random()<.3)parts.push({x:e.x+(Math.random()-.5)*e.r*1.6,y:e.y+(Math.random()-.5)*e.r,vx:0,vy:-14,life:.6,col:e.col})}
  else if(e.k==='orb'){const r=e.r+Math.sin(time*10)*2;ctx.globalAlpha=.35;ctx.fillStyle=e.col;ctx.beginPath();ctx.arc(X,Y,r*1.7,0,7);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(X-r*.3,Y-r*.3,r*.35,0,7);ctx.fill()}
  else if(e.k==='ring'){if(e.t<e.delay){ctx.globalAlpha=.4+.3*Math.sin(time*20);ctx.strokeStyle=e.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,e.r0+14,(e.r0+14)/1.5,0,0,7);ctx.stroke();continue}const p=Math.min(1,(e.t-e.delay)/e.dur),r=e.r0+(e.max-e.r0)*p;ctx.globalAlpha=.75*(1-p*.5);ctx.strokeStyle=e.col;ctx.lineWidth=e.band;
    ctx.beginPath();if(e.gapA!==null){const g0=e.gapA+e.gapW/2,g1=e.gapA-e.gapW/2+PI*2;ctx.ellipse(X,Y,r,r/1.5,0,g0,g1)}else ctx.ellipse(X,Y,r,r/1.5,0,0,7);ctx.stroke();ctx.globalAlpha=.9;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke()}
  else if(e.k==='mine'){const armed=e.t>=e.arm,bl=armed&&Math.floor(time*6)%2;ctx.globalAlpha=.25;ctx.strokeStyle=e.col;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y,e.r,e.r/1.5,0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle=bl?'#ffffff':e.col;ctx.beginPath();ctx.moveTo(X,Y-12);ctx.lineTo(X+7,Y-5);ctx.lineTo(X,Y+2);ctx.lineTo(X-7,Y-5);ctx.closePath();ctx.fill()}
  else if(e.k==='pull'&&e.img&&WBIMG[e.img]&&WBIMG[e.img].width){const im=WBIMG[e.img],w=260;ctx.save();ctx.translate(X,Y);ctx.scale(1,.62);ctx.rotate(-time*4);ctx.globalAlpha=.75;ctx.drawImage(im,-w/2,-w/2,w,w*im.height/im.width);ctx.restore()}
  else if(e.k==='pull'){ctx.strokeStyle=e.col;ctx.lineWidth=2;for(let j=0;j<4;j++){const rr=90-((time*80+j*24)%90);ctx.globalAlpha=.15+(1-rr/90)*.5;ctx.beginPath();ctx.ellipse(X,Y,rr+8,(rr+8)/1.5,time*3+j,0,PI*1.4);ctx.stroke()}ctx.globalAlpha=.5;ctx.fillStyle='#000000';ctx.beginPath();ctx.ellipse(X,Y,14,9,0,0,7);ctx.fill()}
  else if(e.k==='boom'){ctx.save();ctx.globalAlpha=1;ctx.translate(X,Y);ctx.rotate(time*18);ctx.fillStyle=e.col;ctx.fillRect(-10,-2,20,4);ctx.fillRect(-2,-10,4,20);ctx.fillStyle='#ffffff';ctx.fillRect(-3,-3,6,6);ctx.restore()}
  else if(e.k==='mark'){const T=e.tg||pl,MX=Math.round(T.x)-camX,MY=Math.round(T.y)-camY,k=e.t/e.delay;ctx.globalAlpha=.25+.35*k;ctx.fillStyle=e.col;ctx.beginPath();ctx.ellipse(MX,MY,e.r*k,e.r*k/1.5,0,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle=e.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(MX,MY,e.r,e.r/1.5,0,0,7);ctx.stroke();ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(Math.ceil(e.delay-e.t)+'',MX,MY-58)}}
  ctx.restore();ctx.globalAlpha=1}
function drawSigBanner(){if(!SIGBAN)return;const t=SIGBAN.t,a=t<.2?t/.2:t>1.6?Math.max(0,(2-t)/.4):1;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='900 26px "Noto Sans TC",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.8)';const y=VH*.26;ctx.strokeText('「'+SIGBAN.txt+'」',VW/2,y);ctx.fillStyle=SIGBAN.col;ctx.fillText('「'+SIGBAN.txt+'」',VW/2,y);ctx.restore()}


