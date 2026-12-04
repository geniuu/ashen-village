/* ===== 村民對話（依劇情進度）與成就擴充 =====
   村民：依目前破關進度（第 1～4 章、全破）、世界王活動、時段，從對話池挑一段沒聽過的。
   成就：新增成長／收藏／挑戰類成就，成就視窗分成類別分頁，旅人凱爾會依成就進度說話。 */
const TALK={
 elder:{2:[['[開心]黏液之王倒下後，村裡的燈又點亮了幾盞。','[思考]不過石門後面還有一條往下的路……古書說那是「星墟迷宮」。','[通常]阿祥，迷宮裡的魔物比上面聰明，帶齊隊友再去。'],['[擔心]星墟迷宮的盡頭，據說有個叫阿稭的傢伙在等著。','[通常]他曾經也是村裡的孩子……別手下留情，但也別恨他。']],
  3:[['[驚訝]連阿稭都被你們打倒了？','[思考]我翻了一整夜的古書，迷宮下面是「時之裂隙」，連時間都會亂流。','[通常]在那裡受的傷，記得回村莊休息再走。'],['[微笑]村子現在每晚都有燈了。','[開心]這都是你們的功勞，阿祥。']],
  4:[['[嚴肅]時之裂隙也通了……那麼最後的地方，就是「終焉神域」。','[擔心]阿偉在那裡等著。他是讓封印鬆動的元兇。','[通常]阿祥，這是最後一戰了。灰燼村的燈，交給你了。']],
  5:[['[開心]哈哈！整個灰燼村都亮起來了！','[微笑]我活了這麼久，第一次看到村子這麼熱鬧。','[思考]不過聽說地底的裂隙還在湧出力量……年輕人，別鬆懈喔。'],['[通常]阿瓈那孩子說有「每日挑戰」跟「無盡裂隙」。','[開心]你就當作是修行吧，村子的未來靠你們了。']]},
 merchant:{2:[['[開心]星墟迷宮的素材好漂亮！閃閃發亮的！','[滿足]我老莫的商隊這下有東西賣了！'],['[思考]鐵匠鋪的強化？聽說用魔王素材可以把裝備打到 +5。','[大笑]好東西都在地城裡，快去撿！']],
  3:[['[驚訝]時之裂隙出來的東西會自己走來走去……','[困惑]這個沙漏，我放下三次它就倒回去三次。'],['[微笑]阿祥，服飾店最近進了新衣服喔。','[開心]英雄嘛，打扮好看一點，大家才記得住！']],
  4:[['[擔心]終焉神域……我的商隊說那裡的天空是黑色的。','[通常]去之前多買點藥，錢不夠我算你便宜。']],
  5:[['[大笑]阿祥大英雄！要不要幫我的商隊代言？','[開心]開玩笑的。不過交易所的生意真好，大家都在互相換素材。'],['[思考]世界王出現的時候，全村的人都會跑去祭壇看熱鬧。','[滿足]那時候我的攤子最好賺！']]},
 guard:{2:[['[通常]石門下面又多了一層樓梯。','[嚴肅]星墟迷宮的魔物會互相掩護，別一個人衝太前面。'],['[微笑]第一章的王打完了？很好。','[通常]我站崗的時候，終於能聽到蟲叫聲而不是怪叫聲了。']],
  3:[['[驚訝]你剛剛……是不是從石門走出來兩次？','[困惑]時之裂隙的影響連村子都感覺得到嗎……'],['[嚴肅]裂隙裡的雷鳴高塔，閃電會往人身上劈。','[通常]看到地上的紅圈，馬上閃開。']],
  4:[['[嚴肅]終焉神域的魔物連我的長槍都擋不住。','[通常]阿祥，回來的時候，我會在石門這裡等你。']],
  5:[['[微笑]現在站崗輕鬆多了，偶爾還能打個盹。','[嚴肅]……你什麼都沒看到。'],['[通常]困難模式？那種東西我年輕時……算了，我年輕時連第一層都過不去。']]},
 traveler:{2:[['[思考]星墟迷宮……我的手札裡有記載，那是很久以前星星掉下來的地方。','[微笑]把你的冒險也寫進去吧，記得來我這看看成就。']],
  3:[['[驚訝]時之裂隙！我旅行了一輩子都沒進去過。','[開心]你回來一定要跟我說裡面長什麼樣子！']],
  4:[['[嚴肅]終焉神域是所有傳說的終點。','[微笑]不管結果如何，你都已經是我手札裡最厚的一章了。']],
  5:[['[大笑]我的手札快寫不下了！','[思考]打倒阿偉、挑戰困難模式、討伐世界王……','[開心]阿祥，你是我遇過最了不起的冒險者。']]},
 chef:{2:[['[開心]星墟迷宮的蘑菇會發光！','[思考]……拿來煮湯不知道會不會連人都發光。'],['[大笑]今天加菜！慶祝你們打通第一章！']],
  3:[['[困惑]我剛剛把湯煮好，一轉身它又變回生的了。','[擔心]是不是時之裂隙害的啊？'],['[微笑]出發前吃一碗，回來再吃一碗，這是規矩！']],
  4:[['[通常]最後一戰之前，我做了一大鍋燉菜。','[開心]全部吃完！不准剩！']],
  5:[['[大笑]阿祥！英雄套餐，今天免費！','[開心]吃飽了再去裂隙裡轉一圈吧！'],['[思考]世界王打完的那天，我會辦全村烤肉大會。','[滿足]龍肉……應該能吃吧？']]},
 girl:{2:[['[通常]阿祥哥哥，星星迷宮裡真的有星星嗎？','[通常]下次撿一顆給我好不好？'],['[通常]阿雅姐姐教我射箭，我射中稻草人了！']],
  3:[['[通常]阿祥哥哥，我昨天看到兩個你！','[通常]一個在吃飯，一個在發呆。'],['[通常]服飾店的衣服好漂亮，我長大也要穿！']],
  4:[['[通常]阿祥哥哥，你要去打最後的壞人嗎？','[通常]打完要回來陪我玩喔，打勾勾！']],
  5:[['[通常]阿祥哥哥是全世界最厲害的英雄！','[通常]我跟綿羊都這樣覺得！'],['[通常]那隻大龍好可怕……可是阿祥哥哥一定打得贏！']]},
 man:{2:[['[開心]東邊的怪聲變小了，可是地底下好像還有東西在動。','[思考]阿祥，第二章加油啊！'],['[通常]我在村口多點了三盞燈，你有看到嗎？']],
  3:[['[困惑]我家的時鐘昨晚倒著走……','[驚慌]這、這是正常的嗎？'],['[開心]聽說阿瓈那邊可以換祝福卷軸，我也想去試試看！']],
  4:[['[擔心]最近天空常常暗下來……','[通常]阿祥，你們一定要平安回來。']],
  5:[['[開心]現在晚上能一覺到天亮了！','[微笑]謝啦，阿祥。'],['[思考]聽說有人在交易所換到了魔王素材，真厲害。']]},
 woman:{2:[['[開心]廣場的花開了第二輪，比上次還多！','[微笑]阿惠說這是因為村子變亮了。']],
  3:[['[困惑]花才剛種下去就開了，又馬上謝了……','[思考]時之裂隙的影響真的好奇怪。']],
  4:[['[閉眼]我在花圃裡種了一株「平安草」。','[微笑]送給你們，最後一戰一定要回來喔。']],
  5:[['[開心]你看！整個廣場都是花！','[微笑]灰燼村……以後也許要改名叫「花火村」了。']]},
 granny:{2:[['[通常]阿祥啊，又瘦了。來，吃個饅頭。','[通常]迷宮裡冷，多穿一件。']],
  3:[['[通常]我年輕時也聽過時之裂隙的故事。','[通常]進去的人回來，有的變年輕，有的變老……你可別變老啊。']],
  4:[['[通常]婆婆幫你縫了護身符。','[通常]去吧，平安回來就好。']],
  5:[['[通常]哎呀，平安回來了！','[通常]婆婆每天都幫你們祈福，看來有效喔。']]},
 grandpa:{2:[['[通常]第一章打完了？比我強多啦。','[通常]第二章的王會召喚手下，先清小兵再打王。']],
  3:[['[通常]時之裂隙？我連聽都沒聽過。','[通常]你們已經走到連老頭子都不知道的地方了。']],
  4:[['[通常]哼，當年逃回來的我，現在只能在這裡幫你們加油。','[通常]阿祥，替我打一拳給那個阿偉！']],
  5:[['[通常]困難模式一層一層打上去，才是真本事。','[通常]年輕人，別偷懶！']]},
 boy:{2:[['[通常]阿祥哥哥！我也學會彈鼻屎了！','[通常]……可是彈不遠。'],['[通常]阿瑜姐姐說坦克就是要擋在最前面，好帥！']],
  3:[['[通常]我昨天在裂隙門口撿到一個會發光的石頭！','[通常]……爸爸叫我丟掉。']],
  4:[['[通常]阿祥哥哥打完最後的壞人，可以教我劍法嗎？','[通常]說好了喔！']],
  5:[['[通常]我現在每天都在練劍！','[通常]等我長大，我也要跟你一起打世界王！']]}};
const TALK_WB={sched:['[驚訝]阿瓈貼了公告，說龍之祭壇那邊有大傢伙要出現了！','[通常]時間到了記得去祭壇集合，大家一起打！'],
 live:['[驚慌]龍、龍出現了！就在龍之祭壇那邊！','[嚴肅]阿祥，快去幫忙！大家都在打了！']};
const TALK_NIGHT={elder:['[閉眼]夜深了……燈火還亮著，真好。'],guard:['[嚴肅]晚上的巡邏交給我。你早點休息。'],chef:['[微笑]宵夜？還有一點燉菜，自己盛。'],granny:['[通常]這麼晚了還不睡啊？'],man:['[閉眼]呼啊……睏死了。'],boy:['[通常]我才不睏……呼……']};
function talkStage(){let s=1;for(const c of[1,2,3,4])if(chDone(c))s=c+1;return s}
function talkPick(n){const st=talkStage(),T=TALK[n.id]||{},seen=n.seenT||(n.seenT={});
  if(typeof wbPhase==='function'){const ph=wbPhase();if((ph==='sched'||ph==='live')&&!seen['wb'+ph+(WBS&&WBS.id)]&&n.id!=='traveler'){seen['wb'+ph+(WBS&&WBS.id)]=1;return TALK_WB[ph]}}
  if(st>1&&cleared[1]&&n.after&&!n.afterSeen&&st===2){n.afterSeen=1;return n.after}
  const pool=[];for(let s=Math.max(2,st-1);s<=st;s++)(T[s]||[]).forEach((L,i)=>pool.push({k:s+'-'+i,L,w:s===st?3:1}));
  if(st<=2)[n.lines,...(n.more||[])].forEach((L,i)=>pool.push({k:'b'+i,L,w:1}));
  else pool.push({k:'b0',L:n.lines,w:.3});
  const h=new Date().getHours();if((h>=22||h<5)&&TALK_NIGHT[n.id])pool.push({k:'n',L:TALK_NIGHT[n.id],w:1.5});
  const fresh=pool.filter(p=>!seen[p.k]),use=fresh.length?fresh.filter(p=>p.w>=Math.max(...fresh.map(q=>q.w))):pool.filter(p=>p.k!==n.lastT);
  const p=use[Math.random()*use.length|0]||pool[0];seen[p.k]=1;n.lastT=p.k;return p.L}
openTalk=function(n){sfx('talk');document.getElementById('keys').style.opacity=0;const L=n.id==='traveler'?kaelLines(n):talkPick(n);talk={n,i:0,c:0,lines:L};dn.textContent=n.name;dt.textContent='';dlg.hidden=false;showLine()};
function kaelLines(n){const rows=achRows(),done=rows.filter(r=>r.done).length,can=rows.filter(r=>r.done&&!r.claimed).length,near=rows.filter(r=>!r.done).sort((a,b)=>b.v/b.t-a.v/a.t)[0];
  const L=[(can?'[開心]阿祥！你有 '+can+' 個成就還沒領獎勵喔！':'[微笑]嗨，阿祥！最近冒險順利嗎？')];
  if(near&&near.v/near.t>.5)L.push('[思考]「'+near.nm+'」只差一點了，目前 '+near.v.toLocaleString()+' / '+near.t.toLocaleString()+'。');
  L.push(done===rows.length?'[大笑]全部成就都完成了！我的手札沒有東西能寫了！':'[通常]手札上已經記了你 '+done+' / '+rows.length+' 個成就。');
  const S=talkStage(),T=TALK.traveler[S];if(T&&Math.random()<.5)L.push(...T[0]);
  L.push('[開心]來看看你的冒險手札吧！');return L}
/* --- 成就擴充：[id, 名稱, 說明, 取值, 門檻, 獎勵 G, 單位, 類別] 類別：adv 冒險／grow 成長／col 收藏／ch 挑戰 --- */
for(const a of ACH)a[7]={lv:'grow',die:'adv',gold:'col',mat:'col',chest:'col'}[a[0]]||(/^(hong|jie|zhi|wei|ch\d)$/.test(a[0])?'ch':'adv');
ACH.push(
 ['ch2','星墟行者','通關第二章樓層',s=>Object.values(cleared2).filter(Boolean).length,[1,3,6,9],[1000,2000,4000,7000],' 層','ch'],
 ['lv2','傳說之路','阿祥等級',s=>pl.lv,[50,70,90],[5000,10000,20000],' 級','grow'],
 ['ally','夥伴之絆','招募隊友',s=>(pl.owned||[]).length,[3,5,8],[500,2000,5000],' 位','grow'],
 ['ult','奧義之魂','施放必殺技（含隊友）',s=>STA.ults||0,[10,50,200],[1000,3000,8000],' 次','grow'],
 ['enh','千錘百鍊','鐵匠鋪強化成功',s=>STA.enhN||0,[1,5,15,30],[1000,3000,8000,15000],' 次','grow'],
 ['afx','詞條獵人','打造詞條',s=>STA.afxN||0,[1,10,30],[1000,4000,10000],' 次','grow'],
 ['wd','時尚達人','擁有服飾',s=>((STA.wd&&STA.wd.own)||[]).length,[1,5,15,30],[500,2000,6000,15000],' 件','col'],
 ['heart','愛心收集者','撿起愛心',s=>STA.hearts||0,[20,100,300],[300,1200,3000],' 個','col'],
 ['trade','交易好手','完成交易',s=>STA.trades||0,[1,5,20],[1000,3000,8000],' 次','col'],
 ['boss2','魔王剋星','擊敗 BOSS',s=>STA.boss,[50,100,200],[5000,10000,20000],' 次','adv'],
 ['kill2','屠魔者','擊倒魔物',s=>STA.kills,[3000,10000],[5000,15000],' 隻','adv'],
 ['daily','每日修行','完成今日挑戰',s=>STA.dailyN||0,[1,7,30],[3000,10000,30000],' 天','ch'],
 ['hard','烈焰試煉','困難模式通關樓層',s=>Object.keys(STA.hard||{}).length,[1,10,20,40],[5000,15000,30000,60000],' 層','ch'],
 ['rift','深淵凝視','無盡裂隙最佳層數',s=>(STA.rift&&STA.rift.best)||0,[5,10,20,30],[5000,12000,25000,50000],' 層','ch'],
 ['wbj','屠龍隊員','參加世界王討伐',s=>STA.wbJoin||0,[1,5,10],[5000,15000,30000],' 次','ch'],
 ['wbk','屠龍英雄','世界王討伐成功',s=>STA.wbKill||0,[1,5],[10000,30000],' 次','ch'],
 ['wbm','龍之剋星','世界王傷害第一名',s=>STA.wbMvp||0,[1],[30000],' 次','ch']);
achRows=function(){const out=[];for(const[id,nm,desc,fn,tiers,rw,unit,cat]of ACH){const v=fn()||0;tiers.forEach((t,i)=>{const done=v>=t,key=id+i;out.push({key,cat,nm:nm+(tiers.length>1?' '+'ⅠⅡⅢⅣⅤ'[i]:''),desc:desc+' '+t.toLocaleString()+(unit||(id==='lv'?' 級':id==='gold'?' G':id==='floor'?' 層':id==='die'?' 次':' ')),v:Math.min(v,t),t,done,rw:rw[i],claimed:!!STA.claimed[key]})})}return out};
const ACAT=[['adv','冒險'],['grow','成長'],['col','收藏'],['ch','挑戰']];
function rAchCat(cat){const all=achRows(),rows=all.filter(r=>r.cat===cat),done=all.filter(r=>r.done).length,can=all.filter(r=>r.done&&!r.claimed);
  const tabs=ACAT.map(([k])=>{const r=all.filter(q=>q.cat===k);return r.some(q=>q.done&&!q.claimed)});
  return `<p class="lead">旅人凱爾會記下你的冒險。全部已完成 <strong>${done} / ${all.length}</strong>，本類 ${rows.filter(r=>r.done).length} / ${rows.length}${tabs.some((x,i)=>x&&ACAT[i][0]!==cat)?'　<span style="color:#f0c040">其他分頁也有獎勵可領</span>':''}</p>${can.length?`<div class="acts" style="margin:0 0 8px"><button class="pri" data-act="claimall">全部領取（${can.reduce((a,r)=>a+r.rw,0).toLocaleString()} G）</button></div>`:''}<div class="achl">`+
   rows.sort((a,b)=>(a.claimed-b.claimed)||((b.done&&!b.claimed)-(a.done&&!a.claimed))).map(r=>`<div class="achi${r.done?' done':''}${r.claimed?' got':''}"><div class="an"><b>${r.done?'★':'☆'} ${r.nm}</b><small>${r.desc}</small><div class="ab"><i style="width:${(r.v/r.t*100).toFixed(1)}%"></i></div><small class="ap">${r.v.toLocaleString()} / ${r.t.toLocaleString()}</small></div><div class="ar"><span>${r.rw.toLocaleString()} G</span>${r.claimed?'<em>已領取</em>':`<button class="pri" data-act="claim" data-v="${r.key}" ${r.done?'':'disabled'}>領取</button>`}</div></div>`).join('')+`</div>`}
MENUS.achv.tabs=[...ACAT.map(a=>a[1]),'統計'];MENUS.achv.r=[...ACAT.map(([k])=>()=>rAchCat(k)),rStatsAll2];
function rStatsAll2(){const row=(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`,R=STA.rift||{};
  return rStatsAll().replace('</div><h4>',row('施放必殺技',STA.ults||0)+row('強化成功',STA.enhN||0)+row('打造詞條',STA.afxN||0)+row('擁有服飾',((STA.wd&&STA.wd.own)||[]).length)+row('完成交易',STA.trades||0)+row('今日挑戰',STA.dailyN||0)+row('困難模式通關',Object.keys(STA.hard||{}).length+' 層')+row('裂隙最佳',(R.best||0)+' 層')+row('世界王參加／成功',(STA.wbJoin||0)+' / '+(STA.wbKill||0))+'</div><h4>')}
