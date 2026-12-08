/* ===== 四大魔王劇情過場（v14.3） =====
   每章第 10 層的大魔王：第一次走進魔王房播「登場劇情」，第一次打倒播「落幕劇情」（STA.cut 記錄看過了）。
   過場時遊戲暫停：上下黑邊、鏡頭推近魔王、隱藏 HUD，對話框逐字顯示；點畫面／J／空白鍵下一句，Esc 或「跳過」直接結束。
   台詞的說話者：boss＝該章魔王、me＝主角、nar＝旁白、其他＝隊友 id（沒帶這位隊友就略過那一句）。
   在無盡裂隙、今日挑戰不會播放。 */
const STORY={
 1:{ic:'🔥',pre:[['nar','灰燼地城的最深處，熔岩的光照亮了一個熟悉的身影。'],['boss','……終於來了啊。我等你很久了。'],['me','阿鴻？你怎麼會在這裡……你的眼睛怎麼了？'],['boss','這副眼鏡讓我看清楚了一切。灰燼之心說，只要守住這裡，村莊就永遠不會再被燒毀。'],['yun','老公小心！他身上的火焰不對勁！'],['ayu','站我後面，我先擋住他！'],['boss','想過去？先吃我一根香蕉再說！']],
   post:[['boss','咳……這股熱……退了……'],['me','阿鴻！撐著點！'],['boss','抱歉……我被「灰燼之心」騙了。它說這是為了保護大家……'],['boss','聽好，地底更深處還有三個人，阿稭、阿智、阿偉……他們也被抓走了。'],['tian','看來事情沒那麼簡單。'],['nar','阿鴻遞出他那副破掉的眼鏡。鏡片上，映著一道通往星空的裂縫。']]},
 2:{ic:'✦',pre:[['nar','星墟迷宮的王座上，無數飛刀在星光中靜靜懸浮。'],['boss','站住。這裡是星辰的墓地，活人不該踏進來。'],['me','阿稭，是我們啊！阿鴻已經沒事了，跟我們回村吧！'],['boss','回村？在這裡，我能看見每一顆星星的軌跡……也看得見你們每一個破綻。'],['aya','他的刀……每一把都在瞄準我們。'],['song','別緊張，看清楚刀飛的路線就躲得掉。'],['boss','那就試試看吧——星墜・千刃！']],
   post:[['boss','……刀……全都落下來了。'],['boss','我好像做了一場很長的夢。夢裡星星一直在說話，叫我把所有人擋在外面。'],['me','現在醒了就好。'],['boss','阿智在「時之裂隙」裡。他帶著兩個孩子……時間在那裡是會倒流的，千萬小心。'],['hui','時間倒流？那我們打過的傷會不會也……'],['nar','飛刀一把一把落進星砂裡。迷宮深處，有座時鐘開始逆著轉動。']]},
 3:{ic:'⌛',pre:[['nar','時之王座四周，碎裂的時鐘指針在空中倒轉。'],['boss','你們不該來的。這裡的每一秒，我都已經看過一千次了。'],['me','阿智！你的孩子們還好嗎？'],['boss','他們很好。在這裡，他們永遠不會長大、不會受傷、不會離開我。'],['yun','可是……那樣他們也永遠沒辦法長大啊。'],['boss','……閉嘴！聖典上寫得很清楚，你們會在這裡輸掉——第一千零一次。'],['shui','那就讓我們寫第一千零二次的結局吧。']],
   post:[['boss','聖典上的字……消失了。'],['boss','孩子們剛剛叫我「爸爸，該回家了」。我竟然忘了，時間本來就該往前走。'],['me','一起回去吧。村子裡大家都在等。'],['boss','最後一個是阿偉……他在世界的盡頭，「終焉神域」。灰燼之心就是他心裡的那團火。'],['yang','所以最後的敵人……其實是我們的朋友。'],['nar','倒轉的時鐘停了下來，然後——第一次，往前走了一格。']]},
 4:{ic:'✟',pre:[['nar','世界的盡頭。灰燼像雪一樣落下，聖十字在王座後方發出冰冷的光。'],['boss','你們把他們三個都帶回去了啊。'],['me','阿偉，夠了。大家都在等你回來。'],['boss','回來？回到那個會被燒成灰的村子？我只是想讓一切停在最美好的時候。'],['ayu','阿偉，我們不需要永遠。我們只需要明天。'],['tian','而且你不在，打牌都湊不齊人。'],['boss','……說得真輕鬆。那就用你們的力量證明給我看——明天，值得走下去！'],['nar','灰燼之心在他胸口燃起。最後的戰鬥開始了。']],
   post:[['boss','……好溫暖。這不是灰燼的火。'],['me','是大家的。'],['boss','我一直以為，只有我在守護這個村子。原來我一直都不是一個人。'],['yun','回家吧，晚餐要涼了。'],['boss','嗯……回家吧。'],['nar','灰燼之心碎成點點星光，飄回地面。那天晚上，灰燼村的天空，第一次看得見滿天的星星。'],['nar','—— 灰燼村 第一部・完 ——']]}};
const CUT={on:false,L:null,i:0,ch:0,k:'',el:null,typ:0,txt:'',done:null};
function cutSeen(ch,k){return !!(STA.cut&&STA.cut[ch+k])}
function cutLines(ch,k){const S=STORY[ch];if(!S)return[];return S[k].filter(([w])=>w==='nar'||w==='boss'||w==='me'||pl.party.includes(w))}
/* 播放：k='pre'（登場）或 'post'（落幕）；done 在結束後呼叫 */
function cutPlay(ch,k,done){if(CUT.on||!STORY[ch]){done&&done();return}const L=cutLines(ch,k);if(!L.length){done&&done();return}
  STA.cut=STA.cut||{};STA.cut[ch+k]=1;Object.assign(CUT,{on:true,L,i:-1,ch,k,done});if(menuOpen)closeMenu();menuOpen='cut';
  let el=CUT.el;if(!el){el=CUT.el=document.createElement('div');el.id='cut';el.innerHTML='<i class="lb t"></i><i class="lb b"></i><button class="cutSk" type="button">跳過 ⏭</button><div class="cutBox"><img alt=""><div><b></b><p></p></div><em>▼</em></div>';document.getElementById('wrap').appendChild(el);
    el.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();if(e.target.closest('.cutSk'))cutEnd();else cutNext()})}
  el.hidden=false;document.body.classList.add('cutting');requestAnimationFrame(()=>el.classList.add('go'));setTimeout(()=>{if(CUT.on)cutCam(true)},700);setTimeout(cutNext,900)}
function cutWho(w){const b=bossNm(10,CUT.ch);if(w==='boss')return[b.replace(/^.*魔王\s*/,''),''];if(w==='me')return[PNAME,rankAv(myOutfit())];if(w==='nar')return['',''];return[ALLY_DEF[w]?ALLY_DEF[w].name:w,ALLY_SRC[w]?ALLY_SRC[w][2]:'']}
function cutNext(){if(!CUT.on)return;const box=CUT.el.querySelector('.cutBox'),p=box.querySelector('p');if(CUT.typ){clearInterval(CUT.typ);CUT.typ=0;p.textContent=CUT.txt;box.classList.add('rd');return}
  CUT.i++;if(CUT.i>=CUT.L.length){cutEnd();return}const[w,t]=CUT.L[CUT.i],[nm,img]=cutWho(w),im=box.querySelector('img');box.className='cutBox '+(w==='nar'?'nar':w==='boss'?'boss':'');
  box.querySelector('b').textContent=w==='boss'?STORY[CUT.ch].ic+' '+nm:nm;if(img){im.src=img;im.hidden=false}else{im.hidden=true;im.removeAttribute('src')}CUT.txt=t;p.textContent='';let n=0;sfx('talk');
  CUT.typ=setInterval(()=>{n+=2;p.textContent=t.slice(0,n);if(n>=t.length){clearInterval(CUT.typ);CUT.typ=0;box.classList.add('rd')}},28)}
function cutEnd(){if(!CUT.on)return;clearInterval(CUT.typ);CUT.typ=0;CUT.on=false;const el=CUT.el;el.classList.remove('go');cutCam(false);document.body.classList.remove('cutting');if(menuOpen==='cut')menuOpen=null;
  setTimeout(()=>{if(!CUT.on)el.hidden=true},500);const d=CUT.done;CUT.done=null;if(d)setTimeout(d,350)}
/* 鏡頭推近：把顯示中的畫布放大，原點對準魔王 */
function cutCam(on){const c=HD.on&&HD.cv?HD.cv:cvs;if(!on){c.style.transform='';setTimeout(()=>{if(!CUT.on)c.style.transformOrigin=''},1300);return}
  const B=typeof boss!=='undefined'&&boss&&boss.hp>0?boss:pl,[sx,sy]=scrXY(B.x,B.y-40),r=c.getBoundingClientRect(),w=wrap.getBoundingClientRect();
  c.style.transformOrigin=(sx-(r.left-w.left))+'px '+(sy-(r.top-w.top))+'px';c.style.transform='translate(-50%,-50%) scale(1.22)'}
addEventListener('keydown',e=>{if(!CUT.on)return;const k=e.key;if(k==='Escape'){cutEnd();e.preventDefault();e.stopImmediatePropagation()}else if(k===' '||k==='Enter'||k==='j'||k==='J'){cutNext();e.preventDefault();e.stopImmediatePropagation()}},true);
/* 判斷要不要播：一般模式（含困難模式）的第 10 層大魔王 */
function cutOk(){if(/[?&]autotest\b/.test(location.search)&&!window.__cutForce)return false;/* 自動測試裡只有劇情測試會播 */return curFloor===10&&(!MOD||MOD.kind==='hard')}
