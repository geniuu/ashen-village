/* ===== 天氣與季節影響戰鬥（v14.4） =====
   天氣改成「全服共用」：用台灣時間每 20 分鐘一段、依季節機率決定，所有玩家看到同一種天氣。
   季節依台灣的月份：春 3～5、夏 6～8、秋 9～11、冬 12～2（冬天才會下雪）。
   效果透過 wxB(k)（接在 petP 上：atk／def／spd／gold／exp／mat）、wxEl(屬性) 與 wxUpdate（雷擊、雪地緩速）生效，地城裡一樣有效。 */
const SEASONS={spring:{n:'春',i:'🌸',d:'經驗 +10%',b:{exp:.10}},summer:{n:'夏',i:'🌞',d:'攻擊 +8%、受到傷害 +5%',b:{atk:.08,def:-.05}},autumn:{n:'秋',i:'🍁',d:'金幣、素材掉落 +15%',b:{gold:.15,mat:.15}},winter:{n:'冬',i:'⛄',d:'受到傷害 -8%，會下雪',b:{def:.08}}};
const WX_FX={sun:{d:'火屬性傷害 +20%、攻擊 +5%',b:{atk:.05},el:{fire:.2}},cloud:{d:'經驗 +10%',b:{exp:.10}},rain:{d:'水屬性 +20%、火屬性 -20%、移動速度 -5%',b:{spd:-.05},el:{water:.2,fire:-.2}},
  storm:{d:'不時落雷劈中附近的敵人、水屬性 +10%',b:{},el:{water:.1}},fog:{d:'受到傷害 -10%（敵人看不清你）',b:{def:.10}},snow:{d:'敵人移動變慢 20%、火屬性 +10%',b:{},el:{fire:.1}}};
Object.assign(WEATHERS,{storm:{n:'雷雨',i:'⛈'},snow:{n:'雪',i:'❄'}});
let WX_FORCE=null,SEASON_FORCE=null,wxBoltT=8;const WX_TEST=/[?&]autotest\b/.test(location.search);/* 自動測試固定「冬天・晴」，結果才不會隨時間變；天氣測試會設 __wxReal */
function seasonAt(now=Date.now()){if(SEASON_FORCE)return SEASON_FORCE;if(WX_TEST&&!window.__wxReal)return 'winter';const m=new Date(now+8*3600e3).getUTCMonth()+1;return m>=3&&m<=5?'spring':m<=8&&m>=6?'summer':m>=9&&m<=11?'autumn':'winter'}
/* 每 20 分鐘一段，用時段編號算出固定的亂數 → 全服一致 */
function wxAt(now=Date.now()){if(WX_FORCE)return WX_FORCE;if(WX_TEST&&!window.__wxReal)return 'sun';const slot=Math.floor((now+8*3600e3)/12e5);let h=slot*2654435761%4294967296;h=(h^(h>>>13))*1274126177%4294967296;const r=((h>>>0)%10000)/10000,S=seasonAt(now);
  const T={spring:[['sun',.35],['cloud',.2],['rain',.3],['fog',.1],['storm',.05]],summer:[['sun',.45],['cloud',.1],['rain',.15],['storm',.25],['fog',.05]],autumn:[['sun',.4],['cloud',.3],['rain',.15],['fog',.15]],winter:[['sun',.25],['cloud',.25],['snow',.3],['fog',.15],['rain',.05]]}[S];
  let a=0;for(const[w,p]of T){a+=p;if(r<a)return w}return 'sun'}
function wxB(k){try{const W=WX_FX[weather],S=SEASONS[seasonAt()];return((W&&W.b[k])||0)+((S&&S.b[k])||0)}catch(_){return 0}/* 載入初期還沒宣告 */}
function wxEl(el){const W=WX_FX[weather];return 1+((W&&W.el&&W.el[el])||0)}
function wxDesc(w){const W=WEATHERS[w],S=SEASONS[seasonAt()];return `${W.i} ${W.n}：${WX_FX[w]?WX_FX[w].d:''}｜${S.i} ${S.n}季：${S.d}`}
/* 雷雨：每 7～12 秒劈一隻主角附近（260 內）的敵人 */
function wxUpdate(dt){if(weather!=='storm'||!inCombatZone()||menuOpen)return;wxBoltT-=dt;if(wxBoltT>0)return;wxBoltT=7+Math.random()*5;
  const L=slimes.filter(s=>s.hp>0&&s.kind!=='wboss'&&Math.hypot(s.x-pl.x,s.y-pl.y)<260);if(!L.length)return;const s=L[Math.random()*L.length|0],dmg=Math.max(1,Math.round((pl.atk||20)*3*(s.kind==='boss'?.5:1)));
  fxPillar(s.x,s.y,'#d8e4ff',.45);burst(s.x,s.y-20,['#ffffff','#b8d0ff','#ffe070'],18,140);WXFL.t=.18;sfx('hit');s.hp-=dmg;s.hurt=.2;pop(s.x,s.y-50,'⚡'+dmg,'#e0e8ff');if(s.hp<=0)killSlime(s)}
const WXFL={t:0};
/* 下雪與閃電的畫面（只在村莊畫雪；閃電白光在地城也看得到） */
const WXSNOW=Array.from({length:90},()=>({x:Math.random(),y:Math.random(),s:.4+Math.random()*.8,ph:Math.random()*6}));
function drawWx(dt){if(WXFL.t>0){WXFL.t-=dt||.016;ctx.fillStyle=`rgba(230,238,255,${(WXFL.t/.18*.45).toFixed(3)})`;ctx.fillRect(0,0,VW,VH)}
  if(scene!=='village'||weather!=='snow'||(typeof xmDecoOn==='function'&&xmDecoOn()))return;ctx.fillStyle='rgba(255,255,255,.85)';for(const f of WXSNOW){f.y+=(.0008+.0012*f.s)*(dt||.016)*60;if(f.y>1)f.y-=1;const x=((f.x+Math.sin(time*.8+f.ph)*.01)%1)*VW,y=f.y*VH;ctx.fillRect(x|0,y|0,f.s>.9?2:1,f.s>.9?2:1)}}
