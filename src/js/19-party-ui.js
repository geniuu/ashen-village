/* ===== 四人介面：裝備（E）、技能（H）、隊伍站位（G）、角色外觀動畫（C）、背包（B，只放素材） ===== */
const heroFace=()=>{try{return document.getElementById('face').toDataURL()}catch(e){return ''}};
const mEq=i=>i<0?pl.eq:aeqArr()[i];
const mName=i=>i<0?PNAME:ALLY_DEF[pl.party[i]].name;
let gSel={i:-1,k:'weapon'},gMsg='';
function heroDelta(k,id){const now=derive(totals()),nx=deriveWith(k,id);const out=[['atk','攻'],['matk','魔攻'],['def','防'],['max','HP'],['maxMp','MP'],['spd','速']].map(([q,l])=>{const v=Math.round(nx[q]-now[q]);return v?`<em class="${v>0?'up':'dn'}">${l}${v>0?'▲':'▼'}${Math.abs(v)}</em>`:''}).join('');return out||'<em class="eq0">不變</em>'}
function rGear(){if(gSel.i>=0&&!pl.party[gSel.i])gSel={i:-1,k:gSel.k};const{i:si,k:sk}=gSel;const A=aeqArr(),stl=it=>['atk','def','str','vit','int','agi','mp'].filter(q=>ITEMS[it][q]).map(q=>`${STN2[q]} ${itemStat(it,q)}`).join('・');
  const row=i=>{if(i>=0&&!pl.party[i])return `<div class="aeA empty"><small>支援隊友 ${i+1}（空）</small></div>`;const E=mEq(i);let img,sub;
    if(i<0){const d=derive(totals());img=heroFace();sub=`攻 ${d.atk}　魔攻 ${d.matk}　防 ${d.def}　HP ${d.max}`}else{const id=pl.party[i],a=allies.find(q=>q.id===id);img=ALLY_SRC[id][2];sub=`攻 ${a?Math.round(a.atk):'-'}　防 ${a?a.def:'-'}　HP ${a?a.max:'-'}　MP ${a?a.maxMp:'-'}`}
    return `<button class="aeA${i===si?' on':''}" data-act="gsel" data-v="${i}"><img src="${img}" alt=""><div class="aeAi"><b>${mName(i)} <small>Lv ${i<0?pl.lv:ALLY_LV[pl.party[i]].lv}</small></b><span>${sub}</span><span class="aeAe">${Object.keys(SLOTN).map(k=>E[k]&&ITEMS[E[k]]?itemIco(E[k]):`<i class="aeX">—</i>`).join('')}</span></div></button>`};
  const E=mEq(si),cur=E[sk];
  const tabs=`<div class="aeT">${Object.keys(SLOTN).map(k=>`<button class="${k===sk?'on':''}" data-act="gslot" data-v="${k}">${SLOTN[k]}</button>`).join('')}</div>`;
  const now=`<div class="aeNow"><small>目前${SLOTN[sk]}</small>${cur&&ITEMS[cur]?`<div>${itemTag(cur)}<span>${stl(cur)}${enhAf(cur)?`　✦ ${AFX[enhAf(cur)]}`:''}</span></div><button data-act="goff">卸下</button>`:'<div><em>（未裝備）</em></div>'}</div>`;
  const L=pl.bag.filter(x=>ITEMS[x]&&ITEMS[x].slot===sk&&x!==cur).sort((x,y)=>itemVal(y)-itemVal(x));
  const list=`<div class="aeList">`+(L.length?L.map(x=>{const u=allyUsing(x),me=Object.values(pl.eq).includes(x),tag=me?PNAME+' 使用中':u>=0?(ALLY_DEF[pl.party[u]]?.name||'隊友')+' 使用中':'';
    return `<div class="aeI"><div class="aeIn">${itemTag(x)}${tag?`<u>${tag}</u>`:''}<small>${stl(x)}${enhAf(x)?`　✦ ${AFX[enhAf(x)]}`:''}</small></div><div class="aqd">${si<0?heroDelta(sk,x):aeqDelta(si,sk,x)}</div><button data-act="gset" data-v="${x}">裝備</button></div>`}).join(''):`<p class="hint2">背包裡沒有其他${SLOTN[sk]}</p>`)+`</div>`;
  return `<div class="aeW">${'<div class="aeL">'+[-1,0,1,2].map(row).join('')+'</div>'}<div class="aeR"><div class="aeRh"><b>${mName(si)} 的裝備</b>${gMsg?`<span class="aeqm">${gMsg}</span>`:''}</div>${tabs}${now}${list}</div></div>`}
MENUS.gear={title:'裝備',tabs:['隊伍裝備'],r:[rGear]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='gear')return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='gsel'){gSel={i:+v,k:gSel.k};gMsg=''}else if(a==='gslot'){gSel.k=v;gMsg=''}
  else if(a==='gset'){const{i,k}=gSel;if(allyUsing(v)>=0)allyUnequipId(v);for(const s in pl.eq)if(pl.eq[s]===v)pl.eq[s]=null;if(i<0)pl.eq[k]=v;else aeqArr()[i][k]=v;recalc(false);aeqRefresh();gMsg=`${mName(i)} 裝備了 ${ITEMS[v].name}`;sfx('level')}
  else if(a==='goff'){const{i,k}=gSel;mEq(i)[k]=null;recalc(false);aeqRefresh();gMsg='已卸下，放回背包';sfx('ui')}else return;cloudSave();renderMenu()});
/* 技能（四人） */
function rSkill4(){const col=(img,name,sub,boxes,foot)=>`<div class="s4c"><div class="pch"><img src="${img}" alt=""><div><b>${name}</b><small>${sub}</small></div></div><div class="psk">${boxes}</div>${foot||''}</div>`;
  const box=(n,t,meta,on,tip,extra)=>`<div class="${on?'':'off'}" title="${(tip||'').replace(/"/g,'&quot;')}"><b>${n}</b>${meta?`<em>${meta}</em>`:''}<small>${t}</small>${extra||''}</div>`;
  const hero=Object.entries(SKILLS).map(([id,S])=>{const ok=!S.locked&&pl.lv>=S.lv,k=pl.slot[0]===id?'K':pl.slot[1]===id?'L':'';return box(S.name,(S.desc.split('：')[0]||'').slice(0,20)+`・MP ${S.mp}・冷卻 ${S.cd}s`,ok?(k?'按 '+k:''):'Lv'+S.lv,ok,S.desc,ok?`<span class="s4k"><button data-act="s4slot" data-v="0:${id}" ${pl.slot[0]===id?'disabled':''}>K</button><button data-act="s4slot" data-v="1:${id}" ${pl.slot[1]===id?'disabled':''}>L</button></span>`:'')}).join('')+box('★'+ULT.me.n,(ULT.me.d.split('：')[0]||'').slice(0,20)+`・MP ${ULT.me.mp}`,pl.lv>=60?'按 U':'Lv60',pl.lv>=60,ULT.me.d);
  let html=col(heroFace(),PNAME,'隊長・Lv '+pl.lv,hero);
  for(let i=0;i<3;i++){const id=pl.party[i];if(!id){html+=`<div class="s4c empty"><small>支援隊友 ${i+1}（空）</small></div>`;continue}const D=ALLY_DEF[id],lv=ALLY_LV[id].lv,H=SKSH[id]||['','','',''],U=ULT[id],m=umOf(id)==='manual';
    const bx=box(D.skill,H[1],'',1,D.desc)+box(SK2[id]?.n||'',H[2],lv>=30?'':'Lv30',lv>=30,SK2[id]?.d)+box('★'+(U?.n||''),H[3],lv>=60?'按 '+'IOP'[i]:'Lv60',lv>=60,U?.d);
    const foot=`<div class="s4m"><span>必殺</span><button data-act="s4um" data-v="${id}" class="${m?'':'on'}" ${lv>=60?'':'disabled'}>自動</button><button data-act="s4um" data-v="${id}" class="${m?'on':''}" ${lv>=60?'':'disabled'}>手動（${'IOP'[i]}）</button></div>`;
    html+=col(ALLY_SRC[id][2],D.name,(H[0]||'')+'・Lv '+lv,bx,foot)}
  return `<div class="s4w">${html}</div><p class="hint2 s4n">游標停在技能上可看完整說明。必殺設為「手動」時，在地下城按 I／O／P 施放。</p>`}
MENUS.skill={title:'技能',tabs:['隊伍技能'],r:[rSkill4]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='skill')return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='s4slot'){const[k,id]=v.split(':');const o=1-(+k);if(pl.slot[o]===id)pl.slot[o]=pl.slot[+k];pl.slot[+k]=id;updateSkillBtns();sfx('ui')}
  else if(a==='s4um'){STA.um=STA.um||{};STA.um[v]=umOf(v)==='manual'?'auto':'manual';say(ALLY_DEF[v].name+' 的必殺改為'+(STA.um[v]==='manual'?'手動':'自動施放'));sfx('ui')}else return;cloudSave();renderMenu()});
/* 隊伍（站位與替換） */
let pSel=null,pMsg='';
function rParty4(){const town=inTown(),free=ROSTER.filter(r=>pl.owned.includes(r)&&!pl.party.includes(r));
  const row=i=>{if(i<0){const d=derive(totals());return `<div class="ptA lead"><span class="ptN">隊長</span><img src="${heroFace()}" alt=""><div class="aeAi"><b>${PNAME} <small>Lv ${pl.lv}</small></b><span>HP ${d.max}・MP ${d.maxMp}</span></div></div>`}
    const id=pl.party[i];if(!id)return `<button class="ptA empty${pSel===i?' on':''}" data-act="ptsel" data-v="${i}"><span class="ptN">${i+1}</span><div class="aeAi"><b>（空位）</b><span>${free.length?'點這裡，再點右邊的隊友加入':'沒有待機的隊友'}</span></div></button>`;
    const D=ALLY_DEF[id],a=allies.find(q=>q.id===id),H=SKSH[id]||[''];
    return `<div class="ptA${pSel===i?' on':''}"><button class="ptMain" data-act="ptsel" data-v="${i}"><span class="ptN">${i+1}</span><img src="${ALLY_SRC[id][2]}" alt=""><div class="aeAi"><b>${D.name} <small>${H[0]}・Lv ${ALLY_LV[id].lv}</small></b><span>${a?(a.ko>0?'倒下中':'HP '+a.max+'・MP '+a.maxMp):''}</span></div></button><div class="ptOps"><button data-act="ptup" data-v="${i}" ${i>0&&town?'':'disabled'} title="往前">▲</button><button data-act="ptdn" data-v="${i}" ${i<2&&town?'':'disabled'} title="往後">▼</button><button data-act="ptout" data-v="${i}" ${town?'':'disabled'}>離隊</button></div></div>`};
  const idle=`<div class="ptIdle">${free.length?free.map(id=>{const D=ALLY_DEF[id],H=SKSH[id]||[''];return `<button class="ptI" data-act="ptin" data-v="${id}" ${town?'':'disabled'}><img src="${ALLY_SRC[id][2]}" alt=""><b>${D.name}</b><small>${H[0]}・Lv ${ALLY_LV[id].lv}</small></button>`}).join(''):`<p class="hint2">${pl.owned.length?'所有隊友都在隊伍裡':'到英雄祭壇召喚隊友'}</p>`}</div>`;
  const tip=!town?'<b style="color:#ffb080">目前不在灰燼村，回到村子才能調整隊伍。</b>':pSel!==null?`已選擇第 ${pSel+1} 位，點右邊的待機隊友替換${pl.party[pSel]?'（裝備會轉移給新隊友）':''}。`:'先點左邊的隊伍位置，再點右邊的待機隊友就能替換；▲▼ 調整站位（裝備跟著人走）。';
  return `<p class="lead ptTip">${tip}${pMsg?` <span class="aeqm">${pMsg}</span>`:''}</p><div class="ptW"><div class="ptL"><h4>出戰隊伍</h4>${[-1,0,1,2].map(row).join('')}</div><div class="ptR"><h4>待機隊友（${free.length}）</h4>${idle}</div></div>`}
MENUS.party={title:'隊伍',tabs:['隊伍站位'],r:[rParty4]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='party')return;const a=b.dataset.act,v=b.dataset.v;if(!/^pt/.test(a))return;if(!inTown()&&a!=='ptsel')return;pMsg='';const A=aeqArr();
  if(a==='ptsel'){pSel=pSel===+v?null:+v}
  else if(a==='ptin'){let i=pSel;if(i===null)i=pl.party.findIndex(x=>!x);if(i<0||i===null){pMsg='請先點左邊要替換的位置';renderMenu();return}const old=pl.party[i];pl.party[i]=v;pMsg=old?`${ALLY_DEF[old].name} ↔ ${ALLY_DEF[v].name}`:`${ALLY_DEF[v].name} 加入隊伍`;pSel=null;syncParty();aeqRefresh();sfx('level')}
  else if(a==='ptup'||a==='ptdn'){const i=+v,j=a==='ptup'?i-1:i+1;if(j<0||j>2)return;[pl.party[i],pl.party[j]]=[pl.party[j],pl.party[i]];[A[i],A[j]]=[A[j],A[i]];pSel=pSel===i?j:pSel;syncParty();aeqRefresh();sfx('ui')}
  else if(a==='ptout'){const i=+v;pMsg=`${ALLY_DEF[pl.party[i]].name} 離隊，裝備已放回背包`;pl.party[i]=null;A[i]={};if(pSel===i)pSel=null;syncParty();sfx('ui')}else return;cloudSave();renderMenu()});
/* 角色：外觀動畫與開心表情 */
let chAnim=0;
function chPrevDraw(){const c=document.getElementById('chCv');if(!c||menuOpen!=='char'){return}const C=pl.custom||DEFAULT_HERO;if(!C)return;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);chAnim++;
  const dirs=['down','right','up','left'],d=dirs[Math.floor(chAnim/24)%4],fr=C.dirs[d],im=fr[Math.floor(chAnim/4)%fr.length]||fr[0],sc=Math.min((c.width-10)/im.width,(c.height-40)/im.height);
  const w=im.width*sc,h=im.height*sc,x=(c.width-w)/2,y=c.height-h-8;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(c.width/2,c.height-10,w*.4,6,0,0,7);g.fill();if(fullClear()){g.fillStyle='rgba(255,210,100,.18)';g.beginPath();g.ellipse(c.width/2,c.height-h/2-8,w*.7,h*.55,0,0,7);g.fill()}g.drawImage(im,x,y,w,h);
  if(pl.emote&&pl.emote.t>0){const k=pl.emote.t,b=Math.sin(k*10)*3;g.font='30px serif';g.textAlign='center';g.globalAlpha=Math.min(1,k);g.fillText(pl.emote.e,c.width/2+w*.3,y+18+b);g.globalAlpha=1}}
setInterval(chPrevDraw,50);
const EMO=['😄','😆','🥳','😎','✨'];
function heroEmote(){pl.emote={t:2.2,e:EMO[Math.random()*EMO.length|0]}}
function drawEmote(){if(!pl.emote||pl.emote.t<=0)return;const X=Math.round(pl.x)-camX,Y=Math.round(pl.y)-camY-((pl.custom&&pl.custom.h)||46)-26,k=pl.emote.t;ctx.save();ctx.globalAlpha=Math.min(1,k*2);ctx.font='22px serif';ctx.textAlign='center';ctx.fillText(pl.emote.e,X,Y+Math.sin(k*9)*3-(2.2-k)*6);ctx.restore()}

MENUS.char={title:'角色',tabs:['數值'],r:[()=>`<div class="chw"><div class="chv"><canvas id="chCv" width="130" height="200"></canvas><b>${PNAME}</b><small>Lv ${pl.lv}${fullClear()?'・全破英雄':''}</small></div><div>${rStats()}</div></div>`]};
MENUS.bag={title:'背包',tabs:['素材'],r:[rMats]};


/* 小地圖遮到魔王或主角時自動變透明 */
{const GC=document.getElementById('game'),MW_=document.getElementById('mapw');let fadeOn=false;
 setInterval(()=>{if(!GC||!MW_)return;let hit=false;if(scene==='dungeon'){const gr=GC.getBoundingClientRect(),mr=MW_.getBoundingClientRect(),k=gr.width/VW;
   const ov=(x,y,hw,top,bot)=>{const L=gr.left+(x-camX-hw)*k,Rr=gr.left+(x-camX+hw)*k,T=gr.top+(y-camY-top)*k,B=gr.top+(y-camY+bot)*k;return Rr>mr.left-6&&L<mr.right+6&&B>mr.top-6&&T<mr.bottom+6};
   if(boss&&boss.hp>0&&boss.active){const r=boss.rad||30;hit=ov(boss.x,boss.y,r+30,r*3+40,14)}if(!hit)hit=ov(pl.x,pl.y,16,56,6)}
  else if(scene==='village'&&WBE){hit=(()=>{const gr=GC.getBoundingClientRect(),mr=MW_.getBoundingClientRect(),k=gr.width/VW,L=gr.left+(WBE.x-camX-120)*k,Rr=gr.left+(WBE.x-camX+120)*k,T=gr.top+(WBE.y-camY-190)*k,B=gr.top+(WBE.y-camY+10)*k;return Rr>mr.left&&L<mr.right&&B>mr.top&&T<mr.bottom})()}
  if(hit!==fadeOn){fadeOn=hit;MW_.classList.toggle('fade',hit)}},120)}


/* 退出地下城按鈕 */
{const bx=document.getElementById('bExit'),dlg=document.getElementById('exitDlg');
 setInterval(()=>{const show=scene==='dungeon'&&!deathOn;if(bx.hidden===show)bx.hidden=!show},300);
 const close=()=>{dlg.hidden=true;if(menuOpen==='exitdlg')menuOpen=null};
 bx.addEventListener('click',e=>{e.stopPropagation();if(scene!=='dungeon'||deathOn||menuOpen)return;menuOpen='exitdlg';sfx('ui');
   dlg.innerHTML=`<div class="dbox"><h3>退出地下城？</h3><p>${boss&&boss.active&&boss.hp>0?'正在挑戰魔王，':''}這一層的進度會中斷，下次要從頭開始。<br>已經獲得的經驗、金幣、裝備和素材都會保留。</p><div class="dbt"><button type="button" id="exYes" class="pri">🏠 退出地下城</button><button type="button" id="exNo">繼續冒險</button></div></div>`;dlg.hidden=false;
   document.getElementById('exYes').onclick=()=>{close();exitDungeon(false);setTimeout(()=>{try{cloudSave()}catch(_){}},1200)};document.getElementById('exNo').onclick=()=>{close();sfx('ui')}});
 addEventListener('keydown',e=>{if(!dlg.hidden&&e.key==='Escape'){e.stopImmediatePropagation();close()}},true)}


/* 自動攻擊 */
function toggleAutoAtk(v){SET.autoAtk=v===undefined?!SET.autoAtk:v;saveSet();syncAutoBtn();say(SET.autoAtk?'自動攻擊：開啟（地下城中會自動攻擊附近的敵人）':'自動攻擊：關閉');sfx('ui')}
function syncAutoBtn(){const b=document.getElementById('autoA');if(!b)return;b.classList.toggle('on',!!SET.autoAtk);b.setAttribute('aria-pressed',SET.autoAtk?'true':'false')}
{const b=document.getElementById('autoA');b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();toggleAutoAtk()});syncAutoBtn()}


