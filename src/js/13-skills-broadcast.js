/* --- 第二技能（Lv30）、團隊增益、愛心掉落 --- */
const TB={def:0,agi:0,atk:0};
/* 增益效果隨施放者等級成長 */
const bDur=a=>8+(a.lv||1)*.06,bDef=a=>Math.min(.6,.3+(a.lv||1)*.004),bAgi=a=>Math.min(.5,.15+(a.lv||1)*.004),bAtk=a=>Math.min(.8,.2+(a.lv||1)*.006),bToi=a=>Math.min(.8,.4+(a.lv||1)*.005);
const dmM=o=>(TB.def>0?1-(TB.defP||.4):1)*(o&&o.defB>0?1-(o.defBP||.5):1),atM=()=>TB.atk>0?1+(TB.atkP||.3):1;
/* 隊友所有攻擊技能傷害另外 ×(1＋等級×1.2%) */
const SK2={
  ayu:{n:'小陳硬了',mp:22,cd:22,lv:30,d:'全體雙防提升：10 秒內，全隊（含主角）受到的傷害降低 30%＋等級×0.4%（最高 60%），持續 8＋等級×0.06 秒。冷卻 22 秒。'},
  aya:{n:'小陳快點',mp:18,cd:20,lv:30,d:'全體敏捷提升：全隊移動速度 +15%＋等級×0.4%（最高 50%），隊友攻速提升更多，持續 8＋等級×0.06 秒。冷卻 20 秒。'},
  hui:{n:'倒鉤斬',mp:16,cd:9,lv:30,d:'範圍砍擊：甩出倒鉤刀刃，對目標周圍的所有敵人造成 150% 攻擊力的傷害並擊退。冷卻 9 秒。'},
  yun:{n:'老公加油',mp:22,cd:22,lv:30,d:'全體攻擊提升：全隊（含主角）的物理與魔法攻擊 +20%＋等級×0.6%（最高 80%），持續 8＋等級×0.06 秒。冷卻 22 秒。'},
  yang:{n:'拖鞋聲',mp:14,cd:10,lv:30,d:'單體物理攻擊：拖鞋啪啪聲震耳欲聾，造成 170% 攻擊力的傷害，並讓敵人「混亂」4 秒（原地亂晃、不追人，傷害降低 30%）。冷卻 10 秒。'},
  shui:{n:'蹲廁所',mp:14,cd:14,lv:30,d:'單體防禦提升：替血量比例最低的隊員（含主角，低於 65% 時）加防，受到的傷害降低 40%＋等級×0.5%（最高 80%），持續 8＋等級×0.06 秒。冷卻 14 秒。'},
  song:{n:'加班 TWD',mp:0,cd:24,lv:30,d:'全體補魔：全隊（含主角）回復 15＋等級×3.5 的魔力。全隊平均魔力低於 55% 時施放。冷卻 24 秒。'},
  tian:{n:'滿地菸頭',mp:24,cd:16,lv:30,d:'全體火屬性攻擊：在身邊撒滿燒紅的菸頭，對 200 範圍內所有敵人造成 130% 攻擊力的火焰傷害，並讓它們「燃燒」4 秒。冷卻 16 秒。'}};
for(const k in SK2){ALLY_DEF[k].skill2=SK2[k].n;ALLY_DEF[k].desc2=SK2[k].d}
SKILLS.sneeze={name:'哈啾',mp:14,cd:6,range:130,lv:30,el:'水',ch:'哈……',desc:'扇形範圍水屬性魔法：按住吸氣蓄力（至少 0.4 秒），放開後朝前方打一個超大噴嚏，對前方 130 範圍、約 100° 扇形內的所有敵人造成 110%～200% 魔法攻擊力的傷害，並讓它們「濕透」3 秒（移動變慢）。蓄力越久傷害越高。'};
function sneeze(pw){const S=SKILLS.sneeze;pl.mp-=S.mp;pl.cds.sneeze=S.cd;skillFlare(pl.x,pl.y,'#9ad8ff');pl.cd=.4;let b=aimAng();
  const sx=pl.x,sy=pl.y-26;pop(pl.x,pl.y-62,'哈啾！！','#9ad8ff');fxCone(pl.x,pl.y-14,b,S.range,'#5ac0ff');fxRing(pl.x,pl.y,'#9ad8ff',6,44,.45,2);sfx('splat');if(SET.shake)shake=.15;
  for(let k=0;k<46;k++){const a=b+(Math.random()-.5)*1.75,v=80+Math.random()*190;parts.push({x:sx,y:sy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.35,col:['#3aa8f0','#9ad8ff','#ffffff','#5ac0ff'][k%4]})}
  for(const s of slimes){if(s.hp<=0)continue;const dx=s.x-pl.x,dy=s.y-pl.y,d=Math.hypot(dx,dy);if(d>S.range+12)continue;let rel=Math.atan2(dy,dx)-b;rel=Math.abs(Math.atan2(Math.sin(rel),Math.cos(rel)));if(rel>.9&&d>20)continue;
    hitSlime(s,1.1+.9*pw,pl.x,pl.y,'#7ad0ff',true);fxRing(s.x,s.y,'#7ad0ff',4,24,.35,2);if(s.hp>0){s.wet=3;pop(s.x,s.y-40,'濕透','#7ad0ff')}}}
const foes=(x,y,r)=>slimes.filter(s=>s.hp>0&&Math.hypot(s.x-x,s.y-y)<=r);
function team(){return[pl].concat(allies.filter(q=>q.ko<=0))}
function buffFx(col){for(const o of team())for(let k=0;k<10;k++){const an=Math.random()*PI*2;parts.push({x:o.x+Math.cos(an)*10,y:o.y-6,vx:Math.cos(an)*12,vy:-40-Math.random()*30,life:.6,col})}sfx('level')}
function ally2(a,dt){const S=SK2[a.id];if(!S||a.ko>0||(a.lv||1)<S.lv)return;a.sk2T=(a.sk2T||0)-dt;if(a.sk2T>0||a.mp<S.mp||!inCombatZone())return;
  const near=foes(pl.x,pl.y,240),bossOn=!!(boss&&boss.active&&boss.hp>0);if(!near.length&&a.id!=='song')return;
  const go=()=>{a.mp-=S.mp;a.sk2T=S.cd;pop(a.x,a.y-62,S.n+'！','#ffe08a')};const lowHp=team().some(o=>o.hp/o.max<.8);
  switch(a.id){
    case'ayu':if(TB.def<=0&&(bossOn||lowHp)){go();TB.def=bDur(a);TB.defP=bDef(a);buffFx('#c0d0ff');for(const o of team())fxPillar(o.x,o.y,'#8ab0ff');fxRing(a.x,a.y,'#8ab0ff',8,100,.6,3);say(`阿瑜：小陳硬了！全隊受到傷害 -${Math.round(TB.defP*100)}%`)}break;
    case'aya':if(TB.agi<=0&&(bossOn||near.length>=2)){go();TB.agi=bDur(a);TB.agiP=bAgi(a);buffFx('#a0ffb0');for(const o of team())fxPillar(o.x,o.y,'#6aff8a');fxRing(a.x,a.y,'#8affa8',8,100,.6,3);say(`阿雅：小陳快點！全隊速度 +${Math.round(TB.agiP*100)}%`)}break;
    case'yun':if(TB.atk<=0&&(bossOn||near.length>=2)){go();TB.atk=bDur(a);TB.atkP=bAtk(a);buffFx('#ffb0c8');for(const o of team())fxPillar(o.x,o.y,'#ff7a9a');fxRing(a.x,a.y,'#ff9ab8',8,100,.6,3);say(`阿云：老公加油！全隊攻擊 +${Math.round(TB.atkP*100)}%`)}break;
    case'hui':{const T=foes(a.x,a.y,170).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y))[0];if(!T)break;go();fxSlash(T.x,T.y,46,'#ff8ad0');fxRing(T.x,T.y,'#ffb0d8',10,64,.45,3);
      for(const s of foes(T.x,T.y,64))allyHit(a,s,1.5,true);for(let k=0;k<24;k++){const an=k/24*PI*2;parts.push({x:T.x+Math.cos(an)*30,y:T.y-8+Math.sin(an)*12,vx:-Math.sin(an)*90,vy:Math.cos(an)*40,life:.35,col:k%2?'#ffffff':'#ffb0d8'})}sfx('hit');break}
    case'yang':{const T=foes(a.x,a.y,160).filter(s=>!(s.dumb>0))[0];if(!T)break;go();allyHit(a,T,1.7,true);if(T.hp>0){T.dumb=4;T.wa=Math.random()*7;pop(T.x,T.y-44,'混亂','#ffd070');fxStars(T,4)}fxRing(T.x,T.y,'#ffd070',4,40,.4,3);pop(T.x,T.y-58,'啪！啪！','#ffe0b0');sfx('hit');break}
    case'shui':{let w=null,wr=.65;for(const o of team()){const r=o.hp/o.max;if(r<wr&&!(o.defB>0)){wr=r;w=o}}if(!w)break;go();w.defB=bDur(a);w.defBP=bToi(a);fxPillar(w.x,w.y,'#5ab8ff',1.1);fxRing(w.x,w.y,'#9ad8ff',6,40,.5,2);pop(w.x,w.y-52,'防禦↑','#9ad8ff');for(let k=0;k<14;k++){const an=Math.random()*PI*2;parts.push({x:w.x+Math.cos(an)*12,y:w.y-10+Math.sin(an)*6,vx:0,vy:-30,life:.6,col:'#9ad8ff'})}sfx('level');break}
    case'song':{const tm=team(),avg=tm.reduce((s,o)=>s+o.mp/o.maxMp,0)/tm.length;if(avg>=.55)break;go();const v=15+a.lv*3.5;for(const o of tm){const b4=o.mp;o.mp=Math.min(o.maxMp,o.mp+v);pop(o.x,o.y-52,'MP +'+Math.round(o.mp-b4),'#8ab8ff')}for(const o of team())fxPillar(o.x,o.y,'#7a9aff');buffFx('#8ab8ff');break}
    case'tian':{const L=foes(a.x,a.y,200);if(!(L.length>=2||(bossOn&&L.includes(boss))))break;go();fxRing(a.x,a.y,'#ff7a30',10,200,.75,4);fxRing(a.x,a.y,'#ffe070',6,150,.55,2);for(const s of L)fxPillar(s.x,s.y,'#ff8a30',.8);for(const s of L){allyHit(a,s,1.3,true);if(s.hp>0){s.burn=4;s.burnA=a;s.bacc=0}}
      for(let k=0;k<40;k++){const an=Math.random()*PI*2,r=Math.random()*190;parts.push({x:a.x+Math.cos(an)*r,y:a.y+Math.sin(an)*r*.6,vx:0,vy:-20-Math.random()*30,life:.5+Math.random()*.4,col:['#ff9a40','#ffe070','#d84a1c'][k%3]})}if(SET.shake)shake=.18;sfx('kill');break}}}
/* 愛心 */
const HEARTS=[];const HEART_IMG=up2c(spr(['.rr.rr.','rRRrRRr','rRWRRRr','rRRRRRr','.rRRRr.','..rRr..','...r...'],{r:'#5a0a1a',R:'#ff4a6a',W:'#ffd0d8'}));
function dropHeart(s){if(Math.random()<.05)HEARTS.push({x:s.x,y:s.y,z:6,vz:70,t:0})}
let warnT=0;function bossWarnTick(dt){warnT-=dt;if(scene!=='dungeon')return;for(const b of slimes){if(b.kind!=='boss'||b.hp<=0)continue;if(b.state!==b._ps){const big=['aoe','ring','holy','smite','summon','spell'].includes(b.mv)||(typeof isBig==='function'&&isBig()&&b===boss);if(b.state==='wind'&&b.mv==='sig'){sigBanner(b);warnT=.9}else if((b.state==='wind'||b.state==='cast'||b.state==='summon')&&warnT<=0){sfx(big?'warnBig':'warn');warnT=big?.9:.5}b._ps=b.state}}}
function updHearts(dt){updCN(dt);try{wbTick(dt)}catch(e){console.error(e)}if(pl.emote&&pl.emote.t>0)pl.emote.t-=dt;bossWarnTick(dt);tankTick(dt);if(scene==='dungeon'&&pl.hp<=0&&!deathOn&&ONLINE){showDeath();return}updFX(dt);updUlt(dt);{const k=keyAim();if(k!==null)pl.aimA=k}
  if(parts.length>PART_MAX)parts.splice(0,parts.length-PART_MAX);if(FX.length>FX_MAX)FX.splice(0,FX.length-FX_MAX);if(pops.length>POP_MAX)pops.splice(0,pops.length-POP_MAX);for(const k of['def','agi','atk'])TB[k]=Math.max(0,TB[k]-dt);for(const o of[pl].concat(allies))if(o.defB>0)o.defB-=dt;
  for(const a of allies)ally2(a,dt);
  if(!STA.snz&&pl.lv>=30){STA.snz=1;const i=pl.slot.indexOf(null);if(i>=0){pl.slot[i]='sneeze';updateSkillBtns()}say('學會新技能「哈啾」！可在「技能」視窗（H）設定按鍵');sfx('level')}
  for(const a of allies){const S=SK2[a.id];if(S&&(a.lv||1)>=30&&!STA['s2'+a.id]){STA['s2'+a.id]=1;say(a.name+' 學會新技能「'+S.n+'」！')}}
  for(let i=HEARTS.length-1;i>=0;i--){const h=HEARTS[i];h.t+=dt;h.vz-=220*dt;h.z=Math.max(0,h.z+h.vz*dt);if(h.z===0)h.vz=Math.abs(h.vz)>30?-h.vz*.35:0;
    const d=Math.hypot(pl.x-h.x,pl.y-h.y);if(d<70&&h.t>.4){h.x+=(pl.x-h.x)*Math.min(1,dt*6);h.y+=(pl.y-h.y)*Math.min(1,dt*6)}
    if(d<16&&h.t>.4&&pl.hp>0){HEARTS.splice(i,1);STA.hearts=(STA.hearts||0)+1;const v=Math.round(pl.max*.2),b4=pl.hp;pl.hp=Math.min(pl.max,pl.hp+v);pop(pl.x,pl.y-58,'HP +'+Math.round(pl.hp-b4),'#ff7a9a');sfx('level');burst(pl.x,pl.y-20,['#ff4a6a','#ffd0d8','#ffffff'],14,60);continue}
    if(h.t>20)HEARTS.splice(i,1)}}
function drawLH(){for(const h of HEARTS){if(h.t>15&&Math.floor(h.t*8)%2)continue;const X=Math.round(h.x)-camX,Y=Math.round(h.y-h.z-4+Math.sin(time*4+h.x)*1.5)-camY;ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.fillRect(Math.round(h.x)-camX-4,Math.round(h.y)-camY,9,2);ctx.globalAlpha=1;ctx.drawImage(HEART_IMG,X-7,Y-14)}}
const buffEl=document.getElementById('buffs');/* 增益狀態疊在頭像下緣，不再把 HP／MP／EXP 往下擠 */{const dia=document.querySelector('#hud .dia');if(dia&&buffEl)dia.appendChild(buffEl)}setInterval(()=>{if(!buffEl)return;const L=[];if(TB.def>0)L.push(['🛡','雙防',TB.def]);if(TB.agi>0)L.push(['💨','敏捷',TB.agi]);if(TB.atk>0)L.push(['⚔','攻擊',TB.atk]);if(pl.defB>0)L.push(['🚽','防禦',pl.defB]);
  const h=L.map(([i,n,t])=>`<span title="${n}">${i}<em>${n} </em>${Math.ceil(t)}s</span>`).join('');if(buffEl.innerHTML!==h)buffEl.innerHTML=h},200);


/* --- 伺服器公告 --- */
const annEl=document.getElementById('ann');let annT=0;
NET.onAnnounce((m,key)=>{m=(m||'').trim();key=key||m;if(!m){annEl.hidden=true;return}let seen='';try{seen=localStorage.getItem('axnet-ann')||''}catch(e){}if(seen===key)return;try{localStorage.setItem('axnet-ann',key)}catch(e){}{const at=+String(key).split('|').pop();if(at&&at<loginAt-5000)return}
  annEl.innerHTML=`<b>📢 伺服器公告</b><span>${escH(m)}</span>`;annEl.hidden=false;annEl.classList.remove('show');void annEl.offsetWidth;annEl.classList.add('show');clearTimeout(annT);annT=setTimeout(()=>{annEl.hidden=true},12000);
  const el=document.createElement('div');el.className='cm';el.innerHTML=`<span class="tm">${chatTime()}</span><b class="ann">📢 公告</b>：${escH(m)}`;chatTag(el,'sys');chatL.appendChild(el);chatTrim();chatL.scrollTop=chatL.scrollHeight;sfx('level')});
annEl.addEventListener('click',()=>{if(!document.getElementById('verBtn'))annEl.hidden=true});


/* --- 技能特效 --- */
const FX=[];
const fxRing=(x,y,col,r0,r1,dur,w)=>FX.push({k:'ring',x,y,col,r0,r1,dur,w:w||2,t:0});
const fxPillar=(x,y,col,dur)=>FX.push({k:'pil',x,y,col,dur:dur||.9,t:0});
const fxCone=(x,y,b,R,col)=>FX.push({k:'cone',x,y,b,R,col,dur:.5,t:0});
const fxSlash=(x,y,r,col)=>FX.push({k:'slash',x,y,r,col,dur:.42,t:0});
const fxStars=(o,dur)=>FX.push({k:'stars',o,dur,t:0});
function updFX(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>=f.dur){FX.splice(i,1);if(f.hit)try{f.hit()}catch(e){}}}}
function drawFX(){ctx.save();ctx.globalCompositeOperation='lighter';
  const aura=(col,k)=>{for(const o of team()){const X=Math.round(o.x)-camX,Y=Math.round(o.y)-camY,a=.35+.2*Math.sin(time*5+k);ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y-2,15+k*2,6+k,0,0,7);ctx.stroke();
    if(Math.random()<.12)parts.push({x:o.x+(Math.random()-.5)*20,y:o.y-4,vx:0,vy:-30-Math.random()*20,life:.5,col})}};
  if(TB.def>0)aura('#9ab8ff',0);if(TB.atk>0)aura('#ff8aa8',1);if(TB.agi>0)aura('#8affa8',2);
  for(const o of[pl].concat(allies))if(o.defB>0&&!(o.ko>0)){const X=Math.round(o.x)-camX,Y=Math.round(o.y)-camY;ctx.globalAlpha=.25+.1*Math.sin(time*6);ctx.fillStyle='#7ad0ff';ctx.beginPath();ctx.ellipse(X,Y-20,15,24,0,0,7);ctx.fill();ctx.globalAlpha=.7;ctx.strokeStyle='#bfe8ff';ctx.beginPath();ctx.ellipse(X,Y-20,15,24,0,0,7);ctx.stroke()}
  for(const s of slimes)if(s.blindE>0&&s.hp>0){const X=Math.round(s.x)-camX,Y=Math.round(s.y)-camY-(s.kind==='boss'?74:40);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.7;ctx.fillStyle='#1a0a28';for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(X-6+j*6,Y+Math.sin(time*4+j)*1.5,4,0,7);ctx.fill()}ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;ctx.fillStyle='#a060ff';ctx.fillRect(X-1,Y-1,2,2)}
  for(const f of FX){const p=f.t/f.dur,X=Math.round(f.x)-camX,Y=Math.round(f.y)-camY,fade=1-p;if(f.k==='mcircle'){/* 魔法陣（參考 Three.js 特效庫的地面法陣）：雙圈＋符文刻度＋六芒星，旋轉後淡出 */const a=Math.min(1,p*6)*Math.min(1,(1-p)*3),R=f.r*(.7+.3*Math.min(1,p*5)),ry=.42,rot=f.rot+p*3;ctx.save();ctx.translate(X,Y-2);ctx.globalAlpha=a*.9;ctx.strokeStyle=f.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,R,R*ry,0,0,7);ctx.stroke();ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,R*.78,R*.78*ry,0,0,7);ctx.stroke();
    for(let i=0;i<16;i++){const q=rot+i/16*PI*2,c=Math.cos(q),s=Math.sin(q);ctx.beginPath();ctx.moveTo(c*R*.8,s*R*.8*ry);ctx.lineTo(c*R*.94,s*R*.94*ry);ctx.stroke()}ctx.beginPath();for(let i=0;i<7;i++){const q=-rot*1.3+i*PI*2/3*(i<4?1:1)+(i>=3?PI/3:0),c=Math.cos(q),s=Math.sin(q);if(i===0||i===3)ctx.moveTo(c*R*.72,s*R*.72*ry);else ctx.lineTo(c*R*.72,s*R*.72*ry)}ctx.closePath();ctx.stroke();
    ctx.globalAlpha=a*.35;ctx.fillStyle=f.col;ctx.beginPath();ctx.ellipse(0,0,R*.9,R*.9*ry,0,0,7);ctx.fill();ctx.restore();ctx.globalAlpha=1;continue}
  if(f.k==='crit'){/* 暴擊：白色十字閃光＋放射狀光線 */ctx.globalAlpha=fade;ctx.fillStyle='#ffffff';const L=24+p*40,w=3*fade+1;ctx.fillRect(X-L,Y-w/2,L*2,w);ctx.fillRect(X-w/2,Y-L*.8,w,L*1.6);ctx.strokeStyle='#ffd040';ctx.lineWidth=2;for(let r=0;r<10;r++){const a=r/10*PI*2+f.x,r0=8+p*26,r1=r0+14*fade;ctx.beginPath();ctx.moveTo(X+Math.cos(a)*r0,Y+Math.sin(a)*r0*.8);ctx.lineTo(X+Math.cos(a)*r1,Y+Math.sin(a)*r1*.8);ctx.stroke()}ctx.globalAlpha=.35*fade;ctx.fillStyle='#fff0c0';ctx.beginPath();ctx.arc(X,Y,18+p*30,0,7);ctx.fill();ctx.globalAlpha=1;continue}if(f.k==='flash'||f.k==='weed'||f.k==='boar'||f.k==='dark'||f.k==='proj'){drawUltFX(f,X,Y,p,fade);continue}
    if(f.k==='bolt'){const X2=Math.round(f.x2)-camX,Y2=Math.round(f.y2)-camY;for(let j=0;j<2;j++){ctx.globalAlpha=fade*(j?.45:1);ctx.strokeStyle=j?f.col:'#ffffff';ctx.lineWidth=j?5:1.8;ctx.beginPath();ctx.moveTo(X,Y);for(let q=1;q<6;q++){const t=q/6;ctx.lineTo(X+(X2-X)*t+(Math.random()-.5)*14,Y+(Y2-Y)*t+(Math.random()-.5)*14)}ctx.lineTo(X2,Y2);ctx.stroke()}continue}
    if(f.k==='ring'){const r=f.r0+(f.r1-f.r0)*(1-Math.pow(1-p,3));ctx.globalAlpha=fade*.9;ctx.strokeStyle=f.col;ctx.lineWidth=f.w;ctx.beginPath();ctx.ellipse(X,Y,r,r*.45,0,0,7);ctx.stroke();ctx.globalAlpha=fade*.18;ctx.fillStyle=f.col;ctx.fill()}
    else if(f.k==='pil'){const h=70,w=14*(p<.2?p/.2:1);ctx.globalAlpha=fade*.5;const g=ctx.createLinearGradient(0,Y-h,0,Y);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,f.col);ctx.fillStyle=g;ctx.fillRect(X-w,Y-h,w*2,h);ctx.globalAlpha=fade;ctx.fillStyle='#ffffff';ctx.fillRect(X-1,Y-h*p-6,2,6);ctx.strokeStyle=f.col;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(X,Y,10+p*10,4+p*4,0,0,7);ctx.stroke()}
    else if(f.k==='cone'){const R=f.R*(.25+.75*(1-Math.pow(1-p,2)));for(let j=0;j<3;j++){const rr=R-j*14;if(rr<8)continue;ctx.globalAlpha=fade*(j?.35:.9);ctx.strokeStyle=j?f.col:'#ffffff';ctx.lineWidth=j?2:2.5;ctx.beginPath();ctx.arc(X,Y,rr,f.b-.9,f.b+.9);ctx.stroke()}
      ctx.globalAlpha=fade*.22;ctx.fillStyle=f.col;ctx.beginPath();ctx.moveTo(X,Y);ctx.arc(X,Y,R,f.b-.9,f.b+.9);ctx.closePath();ctx.fill()}
    else if(f.k==='slash'){const a0=p*PI*2.4;for(let j=0;j<2;j++){ctx.globalAlpha=fade*(j?.4:.95);ctx.strokeStyle=j?f.col:'#ffffff';ctx.lineWidth=j?5:2;ctx.beginPath();ctx.ellipse(X,Y-8,f.r,f.r*.5,0,a0,a0+PI*1.1);ctx.stroke()}}
    else if(f.k==='stars'){const o=f.o;if(!o||o.hp<=0)continue;const SX=Math.round(o.x)-camX,SY=Math.round(o.y)-camY-(o.kind==='boss'?70:38);for(let j=0;j<3;j++){const an=time*5+j*2.1,sx=SX+Math.cos(an)*10,sy=SY+Math.sin(an)*3;ctx.globalAlpha=Math.min(1,(f.dur-f.t)*2);ctx.fillStyle='#ffe070';ctx.fillRect(Math.round(sx)-1,Math.round(sy),3,1);ctx.fillRect(Math.round(sx),Math.round(sy)-1,1,3)}}}
  ctx.restore();drawMFX();drawJud();drawSigBanner()}

/* --- 管理員大聲公（介面已併入服務員阿瓈的「大聲公」分頁，只有管理員看得到） --- */
const ADMIN_ACC='andy80104s';let megaMsg='',megaDraft='';
const isAdmin=()=>ONLINE&&String(NET.acc||'').toLowerCase()===ADMIN_ACC;
function rMega(){const uid=NET.uid?NET.uid():'';return `<p class="lead">在這裡輸入的文字，會以「📢 伺服器公告」即時顯示在所有在線玩家的畫面上，之後才登入的玩家也會看到。</p>
  <textarea id="megaT" maxlength="120" placeholder="輸入公告內容（最多 120 字）" style="width:100%;min-height:96px;box-sizing:border-box;padding:10px 12px;font:500 15px 'Noto Sans TC',sans-serif;border-radius:10px;background:rgba(0,0,0,.4);color:#fff;border:1px solid rgba(255,210,140,.45)">${escH(megaDraft)}</textarea>
  <div class="svrow"><button data-act="megasend">📢 立即廣播</button><button data-act="megaclear">撤下公告</button></div>${megaMsg?`<p class="lead" style="color:${megaMsg.startsWith('❌')?'#ff9a8a':'#9cf0a0'}">${megaMsg}</p>`:''}
  <p class="hint2">這台裝置的管理員代碼：<b style="user-select:all">${escH(uid||'（本機測試模式）')}</b></p>`}
mB.addEventListener('input',e=>{if(e.target.id==='megaT')megaDraft=e.target.value});
mB.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b||!isAdmin())return;const a=b.dataset.act;if(a!=='megasend'&&a!=='megaclear')return;
  const t=a==='megaclear'?'':megaDraft;if(a==='megasend'&&!t.trim()){megaMsg='❌ 請先輸入內容';renderMenu();return}
  megaMsg='傳送中……';renderMenu();try{await NET.sendAnnounce(t.trim());megaMsg=a==='megaclear'?'✔ 已撤下公告':'✔ 已廣播給所有玩家';if(a==='megasend')megaDraft='';sfx('level');if(menuOpen==='mega'||menuOpen==='li'){closeMenu();say(a==='megaclear'?'已撤下公告':'公告已送出');return}}
  catch(x){megaMsg=/permission/i.test(String(x&&(x.code||x.message)))?'❌ 這台裝置還沒有廣播權限：請把下方「管理員代碼」加到 Firebase（見說明）':'❌ 廣播失敗：'+(x.message||x)}if(menuOpen==='mega')renderMenu()});



/* --- 定時自動廣播（台灣時間） --- */
const AUTO_SPECIAL={8:'早安，灰燼村的冒險者們！新的一天開始了，吃完早餐再出發吧 ☀',12:'各位玩家們午安，午餐時間到了，記得吃飯多休息喔 ~',18:'各位玩家們晚安，晚餐時間到了，記得吃飯多休息唷 ~',22:'晚上十點了，玩家們該休息睡覺嘍，晚安 ~'};
const AUTO_TIPS=['已經玩一陣子了嗎？起來伸展一下、動動脖子吧 🙆','記得喝水！冒險者也需要補充水分 💧','眼睛累了嗎？看看遠方 20 秒，讓眼睛休息一下 👀','坐太久了，站起來走走，順便去裝杯水吧 🚶','魔物打不完，但身體只有一個，累了就休息一下喔','肩膀是不是有點緊？轉轉肩膀放鬆一下 💆','手指辛苦了！甩甩手、讓手腕休息一下吧','村長說：冒險要有節制，健康最重要','阿云提醒你：老公~ 記得喝水喔 💗','阿松：我要去倒杯咖啡，你要不要也休息一下？☕','阿天：抽根菸……不對，你去深呼吸三次就好 🌬','商人老莫：休息一下，回來素材也不會跑掉的啦','如果卡關了，去英雄祝福繳交素材變強也是一種選擇喔 ✨','記得調整姿勢，背挺直、螢幕不要太近喔','打王前先喝口水、上個廁所，戰鬥才會更專心 🚽'];
function autoMsg(h,day){if(AUTO_SPECIAL[h])return AUTO_SPECIAL[h];const n=(+day)%997;return `現在時間 ${h}:00。`+AUTO_TIPS[(n*7+h)%AUTO_TIPS.length]}
function showAnn(title,m){annEl.innerHTML=`<b>📢 ${escH(title)}</b><span>${escH(m)}</span>`;annEl.hidden=false;annEl.classList.remove('show');void annEl.offsetWidth;annEl.classList.add('show');clearTimeout(annT);annT=setTimeout(()=>{if(!document.getElementById('verBtn'))annEl.hidden=true},12000);
  const el=document.createElement('div');el.className='cm';el.innerHTML=`<span class="tm">${chatTime()}</span><b class="ann">📢 公告</b>：${escH(m)}`;chatTag(el,'sys');chatL.appendChild(el);chatTrim();chatL.scrollTop=chatL.scrollHeight;sfx('level')}
/* 每天 8:00～22:00 每個整點自動廣播（台灣時間，整點後 10 分鐘內上線也會補看到，同一時段只顯示一次） */
function autoAnn(){if(!ONLINE)return;let P;try{P=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]))}catch(e){return}
  const day=P.year+P.month+P.day,h=+P.hour,mi=+P.minute;if(h<8||h>22||mi>=10)return;const key='axnet-auto-'+day+'-'+h;let done=false;try{done=!!localStorage.getItem(key);localStorage.setItem(key,'1')}catch(e){}if(!done)showAnn('伺服器廣播',autoMsg(h,day))}
setInterval(autoAnn,20000);

/* --- 改版自動通知 --- */
let verShown='';
async function checkVer(){try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(!j.v||j.v===CHANGELOG[0][0]||j.v===verShown)return;verShown=j.v;
  annEl.innerHTML=`<b>📢 遊戲已更新到 ${escH(j.v)}</b><span>${escH(j.msg||'請重新整理網頁以載入最新版本。')}</span><em class="vwarn">⚠ 重新整理會離開地下城、回到村莊（進度會先自動存檔）${scene==='dungeon'?'，你目前在地下城中，可以打完再更新':''}</em><div class="vbtns"><button type="button" id="verBtn">立即重新整理</button><button type="button" id="verLater" class="sub">稍後</button></div>`;annEl.hidden=false;annEl.classList.remove('show');void annEl.offsetWidth;annEl.classList.add('show');clearTimeout(annT);
  const el=document.createElement('div');el.className='cm';el.innerHTML=`<span class="tm">${chatTime()}</span><b class="ann">📢 系統</b>：遊戲已更新到 ${escH(j.v)}，請重新整理網頁`;chatTag(el,'sys');chatL.appendChild(el);chatTrim();chatL.scrollTop=chatL.scrollHeight;sfx('level');
  document.getElementById('verLater').onclick=e=>{e.stopPropagation();annEl.hidden=true;annEl.innerHTML='';setTimeout(()=>{verShown=''},5*60000)};
  document.getElementById('verBtn').onclick=async e=>{e.stopPropagation();e.target.textContent='存檔中……';try{await cloudSave()}catch(_){}location.replace(location.pathname+'?v='+encodeURIComponent(j.v))}}catch(e){}}
setInterval(checkVer,60000);setTimeout(checkVer,8000);addEventListener('visibilitychange',()=>{if(!document.hidden)checkVer()});


/* --- 終極技能（Lv60） --- */
const ULT={
  me:{n:'海草領域',mp:60,cd:45,d:'全畫面毒屬性魔法：腳下長出整片海草，纏住畫面內所有敵人，造成 320% 魔法攻擊力的傷害，並必定中毒 6 秒。按 U 或「必殺」鍵施放。冷卻 45 秒。'},
  ayu:{n:'野豬騎士',mp:85,cd:50,d:'騎著野豬衝過整個畫面，撞擊畫面內所有敵人，造成 400% 攻擊力的傷害並必定暈眩 3 秒（魔王 1.5 秒）。冷卻 50 秒。'},
  aya:{n:'恐怖情人',mp:75,cd:30,d:'對單體連續爆射五箭，每箭 520% 攻擊力的物理傷害並大幅擊退。優先鎖定魔王。冷卻 30 秒。'},
  hui:{n:'黑色奶罩',mp:85,cd:45,d:'全畫面黑暗攻擊：造成 300% 攻擊力的傷害，並讓畫面內所有敵人必定「黑暗」6 秒（攻擊有 50% 機率落空）。冷卻 45 秒。'},
  yun:{n:'老公站起來',mp:100,cd:60,d:'全體治療：全隊（含主角）回復 65% 最大生命，並讓倒下的隊友立刻站起來。有人倒下或全隊血量偏低時施放。冷卻 60 秒。'},
  yang:{n:'哈哈哈哈',mp:80,cd:45,d:'全畫面物理攻擊：魔性笑聲響徹地城，對畫面內所有敵人造成 320% 攻擊力的傷害並必定「混亂」5 秒。冷卻 45 秒。'},
  shui:{n:'噴屎導彈',mp:85,cd:40,d:'蓄力 1.5 秒後噴出 24 發屎彈，隨機轟炸畫面內的敵人，每發 140% 攻擊力的傷害。冷卻 40 秒。'},
  song:{n:'阿松沒救了',mp:0,cd:120,d:'全畫面自爆：對畫面內所有敵人造成 800% 攻擊力的傷害，阿松自己會倒下 12 秒。只在魔王戰或被 4 隻以上敵人包圍時使用。冷卻 120 秒。'},
  tian:{n:'火煙瓶投擲',mp:85,cd:40,d:'連續投出 8 瓶火煙瓶，每瓶在落點範圍爆炸，造成 360% 攻擊力的火屬性魔法傷害並燃燒。冷卻 40 秒。'}};
for(const k in ULT)if(ALLY_DEF[k]){ALLY_DEF[k].skill3=ULT[k].n;ALLY_DEF[k].desc3=ULT[k].d}
const onScr=()=>slimes.filter(s=>s.hp>0&&s.x>camX-140&&s.x<camX+VW+140&&s.y>camY-140&&s.y<camY+VH+160);
const cutEl=document.getElementById('cutin');let cutT=0;
function cutIn(face,who,name,col,body){/* v14.7：必殺技立繪橫幅（全身像素立繪＋表情頭像＋集中線） */cutEl.innerHTML=`<div class="cbg" style="--c:${col}"></div><div class="cb" style="--c:${col}">${body?`<img class="cbody" src="${body}" alt="">`:''}<img class="cface" src="${face}" alt=""><div class="ctx"><small>${escH(who)}・必殺技</small><b>${escH(name)}</b></div></div><i class="cfl"></i>`;cutEl.hidden=false;cutEl.classList.remove('go');void cutEl.offsetWidth;cutEl.classList.add('go');clearTimeout(cutT);cutT=setTimeout(()=>cutEl.hidden=true,1700);if(SET.ultStop&&(scene==='dungeon'||inCombatZone())&&!WBE)HITSTOP=1.1/* 世界王、小世界王是多人同步的戰鬥，不停格 */}
const fxFlash=(col,dur)=>FX.push({k:'flash',col,dur:dur||.5,t:0,x:0,y:0});
const fxProj=(sx,sy,T,col,size,dur,h,hit,delay)=>FX.push({k:'proj',sx,sy,T,tx:T.x,ty:T.y,col,size,dur,h,hit,t:-(delay||0),x:0,y:0});
const fxWeed=(x,y,dur)=>FX.push({k:'weed',x,y,dur,t:0,ph:Math.random()*9});
const fxBoar=(y,dir)=>FX.push({k:'boar',x:0,y,dir,dur:1.1,t:0});
const fxDark=(x,y)=>FX.push({k:'dark',x,y,dur:1,t:0});
let ultCd=0;
function castUlt(){const U=ULT.me;if(pl.lv<60){say('海草領域：Lv 60 解鎖');sfx('err');return}if(ultCd>0){say('海草領域 冷卻中（'+ultCd.toFixed(1)+' 秒）');sfx('err');return}if(pl.mp<U.mp*(1-.3*Math.min(1,AF('ultmp')))){say('魔力不足');sfx('err');return}if(talk||menuOpen||pl.stun>0)return;
  pl.mp-=U.mp*(1-.3*Math.min(1,AF('ultmp')));ultCd=U.cd;sfx('ultStart');setTimeout(()=>sfx('ult_me'),120);STA.ults=(STA.ults||0)+1;cutIn(document.getElementById('face').toDataURL(),PNAME,U.n,'#5ad070',ultBody('me'));skillFlare(pl.x,pl.y,'#5ad070',1);fxFlash('#40ff80',.45);sfx('level');if(SET.shake)shake=.3;
  for(let k=0;k<44;k++)fxWeed(camX+Math.random()*VW,camY+20+Math.random()*(VH-20),1.6+Math.random()*.6);
  setTimeout(()=>{for(const s of onScr()){fxWeed(s.x,s.y+2,1.6);hitSlime(s,3.2,pl.x,pl.y,'#9cf080',true);if(s.hp>0){s.poison={t:6,acc:0};pop(s.x,s.y-40,'中毒','#9cf080')}}sfx('splat')},350)}
function ally3(a,dt,force){const U=ULT[a.id];if(!U||a.ko>0||(a.lv||1)<60)return;a.sk3T=(a.sk3T||0)-dt;if(a.sk3T>0||a.mp<U.mp||!inCombatZone()||a.ult)return;if(!force&&umOf(a.id)==='manual')return;const FF=!!force;
  const L=onScr(),bossOn=!!(boss&&boss.active&&boss.hp>0),tm=team();if(!L.length&&a.id!=='yun')return;
  const go=col=>{a.mp-=U.mp;a.sk3T=U.cd;sfx('ultStart');setTimeout(()=>sfx('ult_'+a.id),120);STA.ults=(STA.ults||0)+1;cutIn(ultFace(a.id),a.name,U.n,col,ultBody(a.id));skillFlare(a.x,a.y,col,1);sfx('level');if(SET.shake)shake=.25};
  switch(a.id){
    case'ayu':if(!FF&&!(bossOn||L.length>=3))break;go('#c08a50');{const dir=Math.random()<.5?1:-1;fxBoar(pl.y,dir);setTimeout(()=>{for(const s of onScr()){allyHit(a,s,4,true);if(s.hp>0){s.stun=s.kind==='boss'?1.5:3;pop(s.x,s.y-40,'暈眩','#ffe070')}burst(s.x,s.y-8,['#c08a50','#ffe0b0','#ffffff'],10,90)}},450)}break;
    case'aya':{const T=bossOn&&L.includes(boss)?boss:L.slice().sort((p,q)=>q.hp-p.hp)[0];if(!T||(!FF&&!(bossOn||T.hp>T.max*.5)))break;go('#ff5a8a');for(let k=0;k<5;k++)fxProj(a.x,a.y-24,T,'#ff4a7a',5,.22,6,()=>{if(T.hp<=0)return;allyHit(a,T,5.2,true);if(T.kind!=='boss'){T.kx*=2.6;T.ky*=2.6}fxRing(T.x,T.y,'#ff8ab0',6,40,.35,3);burst(T.x,T.y-10,['#ff4a7a','#ffffff','#ffb0c8'],14,120)},k*.18);break}
    case'hui':if(!FF&&!(bossOn||L.length>=3))break;go('#8a4ad8');fxFlash('#2a0a40',.6);for(const s of L){fxDark(s.x,s.y);allyHit(a,s,3,true);if(s.hp>0){s.blindE=6;pop(s.x,s.y-40,'黑暗','#c8a0ff')}}break;
    case'yun':{const ko=allies.some(q=>q.ko>0),avg=tm.reduce((t,o)=>t+o.hp/o.max,0)/tm.length;if(!FF&&!(ko||avg<.55))break;go('#ff8ab0');fxFlash('#ffd0e0',.5);
      for(const q of allies)if(q.ko>0){q.ko=.001;q.inv=1.5}setTimeout(()=>{for(const o of team()){const v=Math.round(o.max*.65),b4=o.hp;o.hp=Math.min(o.max,o.hp+v);pop(o.x,o.y-52,'+'+Math.round(o.hp-b4),'#7aff9a');fxPillar(o.x,o.y,'#ff9ac0',1.2)}sfx('heal')},60);break}
    case'yang':if(!FF&&!(bossOn||L.length>=3))break;go('#ffd040');fxRing(a.x,a.y,'#ffe070',10,260,.9,4);fxRing(a.x,a.y,'#ffffff',8,200,.7,2);for(let k=0;k<6;k++)pop(a.x+(Math.random()-.5)*120,a.y-40-Math.random()*60,'哈','#ffe070');
      for(const s of L){allyHit(a,s,3.2,true);if(s.hp>0){s.dumb=5;s.wa=Math.random()*7;pop(s.x,s.y-44,'混亂','#ffd070');fxStars(s,5)}}break;
    case'shui':if(!FF&&!(bossOn||L.length>=3))break;a.mp-=U.mp;a.sk3T=U.cd;a.ult=1.5;pop(a.x,a.y-58,'蓄力中……','#c8a070');fxRing(a.x,a.y,'#a07040',30,6,1.5,2);
      setTimeout(()=>{a.ult=0;if(a.ko>0)return;cutIn(ALLY_SRC[a.id][2],a.name,U.n,'#a0703a');sfx('throw');for(let k=0;k<24;k++){const LL=onScr();if(!LL.length)break;const T=LL[Math.random()*LL.length|0];fxProj(a.x,a.y-26,T,'#7a4a1a',3,.35+Math.random()*.2,30+Math.random()*40,()=>{if(T.hp>0)allyHit(a,T,1.4,false);burst(T.x,T.y-6,['#7a4a1a','#a07040','#5a3010'],8,60);fxRing(T.x,T.y,'#a07040',4,20,.3,2)},k*.07)}},1500);break;
    case'song':if(!FF&&!(bossOn||L.length>=4))break;go('#ff4020');a.ult=1;pop(a.x,a.y-58,'我先走了……','#ffb0a0');setTimeout(()=>{a.ult=0;fxFlash('#ffffff',.6);fxRing(a.x,a.y,'#ff6a20',10,320,.9,6);fxRing(a.x,a.y,'#ffe070',8,240,.7,3);burst(a.x,a.y-12,['#ff6a20','#ffe070','#ffffff','#d83a1a'],60,260);if(SET.shake)shake=.5;sfx('kill');
      for(const s of onScr())allyHit(a,s,8,true);a.hp=0;a.ko=12;a.combat=0;a.target=null;say('阿松沒救了……12 秒後會重新站起來')},900);break;
    case'tian':{if(!FF&&!(bossOn||L.length>=2))break;go('#ff7a20');for(let k=0;k<8;k++){const LL=onScr();if(!LL.length)break;const T=LL[k%LL.length];fxProj(a.x,a.y-26,T,'#ff9a30',4,.45,50,()=>{const X=T.x,Y=T.y;fxRing(X,Y,'#ff7a20',8,90,.5,4);fxPillar(X,Y,'#ff8a30',.7);burst(X,Y-8,['#ff6a20','#ffe070','#d83a1a'],22,120);sfx('splat');for(const s of foes(X,Y,90)){allyHit(a,s,3.6,true);if(s.hp>0){s.burn=4;s.burnA=a;s.bacc=0}}},k*.22)}break}}}
function updUlt(dt){updJud(dt);ultCd=Math.max(0,ultCd-dt*(1+.25*AF('cdr')));for(const a of allies)ally3(a,dt);for(const s of slimes)if(s.blindE>0)s.blindE-=dt;
  const b3=document.getElementById('sk3');if(b3)b3.hidden=!(ONLINE&&pl.lv>=60);
  if(!STA.ultme&&pl.lv>=60){STA.ultme=1;say('學會終極技能「海草領域」！按 U 或「必殺」鍵施放');sfx('level')}
  for(const a of allies){const U=ULT[a.id];if(U&&(a.lv||1)>=60&&!STA['s3'+a.id]){STA['s3'+a.id]=1;say(a.name+' 學會終極技能「'+U.n+'」！')}}}
function drawUltFX(f,X,Y,p,fade){
  if(f.k==='flash'){ctx.globalAlpha=fade*.45;ctx.fillStyle=f.col;ctx.fillRect(0,0,VW,VH);return}
  if(f.k==='weed'){const h=Math.min(1,p*4)*(p>.75?(1-p)*4:1)*34;for(let j=0;j<4;j++){const ox=(j-1.5)*5;ctx.globalAlpha=.85;ctx.strokeStyle=j%2?'#3ab060':'#6ae890';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X+ox,Y);for(let k=1;k<=6;k++)ctx.lineTo(X+ox+Math.sin(time*6+f.ph+k*.9+j)*3*k/6,Y-h*k/6);ctx.stroke()}return}
  if(f.k==='boar'){const W=VW+120,x=f.dir>0?-60+W*p:VW+60-W*p,y=Y,d=f.dir;ctx.globalAlpha=1;ctx.save();ctx.translate(Math.round(x),y);ctx.scale(d,1);const R=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};const bob=Math.round(Math.sin(time*30)*1.5);
    R('#2a1a10',-22,-26+bob,40,20);R('#7a4a2a',-20,-24+bob,36,16);R('#9a6a3a',-18,-24+bob,30,5);R('#2a1a10',14,-22+bob,12,12);R('#7a4a2a',15,-21+bob,10,10);R('#f0e8d0',24,-14+bob,5,2);R('#f0e8d0',27,-17+bob,2,4);R('#000',20,-19+bob,2,2);R('#5a3a20',-14,-36+bob,10,12);R('#c8604a',-12,-46+bob,6,10);R('#3a2a20',-12,-50+bob,7,4);
    for(const lx of[-16,-8,4,10])R('#2a1a10',lx,-8+((Math.floor(time*20)+lx)%2?0:-2),4,8);ctx.restore();for(let k=0;k<3;k++)parts.push({x:x+camX-d*20,y:y+camY,vx:-d*40*Math.random(),vy:-20*Math.random(),life:.5,col:'#c8a878'});return}
  if(f.k==='dark'){const r=6+p*26;ctx.globalCompositeOperation='source-over';ctx.globalAlpha=fade*.75;ctx.fillStyle='#14061e';ctx.beginPath();ctx.ellipse(X,Y-12,r,r*.8,0,0,7);ctx.fill();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade;ctx.strokeStyle='#a060ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y-12,r,r*.8,0,0,7);ctx.stroke();return}
  if(f.k==='proj'){if(f.t<0)return;if(f.T&&f.T.hp>0){f.tx=f.T.x;f.ty=f.T.y}const x=f.sx+(f.tx-f.sx)*p-camX,y=f.sy+(f.ty-10-f.sy)*p-Math.sin(p*PI)*f.h-camY;ctx.globalAlpha=.4;ctx.fillStyle=f.col;ctx.beginPath();ctx.arc(x,y,f.size+4,0,7);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(x,y,f.size,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);if(Math.random()<.6)parts.push({x:x+camX,y:y+camY,vx:(Math.random()-.5)*20,vy:(Math.random()-.5)*20,life:.3,col:f.col});return}}


{const b3=document.getElementById('sk3');b3.addEventListener('pointerdown',e=>{castUlt();e.preventDefault()})}
addEventListener('keydown',e=>{if(!ONLINE||netBlk()||menuOpen||talk||e.repeat)return;if(e.code==='KeyU'||e.key==='u'||e.key==='U')castUlt()});


/* --- 技能冷卻顯示 --- */
pl.cds=pl.cds||{};
const cdTxt=r=>r>=10?Math.ceil(r)+'':r.toFixed(1);
function setCd(b,r,max){if(!b)return;const on=r>0;b.classList.toggle('cd',on);const t=on?cdTxt(r):'';if(b.dataset.cd!==t)b.dataset.cd=t;b.style.setProperty('--p',on?Math.min(1,r/max).toFixed(3):'0')}
function updCdBtns(){for(const[b,i]of[[sk1,0],[sk2,1]]){const id=pl.slot[i],S=id&&SKILLS[id];setCd(b,S?(pl.cds[id]||0):0,S&&S.cd||1)}setCd(document.getElementById('sk3'),typeof ultCd==='number'?ultCd:0,ULT.me.cd)}
setInterval(()=>{if(!ahudC)return;allies.forEach((a,i)=>{const r=ahudC.children[i];if(!r||r.dataset.id!==a.id)return;let c=r.querySelector('.acd');if(!c){c=document.createElement('div');c.className='acd';c.innerHTML='<i></i><i></i><i></i>';const host=r.querySelector('div');if(!host)return;host.appendChild(c)}
  const lv=a.lv||1,D=[[5,a.skT||0,ALLY_COST[a.id][1],'#7ab8ff',ALLY_DEF[a.id].skill],[30,a.sk2T||0,SK2[a.id]?SK2[a.id].cd:1,'#ffd060',ALLY_DEF[a.id].skill2],[60,a.sk3T||0,ULT[a.id]?ULT[a.id].cd:1,'#ff6a9a',ALLY_DEF[a.id].skill3]];
  D.forEach(([need,rem,max,col,nm],j)=>{const d=c.children[j];const show=lv>=need&&nm;d.style.display=show?'':'none';if(!show)return;const f=a.ko>0?1:Math.max(0,Math.min(1,rem/max));d.style.background=f>0?`conic-gradient(rgba(20,22,34,.95) 0 ${(f*360).toFixed(0)}deg, ${col} 0)`:col;d.classList.toggle('rdy',f===0);d.title=nm})})},120);


