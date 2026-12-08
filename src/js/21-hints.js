/* ===== 提醒紅點與新系統第一次使用說明 ===== */
/* 紅點：角色（有點數）、裝備（背包有新裝備）、技能（學會新技能）、隊伍（新隊友）；阿瓈頭上「!」＝有獎勵可領 */
function skUnlocked(){const r=[];for(const[id,S]of Object.entries(SKILLS))if(!S.locked&&pl.lv>=S.lv)r.push('me:'+id);if(pl.lv>=60)r.push('me:ult');for(const id of pl.party){if(!id)continue;const lv=ALLY_LV[id].lv;if(lv>=30)r.push(id+':2');if(lv>=60)r.push(id+':3')}return r}
function dotState(){STA.seen=STA.seen||{};const S=STA.seen;return{char:pl.pts>0,gear:pl.bag.some(id=>ITEMS[id]&&!(S.it||[]).includes(id)),skill:skUnlocked().some(k=>!(S.sk||[]).includes(k)),party:pl.owned.some(id=>!(S.al||[]).includes(id))}}
function markSeen(k){STA.seen=STA.seen||{};const S=STA.seen;if(k==='gear')S.it=pl.bag.filter(id=>ITEMS[id]);else if(k==='skill')S.sk=skUnlocked();else if(k==='party')S.al=pl.owned.slice()}
function liHasReward(){if(!cleared[10])return false;const D=dailyInit();return D.last!==twDay()||D.t.some(t=>!t.done&&taskProg(t)>=t.n)||(!D.all&&D.t.every(t=>t.done))}
{const B={char:'bChar',gear:'bEq',skill:'bSk',party:'bParty'};setInterval(()=>{if(!ONLINE||!NET.me)return;let st;try{st=dotState()}catch(e){return}if(menuOpen&&B[menuOpen]){markSeen(menuOpen);st[menuOpen]=menuOpen==='char'&&pl.pts>0}
  for(const k in B){const b=document.getElementById(B[k]);if(b)b.classList.toggle('dot',!!st[k])}try{const li=CNPCS.find(n=>n.id==='li');if(li)li.excl=liHasReward()}catch(e){}},600)}
function drawExcl(n){if(!n.excl)return;const X=Math.round(n.wx)-camX,Y=Math.round(n.wy)-camY-62+Math.sin(time*5)*2;ctx.save();ctx.fillStyle='#ffd040';ctx.strokeStyle='#3a2208';ctx.lineWidth=3;ctx.font='900 18px sans-serif';ctx.textAlign='center';ctx.strokeText('!',X,Y);ctx.fillText('!',X,Y);ctx.restore()}
/* 第一次打開新系統時的簡短說明 */
const HELP={smith:['鐵匠鋪怎麼用？',['左邊選一件裝備（標「裝備中」的是正在穿的）','強化：用各章魔王素材＋金幣，最多 +5，每級能力 +15%','詞條：花錢隨機打造一種特殊效果，只有主角穿著時生效','MAX 裝備（+5 且 5 星）還能再打造第二詞條，兩個詞條同時生效']],
  tailor:['服飾店怎麼用？',['上方切換帽子、上衣、褲子','點衣服的圖可以先免費試穿，右邊會看到四個方向的樣子','買下後隨時可以回來換穿或脫下，其他玩家也看得到你的打扮']],
  trade:['玩家交易怎麼用？',['下方選擇要給出的裝備、素材或金幣','雙方都按「確認交易」才會交換；任何一方修改內容都要重新確認','穿在身上或隊友身上的裝備不能交易，交易得到的金幣不計入排行榜']],
  gear:['裝備怎麼換？',['左邊點選阿祥或隊友','右邊切換武器／防具／飾品，清單會顯示換上後的數值變化','別人正在用的裝備換過來時，會自動從對方身上脫下']],
  skill:['技能視窗',['四個人的技能都在這裡，游標停在技能上看完整說明','阿祥的技能可以用 K／L 小按鈕指定按鍵','隊友的必殺可以設定自動或手動（手動時按 I／O／P 施放）']],
  party:['隊伍站位',['先點左邊的位置，再點右邊的待機隊友就能替換','▲▼ 調整站位順序，裝備會跟著人走','只能在灰燼村調整隊伍']]};
function showHelp(k){STA.help=STA.help||{};if(STA.help[k]||!HELP[k])return;STA.help[k]=1;const[t,L]=HELP[k],el=document.getElementById('helpTip');el.innerHTML=`<div class="htb"><b>💡 ${t}</b><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul><button type="button" id="helpOk">知道了</button></div>`;el.hidden=false;document.getElementById('helpOk').onclick=()=>{el.hidden=true;cloudSave()}}


/* --- 手機鍵盤：畫面不縮放、不位移；聊天列跟著鍵盤上移，收起後歸位 --- */
{const VV=window.visualViewport,chatEl=document.getElementById('chat');
 const kbFix=()=>{if(window.scrollX||window.scrollY)window.scrollTo(0,0);document.documentElement.scrollTop=0;document.body.scrollTop=0;
   if(!VV)return;const act=document.activeElement,typing=act&&/INPUT|TEXTAREA/.test(act.tagName);
   /* iPhone 開鍵盤時 innerHeight 也會跟著變小，所以記住「沒開鍵盤時」的完整高度來算鍵盤有多高 */
   if(!typing)fullH=Math.max(VV.height,window.innerHeight);
   const L=Math.max(fullH,document.documentElement.clientHeight,window.innerHeight),kb=Math.max(0,Math.round(L-VV.height-VV.offsetTop));
   chatEl.style.marginBottom=(chatEl.classList.contains('typing')&&kb>40)?kb+'px':''};
 let fullH=VV?VV.height:0;window.addEventListener('orientationchange',()=>{fullH=0;setTimeout(kbFix,400)});
 document.addEventListener('focusin',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))for(const t of[60,250,500,900])setTimeout(kbFix,t)});
 if(VV){VV.addEventListener('resize',kbFix);VV.addEventListener('scroll',kbFix)}
 window.addEventListener('scroll',kbFix,{passive:true});
 document.addEventListener('focusout',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))setTimeout(()=>{chatEl.style.marginBottom='';kbFix()},60)});
 const canScroll=el=>{for(;el&&el!==document.body;el=el.parentElement){const o=getComputedStyle(el);if(/(auto|scroll)/.test(o.overflowY+o.overflowX)&&(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1))return true}return false};
 document.addEventListener('touchmove',e=>{if(!canScroll(e.target))e.preventDefault()},{passive:false});}

/* ===== 精簡戰鬥畫面：☰ 更多功能、聊天收成一行 ===== */
{const more=document.getElementById('bMore'),mp=document.getElementById('moreP'),chat=document.getElementById('chat'),last=document.getElementById('chatLast'),cl=document.getElementById('chatL');
 const setMore=on=>{mp.hidden=!on;more.setAttribute('aria-expanded',on?'true':'false');more.classList.toggle('on',on)};
 more.addEventListener('click',e=>{e.stopPropagation();setMore(mp.hidden)});
 mp.addEventListener('click',e=>{const b=e.target.closest('button[data-to]');if(!b)return;e.stopPropagation();setMore(false);const t=document.getElementById(b.dataset.to);if(t)t.click()});
 document.addEventListener('pointerdown',e=>{if(!mp.hidden&&!mp.contains(e.target)&&e.target!==more)setMore(false)},true);
 /* 收進 ☰ 的按鈕有紅點時，☰ 也亮紅點 */
 setInterval(()=>{let d=false;for(const b of mp.querySelectorAll('button[data-to]')){const o=document.getElementById(b.dataset.to),on=!!(o&&o.classList.contains('dot'));b.classList.toggle('dot',on);d=d||on}more.classList.toggle('dot',d)},700);
 /* 聊天收合時顯示最新一行；點標題列展開／收合 */
 const syncLast=()=>{const m=cl.lastElementChild;last.textContent=m?m.textContent:''};new MutationObserver(syncLast).observe(cl,{childList:true});syncLast();
 chat.querySelector('.ct').addEventListener('click',e=>{if(e.target.closest('button'))return;if(document.body.classList.contains('hudlite'))chat.classList.toggle('open')});}
/* 聊天收成一行時加上 chatmin，讓攻擊／技能鍵往下貼齊聊天列 */
{const chat=document.getElementById('chat'),cl0=document.getElementById('chatL');let wasMin=null;const sync=()=>{const mn=document.body.classList.contains('hudlite')&&!chat.classList.contains('open')&&!chat.classList.contains('typing');document.body.classList.toggle('chatmin',mn);
  /* 收合時新訊息照樣進來，但隱藏中的清單沒辦法自動捲動：展開的那一刻直接捲到最新一則 */if(wasMin&&!mn){cl0.scrollTop=cl0.scrollHeight;requestAnimationFrame(()=>{cl0.scrollTop=cl0.scrollHeight});setTimeout(()=>{cl0.scrollTop=cl0.scrollHeight},120)}wasMin=mn};
 new MutationObserver(sync).observe(chat,{attributes:true,attributeFilter:['class']});new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});sync()}
