/* --- 隊友裝備資料與數值加成（裝備存在隊伍欄位 STA.aeq；介面在「裝備」視窗） --- */
function aeqArr(){if(!Array.isArray(STA.aeq))STA.aeq=[{},{},{}];while(STA.aeq.length<3)STA.aeq.push({});return STA.aeq}
function allyEqAll(){const r=[];for(const e of aeqArr())for(const k in e)if(e[k])r.push(e[k]);return r}
function allyUsing(id){const A=aeqArr();for(let i=0;i<3;i++)for(const k in A[i])if(A[i][k]===id)return i;return -1}
function allyUnequipId(id){const A=aeqArr();for(const e of A)for(const k in e)if(e[k]===id)e[k]=null}
function allyEqBonus(a){const b={atk:0,def:0,hp:0,mp:0};const i=pl.party.indexOf(a.id);if(i<0)return b;const e=aeqArr()[i];for(const k in e){const id=e[k];if(!id||!ITEMS[id])continue;const S=q=>itemStat(id,q);
  b.atk+=S('atk')+(S('str')+S('int'))*.8;b.def+=S('def')+S('vit')*.4;b.hp+=S('vit')*6+S('str');b.mp+=S('mp')+S('int')*2}b.atk=Math.round(b.atk);b.def=Math.round(b.def);return b}
function aeqDelta(i,k,id){const a=allies.find(q=>q.id===pl.party[i]);if(!a)return '';const A=aeqArr(),old=A[i][k],b0=allyEqBonus(a);A[i][k]=id;const b1=allyEqBonus(a);A[i][k]=old;const out=[['atk','攻'],['def','防'],['hp','HP'],['mp','MP']].map(([q,l])=>{const v=b1[q]-b0[q];return v?`<em class="${v>0?'up':'dn'}">${l}${v>0?'▲':'▼'}${Math.abs(v)}</em>`:''}).join('');return out||'<em class="eq0">不變</em>'}
function aeqRefresh(){for(const a of allies)allyStats(a,false);updateAllyHud()}


/* --- 玩家交易（裝備／素材／金幣；交易得到的金幣不計入排行榜） --- */
let trGD=null;mB.addEventListener('input',e=>{if(e.target&&e.target.id==='trG')trGD=e.target.value});let TRD=null,trUn=null,trInvUn=null,trMsg='',trPick=0;const TRM=20;
const trSide=()=>TRD&&TRD.me===TRD.d?.a?'A':'B',trOther=s=>s==='A'?'B':'A';
const trEmpty=()=>({v:0,items:[],mats:[],gold:0});
function trTradeable(id){return ITEMS[id]&&pl.bag.includes(id)&&!Object.values(pl.eq).includes(id)&&allyUsing(id)<0}
function trListen(){if(trInvUn||!NET.me||!NET.kvOn)return;trInvUn=NET.kvOn('tinv/'+NET.me,v=>{if(!v||!v.sid||Date.now()-(v.t||0)>60000||TRD)return;if(wbNoTrade()){NET.kvSet('tinv/'+NET.me,null);return}trShowInvite(v)})}
/* 世界王戰鬥期間不能交易：靠近玩家不顯示交易、不能送出邀請、收到的邀請直接忽略 */
const wbNoTrade=()=>typeof wbPhase==='function'&&wbPhase()==='live';
function tradeInvite(o){if(scene!=='village'){say('只能在村莊裡交易');return}if(wbNoTrade()){say('世界王戰鬥中，不能邀請交易');return}if(TRD){openMenu('trade');return}const me=NET.me,k=o.k,a=me<k?me:k,b=me<k?k:me,sid=a+'__'+b+'__'+Date.now().toString(36);
  const d={a,b,na:me===a?PNAME:o.n,nb:me===a?o.n:PNAME,st:'wait',t:Date.now(),oA:trEmpty(),oB:trEmpty(),okA:'',okB:'',dA:0,dB:0};
  NET.kvSet('trades/'+sid,d).then(()=>NET.kvSet('tinv/'+k,{sid,from:me,n:PNAME,t:Date.now()}));trBind(sid);say(`已邀請 ${o.n} 交易，等待對方回應…`);sfx('ui')}
function trShowInvite(v){const el=document.getElementById('trInv');el.innerHTML=`<div class="trinv"><b>🤝 交易邀請</b><p><em>${escH(v.n||'旅人')}</em> 想和你交易</p><div><button id="trYes">接受</button><button id="trNo">拒絕</button></div></div>`;el.hidden=false;sfx('ui');
  const close=()=>{el.hidden=true;NET.kvSet('tinv/'+NET.me,null)};const tm=setTimeout(close,30000);
  document.getElementById('trYes').onclick=()=>{clearTimeout(tm);close();if(scene!=='village'){say('要在村莊裡才能交易');NET.kvUpd('trades/'+v.sid,{st:'no'});return}trBind(v.sid);NET.kvUpd('trades/'+v.sid,{st:'open'})};
  document.getElementById('trNo').onclick=()=>{clearTimeout(tm);close();NET.kvUpd('trades/'+v.sid,{st:'no'})}}
function trBind(sid){if(trUn)trUn();TRD={sid,me:NET.me,d:null,applied:0};trMsg='';trUn=NET.kvOn('trades/'+sid,d=>{if(!TRD||TRD.sid!==sid)return;const first=!TRD.d;TRD.d=d;if(!d){trEnd('交易已取消');return}
  if(d.st==='no'){trEnd('對方拒絕了交易');return}if(d.st==='x'){trEnd(d.xby===NET.me?'已取消交易':'對方取消了交易');return}
  if(d.st==='open'&&menuOpen!=='trade'&&!TRD.opened){TRD.opened=1;openMenu('trade')}
  const S=trSide(),O=trOther(S);if(d.st==='open'&&!TRD.applied&&d.okA&&d.okA===d.okB&&d.okA===trVer(d)){trApply(d,S,O)}
  if(d.dA&&d.dB&&TRD.applied){trEnd('交易完成！',1);return}if(menuOpen==='trade')renderMenu()})}
const trVer=d=>(d.oA.v||0)+':'+(d.oB.v||0);
function trEnd(m,ok){if(ok)STA.trades=(STA.trades||0)+1;if(trUn){trUn();trUn=null}TRD=null;trMsg='';if(menuOpen==='trade')closeMenu();say(m);sfx(ok?'level':'ui')}
function trCancel(){if(!TRD)return;NET.kvUpd('trades/'+TRD.sid,{st:'x',xby:NET.me})}
function trMine(){const d=TRD.d,S=trSide();return JSON.parse(JSON.stringify(d['o'+S]||trEmpty()))}
function trPut(o){const S=trSide();o.v=(o.v||0)+1;o.items=o.items||[];o.mats=o.mats||[];NET.kvUpd('trades/'+TRD.sid,{['o'+S]:o,okA:'',okB:''})}
function trCheck(o){for(const[id]of o.items||[])if(!trTradeable(id))return '你的「'+(ITEMS[id]?.name||id)+'」已經不能交易了';for(const[n,c]of o.mats||[])if((pl.mats[n]||0)<c)return '素材「'+n+'」數量不足';if(pl.gold<(o.gold||0))return '金幣不足';return ''}
function trApply(d,S,O){const mine=d['o'+S]||trEmpty(),his=d['o'+O]||trEmpty(),err=trCheck(mine);if(err){trMsg='❌ '+err;NET.kvUpd('trades/'+TRD.sid,{okA:'',okB:''});return}TRD.applied=1;
  for(const[id]of mine.items||[]){const i=pl.bag.indexOf(id);if(i>=0)pl.bag.splice(i,1);if(STA.enh)delete STA.enh[id];if(STA.eqst)delete STA.eqst[id]}
  for(const[n,c]of mine.mats||[]){pl.mats[n]-=c;if(pl.mats[n]<=0)delete pl.mats[n]}pl.gold-=mine.gold||0;
  const got=[];for(const[id0,e]of his.items||[]){itemAlias(id0);if(!ITEMS[id0])continue;const own=allMyItems(),id=own.includes(id0)||own.some(x=>baseId(x)===baseId(id0))?newCopy(baseId(id0)):id0;pl.bag.push(id);if(e&&(e.lv||e.af)){STA.enh=STA.enh||{};STA.enh[id]={lv:e.lv||0,af:e.af||null};if(e.af2)STA.enh[id].af2=e.af2}if(e&&e.st){(STA.eqst=STA.eqst||{})[id]=e.st}got.push(ITEMS[id].name+(e&&e.lv?' +'+e.lv:'')+(e&&e.st?' '+'★'.repeat(e.st):''))}
  for(const[n,c]of his.mats||[])pl.mats[n]=(pl.mats[n]||0)+c;if(his.gold>0){pl.gold+=his.gold;got.push(his.gold.toLocaleString()+' G')}
  if(his.mats&&his.mats.length)got.push(his.mats.map(([n,c])=>n+' ×'+c).join('、'));recalc(false);cloudSave();logLoot('交易獲得：'+(got.join('、')||'（無）'));NET.kvUpd('trades/'+TRD.sid,{['d'+S]:1})}
function trOfferHtml(o,mine){const it=(o.items||[]).map(([id,e])=>`<div class="tro">${ITEMS[id]?`<span class="itg e${e&&e.lv||0}">${itemIco(id)}<b>${ITEMS[id].name}${e&&e.lv?` <em>+${e.lv}</em>`:''}</b></span>${e&&e.af?`<i class="afx" title="${AFX[e.af]||''}">詞</i>`:''}${e&&e.af2?`<i class="afx" title="${AFX[e.af2]||''}">詞</i>`:''}`:id}${mine?`<button data-act="trrm" data-v="i:${id}">✕</button>`:''}</div>`).join('')+
  (o.mats||[]).map(([n,c])=>`<div class="tro"><span>${micImg(n)}${matN(n)} ×${c}</span>${mine?`<button data-act="trrm" data-v="m:${n}">✕</button>`:''}</div>`).join('')+(o.gold>0?`<div class="tro"><span>💰 ${o.gold.toLocaleString()} G</span>${mine?`<button data-act="trrm" data-v="g:">✕</button>`:''}</div>`:'');return it||'<p class="hint2">（還沒放東西）</p>'}
function rTrade(){if(!TRD||!TRD.d)return '<p class="lead">交易連線中…</p>';const d=TRD.d,S=trSide(),O=trOther(S),mine=d['o'+S]||trEmpty(),his=d['o'+O]||trEmpty(),ver=trVer(d),okMe=d['ok'+S]===ver,okHe=d['ok'+O]===ver,hn=S==='A'?d.nb:d.na;
  const myIds=new Set((mine.items||[]).map(x=>x[0])),myM=new Map(mine.mats||[]);
  const bag=pl.bag.filter(id=>trTradeable(id)&&!myIds.has(id)).sort((a,b)=>itemVal(b)-itemVal(a)),mats=Object.entries(pl.mats).filter(([n,c])=>c-(myM.get(n)||0)>0);
  const src=trPick===0?`<div class="trsrc">${bag.length?bag.map(id=>`<button data-act="tradd" data-v="${id}">${itemTag(id)}${enhAf(id)?'<i class="afx">詞</i>':''}${enhAf2(id)?'<i class="afx">詞</i>':''}</button>`).join(''):'<p class="hint2">沒有可交易的裝備（穿在身上或隊友身上的不能交易）</p>'}</div>`
   :trPick===1?`<div class="trsrc">${mats.length?mats.map(([n,c])=>`<div class="trm"><span>${micImg(n)}${matN(n)} <small>×${c-(myM.get(n)||0)}</small></span><button data-act="trmat" data-v="${n}" data-c="1">+1</button><button data-act="trmat" data-v="${n}" data-c="all">全部</button></div>`).join(''):'<p class="hint2">沒有素材</p>'}</div>`
   :`<div class="trgold"><p>持有 ${pl.gold.toLocaleString()} G</p><input id="trG" type="number" min="0" step="1000" value="${trGD??(mine.gold||0)}"><button data-act="trgold">設定金幣</button><small>透過交易得到的金幣不會計入金幣排行榜</small></div>`;
  return `<div class="trw"><div class="trc"><h4>我要給出 ${okMe?'<u>✔ 已確認</u>':''}</h4><div class="trl">${trOfferHtml(mine,1)}</div></div><div class="trc"><h4>${escH(hn||'對方')} 給出 ${okHe?'<u>✔ 已確認</u>':''}</h4><div class="trl">${trOfferHtml(his,0)}</div></div></div>
  <div class="trpick"><nav><button data-act="trtab" data-v="0" class="${trPick===0?'on':''}">裝備</button><button data-act="trtab" data-v="1" class="${trPick===1?'on':''}">素材</button><button data-act="trtab" data-v="2" class="${trPick===2?'on':''}">金幣</button></nav>${src}</div>
  ${trMsg?`<p class="trmsg">${trMsg}</p>`:''}<div class="svrow"><button class="trok" data-act="trok" ${okMe?'disabled':''}>${okMe?(okHe?'交換中…':'等待對方確認…'):'確認交易'}</button><button data-act="trx">取消交易</button></div><p class="hint2">任何一方修改內容後，雙方都需要重新確認。</p>`}
MENUS.trade={title:'玩家交易',tabs:['交易'],r:[rTrade]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='trade'||!TRD||!TRD.d)return;const a=b.dataset.act,v=b.dataset.v;trMsg='';
  if(a==='trtab'){trPick=+v;renderMenu();return}
  if(a==='trx'){trCancel();return}
  if(a==='trok'){const err=trCheck(trMine());if(err){trMsg='❌ '+err;renderMenu();return}NET.kvUpd('trades/'+TRD.sid,{['ok'+trSide()]:trVer(TRD.d)});sfx('ui');return}
  const o=trMine();if((o.items||[]).length+(o.mats||[]).length>=TRM&&(a==='tradd'||a==='trmat')){trMsg='一次最多 '+TRM+' 樣';renderMenu();return}
  if(a==='tradd'){if(!trTradeable(v))return;const E=enhE(v),S=eqSt(v);(o.items=o.items||[]).push([v,E||S?{lv:E&&E.lv||0,af:E&&E.af||null,af2:E&&E.af2||null,st:S}:0])}
  else if(a==='trmat'){o.mats=o.mats||[];const cur=o.mats.find(x=>x[0]===v),have=pl.mats[v]||0;const add=b.dataset.c==='all'?have-(cur?cur[1]:0):1;if(add<=0)return;if(cur)cur[1]+=add;else o.mats.push([v,add])}
  else if(a==='trgold'){const g=Math.max(0,Math.min(pl.gold,Math.floor(+(trGD??0)||0)));o.gold=g;trGD=null}
  else if(a==='trrm'){const[t,x]=v.split(/:(.*)/s);if(t==='i')o.items=(o.items||[]).filter(q=>q[0]!==x);else if(t==='m')o.mats=(o.mats||[]).filter(q=>q[0]!==x);else o.gold=0}else return;trPut(o)});
setInterval(()=>{if(ONLINE&&NET.me&&!trInvUn)trListen();if(TRD&&TRD.d&&TRD.d.st==='open'&&!TRD.applied&&(scene!=='village'||(TRD.opened&&menuOpen!=='trade')))trCancel();if(TRD&&TRD.d&&TRD.d.st==='wait'&&Date.now()-TRD.d.t>40000)trEnd('對方沒有回應')},1000);


