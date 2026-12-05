/* ===== 隨機地城生成 ===== */
function genLayout(f,ch){let seed=f*7919+13+(ch===3?77773:ch===4?155557:0);f=ch===3?f+3:ch===4?f+5:f;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const RIFT=MOD&&MOD.kind==='rift',W=RIFT?60:Math.min(112,60+f*4),H=RIFT?50:Math.min(84,46+f*3),N=RIFT?2:5+f,rooms=[],cors=[];/* 無盡裂隙：每層只有 2 個小房間＋魔王房 */
  const ov=(a,b,m)=>a[0]-m<b[0]+b[2]&&b[0]-m<a[0]+a[2]&&a[1]-m<b[1]+b[3]&&b[1]-m<a[1]+a[3];
  const inb=r=>r[0]>=2&&r[1]>=2&&r[0]+r[2]<=W-2&&r[1]+r[3]<=H-2;
  const attach=(P,w,h,skip)=>{for(let t=0;t<40;t++){const dir=ri(0,3),gap=ri(4,8);let r,c;
      if(dir===0||dir===1){const ny=ri(P[1]-h+4,P[1]+P[3]-4);r=[dir===0?P[0]+P[2]+gap:P[0]-gap-w,ny,w,h];const o0=Math.max(ny,P[1]),o1=Math.min(ny+h,P[1]+P[3]);if(o1-o0<4)continue;const cy=ri(o0+1,o1-4);c=dir===0?[P[0]+P[2],cy,gap,3]:[P[0]-gap,cy,gap,3]}
      else{const nx=ri(P[0]-w+4,P[0]+P[2]-4);r=[nx,dir===2?P[1]+P[3]+gap:P[1]-gap-h,w,h];const o0=Math.max(nx,P[0]),o1=Math.min(nx+w,P[0]+P[2]);if(o1-o0<4)continue;const cx=ri(o0+1,o1-4);c=dir===2?[cx,P[1]+P[3],3,gap]:[cx,P[1]-gap,3,gap]}
      if(!inb(r))continue;if(rooms.some(q=>q!==P&&ov(q,r,2))||rooms.some(q=>q!==P&&ov(q,c,1))||cors.some(q=>ov(q,r,1)))continue;return{r,c,dir}}return null};
  for(let tries=0;tries<60;tries++){rooms.length=0;cors.length=0;const first=[ri(3,W-16),ri(3,H-14),ri(9,12),ri(8,10)];rooms.push(first);let ok=true;
    for(let i=1;i<N;i++){const a=attach(rooms[i-1],ri(9,14),ri(8,11));if(!a){ok=false;break}rooms.push(a.r);cors.push(a.c)}
    if(!ok)continue;const b=attach(rooms[N-1],17,16);if(!b)continue;rooms.push(b.r);cors.push(b.c);const boss=b.r,bc=b.c;
    // door tiles: corridor tiles adjacent to boss room
    let door=[];if(b.dir===0)for(let j=0;j<3;j++)door.push([boss[0]-1,bc[1]+j]);else if(b.dir===1)for(let j=0;j<3;j++)door.push([boss[0]+boss[2],bc[1]+j]);else if(b.dir===2)for(let j=0;j<3;j++)door.push([bc[0]+j,boss[1]-1]);else for(let j=0;j<3;j++)door.push([bc[0]+j,boss[1]+boss[3]]);
    const side=[];for(let i=0;i<(RIFT?0:Math.floor(f/2)+1);i++){const P=rooms[ri(1,N-1)],a=attach(P,ri(8,11),ri(7,9));if(a&&!ov(a.r,boss,3)&&!ov(a.c,boss,1)){rooms.splice(rooms.length-1,0,a.r);cors.push(a.c);side.push(a.r)}}
    return{W,H,rooms,cors,boss,door,start:rooms[0],side,R}}
  return null}

const HONG={"d": ASSET.i8a8247b406, "l": ASSET.i5df3a9176f, "u": ASSET.iae6ba1c7d4, "a": ASSET.i92e3970c33},HONGI={};for(const[k,v]of Object.entries(HONG)){const im=new Image();im.onload=()=>{const n={d:2,l:4,u:4,a:6}[k],w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}HONGI[k]=fr;HONGI[k+'W']=fr.map(whiten)};im.src=v}

function drawHong(s,X,Y){const dx=pl.x-s.x,dy=pl.y-s.y,dir=s.state==='dash'?(Math.abs(Math.cos(s.da))>.6?(Math.cos(s.da)>0?'r':'l'):(Math.sin(s.da)>0?'d':'u')):(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'));const W=s.hurt>0?'W':'';
  if(s.state==='wind'){ctx.globalAlpha=.35+Math.sin(time*20)*.15;ctx.fillStyle='#c070ff';ctx.beginPath();ctx.ellipse(X,Y,30,12,0,0,7);ctx.fill();ctx.globalAlpha=1;for(let i=0;i<3;i++){const a=time*4+i*2.1;ctx.fillStyle='#e0b0ff';ctx.fillRect(Math.round(X+Math.cos(a)*22),Math.round(Y-40+Math.sin(a)*8),2,2)}}
  if(s.hp<s.max*.3){ctx.globalAlpha=.25;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-34,26,40,0,0,7);ctx.fill();ctx.globalAlpha=1}
  if(s.state==='wind'){s.cmv=s.mv;s.cT=time+.4}if((s.state==='wind'||time<(s.cT||0))&&s.state!=='dash'&&HONGI.a){const fi={spell:1,aoe:4,banana:0,blink:3}[s.cmv]??2,img=(HONGI['a'+W]||HONGI.a)[fi],right=dx>0;
    if(right)ctx.drawImage(img,Math.round(X-26),Math.round(Y-img.height+2));else{ctx.save();ctx.translate(Math.round(X+26),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}return}
  const key=dir==='r'?'l':dir,arr=HONGI[key+W]||HONGI[key];if(!arr)return;const img=arr[Math.floor(s.t*(key==='d'?2:6))%arr.length];
  if(dir==='r'){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2))}
const JIE={"d": ASSET.i168aa16a88, "h": ASSET.i934b16bfe3, "l": ASSET.i3e4af34076, "u": ASSET.i72af693db9, "a": ASSET.i11576c5bd0},JIEI={};for(const[k,v]of Object.entries(JIE)){const im=new Image();im.onload=()=>{const n={d:3,h:1,l:4,u:4,a:4}[k],w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}JIEI[k]=fr;JIEI[k+'W']=fr.map(whiten)};im.src=v}

function drawBlind(){if(!(pl.blind>0))return;const X=Math.round(pl.x)-camX,Y=Math.round(pl.y)-camY-22,g=ctx.createRadialGradient(X,Y,16,X,Y,70);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,0,14,.97)');ctx.globalAlpha=Math.min(1,pl.blind*5);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1}
function bossJie(s,dt,d){const rage=s.hp<s.max*.3,k=rage?1.45:1,a=Math.atan2(pl.y-s.y,pl.x-s.x);s.st-=dt;s.atkT=(s.atkT||0)-dt;if(s.swing>0)s.swing-=dt;s.face=Math.cos(a)<0?-1:1;
  const mv=(an,sp)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;let ok=1;if(!DG.solidAt(s.x+mx,s.y))s.x+=mx;else ok=0;if(!DG.solidAt(s.x,s.y+my))s.y+=my;else ok=0;return ok};
  const hit=(r,mul,bl)=>{s.swing=.22;sfx('swing');if(Math.hypot(pl.x-s.x,pl.y-s.y)<r&&!(pl.inv>0)&&pl.hp>0){hurtPlayer(s,Math.round(s.dmg*mul));if(Math.random()<bl){pl.blind=1;pop(pl.x,pl.y-72,'黑暗！','#c090ff')}}for(const al of allies)if(al.ko<=0&&near2(s,al,r))hurtAlly(al,Math.round(s.dmg*mul*.8),s)};
  const behind=()=>{const V={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[pl.dir]||[0,1];for(const[ox,oy]of[[-V[0],-V[1]],[V[1],V[0]],[-V[1],-V[0]],[V[0],V[1]]]){const x=pl.x+ox*36,y=pl.y+oy*36;if(!DG.solidAt(x,y)&&!DG.solidAt(x,y-8))return[x,y]}return[s.x,s.y]};
  const poof=()=>burst(s.x,s.y-24,['#5a4a70','#8a7aa0','#2a2030','#c0a0ff'],20,80);
  if(s.state==='idle'||s.state==='rest'){if(d>34)mv(a,rage?125:100);
    if(d<44&&s.atkT<=0){s.atkT=rage?.4:.6;hit(48,.55,.25)}
    if(s.st<=0){s.n++;const M=rage?['dash','combo','cross','dash','smoke','spiral','knives','combo']:['dash','combo','knives','cross','smoke','spiral'];s.mv=M[s.n%M.length];
      if(s.mv==='dash'){s.state='wind';s.st=.42/k;s.da=a}
      else if(s.mv==='combo'){poof();const[x,y]=behind();s.x=x;s.y=y;poof();sfx('swing');s.state='combo';s.ci=0;s.st=.2}
      else if(s.mv==='knives'){s.state='knives';s.st=.25;s.ki=0}
      else if(s.mv==='cross'){poof();bxCross(s,s.n%2,'#c070ff',Math.round(s.dmg*.6));say('阿稭：「影子，交錯吧！」');s.state='rest';s.st=rage?.9:1.2}
      else if(s.mv==='spiral'){bxSpiral(s,'#d8c8ff',Math.round(s.dmg*.4),rage?14:10,rage?4:3);s.state='rest';s.st=rage?1:1.3}
      else{s.state='smoke';s.st=.9;poof();sfx('dig')}}}
  else if(s.state==='wind'){if(s.st>.14)s.da=a;if(s.st<=0){s.state='dash';s.st=.34;sfx('swing')}}
  else if(s.state==='dash'){if(!mv(s.da,470))s.st=0;parts.push({x:s.x+(Math.random()-.5)*10,y:s.y-10-Math.random()*30,vx:0,vy:0,life:.3,col:'#9a6aff'});if(d<36&&!(pl.inv>0))hit(36,.9,.35);if(s.st<=0){s.state='rest';s.st=rage?.7:1.1}}
  else if(s.state==='combo'){if(d>30)mv(a,150);if(s.st<=0){hit(58,.7,.3);s.ci++;s.st=rage?.18:.26;if(s.ci>=(rage?4:3)){s.state='rest';s.st=rage?.6:1}}}
  else if(s.state==='knives'){if(s.st<=0){const n=rage?7:5;for(let i=0;i<n;i++)shoot(s,a+(i-(n-1)/2)*.16,{col:'#e0d8f0',dmg:Math.round(s.dmg*.45),sp:300,h:26});sfx('throw');s.ki++;s.st=.22;if(s.ki>=(rage?3:2)){s.state='rest';s.st=rage?.7:1.1}}}
  else if(s.state==='smoke'){if(Math.random()<.6)parts.push({x:s.x+(Math.random()-.5)*30,y:s.y-Math.random()*40,vx:(Math.random()-.5)*20,vy:-20,life:.5,col:'#6a5a80'});if(s.st<=0){const[x,y]=behind();s.x=x;s.y=y;poof();hit(62,1.1,.6);s.state='rest';s.st=rage?.6:1}}
  if(s.state!=='dash'&&d<20)touch(s,20)}
function drawJie(s,X,Y){if(!JIEI.d)return;const ang=s.state==='dash'||s.state==='wind'?s.da:Math.atan2(pl.y-s.y,pl.x-s.x),side=Math.abs(Math.cos(ang))>.55,W=s.hurt>0?'W':'';let key,fi;
  if(s.state==='smoke'){key='a';fi=3}else if(s.state==='dash'){key='a';fi=1}else if(s.swing>0){key='a';fi=s.swing>.11?0:2}else if(s.state==='wind'){key='h';fi=0}
  else{key=side?'l':Math.sin(ang)>0?'d':'u';fi=key==='d'?Math.floor(s.t*3)%2:Math.floor(s.t*(s.moving===false?3:9))}
  const arr=JIEI[key+W]||JIEI[key];if(!arr)return;const img=arr[fi%arr.length],flip=(key==='a'||key==='l')&&Math.cos(ang)>0;
  if(s.state==='wind'){ctx.globalAlpha=.35;ctx.fillStyle='#b060ff';for(let r=0;r<170;r+=4)ctx.fillRect(Math.round(X+Math.cos(s.da)*r)-1,Math.round(Y-8+Math.sin(s.da)*r)-1,3,3);ctx.globalAlpha=1}
  if(s.hp<s.max*.3){ctx.globalAlpha=.25;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-32,24,38,0,0,7);ctx.fill();ctx.globalAlpha=1}
  ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,16,5,0,0,7);ctx.fill();ctx.globalAlpha=s.state==='smoke'&&s.st>.12?.18:1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2));ctx.globalAlpha=1;
  if(s.swing>0){const a=Math.atan2(pl.y-s.y,pl.x-s.x);ctx.globalAlpha=Math.min(1,s.swing*5);ctx.strokeStyle='#e8dcff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X,Y-22,30,a-1.1+(1-s.swing/.22)*.6,a+.6+(1-s.swing/.22)*.6);ctx.stroke();ctx.strokeStyle='#9a6aff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(X,Y-22,34,a-.9,a+.7);ctx.stroke();ctx.globalAlpha=1}}
const ZHI_SRC={"zhi": {"d": [ASSET.i3cf6b8521b, 3], "l": [ASSET.ie491ea103b, 4], "u": [ASSET.i5a09703ec4, 4], "a": [ASSET.i07101c5b7a, 2]}, "kb": {"d": [ASSET.i2ea3bbc3a8, 3], "l": [ASSET.ie20d9e64b7, 4], "u": [ASSET.i1d61f8c384, 4], "a": [ASSET.i6ce87fb86f, 3]}, "kg": {"d": [ASSET.i4672d082c5, 3], "l": [ASSET.i7fdc8caca6, 4], "u": [ASSET.ibef55611ce, 4], "a": [ASSET.ic295fc4909, 3]}},ZI={};
for(const[p,o]of Object.entries(ZHI_SRC)){ZI[p]={};for(const[k,[u,n]]of Object.entries(o)){const im=new Image();im.onload=()=>{const w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}ZI[p][k]=fr;ZI[p][k+'W']=fr.map(whiten)};im.src=u}}
const zkids=[];
function bossZhi(s,dt,d){const rage=s.hp<s.max*.3,a=Math.atan2(pl.y-s.y,pl.x-s.x),k=rage?1.35:1;s.st-=dt;s.kcd=(s.kcd===undefined?5:s.kcd)-dt;s.hcd=(s.hcd||0)-dt;s.face=Math.cos(a)<0?-1:1;
  const mv=(an,sp)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;let ok=1;if(!DG.solidAt(s.x+mx,s.y)&&inBossRoom(s.x+mx,s.y))s.x+=mx;else ok=0;if(!DG.solidAt(s.x,s.y+my)&&inBossRoom(s.x,s.y+my))s.y+=my;else ok=0;s.moving=true;s.mvA=an;return ok};
  const P=(n,spread,sp)=>{for(let i=0;i<n;i++)shoot(s,a+(i-(n-1)/2)*spread,{col:'#ffe070',dmg:Math.round(s.dmg*.55),sp,h:34})};
  s.moving=false;
  if(s.state==='idle'||s.state==='rest'){s.sd=s.sd||1;if(d<150)mv(a+Math.PI,62);else if(d>240)mv(a,55);else if(!mv(a+Math.PI/2*s.sd,36))s.sd*=-1;
    if(s.st<=0){if(s.kcd<=0&&!zkids.length){s.state='summon';s.st=1.1;s.kcd=999;say('阿智：「孩子們，出來幫爸爸！」');sfx('level')}
      else if(s.hp<s.max*.8&&s.hcd<=0&&Math.random()<.6){s.state='heal';s.st=1.5;s.hp0=s.hp;pop(s.x,s.y-96,'治癒詠唱…','#9cf0a0')}
      else{s.n=(s.n||0)+1;s.mv=['spell','aoe','cross','spell','ring','chase','cage'][s.n%7];s.state='cast';s.st=.55/k}}}
  else if(s.state==='cast'){if(s.st<=0){const m=s.mv;if(m==='spell'){P(rage?7:5,.2,230);sfx('throw')}else if(m==='cross'){bxCross(s,s.n%2,'#ffe070',Math.round(s.dmg*.6))}else if(m==='chase'){bxChase(s,'#ffe070',Math.round(s.dmg*.7),rage?5:4);say('阿智：「審判之光，跟著你！」')}else if(m==='cage'){bxCage(s,'#ffe070',Math.round(s.dmg*.6))}
      else if(m==='ring'){const n=rage?22:16;for(let i=0;i<n;i++)shoot(s,i/n*PI*2+(s.n%2)*.1,{col:'#fff0a0',dmg:Math.round(s.dmg*.5),sp:150,h:34});sfx('throw')}
      else{const n=rage?8:5;for(let i=0;i<n;i++){const an=Math.random()*PI*2,r=20+Math.random()*110,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!DG.solidAt(x,y))tele(x,y,36,.9+i*.08,Math.round(s.dmg*.75),null,'#ffe070')}tele(pl.x,pl.y,44,1.1,s.dmg,null,'#ffe070')}
      s.state='rest';s.st=(rage?.8:1.2)}}
  else if(s.state==='heal'){if(Math.random()<dt*20)parts.push({x:s.x+(Math.random()-.5)*50,y:s.y-Math.random()*20,vx:0,vy:-40,life:.6,col:Math.random()<.5?'#9cf0a0':'#e8ffe0'});
    if(s.hp<s.hp0-s.max*.03){s.state='rest';s.st=.8;s.hcd=6;pop(s.x,s.y-96,'詠唱被打斷！','#ffd070');sfx('ui')}
    else if(s.st<=0){const v=Math.round(s.max*(rage?.06:.05));s.hp=Math.min(s.max,s.hp+v);s.ghost=Math.max(s.ghost||0,s.hp);pop(s.x,s.y-96,'+'+v,'#7dff8a');burst(s.x,s.y-40,['#9cf0a0','#ffffff','#e8ffe0'],30,90);sfx('heal');s.hcd=rage?9:12;s.state='rest';s.st=1}}
  else if(s.state==='summon'){if(s.st<=0){const life=rage?13:11;for(const[id,sg]of[['kb',-1],['kg',1]]){zkids.push({id,x:s.x+sg*34,y:s.y+18,t:0,life,st:'fight',atkT:.6,swing:0,dash:0,dcd:1.5+Math.random(),dir:'down',face:sg,moving:false,walk:0});burst(s.x+sg*34,s.y-10,['#ffe070','#ffffff','#ffb040'],22,90)}
      setTimeout(()=>{if(zkids.length)pop(zkids[0].x,zkids[0].y-60,'衝啊！','#ffe070')},300);s.state='rest';s.st=.8}}
  updateKids(s,dt);if(s.state!=='summon'&&d<s.rad)touch(s,s.rad)}
function updateKids(s,dt){for(let i=zkids.length-1;i>=0;i--){const q=zkids[i];q.t+=dt;q.atkT-=dt;q.dcd-=dt;if(q.swing>0)q.swing-=dt;q.moving=false;
  const tgt=pl.hp>0?pl:s,a=Math.atan2(tgt.y-q.y,tgt.x-q.x),d=Math.hypot(tgt.x-q.x,tgt.y-q.y);
  const go=(an,sp,free)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;if(free||!DG.solidAt(q.x+mx,q.y))q.x+=mx;if(free||!DG.solidAt(q.x,q.y+my))q.y+=my;q.moving=true;q.walk+=dt;q.dir=Math.abs(Math.cos(an))>.6?(Math.cos(an)>0?'right':'left'):(Math.sin(an)>0?'down':'up')};
  const hit=(r,mul,kb)=>{if(Math.hypot(pl.x-q.x,pl.y-q.y)<r){const can=!(pl.inv>0)&&pl.hp>0;hurtPlayer(q,Math.round(s.dmg*mul));if(kb&&can){const an=Math.atan2(pl.y-q.y,pl.x-q.x);pl.kx=Math.cos(an)*kb;pl.ky=Math.sin(an)*kb;pop(pl.x,pl.y-70,'擊退！','#ffe070')}}for(const al of allies)if(al.ko<=0&&near2(q,al,r))hurtAlly(al,Math.round(s.dmg*mul*.8),q)};
  if(q.st==='fight'){if(q.t>=q.life){q.st='back';pop(q.x,q.y-60,'回家囉～','#ffe070');continue}
    if(q.dash>0){q.dash-=dt;go(q.da,360);hit(30,.6,320);continue}
    if(q.dcd<=0&&d>60&&d<210){q.dash=.34;q.da=a;q.dcd=2.2+Math.random()*1.2;sfx('swing');continue}
    if(d>28)go(a,122);else q.dir=Math.abs(Math.cos(a))>.6?(Math.cos(a)>0?'right':'left'):(Math.sin(a)>0?'down':'up');
    if(d<40&&q.atkT<=0){q.atkT=.8;q.swing=.28;sfx('swing');hit(44,.5,240)}}
  else{const b=Math.atan2(s.y-q.y,s.x-q.x),db=Math.hypot(s.x-q.x,s.y-q.y);go(b,250,true);if(db<18){burst(s.x,s.y-30,['#ffe070','#ffffff'],18,80);zkids.splice(i,1);if(!zkids.length)s.kcd=s.hp<s.max*.3?12:16}}}}
function drawZhi(s,X,Y){const Z=ZI.zhi;if(!Z||!Z.d)return;const W=s.hurt>0?'W':'';let key,fi,ang=s.moving?s.mvA:Math.atan2(pl.y-s.y,pl.x-s.x);
  if(s.state==='heal'||s.state==='summon'){key='a';fi=0}else if(s.state==='cast'){key='a';fi=1}else{const side=Math.abs(Math.cos(ang))>.6;key=side?'l':Math.sin(ang)>0?'d':'u';fi=s.moving?Math.floor(s.t*7):(key==='d'?Math.floor(s.t*2)%2:0)}
  const arr=Z[key+W]||Z[key];if(!arr)return;const img=arr[fi%arr.length],right=Math.cos(key==='a'?Math.atan2(pl.y-s.y,pl.x-s.x):ang)>0,flip=key==='l'?right:key==='a'?!right:false;
  if(s.state==='heal'){ctx.globalAlpha=.35+.2*Math.sin(time*10);ctx.strokeStyle='#7dff8a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,34,12,0,0,7);ctx.stroke();ctx.globalAlpha=1}
  if(s.state==='summon'){ctx.globalAlpha=.5;ctx.strokeStyle='#ffe070';ctx.lineWidth=2;for(const sg of[-1,1]){ctx.beginPath();ctx.ellipse(X+sg*34,Y+18,18*(1.1-s.st/1.1)+4,7,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
  if(s.hp<s.max*.3){ctx.globalAlpha=.22;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-36,28,44,0,0,7);ctx.fill();ctx.globalAlpha=1}
  ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,18,5,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2))}
function drawKid(q){const K=ZI[q.id];if(!K||!K.d)return;const X=Math.round(q.x)-camX,Y=Math.round(q.y)-camY;let key,fi;
  if(q.dash>0){key='a';fi=2}else if(q.swing>0){key='a';fi=q.swing>.14?0:1}else{key=q.dir==='left'||q.dir==='right'?'l':q.dir==='up'?'u':'d';fi=q.moving?Math.floor(q.walk*9):Math.floor(time*2)%2}
  const arr=K[key],img=arr[fi%arr.length],right=q.dir==='right'||(key==='a'&&Math.cos(q.da||0)>0&&q.dash>0),flip=key==='l'?q.dir==='right':key==='a'?!(q.dash>0?Math.cos(q.da)>0:(pl.x>q.x)):false;
  ctx.globalAlpha=.3+.15*Math.sin(time*8);ctx.fillStyle='#ffe070';ctx.beginPath();ctx.ellipse(X,Y,14,5,0,0,7);ctx.fill();ctx.globalAlpha=q.st==='back'?.65:1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2));ctx.globalAlpha=1;
  if(Math.random()<.08)parts.push({x:q.x+(Math.random()-.5)*16,y:q.y-10-Math.random()*30,vx:0,vy:-20,life:.4,col:'#fff0a0'})}
const WEI_SRC={"d": [ASSET.ib271ae7b0d, 3], "l": [ASSET.i4970394bfa, 4], "u": [ASSET.i11baa2becc, 4], "a": [ASSET.i77f5acd82e, 3], "s": [ASSET.i40d33ad829, 4]},WI={};
for(const[k,[u,n]]of Object.entries(WEI_SRC)){const im=new Image();im.onload=()=>{const w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}WI[k]=fr;WI[k+'W']=fr.map(whiten)};im.src=u}
const WST={phys:['鐵壁','物理無效','#d8e0f0'],mag:['聖光護盾','魔法無效','#ffd040'],refl:['反射之盾','傷害反射','#70f0ff']};
function bossGuard(s,dmg,type,src){if(s&&s.kind==='wboss'){const st=wbStance();if(st&&st===type){if((s.gnT||0)<time){s.gnT=time+.45;pop(s.x,s.y-160,st==='phys'?'物理無效':'魔法無效',st==='phys'?'#e0e8ff':'#d090ff')}return Math.max(1,Math.round(dmg*.1))}return dmg}
  if(!s||s.bk!==70||!s.stance)return dmg;const st=s.stance;
  const note=t=>{if((s.gnT||0)<time){s.gnT=time+.45;pop(s.x,s.y-100,t,WST[st][2])}};
  if(st==='phys'&&type==='phys'){note('物理無效');return Math.max(1,Math.round(dmg*.1))}
  if(st==='mag'&&type==='mag'){note('魔法無效');return Math.max(1,Math.round(dmg*.1))}
  if(st==='refl'){note('反射！');const r=Math.round(dmg*.6);if(src===pl){if(!(pl.inv>0)&&pl.hp>0)hurtPlayer(s,r)}else if(src&&src.ko<=0)hurtAlly(src,r,s);burst(s.x,s.y-40,['#70f0ff','#ffffff'],6,60);return Math.max(1,Math.round(dmg*.3))}
  return dmg}
function bossWei(s,dt,d){const rage=s.hp<s.max*.3,a=Math.atan2(pl.y-s.y,pl.x-s.x),k=rage?1.3:1;s.st-=dt;s.atkT=(s.atkT||0)-dt;if(s.swing>0)s.swing-=dt;s.face=Math.cos(a)<0?-1:1;
  // stance cycle
  if(!s.stance){s.stance='phys';s.stT=8;s.sord=0;pop(s.x,s.y-110,WST.phys[0]+'：'+WST.phys[1],WST.phys[2]);say('阿偉：「以聖十字之名，阻擋一切！」')}
  s.stT-=dt;if(s.stT<=0){const O=['phys','mag','refl'];s.sord=(s.sord+1)%3;s.stance=O[s.sord];s.stT=s.stance==='refl'?(rage?6:5):(rage?7:8);s.stFx=1;pop(s.x,s.y-110,WST[s.stance][0]+'：'+WST[s.stance][1],WST[s.stance][2]);sfx('level')}
  if(s.stFx>0)s.stFx-=dt;
  const mv=(an,sp)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;let ok=1;if(!DG.solidAt(s.x+mx,s.y)&&inBossRoom(s.x+mx,s.y))s.x+=mx;else ok=0;if(!DG.solidAt(s.x,s.y+my)&&inBossRoom(s.x,s.y+my))s.y+=my;else ok=0;s.moving=true;s.mvA=an;return ok};
  const hit=(r,mul)=>{if(Math.hypot(pl.x-s.x,pl.y-s.y)<r&&!(pl.inv>0)&&pl.hp>0)hurtPlayer(s,Math.round(s.dmg*mul));for(const al of allies)if(al.ko<=0&&near2(s,al,r))hurtAlly(al,Math.round(s.dmg*mul*.8),s)};
  s.moving=false;
  if(s.state==='idle'||s.state==='rest'){const spd=s.stance==='refl'?30:(rage?78:62);if(d>52)mv(a,spd);
    if(d<60&&s.atkT<=0){s.atkT=rage?.8:1.1;s.swing=.3;s.sw=0;sfx('swing');setTimeout(()=>{if(s.hp>0)hit(64,.75)},120)}
    if(s.st<=0){s.n=(s.n||0)+1;s.mv=['bash','smite','holy','cross','bash','smite','meteor'][s.n%7];s.state='wind';s.st=(s.mv==='holy'?.8:.5)/k;s.da=a}}
  else if(s.state==='wind'){if(s.st>.15)s.da=a;if(s.st<=0){if(s.mv==='bash'){s.state='bash';s.st=.38;sfx('swing')}
      else if(s.mv==='smite'){const n=rage?8:6;for(let i=1;i<=n;i++){const x=s.x+Math.cos(s.da)*i*34,y=s.y+Math.sin(s.da)*i*34;if(!DG.solidAt(x,y))tele(x,y,30,.5+i*.09,Math.round(s.dmg*.8),null,'#ffd040')}if(rage)for(const off of[-.5,.5])for(let i=2;i<=6;i++){const x=s.x+Math.cos(s.da+off)*i*34,y=s.y+Math.sin(s.da+off)*i*34;if(!DG.solidAt(x,y))tele(x,y,26,.6+i*.09,Math.round(s.dmg*.6),null,'#ffd040')}s.swing=.3;s.sw=2;s.state='rest';s.st=1.1}
      else if(s.mv==='cross'){bxCross(s,rage,'#ffd040',Math.round(s.dmg*.65));if(rage)setTimeout(()=>{if(s.hp>0&&boss===s)bxCross(s,false,'#fff0a0',Math.round(s.dmg*.6))},1100);say('阿偉：「聖十字，降臨！」');s.state='rest';s.st=1.2}
      else if(s.mv==='meteor'){bxChase(s,'#ffd040',Math.round(s.dmg*.75),rage?6:4);s.state='rest';s.st=1.3}
      else{const n=rage?20:14;for(let i=0;i<n;i++)shoot(s,i/n*PI*2,{col:'#ffe070',dmg:Math.round(s.dmg*.5),sp:170,h:40});for(let i=0;i<n;i++)setTimeout(()=>{if(s.hp>0)shoot(s,i/n*PI*2+PI/n,{col:'#fff4c0',dmg:Math.round(s.dmg*.5),sp:150,h:40})},350);s.holyT=.8;sfx('throw');s.state='rest';s.st=1.2}}}
  else if(s.state==='bash'){if(!mv(s.da,340))s.st=0;if(d<40)hit(40,.95);if(s.st<=0){s.state='rest';s.st=rage?.8:1.2}}
  if(s.holyT>0)s.holyT-=dt;
  if(s.state!=='bash'&&d<s.rad)touch(s,s.rad)}
function drawWei(s,X,Y){if(!WI.d)return;const Wh=s.hurt>0?'W':'';let key,fi,ang=s.moving?s.mvA:Math.atan2(pl.y-s.y,pl.x-s.x);
  if(s.state==='bash'){key='s';fi=0}else if(s.state==='wind'&&s.mv==='holy'||s.holyT>0){key='s';fi=1}else if(s.state==='wind'){key='a';fi=s.mv==='bash'?1:2}else if(s.swing>0){key='a';fi=s.sw||0}else if(s.stance==='refl'&&!s.moving){key='s';fi=2}else if(s.stance==='phys'&&!s.moving&&s.stFx>0){key='s';fi=3}
  else{const side=Math.abs(Math.cos(ang))>.6;key=side?'l':Math.sin(ang)>0?'d':'u';fi=s.moving?Math.floor(s.t*7):(key==='d'?Math.floor(s.t*2)%2:0)}
  const arr=WI[key+Wh]||WI[key];if(!arr)return;const img=arr[fi%arr.length],right=Math.cos(key==='a'||key==='s'?Math.atan2(pl.y-s.y,pl.x-s.x):ang)>0,flip=key==='l'?right:(key==='a'||key==='s')?!right:false;
  const C=s.stance?WST[s.stance][2]:'#ffffff';ctx.globalAlpha=.28+.12*Math.sin(time*6);ctx.fillStyle=C;ctx.beginPath();ctx.ellipse(X,Y-38,34,48,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(s.stance==='refl'){ctx.strokeStyle='#a0f8ff';ctx.lineWidth=2;ctx.globalAlpha=.7;ctx.beginPath();ctx.ellipse(X,Y-38,38+Math.sin(time*8)*2,52,0,0,7);ctx.stroke();ctx.globalAlpha=1}
  if(s.state==='wind'&&s.mv!=='holy'){ctx.globalAlpha=.4;ctx.fillStyle='#ffd040';for(let r=0;r<(s.mv==='bash'?140:220);r+=5)ctx.fillRect(Math.round(X+Math.cos(s.da)*r)-1,Math.round(Y-8+Math.sin(s.da)*r)-1,3,3);ctx.globalAlpha=1}
  if(s.hp<s.max*.3){ctx.globalAlpha=.2;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-38,30,46,0,0,7);ctx.fill();ctx.globalAlpha=1}
  ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,20,6,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2));
  if(s.stance){const t=WST[s.stance];ctx.font='bold 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#120c18';const ty=Math.round(Y-img.height-6);ctx.strokeText('〔'+t[0]+'〕'+t[1],X,ty);ctx.fillStyle=t[2];ctx.fillText('〔'+t[0]+'〕'+t[1],X,ty);ctx.textAlign='start'}}
function throwBanana(s,tx,ty){hazards.push({type:'banana',x:s.x,y:s.y-40,sx:s.x,sy:s.y-40,tx,ty,t:0,life:9,dur:.7})}
function updateBanana(h,dt){if(h.dur){const p=Math.min(1,h.t/h.dur);h.x=h.sx+(h.tx-h.sx)*p;h.y=h.sy+(h.ty-h.sy)*p-Math.sin(PI*p)*60;if(p>=1){h.dur=0;h.x=h.tx;h.y=h.ty;h.t=0;h.life=8;sfx('splat')}return}
  if(Math.hypot(pl.x-h.x,pl.y-h.y)<14&&!(pl.stun>0)){pl.stun=1.3;pl.kx=pl.ky=0;pop(pl.x,pl.y-64,'滑倒！','#ffe040');sfx('hurt');h.life=0}}
function drawBanana(h){const X=Math.round(h.x)-camX,Y=Math.round(h.y)-camY;if(h.dur){ctx.save();ctx.translate(X,Y);ctx.rotate(h.t*14);ctx.fillStyle='#3a2a08';ctx.fillRect(-5,-2,10,5);ctx.fillStyle='#ffe040';ctx.fillRect(-4,-1,8,3);ctx.fillStyle='#fff8a0';ctx.fillRect(-3,-1,4,1);ctx.restore();return}
  ctx.globalAlpha=Math.min(1,h.life);ctx.fillStyle='#3a2a08';ctx.fillRect(X-6,Y-3,12,5);ctx.fillStyle='#ffd830';ctx.fillRect(X-5,Y-2,4,3);ctx.fillRect(X+1,Y-2,4,3);ctx.fillRect(X-2,Y-3,4,2);ctx.fillStyle='#fff8a0';ctx.fillRect(X-4,Y-2,2,1);ctx.globalAlpha=1}

/* ===== 樓層魔物池與王設定 ===== */
FLOORS[2].pool=['rat','spider','frog','plant','beetle'];FLOORS[3].pool=['imp','wisp','golem','lizard','lich'];
FLOORS[4].pool=['frostling','frostling','icebat','icebat','snowmage'];FLOORS[5].pool=['sporeling','leech','leech','shroomknight','sporeling'];
FLOORS[6].pool=['skelarcher','bonehound','bonehound','wraith','skelarcher'];FLOORS[7].pool=['crystalgolem','gemscarab','gemscarab','prism','prism'];
FLOORS[8].pool=['shade','shade','voideye','nightstalker','voideye'];FLOORS[9].pool=['magmaslime','firebat','firebat','salamander','magmaslime'];
FLOORS[10].pool=['ashknight','cinderwraith','ashlich','cinderwraith','ashknight'];
{const NM={4:'冰晶巨狼 芬里',5:'菌王 莫爾',6:'骸骨領主 格拉斯',7:'晶核守衛 璀璨',8:'深淵之眼 諾克斯',9:'炎龍 伊格尼',10:'第一章魔王 阿鴻'};for(let f=4;f<=10;f++){FLOORS[f].boss.bk=f;FLOORS[f].boss.name=NM[f]}FLOORS[10].boss.hp=12000;FLOORS[10].boss.dmg=70}
BOSSX[10]={img:'b10',sc:4,moves:['spell','banana','cage','aoe','blink','spiral','banana','cross','summon','chase'],col:'#c070ff',eff:null,summon:'cinderwraith'};
SPN.c21=spr(["........kkkkkkk.....", "......kkMMGMMMMkk...", ".....kMMGGMMMGMMMk..", "....kMGMkkkkkMMGMMk.", "....kMMkGGGGGkMMMMk.", "...kMMkGkkkkGGkMGMk.", "...kMGkGkMMkGkMMMMk.", "...kMMkGkkkMGkGMMk..", "....kMMkGGGGkMMMk...", ".....kkMMMMMMMkk....", "..k...kkkkkkkk......", ".kEk.kSSSSSSSSSkk...", "kSSSkSSSSSSSSSSSSSk.", "kSeSSSSSSSSSSSSSSSSk", ".kSSSSSSSSSSSSSSSkk.", "..kkkkkkkkkkkkkkk..."],{"k": "#0a1a0a", "M": "#4a8a3a", "G": "#9ad070", "S": "#c8b088", "E": "#c8b088", "e": "#202020"});
SPN.c22=spr([".....kkkk.........", "....kYYYYk........", "...kYkkkkYk.......", "...kYYYYYYk.......", "....kkYYkk........", "...kkHHHHkk.......", "..kHHHHHHHHk......", "..kHSeSSeSHk......", "..kHSSSSSSHk......", "...kSSkkSSk.......", "..kBBBBBBBBk......", ".kBBWBBBBWBBk.....", ".kBBBBBBBBBBk.....", "..kFFFFFFFFk......", "...kFFFFFFk..kk...", "....kFFFFFk.kFFk..", ".....kFFFFkkFFFk..", "......kkFFFFFkk...", "........kkkkk....."],{"k": "#0a1424", "Y": "#e8c050", "H": "#3aa8c8", "S": "#e8d0c0", "e": "#205080", "B": "#4a7ad8", "W": "#c0e8ff", "F": "#2a8aa8"});
SPN.c23=spr(["......kkkkkkk.......", ".....kRRRRRRRk......", ".....kRkYYYkRk......", ".....kRRRRRRRk......", "...kkkkkkkkkkkkk....", "..kRRkMMMMMMMkRRk...", ".kRRkMMOMMMOMMkRRk..", ".kRRkMMMMMMMMMkRRk..", ".kMMkMMkkkkkMMkMMk..", ".kMMkMMkYYYkMMkMMk..", ".kkkkMMkkkkkMMkkkk..", "..kMk.kMMMMMMk.kMk..", "..kkk.kMMkMMMk.kkk..", "......kMMkkMMk......", ".....kRRMk.kMRRk....", ".....kkkkk.kkkkk...."],{"k": "#140c08", "R": "#9a5a2a", "M": "#7a6a5a", "Y": "#ffb040", "O": "#ff4020"});
SPN.c24=spr(["......kkkkkk......", "....kkWWWWWWkk....", "...kWWBBBBBBWWk...", "..kWWBSSSSSSBWWk..", "..kWBSSeSSeSSBWk..", "..kWBSSSSSSSSBWk..", "..kWBBSSkkSSBBWk..", "...kWBBSSSSBBWk...", "..kWWWBBBBBBWWWk..", ".kWWLLWWWWWWLLWWk.", ".kWLLLLWWWWLLLLWk.", "kWWLLLLLLLLLLLLWWk", "kWLLLLLLLLLLLLLLWk", "kWLLLLLLLLLLLLLLWk", ".kWWLLLLLLLLLLWWk.", "..kkkkkkkkkkkkkk.."],{"k": "#0a1424", "W": "#f0f8ff", "B": "#203050", "S": "#e8f0f8", "e": "#60c0ff", "L": "#a8d8f0"});
SPN.c25=spr(["..kk.....kk.....kk..", ".kGGk...kGGk...kGGk.", ".kGGGkkkGGGGkkkGGGk.", "..kGGGGGGGGGGGGGGk..", "...kGGGkGGGGGkGGGk..", "....kBBBBBBBBBBBk...", "....kBBBBBBBBBBBk...", "....kBYYBBBBBYYBk...", "....kBBBBBBBBBBBk...", "....kBBBkkkkkBBBk...", "..kkkBBBBBBBBBBBkkk.", ".kBBkBBBBBBBBBBBkBBk", "kBBk.kBBBBBBBBBk.kBk", "kk...kBBBkkkBBBk..kk", ".....kBBk...kBBk....", "....kBBBk...kBBBk...", "....kkkkk...kkkkk..."],{"k": "#120c06", "G": "#4a8a2a", "B": "#6a4a2a", "Y": "#e0f060"});
SPN.c26=spr([".......kkkk.......", "......kYYYYk......", ".....kYYYYYYk.....", ".....kYYYYYYk.....", "....kYYYYYYYYk....", ".....kkkkkkkk.....", "....kGGGGGGGGk....", "...kGGkGGGGkGGk...", "...kGGrGGGGrGGk...", "...kGGGGGGGGGGk...", "..kGGGGkkkkGGGGk..", "..kGGGGGGGGGGGGk..", ".kGGGGGGGGGGGGGGk.", ".kGGGGGGGGGGGGGGk.", ".kGGkGGGkkGGGkGGk.", "..kk.kGk..kGk.kk..", "......k....k......"],{"k": "#101820", "Y": "#c8a040", "G": "#8ab8a8", "r": "#ff4040"});
SPN.c27=spr(["................kk..", "...............kSk..", "..............kSSk..", ".....kkkkk...kSSk...", "....kSSSSSk..kSk....", "...kSSeSeSSkkSSk....", "kk.kSSSSSSSSSSk.....", "kSkkSSSSSSSSSSk.....", "kSSkSSSSSSSSSk......", ".kkSSSSSSSSSSSkk....", ".kSkSkSSkSSkSkSk....", "kSk.kk.kk.kk.kk.kS..", "kk...............kk."],{"k": "#1a1006", "S": "#d0a050", "e": "#ff3030"});
SPN.c28=spr(["....YY...........", "...YYk...........", "..YYk...kkkkk....", "..YYk..kPPPPPk...", "..YYk.kPPPPPPPk..", "...YYkkPSSSSSPk..", "....YYkPSeSeSPk..", "......kPSSSSSPk..", "......kkPSSSPkk..", ".....kPPPPPPPPPk.", "....kPPPWPPPPPPPk", "....kPPWWWPPPPPPk", "....kPPPWPPPPPPPk", "....kPPPPPPPPPPPk", ".....kPPPPPPPPPk.", ".....kkkkkkkkkkk."],{"k": "#0c0818", "Y": "#f0e890", "P": "#4a3a90", "S": "#e8d8f0", "e": "#a060ff", "W": "#c0b0ff"});
SPN.c29=spr(["..kk..........kk....", ".kRRk........kRRk...", ".kRRRkkkkkkkkRRRk...", "..kRRRRRRRRRRRRk....", "..kRYYRRRRRRYYRk....", "..kRYkRRRRRRkYRk....", "..kRRRRRRRRRRRRk....", "..kRRRkWkkWkRRRk....", "...kRRRRRRRRRRk.kk..", "..kOOkkkkkkkkOOkOOk.", ".kOOOOOOOOOOOOOOOk..", ".kOOROOOOOOOOROOk...", ".kOOOOOOOOOOOOOOk...", "..kOOk.kOOk.kOOk....", "..kkk..kkk..kkk....."],{"k": "#200804", "R": "#c8401a", "Y": "#ffe040", "O": "#e87020", "W": "#ffffff"});
Object.assign(BOSSX,{21:{img:'c21',sc:4,moves:['slam','rain','sig','slam','wave'],col:'#7ad050',eff:'poison',summon:'leech'},
 22:{img:'c22',sc:4,moves:['ring','fan','wave','sig','ring'],col:'#6ac8ff',eff:'slow',summon:'frog'},
 23:{img:'c23',sc:4,moves:['dash','fan','slam','dash','sig'],col:'#ffb040',eff:null,summon:'gemscarab'},
 24:{img:'c24',sc:4,moves:['blink','ring','rain','sig','fan'],col:'#a8e0ff',eff:'slow',summon:'icebat'},
 25:{img:'c25',sc:4,moves:['rain','slam','sig','wave','rain'],col:'#9ad050',eff:'poison',summon:'plant'},
 26:{img:'c26',sc:4,moves:['blink','wave','ring','sig','blink'],col:'#c8a040',eff:null,summon:'wraith'},
 27:{img:'c27',sc:4,moves:['dash','fan','slam','sig','dash'],col:'#d0a050',eff:'poison',summon:'beetle'},
 28:{img:'c28',sc:4,moves:['blink','ring','fan','rain','sig'],col:'#a080ff',eff:null,summon:'shade'},
 29:{img:'c29',sc:4,moves:['dash','rain','fan','wave','sig','dash'],col:'#ff7a30',eff:'burn',summon:'firebat'}});
for(let b=21;b<=29;b++){const B=BOSSX[b],im=big(SPN[B.img],B.sc);MOBIMG['bx'+b]=im;MOBIMG['bx'+b+'W']=whiten(im);MOBIMG['bx'+b+'R']=tint(im,'rgba(255,40,40,.3)')}
