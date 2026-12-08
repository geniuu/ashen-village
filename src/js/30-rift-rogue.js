/* ===== 無盡裂隙 Roguelike（v13.3） =====
   一趟裂隙 = 一次「冒險」：MOD.run = {b:{祝福id:層數}, c:這一層的詛咒id}
   每突破一層 → 三選一祝福（可以重複疊加）；第 2 層起每層隨機一個詛咒（這層金幣 +50%）。
   回村或倒下退出就結束，下次從第 1 層、沒有祝福重新開始。
   祝福／詛咒透過 riftB(k) 接到既有的加成：攻擊、防禦、移速、金幣、經驗、素材、冷卻、最大 HP、擊殺回血、視野。 */
const RBOON={
  atk:{ic:'⚔',n:'狂戰之心',d:'全隊攻擊 +15%',v:.15},
  def:{ic:'🛡',n:'鐵壁誓約',d:'全隊受到傷害 -10%',v:.10},
  hp:{ic:'❤',n:'生命之泉',d:'最大 HP +15%',v:.15},
  cd:{ic:'⏳',n:'時之沙',d:'技能冷卻快 20%',v:.20},
  vamp:{ic:'🩸',n:'嗜血',d:'擊倒敵人回復 3% HP',v:.03},
  spd:{ic:'💨',n:'疾風步伐',d:'全隊移動速度 +10%',v:.10},
  gold:{ic:'💰',n:'貪婪',d:'金幣 +30%',v:.30},
  exp:{ic:'✨',n:'求知',d:'經驗 +25%',v:.25},
  mat:{ic:'💎',n:'尋寶直覺',d:'素材掉落 +20%',v:.20}};
const RCURSE={
  flesh:{ic:'🧟',n:'血肉之軀',d:'敵人血量 +35%'},
  claw:{ic:'🐾',n:'鋒利爪牙',d:'敵人傷害 +25%'},
  dark:{ic:'🌑',n:'黑暗',d:'視野變小'},
  frail:{ic:'💔',n:'脆弱',d:'受到傷害 +20%'},
  slow:{ic:'🐌',n:'泥沼',d:'移動速度 -15%'},
  dull:{ic:'🌀',n:'遲鈍',d:'技能冷卻慢 25%'}};
function riftRun(){try{return MOD&&MOD.kind==='rift'&&MOD.run?MOD.run:null}catch(_){return null}/* 載入初期 MOD 還沒宣告 */}
function riftB(k){const R=riftRun();if(!R)return 0;let v=(R.b[k]||0)*(RBOON[k]?RBOON[k].v:0);const c=R.c;
  if(c==='frail'&&k==='def')v-=.2;if(c==='slow'&&k==='spd')v-=.15;if(c==='dull'&&k==='cd')v-=.25;if(k==='def')v=Math.min(.6,v);return v}
function riftDark(){const R=riftRun();return R&&R.c==='dark'?.55:1}
/* 三個不重複的祝福選項（每層固定，重開對話框不會換） */
function riftOffer(n){const R=riftRun();if(!R)return[];if(R.off&&R.offN===n)return R.off;const K=Object.keys(RBOON);for(let i=K.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[K[i],K[j]]=[K[j],K[i]]}R.off=K.slice(0,3);R.offN=n;return R.off}
function riftCurseRoll(n){if(n<2)return null;const K=Object.keys(RCURSE);return K[Math.random()*K.length|0]}
function riftBoonList(R){const e=Object.entries(R.b||{}).filter(([,v])=>v>0);return e.length?e.map(([k,v])=>`<span class="rbn">${RBOON[k].ic} ${RBOON[k].n}${v>1?' ×'+v:''}</span>`).join(''):'<span class="rbn none">還沒有祝福</span>'}
