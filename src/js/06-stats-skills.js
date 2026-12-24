/* ===== 角色數值／技能／裝備 ===== */
const ITEMS={
 w1:{slot:'weapon',name:'旅人短劍',atk:3,desc:'輕巧好用的短劍。'},
 w2:{slot:'weapon',name:'鐵匠長劍',atk:7,agi:-1,desc:'葛倫打造的長劍，沉但鋒利。'},
 w3:{slot:'weapon',name:'學者手杖',atk:1,int:4,desc:'刻有符文的手杖，能提升魔力。'},
 a1:{slot:'armor',name:'旅行斗篷',def:2,desc:'擋風遮雨的藍色斗篷。'},
 a2:{slot:'armor',name:'鑲釘皮甲',def:5,agi:-1,desc:'厚實耐打的皮甲。'},
 a3:{slot:'armor',name:'學者長袍',def:1,int:3,desc:'寬鬆的長袍，便於施法。'},
 c1:{slot:'acc',name:'幸運草護符',agi:2,desc:'據說能帶來好運。'},
 c2:{slot:'acc',name:'生命墜飾',vit:3,desc:'溫暖的紅色寶石。'},
 c3:{slot:'acc',name:'魔力戒指',mp:15,desc:'戒面閃著藍光。'}};
const SLOTN={weapon:'武器',armor:'防具',acc:'飾品'},STATN={str:'力量',vit:'體力',int:'智力',agi:'敏捷'};
const STATD={str:'提升攻擊力（每點 +2）',vit:'提升生命上限與防禦',int:'提升魔力上限與魔法攻擊（彈鼻屎）',agi:'提升移動速度'};
const SKILLS={nose:{name:'彈鼻屎',mp:6,cd:3,range:256,lv:5,el:'毒',desc:'單體毒屬性魔法攻擊：按住先挖鼻孔蓄力（至少 0.4 秒），放開後用手指把鼻屎彈向鎖定的敵人。蓄力越久傷害越高（90%～200% 魔法攻擊力），並有 30%～70% 機率讓敵人中毒 4 秒，每秒受到傷害。傷害隨「智力」提升。'}};
Object.assign(pl,{base:{str:5,vit:5,int:5,agi:5},pts:5,eq:{weapon:'w1',armor:'a1',acc:null},bag:Object.keys(ITEMS),slot:['nose',null],kills:0,spin:0,dash:0,cd:0,atkP:10,defP:2,spd:100});
function totals(){const t={...pl.base,atk:0,def:0,mp:0};{const bb=blessStats();for(const k in bb)t[k]+=bb[k]}for(const id of Object.values(pl.eq)){if(!id)continue;for(const k of['str','vit','int','agi','atk','def','mp'])t[k]+=itemStat(id,k)}return t}
function derive(t){return{max:Math.round((60+t.vit*8+pl.lv*10)*(1+riftB('hp'))),maxMp:20+t.int*4+t.mp+pl.lv*2,atk:4+t.str*2+t.atk,matk:Math.round(4+t.int*2.5)+pl.lv,def:Math.floor(t.vit/2)+t.def,spd:Math.round(100+36*(1-Math.exp(-t.agi/30)))}}
function recalc(full){const d=derive(totals()),hr=pl.max?pl.hp/pl.max:1;pl.max=d.max;pl.maxMp=d.maxMp;pl.atkP=d.atk;pl.matkP=d.matk;pl.defP=d.def;pl.spd=d.spd;
  if(full){pl.hp=pl.max;pl.mp=pl.maxMp}else{pl.hp=Math.max(1,Math.min(pl.max,Math.round(pl.max*hr)));pl.mp=Math.min(pl.mp,pl.maxMp)}pl.ghost=Math.min(Math.max(pl.ghost,pl.hp),pl.max)}
recalc(true);
const pops=[];function pop(x,y,t,c){const s=typeof t==='number'?String(Math.round(t)):String(t),sk=/！$/.test(s)&&s.length>=3;/* 技能名稱提示字（「XXX！」）往上移、停久一點、字大一點 */pops.push({x,y:sk?y-30:y,t:s,c,life:sk?1.3:.9,sk:sk?1:0,age:0})}
function killSlime(s){if(s.kind==='wboss')return;if(riftB('vamp')&&pl.hp>0)pl.hp=Math.min(pl.max,pl.hp+pl.max*riftB('vamp'));if(AF('killheal')&&pl.hp>0)pl.hp=Math.min(pl.max,pl.hp+pl.max*.03*AF('killheal'));if(s.siege)siegeKill(s);else{dropGold(s);dropMat(s)}dropHeart(s);STA.kills++;petOnKill(s);xmOnKill(s);STA.kk=STA.kk||{};const kn=s.kind||'slime';STA.kk[kn]=(STA.kk[kn]||0)+1;if(!s.kind||s.kind==='slime'||s.kind==='gslime'||s.kind==='magmaslime')STA.slimes++;if(s.kind==='boss'){STA.boss++;STA.bossSet[curCh+'-'+curFloor]=1;if(scene==='dungeon'&&cutOk()&&!cutSeen(curCh,'post')){const c=curCh;setTimeout(()=>{if(scene==='dungeon'&&curCh===c)cutPlay(c,'post')},2400)}}burst(s.x,s.y-10,['#7a3ab0','#d0a0ff','#4a1e78','#ffe070'],16,80);if(scene==='village'&&(!s.kind||s.kind==='slime'))setTimeout(()=>{if(scene==='village')spawnSlime()},4000);pl.kills++;sfx('kill');gainExp(s.kind==='boss'&&clr()[curFloor]?Math.round((s.exp||12)/2):(s.exp||12));if(s.kind==='boss')onBossDead(s)}
function hitSlime(s,mult,fromX,fromY,col,mag){mult*=1+petP('atk');if(!losOK(fromX??pl.x,fromY??pl.y,s.x,s.y))return;engage(s);if((s.kind==='boss'||s.kind==='wboss')&&AF('bossdmg'))mult*=1+.2*AF('bossdmg');let crit=0;if(AF('crit')&&Math.random()<.15*AF('crit')){mult*=2;crit=1}const dmg=bossGuard(s,Math.max(1,Math.round((mag?pl.matkP:pl.atkP)*mult*atM()*(.85+Math.random()*.3))),mag?'mag':'phys',pl);const was=s.hp;s.hp-=dmg;if(AF('leech')&&pl.hp>0)pl.hp=Math.min(pl.max,pl.hp+dmg*.05*AF('leech'));dmgRec('me',Math.min(dmg,Math.max(0,was)));s.hurt=.18;const dx=s.x-fromX,dy=s.y-fromY,k=Math.hypot(dx,dy)||1;s.kx=dx/k*150;s.ky=dy/k*150;if(SET.shake)shake=.12;
  burst(s.x,s.y-10,col?['#c8f060','#6a9a20']:['#ffffff','#d0a0ff'],6,50);if(crit)critFx(s,dmg);else pop(s.x,s.y-26,dmg,col||'#fff4d0');sfx('hit');if(was>0&&s.hp<=0)killSlime(s);return dmg}
/* ===== 技能：彈鼻屎（單體・毒屬性魔法） ===== */
const NOSE={min:.4,max:1.4,range:256};const boogers=[];let charge=null;
const ATK_RANGE=192,shots=[];
var actMouse=false;
/* J／攻擊鍵：直接鎖定射程內最近的敵人 */
function losOK(x0,y0,x1,y1){if(scene!=='dungeon'||!DG||!DG.solidAt)return true;const L=Math.hypot(x1-x0,y1-y0),n=Math.ceil(L/6);for(let i=1;i<n;i++){const t=i/n;if(t*L<6||(1-t)*L<10)continue;if(DG.solidAt(x0+(x1-x0)*t,y0-4+(y1-y0)*t))return false}return true}
const seeMe=s=>losOK(pl.x,pl.y,s.x,s.y);
function nearestFoe(R){let best=null,bd=R;for(const s of slimes){if(s.hp<=0||!seeMe(s))continue;const d=Math.hypot(s.x-pl.x,s.y-pl.y);if(d<=bd){bd=d;best=s}}return best}
function pickTargetR(R){if(mouseAim&&time-mouseAim.t<4){let best=null,bd=110;for(const s of slimes){if(s.hp<=0||Math.hypot(s.x-pl.x,s.y-pl.y)>R||!seeMe(s))continue;const d=Math.hypot(s.x-mouseAim.x,s.y-mouseAim.y);if(d<bd){bd=d;best=s}}return best}let best=null,bs=1e9;const b=BASE[pl.dir];for(const s of slimes){if(s.hp<=0||!seeMe(s))continue;const dx=s.x-pl.x,dy=s.y-pl.y,d=Math.hypot(dx,dy);if(d>R)continue;let rel=Math.atan2(dy,dx)-b;rel=Math.abs(Math.atan2(Math.sin(rel),Math.cos(rel)));const sc=d*(rel<1?1:1.8);if(sc<bs){bs=sc;best=s}}return best}
function fireShot(T){const sx=pl.x+(pl.dir==='left'?-8:pl.dir==='right'?8:0),sy=pl.y-26;let a;if(T&&T.hp>0)a=Math.atan2(T.y-12-(T.z||0)-sy,T.x-sx);else if(mouseAim&&time-mouseAim.t<4)a=Math.atan2(mouseAim.y-14-sy,mouseAim.x-sx);else a=BASE[pl.dir];const sp=430;shots.push({x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:ATK_RANGE/sp+.05,T,pc:AF('pierce')});if(AF('split'))for(const da of[-.3,.3])shots.push({x:sx,y:sy,vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp,life:ATK_RANGE/sp+.05,m:.5*AF('split'),sp:1,pc:AF('pierce')});if(AF('dbl')){const a2=a+(Math.random()-.5)*.12;shots.push({x:sx-Math.cos(a2)*30,y:sy-Math.sin(a2)*30,vx:Math.cos(a2)*sp,vy:Math.sin(a2)*sp,life:ATK_RANGE/sp+.12,T,dl:.07})}sfx('throw')}
function updateShots(dt){for(let i=shots.length-1;i>=0;i--){const b=shots[i];if(b.dl>0){b.dl-=dt;continue}b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.random()<.7)parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.18,col:'#bfe6ff'});
    if(b.life<=0||(scene==='dungeon'&&DG.solidAt(b.x,b.y+22))){shots.splice(i,1);continue}
    for(const s of slimes){if(s.hp<=0)continue;const r=s.kind==='boss'||s.kind==='wboss'?(s.rad||30):14;if(Math.hypot(s.x-b.x,s.y-12-(s.z||0)-b.y)<r&&!(b.hit&&b.hit.includes(s))){hitSlime(s,b.m||1,b.x-b.vx*.05,b.y-b.vy*.05);if(AF('chain')&&!b.sp)chainLightning(s);if(b.pc>0){b.pc--;(b.hit=b.hit||[]).push(s);break}shots.splice(i,1);break}}}}
function drawShots(){for(const b of shots){const X=Math.round(b.x)-camX,Y=Math.round(b.y)-camY,a=Math.atan2(b.vy,b.vx);ctx.globalAlpha=.35;ctx.fillStyle='#8ac8ff';ctx.fillRect(X-4,Y-4,8,8);ctx.globalAlpha=1;for(let k=0;k<6;k++){ctx.fillStyle=k<2?'#ffffff':'#a8d8ff';ctx.fillRect(Math.round(X-Math.cos(a)*k*1.5)-1,Math.round(Y-Math.sin(a)*k*1.5)-1,k<2?3:2,k<2?3:2)}}}
function keyAim(){const kx=(K2.right?1:0)-(K2.left?1:0)+(pad.x||0),ky=(K2.down?1:0)-(K2.up?1:0)+(pad.y||0);return Math.hypot(kx,ky)>.2?Math.atan2(ky,kx):null}
function aimAng(){const k=keyAim();if(k!==null)return k;if(mouseAim&&time-mouseAim.t<4)return Math.atan2(mouseAim.y-pl.y,mouseAim.x-pl.x);return pl.aimA!=null?pl.aimA:BASE[pl.dir]}
/* 單體技能：直接鎖定射程內最近的敵人（滑鼠右鍵蓄力時改以滑鼠位置瞄準）；非指定技（哈啾）才依 WASD 決定方向 */
function pickTarget(){if(charge&&charge.viaM&&mouseAim)return pickTargetR(NOSE.range);return nearestFoe(NOSE.range)}
function startCharge(i){const id=pl.slot[i];if(!id||charge||pl.stun>0||pl.cd>0||talk||menuOpen)return;const S=SKILLS[id];
  if(pl.lv<S.lv){say(S.name+'：Lv '+S.lv+' 解鎖');sfx('err');return}if((pl.cds[id]||0)>0){say(S.name+' 冷卻中（'+pl.cds[id].toFixed(1)+' 秒）');sfx('err');return}if(pl.mp<S.mp){say('魔力不足');sfx('err');return}
  charge={t:0,rel:false,slot:i,target:null,dig:0};pop(pl.x,pl.y-60,S.ch||'挖……','#e8d8a8');sfx('dig')}
function releaseCharge(i){if(charge&&charge.slot===i)charge.rel=true}
function throwBooger(){const S=SKILLS.nose,pw=Math.min(1,(charge.t-NOSE.min)/(NOSE.max-NOSE.min)),T=charge.target&&charge.target.hp>0?charge.target:pickTarget();pl.mp-=S.mp;pl.cds.nose=S.cd||0;skillFlare(pl.x,pl.y,'#a8e060');pl.cd=.35;
  const sx=pl.x+(pl.dir==='left'?-6:pl.dir==='right'?6:0),sy=pl.y-30;let tx,ty;if(T){tx=T.x;ty=T.y-10}else{const b=aimAng();tx=pl.x+Math.cos(b)*150;ty=pl.y-10+Math.sin(b)*150}
  const d=Math.hypot(tx-sx,ty-sy);boogers.push({sx,sy,tx,ty,T,t:0,dur:.1+d/900,pw,h:4+d*.02});pop(pl.x,pl.y-60,'彈！','#c8f060');sfx('throw');charge=null}
function updateNose(dt){if(charge){charge.t+=dt;charge.dig+=dt;if(charge.dig>.12){charge.dig=0;parts.push({x:pl.x+(Math.random()-.5)*6,y:pl.y-40,vx:(Math.random()-.5)*20,vy:-25,life:.35,col:Math.random()<.5?'#9ab040':'#c8d070'})}
    if(!charge.target||charge.target.hp<=0||Math.hypot(charge.target.x-pl.x,charge.target.y-pl.y)>NOSE.range)charge.target=pickTarget();
    if((charge.rel&&charge.t>=NOSE.min)||charge.t>=NOSE.max){if(pl.slot[charge.slot]==='sneeze'){const pw=Math.min(1,(charge.t-NOSE.min)/(NOSE.max-NOSE.min));charge=null;sneeze(pw)}else throwBooger()}}
  for(let i=boogers.length-1;i>=0;i--){const g=boogers[i];g.t+=dt;if(g.T&&g.T.hp>0){g.tx=g.T.x;g.ty=g.T.y-10}if(g.t<g.dur)continue;boogers.splice(i,1);
    burst(g.tx,g.ty,['#9ab040','#c8f060','#5a7a20','#e0ffb0'],22,90);fxRing(g.tx,g.ty+8,'#b8f060',6,30+22*g.pw,.4,3);fxRing(g.tx,g.ty+8,'#ffffff',4,18+12*g.pw,.25,1.5);sfx('splat');
    const T=g.T;if(T&&T.hp>0&&Math.hypot(T.x-g.tx,T.y-10-g.ty)<30){hitSlime(T,.9+1.1*g.pw,g.sx,g.sy,'#c8f060',true);if(T.hp>0&&Math.random()<.3+.4*g.pw){T.poison={t:4,acc:0};pop(T.x,T.y-38,'中毒','#9cf080')}}}
  for(const s of slimes){if(!s.poison||s.hp<=0)continue;s.poison.t-=dt;s.poison.acc+=dt;if(Math.random()<dt*4)parts.push({x:s.x+(Math.random()-.5)*14,y:s.y-14,vx:0,vy:-18,life:.5,col:'#9cf080'});
    if(s.poison.acc>=1){s.poison.acc-=1;const dm=Math.max(2,Math.round(pl.matkP*.25));s.hp-=dm;pop(s.x,s.y-26,dm,'#9cf080');if(s.hp<=0){killSlime(s);continue}}if(s.poison.t<=0)s.poison=null}}
const SLIME_P=(()=>{const c=cv(24,20),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(SLIME,0,0,24,20);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(110,210,70,.5)';g.fillRect(0,0,24,20);return c})();
function drawNose(){for(const g of boogers){const p=Math.min(1,g.t/g.dur),x=Math.round(g.sx+(g.tx-g.sx)*p-camX),gy=g.sy+(g.ty-g.sy)*p,y=Math.round(gy-Math.sin(p*PI)*g.h-camY);const r=3+3*(g.pw||0),vx=g.tx-g.sx,vy=(g.ty-g.sy)-Math.cos(p*PI)*g.h*PI,vl=Math.hypot(vx,vy)||1,ux=vx/vl,uy=vy/vl;
    for(let k=0;k<2;k++)parts.push({x:x+camX,y:y+camY,vx:(Math.random()-.5)*18,vy:(Math.random()-.5)*18,life:.35,col:Math.random()<.5?'#9cf080':'#e0ffb0'});
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25;ctx.fillStyle='#9cf080';ctx.beginPath();ctx.arc(x,y,r+6,0,7);ctx.fill();ctx.restore();
    ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,Math.round(gy-camY)+8,r,r*.35,0,0,7);ctx.fill();ctx.globalAlpha=1;
    for(let k=3;k>=1;k--){ctx.fillStyle=k===1?'#7a9a28':'#5a7a20';ctx.beginPath();ctx.arc(x-ux*k*r*.9,y-uy*k*r*.9,Math.max(1,r*(1-k*.25)),0,7);ctx.fill()}
    ctx.fillStyle='#1e2808';ctx.beginPath();ctx.arc(x,y,r+1,0,7);ctx.fill();ctx.fillStyle='#8ab030';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='#b8d850';ctx.beginPath();ctx.arc(x-r*.25,y-r*.25,r*.6,0,7);ctx.fill();
    ctx.fillStyle='#f0ffc8';ctx.fillRect(Math.round(x-r*.45),Math.round(y-r*.5),2,2);ctx.fillStyle='#4a6a18';ctx.fillRect(Math.round(x+r*.3),Math.round(y+r*.2),2,1)}
  if(!charge)return;if(pl.slot[charge.slot]==='sneeze'){const bb=aimAng(),X2=Math.round(pl.x)-camX,Y2=Math.round(pl.y)-camY-12,R2=SKILLS.sneeze.range,k2=Math.min(1,charge.t/NOSE.max);ctx.save();ctx.globalAlpha=.1+.12*k2;ctx.fillStyle='#5ac0ff';ctx.beginPath();ctx.moveTo(X2,Y2);ctx.arc(X2,Y2,R2,bb-.9,bb+.9);ctx.closePath();ctx.fill();ctx.globalAlpha=.55+Math.sin(time*8)*.2;ctx.strokeStyle='#bfe8ff';ctx.lineWidth=1.5;ctx.stroke();ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(X2,Y2,R2*k2,bb-.9,bb+.9);ctx.stroke();ctx.restore();return}const T=charge.target,k=Math.min(1,charge.t/NOSE.max),X=Math.round(pl.x)-camX,Y=Math.round(pl.y)-camY;ctx.globalAlpha=.6+Math.sin(time*6)*.15;ctx.fillStyle='#c8f060';for(let a=0;a<PI*2;a+=.012)ctx.fillRect(Math.round(X+Math.cos(a)*NOSE.range),Math.round(Y-12+Math.sin(a)*NOSE.range),2,2);ctx.globalAlpha=.06;ctx.beginPath();ctx.arc(X,Y-12,NOSE.range,0,7);ctx.fill();ctx.globalAlpha=1;
  for(let a=0;a<k*PI*2;a+=.09){ctx.fillStyle=charge.t>=NOSE.min?'#c8f060':'#e8d8a8';ctx.fillRect(Math.round(X+Math.sin(a)*16),Math.round(Y+2-Math.cos(a)*6),1,1)}
  if(T){const tx=Math.round(T.x)-camX,ty=Math.round(T.y-10-T.z)-camY,r=14+Math.round(Math.sin(time*10)),c='#c8f060';ctx.fillStyle=c;for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.fillRect(tx+sx*r-(sx>0?3:0),ty+sy*r,4,1);ctx.fillRect(tx+sx*r,ty+sy*r-(sy>0?3:0),1,4)}}}
function drawPops(dt){ctx.font='bold 9px ui-monospace,Menlo,monospace';ctx.textAlign='center';for(let i=pops.length-1;i>=0;i--){const q=pops[i];q.life-=dt;q.y-=dt*22;if(q.life<=0){pops.splice(i,1);continue}
  const x=Math.round(q.x-camX),y=Math.round(q.y-camY);q.age=(q.age||0)+dt;ctx.globalAlpha=Math.min(1,q.life*2.5);
  if(q.big||q.crit||q.sk){/* 暴擊數字：先放大再彈回；技能名稱：較大的字 */const sc=q.big?1+Math.max(0,.9-q.age*6):q.crit?1+Math.max(0,.5-q.age*4):1,fs=q.big?17:q.crit?12:11;ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.font=(q.sk?'bold ':'900 ')+fs+'px "Noto Sans TC",ui-monospace,sans-serif';ctx.lineWidth=q.big?5:4;ctx.strokeStyle=q.big||q.crit?'#5a1008':'#1a1018';ctx.strokeText(q.t,0,0);
    if(q.big){const gr=ctx.createLinearGradient(0,-fs,0,2);gr.addColorStop(0,'#ffffff');gr.addColorStop(.45,'#ffe070');gr.addColorStop(1,'#ff7a20');ctx.fillStyle=gr}else ctx.fillStyle=q.c;ctx.fillText(q.t,0,0);ctx.restore();ctx.font='bold 9px ui-monospace,Menlo,monospace';continue}
  ctx.lineWidth=3;ctx.strokeStyle='#1a1018';ctx.strokeText(q.t,x,y);ctx.fillStyle=q.c;ctx.fillText(q.t,x,y)}ctx.globalAlpha=1;ctx.textAlign='start'}

