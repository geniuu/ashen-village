"""自動測試：啟動本機伺服器，用無頭 Chrome（本機測試模式，不連 Firebase）跑一輪主要功能，有錯誤就回報。
用法：python3 tools/test.py        （需要 playwright 與 Chrome：pip install playwright）
檢查項目：登入、每個視窗的每個分頁、換裝備／換隊友／分配點數／強化／買衣服、進入三個章節的魔王房（自動攻擊、技能、必殺）、
退出地下城、雙帳號交易、世界王（開始→攻擊→擊倒→結算）、破關後挑戰（今日挑戰／困難模式／無盡裂隙）。"""
import asyncio,os,sys,threading,http.server,functools,socketserver
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PORT=8767
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
def serve():
    socketserver.TCPServer.allow_reuse_address=True
    httpd=socketserver.TCPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=httpd.serve_forever,daemon=True).start();return httpd
FAIL=[]
def check(cond,msg):
    print(('  ✔ ' if cond else '  ✘ ')+msg)
    if not cond:FAIL.append(msg)
async def newpage(b,acc,name,vw=1280,vh=720,ctx=None):
    ctx=ctx or await b.new_context(viewport={'width':vw,'height':vh})
    await ctx.route('**/firebase-config.js',lambda r:r.fulfill(status=200,content_type='text/javascript',body='window.FB_CONFIG={}'))
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html?autotest');await pg.wait_for_timeout(2500)
    await pg.fill('#gAcc',acc);await pg.click('#gReg');await pg.wait_for_timeout(500);await pg.click('#gHero');await pg.keyboard.type(name);await pg.keyboard.press('Enter');await pg.wait_for_timeout(3500)
    if await pg.evaluate("!document.getElementById('tut').hidden"):await pg.click('#tutOk')
    await pg.add_style_tag(content='#ann{pointer-events:none!important}#evNote{display:none!important}')
    return pg,errs,ctx
async def dismiss(pg):
    if await pg.evaluate("!document.getElementById('helpTip').hidden"):await pg.click('#helpOk')
async def menus(b,vw,vh):
    print(f'[視窗與操作 {vw}×{vh}]');pg,errs,ctx=await newpage(b,'t'+str(vw),'測',vw,vh)
    await pg.evaluate("(()=>{const t=__t;t.pl.lv=70;t.pl.pts=6;t.pl.gold=5e6;t.pl.owned=['ayu','tian','shui','song','yang','yun','aya','hui'];t.pl.party=['ayu','tian','shui'];t.syncParty();for(const id of Object.keys(t.ITEMS).slice(0,18))if(!t.pl.bag.includes(id))t.pl.bag.push(id);for(const m of Object.values(t.BOSSMAT))t.pl.mats[m]=3;t.cleared[10]=1})()")
    for k in ['char','bag','gear','skill','party','pet','save','set','achv','floor','altar','shop','bless','li','smith','tailor','chief','rest']:
        r=await pg.evaluate(f"(()=>{{try{{__t.openMenu('{k}',0);const M=__t.MENUS['{k}'];for(let i=0;i<M.tabs.length;i++)document.querySelector('#mTabs button[data-v=\"'+i+'\"]').click();return 'ok'}}catch(e){{return e.message}}}})()")
        if r!='ok':check(False,f'視窗 {k}：{r}')
        await pg.wait_for_timeout(250);await dismiss(pg);await pg.keyboard.press('Escape');await pg.wait_for_timeout(100)
    await pg.evaluate("__t.openRank()");await pg.wait_for_timeout(800);await pg.keyboard.press('Escape')
    for k,sel in [('gear','button[data-act=gset] >> nth=0'),('char','button[data-act="st+"] >> nth=0'),('smith','button[data-act=smenh]'),('tailor','button[data-act=wdbuy] >> nth=2')]:
        await pg.evaluate(f"__t.openMenu('{k}',0)");await pg.wait_for_timeout(250);await dismiss(pg);await pg.click(sel,timeout=5000);await pg.wait_for_timeout(150);await pg.keyboard.press('Escape')
    await pg.evaluate("__t.openMenu('party',0)");await pg.wait_for_timeout(250);await dismiss(pg);await pg.click('button[data-act=ptsel] >> nth=1');await pg.click('button[data-act=ptin] >> nth=0');await pg.keyboard.press('Escape')
    for ch,f in [(1,2),(2,5),(4,10)]:
        await pg.evaluate(f"__t.pl.max=__t.pl.hp=1e7;__t.enterDungeon({f},{ch})");await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const B=__t.boss;if(B){__t.pl.x=B.x;__t.pl.y=B.y+90}})()");await pg.keyboard.press('r');await pg.wait_for_timeout(2500);await pg.keyboard.press('k');await pg.keyboard.press('u');await pg.wait_for_timeout(1200);await pg.keyboard.press('r')
    r=await pg.evaluate("""(async()=>{const t=__t,B=t.boss;if(!B)return 'noboss';B.stun=0;B.x=B.homeX;B.y=B.homeY;const x0=B.x;B.kx=300;B.ky=0;await new Promise(r=>setTimeout(r,200));const kb=Math.abs(B.x-x0)>3;
      const hx=B.homeX,hy=B.homeY;let wx=B.x;for(let i=0;i<400&&!t.DG.solidAt(wx+12,B.y);i++)wx+=4;B.x=wx;B.stun=5;await new Promise(r=>setTimeout(r,1500));
      return [kb,Math.hypot(B.x-hx,B.y-hy)<40,B.hp>0,Math.round(B.x-hx),Math.round(B.y-hy),B.wallT,t.boss===B]})()""")
    check(r[1]==True,f'魔王卡牆會回到中心（擊退={r[0]}）（{r}）')
    await pg.click('#bExit');await pg.click('#exYes');await pg.wait_for_timeout(2000)
    check(await pg.evaluate("__t.scene")=='village','退出地下城回到村莊')
    if vw==1280:check(await pg.evaluate("[document.body.classList.contains('hudlite'),getComputedStyle(document.getElementById('bChar')).display!=='none']")==[False,True],'電腦版維持完整按鈕')
    check(not errs,'沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])));await ctx.close()
async def trade(b):
    print('[雙帳號交易]');ctx=await b.new_context(viewport={'width':1280,'height':720})
    A,ea,_=await newpage(b,'tra','甲',ctx=ctx);B,eb,_=await newpage(b,'trb','乙',ctx=ctx)
    await A.evaluate("(()=>{const t=__t;t.pl.gold=50000;t.STA.goldTotal=0;for(const id of Object.keys(t.ITEMS).slice(3,8))if(!t.pl.bag.includes(id))t.pl.bag.push(id)})()")
    await B.evaluate("(()=>{const t=__t;t.pl.gold=1000;t.STA.goldTotal=0;t.pl.mats['苔甲碎片']=5})()")
    pa=await A.evaluate("[__t.pl.x,__t.pl.y]");await B.evaluate(f"(()=>{{__t.pl.x={pa[0]}+12;__t.pl.y={pa[1]}}})()");await B.wait_for_timeout(1500)
    # 跨功能：世界王戰鬥期間不能交易
    await A.evaluate("NET.kvSet('wboss',{id:'T1',start:Date.now()-5000,dur:9e5,hp:1e9,max:1e9,st:'sched'})");await A.wait_for_timeout(1500)
    await A.bring_to_front();nt=await A.evaluate("__t.wbNoTrade()");await A.keyboard.press('j');await A.wait_for_timeout(1200);await B.bring_to_front();await B.wait_for_timeout(600)
    inv=await B.evaluate("!document.getElementById('trInv').hidden");check(nt and not inv,f'世界王戰鬥中按 J 不會送出交易邀請（{nt},{inv}）')
    z0=await A.evaluate("(()=>{const t=__t;if(t.WBE2)t.wbZoneCast(t.WBE2,'sweep');return t.WBZ.length})()");await A.evaluate("NET.kvUpd('wboss',{st:'dead',dead:Date.now()})");await A.wait_for_timeout(800)
    z1=await A.evaluate("__t.WBZ.length");check(z0>0 and z1==0,f'世界王倒下後招式範圍會清掉（{z0}→{z1}）')
    await A.evaluate("NET.kvSet('wboss',null)");await A.wait_for_timeout(1500)
    await A.bring_to_front();await A.keyboard.press('j');await A.wait_for_timeout(1200);await B.bring_to_front();await B.click('#trYes');await B.wait_for_timeout(1000)
    await A.bring_to_front();await A.wait_for_timeout(400);await dismiss(A);await A.click('button[data-act=trtab][data-v="2"]');await A.fill('#trG','20000');await A.click('button[data-act=trgold]');await A.wait_for_timeout(400)
    await B.bring_to_front();await dismiss(B);await B.click('button[data-act=trtab][data-v="1"]');await B.click('button[data-act=trmat][data-c="all"] >> nth=0');await B.wait_for_timeout(500)
    await A.bring_to_front();await A.click('button[data-act=trok]');await A.wait_for_timeout(400);await B.bring_to_front();await B.click('button[data-act=trok]');await B.wait_for_timeout(1500);await A.bring_to_front();await A.wait_for_timeout(1500)
    ga=await A.evaluate("[__t.pl.gold,__t.STA.goldTotal,__t.pl.mats['苔甲碎片']||0]");gb=await B.evaluate("[__t.pl.gold,__t.STA.goldTotal]")
    check(ga[0]==30000 and ga[2]==5,f'甲給出 2 萬 G、收到素材（{ga}）');check(gb[0]==21000 and gb[1]==0,f'乙收到 2 萬 G 且不計入排行（{gb}）')
    check(not ea and not eb,'沒有程式錯誤');await ctx.close()
async def worldboss(b):
    print('[世界王]');pg,errs,ctx=await newpage(b,'andy80104s','管')
    await pg.evaluate("__t.openLi()");await pg.wait_for_timeout(300);await pg.click('#mTabs button[data-v="3"]');await pg.evaluate("document.querySelectorAll('#mB .lidt').forEach(d=>d.open=true)");await pg.fill('#wbH','60000');await pg.click('button[data-act=wbnow]');await pg.wait_for_timeout(400);await pg.keyboard.press('Escape');await pg.wait_for_timeout(4000)
    await pg.evaluate("(()=>{__t.pl.x=800*__t.F-140;__t.pl.y=168*__t.F+70;__t.pl.max=__t.pl.hp=1e7})()");await pg.keyboard.press('r');await pg.wait_for_timeout(5000)
    s=await pg.evaluate("[!!__t.WBE,__t.WBS.hp]");check(s[0] and s[1]<60000,f'魔龍出現並受到傷害（血量 {s[1]}）')
    await pg.evaluate("NET.kvSet('wboss/hp',10)");await pg.wait_for_timeout(5000)
    r=await pg.evaluate("[__t.WBS.st,!document.getElementById('wbRes').hidden,__t.STA.wbKill]");check(r==['dead',True,1],f'擊倒後出現結算並計入屠龍次數（{r}）')
    check(not errs,'沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])));await ctx.close()
async def events(b):
    print('[每日活動／信箱／世界王排程]');ctx=await b.new_context(viewport={'width':1280,'height':720})
    A,ea,_=await newpage(b,'andy80104s','管',ctx=ctx);await A.wait_for_timeout(3500)
    check(await A.evaluate("!document.getElementById('evNote').hidden"),'登入時跳出今日活動公告');await A.evaluate("document.getElementById('evNote').hidden=true")
    await A.evaluate("__t.openLi()");await A.wait_for_timeout(300)
    check(await A.evaluate("__t.MENUS.li.tabs.join()")=='每週日程,登入獎勵,每日任務,世界王排程,小世界王,發信獎勵,廣播系統,活動設定','阿瓈八個分頁（管理員）')
    await A.evaluate("(()=>{__t.XM_FORCE=true;const b=document.querySelector('#mTabs button[data-v=\"7\"]');b&&b.click()})()");await A.wait_for_timeout(300)
    await A.click('button[data-act=xmdeco]');await A.wait_for_timeout(800);d1=await A.evaluate("[__t.EVCFG.xmasDeco,__t.xmDecoOn()]")
    await A.click('button[data-act=xmdeco]');await A.wait_for_timeout(800);d2=await A.evaluate("[__t.EVCFG.xmasDeco,__t.xmDecoOn()]");await A.evaluate("__t.XM_FORCE=null")
    check(d1==[False,False] and d2==[True,True],f'管理員可以關閉／開啟村莊聖誕裝飾（{d1}→{d2}）')
    await A.click('#mTabs button[data-v="2"]');await A.wait_for_timeout(200);check(await A.evaluate("document.querySelectorAll('#mB .litk:not(.bonus)').length")==10,'每日任務 10 項')
    await A.click('#mTabs button[data-v="3"]');t=await A.evaluate("(()=>{const d=new Date(Date.now()+8*3600e3+3*60e3);return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')})()")
    for d in range(7):
        if not await A.evaluate(f"document.querySelector('button[data-act=wsday][data-v=\"{d}\"]').classList.contains('on')"):await A.click(f'button[data-act=wsday][data-v="{d}"]')
    await A.fill('input[data-ti="0"]',t);await A.fill('#wsH','50000');await A.click('button[data-act=wssave]');await A.wait_for_timeout(6500)
    w=await A.evaluate("__t.WBS&&[__t.WBS.auto,__t.WBS.hp,__t.WBS.st]");check(w==[True,50000,'sched'],f'排程自動建立下一場世界王（{w}）')
    # 跨功能回歸：已排好的大世界王不能擋住更早的小世界王；儲存大世界王排程不能洗掉小世界王排程
    await A.evaluate("(()=>{const d=new Date(Date.now()+8*3600e3+60e3),tm=String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');__t.WBSCH.mini={on:true,days:[0,1,2,3,4,5,6],times:[tm],time:tm,hp:20000,dur:3,kind:''}})()");await A.wait_for_timeout(6500)
    w=await A.evaluate("__t.WBS&&[!!__t.WBS.mk,__t.WBS.hp]");check(w==[True,20000],f'較早的小世界王會排進去，不被已排好的大世界王擋住（{w}）')
    await A.click('button[data-act=wssave]');await A.wait_for_timeout(800)
    check(await A.evaluate("!!(__t.WBSCH.mini&&__t.WBSCH.mini.on)"),'儲存大世界王排程不會洗掉小世界王排程')
    await A.evaluate("(()=>{const e=document.getElementById('wbNote');if(e)e.hidden=true})()");await A.click('#mTabs button[data-v="5"]')
    await A.fill('#mlTi','補償');await A.fill('#mlG','20000');await A.fill('#mlL','2');await A.click('button[data-act=mlsend]');await A.wait_for_timeout(600);await A.keyboard.press('Escape')
    B,eb,_=await newpage(b,'evb','乙',ctx=ctx);await B.add_style_tag(content='#wbNote{display:none!important}');await B.wait_for_timeout(4000)
    await B.evaluate("(()=>{for(const id of ['evNote','wbNote']){const e=document.getElementById(id);if(e)e.hidden=true}})()")
    check(await B.evaluate("__t.mailUnread()")==1,'其他玩家收到信件')
    await B.evaluate("(()=>{__t.pl.x=__t.RX(276)*__t.F;__t.pl.y=330*__t.F})()");await B.wait_for_timeout(600);g0=await B.evaluate("__t.pl.gold");await B.keyboard.press('j');await B.wait_for_timeout(400)
    await B.click('button[data-act=mlget]');await B.wait_for_timeout(300);g1=await B.evaluate("[__t.pl.gold,__t.STA.scr&&__t.STA.scr.l,__t.mailUnread()]")
    check(g1[0]-g0==20000 and g1[1]==2 and g1[2]==0,f'在信箱領取獎勵（{g1}）')
    check(not ea and not eb,'沒有程式錯誤'+('' if not ea+eb else '：'+'；'.join((ea+eb)[:3])));await ctx.close()
async def bigboss(b):
    print('[四大魔王與寵物]');pg,errs,ctx=await newpage(b,'bigb','王')
    await pg.evaluate("(()=>{const t=__t;for(const C of [t.cleared,t.cleared2,t.cleared3,t.cleared4])for(let f=1;f<=10;f++)C[f]=true;t.pl.max=t.pl.hp=1e9;t.pl.owned=['ayu','hui','yun'];t.pl.party=['ayu','hui','yun'];t.syncParty()})()")
    for ch in [1,2,3,4]:
        await pg.evaluate(f"__t.enterDungeon(10,{ch})");await pg.wait_for_timeout(2000)
        await pg.evaluate("(()=>{const B=__t.boss;__t.pl.x=B.x;__t.pl.y=B.y+120})()");await pg.wait_for_timeout(9000)
        await pg.evaluate("__t.pl.hp=__t.pl.max");await pg.click('#bExit');await pg.click('#exYes');await pg.wait_for_timeout(2200)
    check(not errs,'四大魔王各打 9 秒沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])))
    await pg.evaluate("(()=>{const P=__t.PST();P.list=[];P.eggs={1:1};P.carry='e1';P.ek={1:59}})()");await pg.evaluate("__t.petOnKill({kind:'slime'})")
    h=await pg.evaluate("(()=>{const P=__t.PST();return [P.list.length,P.carry===P.list[0].u]})()");check(h==[1,True],f'帶著蛋打怪會孵化並自動帶著寵物（{h}）')
    s=await pg.evaluate("""(()=>{const P=__t.PST(),id=P.list[0].id;P.list.push({u:'px1',id,lv:3,xp:0,st:0,pas:'exp'},{u:'px2',id,lv:1,xp:0,st:0,pas:'gold'});return __t.petStarUp(P.list[0].u,['px1'])?[P.list.length,P.list[0].st]:'fail'})()""")
    check(s==[2,1],f'用相同寵物升星（{s}）')
    sn=await pg.evaluate("[__t.STAR_NEED,__t.EQ_STAR_NEED]");check(sn==[[1,2,3,4,5],[1,2,3,4,5]],f'升星需求 1/2/3/4/5（寵物與裝備）（{sn}）')
    e=await pg.evaluate("(()=>{const P=__t.PST(),o=P.list[0];o.pas='gold';const on=__t.petP('gold');const c=P.carry;P.carry=null;const off=__t.petP('gold');P.carry=c;return [on>0,off]})()")
    check(e==[True,0],f'寵物要帶上場才有能力效果（{e}）')
    v=await pg.evaluate("(()=>{const P=__t.PST(),o=P.list[0],c=P.carry;o.pas='atk';const g=()=>{__t.openMenu('char');const t=[...document.querySelectorAll('#mB .derive div')].find(d=>d.textContent.includes('攻擊力'));return t?t.querySelector('b').textContent:''};const on=g();P.carry=null;const off=g();P.carry=c;__t.closeMenu();return [on,off]})()")
    check(v[0]!=v[1] and '🐾' in v[0] and '🐾' not in v[1],f'角色面板攻擊力會隨寵物上下場改變（{v}）')
    await pg.click('#bPet');await pg.wait_for_timeout(300);check(await pg.evaluate("!!document.querySelector('#mB .petw')"),'寵物按鈕打開寵物視窗');await pg.keyboard.press('Escape')
    check(not errs,'沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])));await ctx.close()
async def endgame(b):
    print('[破關後挑戰]');pg,errs,ctx=await newpage(b,'endg','終')
    await pg.evaluate("(()=>{const t=__t;for(const C of [t.cleared,t.cleared2,t.cleared3,t.cleared4])for(let f=1;f<=10;f++)C[f]=true;t.pl.max=t.pl.hp=1e7})()")
    await pg.evaluate("__t.openMenu('floor')");await pg.wait_for_timeout(300);await pg.click('button[data-act=chdaily]');await pg.wait_for_timeout(2500)
    check(await pg.evaluate("__t.MOD&&__t.MOD.kind")=='daily','今日挑戰進入')
    await pg.evaluate("(()=>{const B=__t.boss;B.hp=0;__t.killSlime(B)})()");await pg.wait_for_timeout(600);await pg.click('#bExit');await pg.click('#exYes');await pg.wait_for_timeout(2300)
    # 重刷已通關的樓層：王房寶箱、樓梯要清掉，打倒魔王才再出現
    for rnd in range(2):
        await pg.evaluate("__t.enterDungeon(3,1)");await pg.wait_for_timeout(2300)
        r=await pg.evaluate("(()=>{const D=__t.DG,c=D.chests[1];return [!!c.hidden,!!D.exitB.hidden,!!D.exitB.obj]})()")
        check(r==[True,True,False],f'第 {rnd+1} 次進入已通關的 1-3，王房沒有寶箱和樓梯（{r}）')
        await pg.evaluate("(()=>{const B=__t.boss;B.hp=0;__t.killSlime(B)})()");await pg.wait_for_timeout(600)
        r=await pg.evaluate("(()=>{const D=__t.DG,c=D.chests[1];return [!c.hidden,!D.exitB.hidden,!!D.exitB.obj]})()")
        check(r==[True,True,True],f'打倒魔王後寶箱和樓梯出現（{r}）')
        await pg.click('#bExit');await pg.click('#exYes');await pg.wait_for_timeout(2300)
    # 貼在魔王身上：碰撞傷害只給很短的無敵時間，魔王的招式還打得到
    await pg.evaluate("__t.enterDungeon(7,4)");await pg.wait_for_timeout(2300)
    await pg.evaluate("(()=>{const t=__t,R=t.DG.R.boss;t.pl.max=t.pl.hp=1e7;t.pl.x=(R[0]+R[2]/2)*t.TS;t.pl.y=(R[1]+R[3]-3)*t.TS})()");await pg.wait_for_timeout(500)
    bi=await pg.evaluate("(()=>{const e=document.getElementById('bIntro');return !!e&&e.classList.contains('go')&&e.textContent.includes('阿斯翠')})()");check(bi,'走進魔王房會播放魔王登場演出')
    await pg.evaluate("(()=>{const t=__t,B=t.boss;t.pl.max=t.pl.hp=1e7;B.active=B.aggro=true;t.pl.inv=0;t.pl.tT=-9;window.__bt=setInterval(()=>{t.pl.x=B.x;t.pl.y=B.y},30)})()");await pg.wait_for_timeout(700)
    tv=await pg.evaluate("(()=>{clearInterval(window.__bt);const t=__t;return [t.pl.hp<1e7,(t.pl.inv||0)<=.25||t.pl.hp<1e7-3e3]})()")
    check(tv==[True,True],f'貼身時魔王碰撞傷害不會長時間無敵擋掉招式（{tv}）')
    await pg.evaluate("__t.pl.hp=__t.pl.max");await pg.click('#bExit');await pg.click('#exYes');await pg.wait_for_timeout(2300)
    # 發熱：開選單時背景只補畫兩幀；地城背景只留最近 3 層
    await pg.evaluate("__t.openMenu('char')");await pg.wait_for_timeout(300);r0=await pg.evaluate("__t.RCNT");await pg.wait_for_timeout(1200);r1=await pg.evaluate("__t.RCNT")
    await pg.evaluate("__t.closeMenu()");await pg.wait_for_timeout(2000);r2=await pg.evaluate("__t.RCNT")
    check(r1-r0<=2 and r2-r1>=8,f'開選單時停止重畫背景，關閉後恢復（選單中 {r1-r0} 幀、關閉後 {r2-r1} 幀）')
    for f in [2,3,4,5]:
        await pg.evaluate(f"__t.enterDungeon({f},1)");await pg.wait_for_timeout(2200);await pg.click('#bExit');await pg.click('#exYes');await pg.wait_for_timeout(2200)
    n=await pg.evaluate("Object.keys(__t.DGS).length");check(n<=3,f'地城背景快取最多 3 層（{n}）')
    # 衣櫃：買過的服飾在衣櫃裡，可以脫下、再穿上
    await pg.evaluate("(()=>{__t.pl.gold=1e6;__t.openMenu('tailor',0)})()");await pg.wait_for_timeout(300);await dismiss(pg)
    await pg.click('button[data-act=wdbuy][data-v="h.2"]');await pg.evaluate("__t.openMenu('tailor',3)");await pg.wait_for_timeout(300)
    w0=await pg.evaluate("[document.querySelectorAll('.wdrobe .wdi').length,__t.STA.wd.h]");await pg.click('.wdrobe button[data-act=wdoff][data-v=h]');w1=await pg.evaluate("__t.STA.wd.h")
    await pg.click('.wdrobe button[data-act=wdwear][data-v="h.2"]');w2=await pg.evaluate("__t.STA.wd.h");await pg.evaluate("__t.closeMenu()")
    check(w0==[1,2] and w1==-1 and w2==2,f'衣櫃顯示買過的服飾，可以脫下與換穿（{w0},{w1},{w2}）')
    # 聖誕活動
    x=await pg.evaluate("(()=>{const t=__t;t.XM_FORCE=false;return 1})()");await pg.wait_for_timeout(1200)
    off=await pg.evaluate("__t.CNPCS.find(n=>n.id==='xmas').wx")
    await pg.evaluate("__t.XM_FORCE=true");await pg.wait_for_timeout(1300)
    on=await pg.evaluate("__t.CNPCS.find(n=>n.id==='xmas').wx")
    check(off is None and on is not None,f'聖誕 NPC 只在活動期間出現（活動外 {off}、活動中 {on}）')
    await pg.evaluate("(()=>{const e=document.getElementById('evNote');if(e)e.hidden=true;__t.closeMenu&&__t.closeMenu()})()");await pg.wait_for_timeout(1200)
    xn=await pg.evaluate("(()=>{const e=document.getElementById('xmNote');return !!e&&e.innerHTML.includes('聖誕活動')})()");check(xn,'活動期間登入會跳出聖誕活動公告')
    await pg.evaluate("(()=>{const e=document.getElementById('xmNote');if(e)e.hidden=true})()")
    c=await pg.evaluate("(()=>{const t=__t,X=t.XST();X.candy=0;for(let i=0;i<400;i++)t.xmOnKill({x:0,y:0});return X.candy})()")
    check(230<=c<=330,f'打倒魔物約 70% 掉拐杖糖（400 隻掉 {c} 根）')
    await pg.evaluate("(()=>{__t.XST().candy=0;__t.openMenu('xmas',0)})()");await pg.wait_for_timeout(300);await dismiss(pg)
    await pg.click('button[data-act=xqstart]')
    wr=await pg.evaluate("(()=>{const t=__t,q=t.XM_Q[t.XQ.ord[0]],k=t.XQ.opts.findIndex(o=>o!==q[1]);document.querySelector(`button[data-act=xqans][data-v=\"${k}\"]`).click();return !!t.XQ.wrong})()")
    await pg.click('button[data-act=xqstart]')
    for i in range(10):
        await pg.evaluate("(()=>{const t=__t,q=t.XM_Q[t.XQ.ord[t.XQ.i]],k=t.XQ.opts.indexOf(q[1]);document.querySelector(`button[data-act=xqans][data-v=\"${k}\"]`).click()})()")
    qd=await pg.evaluate("[__t.XST().quiz,__t.XST().candy,!!document.querySelector('button[data-act=xqstart]')]")
    check(wr and qd==[1,100,False],f'聖誕問答：答錯要重來，10 題全對拿 100 根且只能一次（{wr},{qd}）')
    await pg.evaluate("(()=>{__t.XST().candy=1600;__t.openMenu('xmas',1)})()");await pg.wait_for_timeout(300)
    pr=await pg.evaluate("[...document.querySelectorAll('button[data-act=xmbuy]')].map(b=>b.textContent.replace(/\\D/g,''))");check(pr==['300','400','300','600'],f'兌換數量：帽 300、外套 400、褲 300、麋鹿 600（{pr}）')
    for v in ['h','t','p','deer']:await pg.click(f'button[data-act=xmbuy][data-v={v}]')
    ex=await pg.evaluate("(()=>{const t=__t,X=t.XST(),o=t.XM_OUT,own=t.STA.wd.own;return [X.candy,['h','t','p'].every(k=>own.includes(o[k])),t.PST().list.some(p=>p.id==='deer'),document.querySelectorAll('button[data-act=xmbuy]').length]})()")
    check(ex==[0,True,True,0],f'拐杖糖兌換：聖誕帽／外套／褲子進衣櫃、麋鹿加入寵物（{ex}）')
    await pg.evaluate("__t.closeMenu()")
    dd=await pg.evaluate("(()=>{const t=__t;t.EVCFG={xmasDeco:false};const a=document.body&&1;return 1})()")
    await pg.evaluate("__t.XM_FORCE=null")
    # 2.5D 立體效果：預設開啟，早上／下午／晚上、開關切換都不會出錯；走到房子後面會補畫半透明人物
    d=await pg.evaluate("__t.SET.d25");await pg.evaluate("__t.XM_FORCE=false")
    for gm in [480,720,990,1320]:
        await pg.evaluate(f"__t.setGMin({gm})");await pg.wait_for_timeout(250)
    await pg.evaluate("(()=>{const t=__t,h=t.objs.filter(o=>o.img&&o.img.height>=140)[0];t.pl.x=h.x;t.pl.y=h.y-30;t.setGMin(720)})()");await pg.wait_for_timeout(400)
    await pg.evaluate("__t.SET.d25=0");await pg.wait_for_timeout(300);await pg.evaluate("(()=>{__t.SET.d25=1;__t.setGMin(null)})()");await pg.wait_for_timeout(300);await pg.evaluate("__t.XM_FORCE=null")
    check(d==1,f'2.5D 立體效果預設開啟（{d}），各時段與開關切換畫面正常')
    fm=await pg.evaluate("(()=>{const s=new Set();for(let i=0;i<200;i++)s.add(__t.fourMat());return s.size})()")
    check(fm==4,f'困難模式額外素材在四章最終魔王素材中隨機（{fm} 種）')
    m=await pg.evaluate("(()=>{const t=__t,id=Object.keys(t.ITEMS)[2];t.STA.enh=t.STA.enh||{};t.STA.eqst=t.STA.eqst||{};t.STA.enh[id]={lv:5,af:null};t.STA.eqst[id]=5;const h=t.itemTag(id);t.STA.eqst[id]=4;const h2=t.itemTag(id);return [h.includes('MAX'),h.includes('emax'),h.includes('★'),h.includes('<em>+5'),h2.includes('MAX')]})()")
    check(m==[True,True,False,False,False],f'+5 且 5 星的裝備顯示彩色 MAX（{m}）')
    await pg.evaluate("__t.openMenu('floor')");await pg.click('button[data-act=chrift]');await pg.wait_for_timeout(2500)
    check(await pg.evaluate("!!__t.DG.exitB.hidden||!__t.DG.exitB.obj"),'裂隙一進來沒有樓梯（要打倒魔王才出現）')
    check('無盡裂隙 第 1 層' in await pg.evaluate("document.getElementById('info')?document.getElementById('info').textContent:document.body.textContent"),'小地圖下方顯示無盡裂隙層數')
    await pg.evaluate("(()=>{const B=__t.boss;B.hp=0;__t.killSlime(B)})()");await pg.wait_for_timeout(2300)
    rc=await pg.evaluate("[__t.DG.tw,__t.DG.th]");check(rc==[60,50],f'裂隙每層是小地圖（2 間小房間＋魔王房，{rc}）')
    await pg.evaluate("(()=>{__t.pl.x=__t.DG.exitB.x;__t.pl.y=__t.DG.exitB.y})()");await pg.wait_for_timeout(300);await pg.keyboard.press('j');await pg.wait_for_timeout(500)
    cards=await pg.evaluate("[...document.querySelectorAll('#exitDlg .rfCard')].map(b=>b.dataset.k)");check(len(cards)==3 and len(set(cards))==3,f'走上樓梯先跳出「三選一」裂隙祝福（{cards}）')
    await pg.evaluate("(()=>{const t=__t;t.MOD.run.b={};})()");k0=cards[0]
    await pg.click('#exitDlg .rfCard >> nth=0');await pg.wait_for_timeout(2500)
    check(await pg.evaluate("__t.MOD&&__t.MOD.n")==2,'選完祝福進入無盡裂隙第 2 層');
    rr=await pg.evaluate("(()=>{const t=__t,R=t.MOD.run;return {b:R.b,c:R.c,inC:!!(R.c&&t.RCURSE[R.c]),info:document.getElementById('info').textContent}})()")
    check(rr['b'].get(k0)==1 and rr['inC'],f'祝福帶到下一層，第 2 層起有隨機詛咒（{rr}）')
    rb=await pg.evaluate("(()=>{const t=__t,R=t.MOD.run;R.c=null;R.b={atk:2,hp:1,def:9};const P=t.PST();const o=P.list[0];const at=t.riftB('atk'),df=t.riftB('def'),m0=t.derive(t.totals()).max;R.b={};const m1=t.derive(t.totals()).max;R.b={atk:2};return {at,df,hp:m0>m1}})()")
    check(abs(rb['at']-.3)<1e-9 and rb['df']==.6 and rb['hp'],f'祝福可疊加、減傷上限 60%、生命之泉提高最大 HP（{rb}）')
    await pg.evaluate("(()=>{const t=__t,R=t.MOD.run;R.c='frail';})()");fr=await pg.evaluate("__t.riftB('def')")
    check(abs(fr-(-.2))<1e-9,f'詛咒「脆弱」讓受到的傷害增加（{fr}）')
    bh=await pg.evaluate("__t.boss.max");check(bh>583200,f'裂隙魔王比 4-10 強（血量 {bh}）')
    await pg.click('#bExit');await pg.click('#exYes');await pg.wait_for_timeout(2300)
    ex=await pg.evaluate("[__t.MOD,__t.riftB('atk')]");check(ex==[None,0],f'回村就結束這趟冒險，祝福不會帶到其他關卡（{ex}）')
    h=await pg.evaluate("(()=>{const t=__t;t.openMenu('floor');const tg=document.querySelector('button[data-act=chhard]');if(tg)tg.click();const b=[...document.querySelectorAll('#mB button[data-act=floor]')];return b.slice(0,3).map(x=>x.disabled)})()")
    check(h[:2]==[False,True],f'困難模式需逐層解鎖（{h}）');
    h2=await pg.evaluate("(()=>{const t=__t;[t.cleared,t.cleared2].forEach(o=>{for(let f=1;f<=10;f++)o[f]=true});const r=[];for(const H of [{},{'1-10':1}]){t.STA.hard=H;t.openMenu('floor');document.querySelector('button[data-act=floorch][data-v=\"2\"]').click();if(!document.querySelector('button[data-act=floor][data-v=\"2-1\"]'))document.querySelector('button[data-act=chhard]')?.click();r.push(document.querySelector('button[data-act=floor][data-v=\"2-1\"]').disabled)}return r})()")
    check(h2==[True,False],f'困難 2-1 要先通過困難 1-10（{h2}）');
    wb=await pg.evaluate("(()=>{const n=Date.now(),H=36e5,f=__t.wbBusy;return [f({start:n+48*H,dur:9e5},n+H),f({start:n-6e4,dur:9e5},n+H),f({start:n+H,dur:9e5},n+48*H)]})()")
    check(wb==[False,True,True],f'較晚的世界王不會擋住較早的小世界王（{wb}）');await pg.keyboard.press('Escape')
    t=await pg.evaluate("(()=>{const out=new Set();const n=__t.NPCS.find(x=>x.id==='guard');for(let i=0;i<6;i++){__t.openTalk(n);out.add(__t.talkLine());__t.closeTalk()}return out.size})()")
    check(t>=3,f'村民對話依進度變化且不重複（{t} 種）')
    a=await pg.evaluate("(()=>{__t.openMenu('achv',3);return [__t.MENUS.achv.tabs.length,document.querySelectorAll('#mB .achi').length]})()")
    check(a[0]==5 and a[1]>10,f'成就分頁（{a}）');await pg.keyboard.press('Escape')
    check(not errs,'沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])));await ctx.close()
async def mobilehud(b):
    print('[手機精簡戰鬥畫面]')
    for vw,vh in [(390,844),(844,390)]:
        ctx=await b.new_context(viewport={'width':vw,'height':vh},has_touch=True,is_mobile=True)
        pg,errs,_=await newpage(b,'mh'+str(vw),'測',ctx=ctx);await pg.add_style_tag(content='#evNote,#xmNote,#wbNote,#ann{display:none!important}');await pg.wait_for_timeout(800);await dismiss(pg)
        st=await pg.evaluate("(()=>{const v=id=>getComputedStyle(document.getElementById(id)).display!=='none';return [document.body.classList.contains('hudlite'),v('bChar'),v('bSet'),v('bBag'),v('bEq'),v('bMore'),__t.frameGap()]})()")
        check(st==[True,False,False,True,True,True,30],f'{vw}×{vh}：手機預設精簡畫面＋省電 30fps（{st}）')
        y0=await pg.evaluate("document.getElementById('sxp').getBoundingClientRect().bottom");await pg.evaluate("(()=>{__t.pl.defB=30})()");await pg.wait_for_timeout(450)
        y1=await pg.evaluate("[document.getElementById('sxp').getBoundingClientRect().bottom,document.querySelectorAll('#buffs span').length]");check(abs(y1[0]-y0)<1 and y1[1]>=1,f'有增益狀態時，HP／MP／EXP 不會被往下擠（{y0}→{y1}）')
        await pg.click('#bMore');ok=await pg.evaluate("!document.getElementById('moreP').hidden");await pg.click('#moreP button[data-to=bChar]');await pg.wait_for_timeout(300)
        m=await pg.evaluate("[document.getElementById('menu').hidden,document.getElementById('moreP').hidden]");check(ok and m==[False,True],f'☰ 打開更多功能，點「角色」開啟角色視窗（{ok},{m}）');await pg.keyboard.press('Escape');await pg.evaluate("__t.closeMenu()")
        gap=await pg.evaluate("(()=>{const a=document.getElementById('atk').getBoundingClientRect(),c=document.querySelector('#chat .ct').getBoundingClientRect();return Math.round(c.top-a.bottom)})()");check(0<=gap<=60,f'攻擊鍵貼齊收合後的聊天列（間距 {gap}px）')
        await pg.evaluate("(()=>{const c=document.getElementById('chatL');for(let i=0;i<40;i++){const d=document.createElement('div');d.className='cm';d.textContent='測試訊息 '+i;c.appendChild(d)}})()")
        c0=await pg.evaluate("getComputedStyle(document.querySelector('#chat .cl')).display");await pg.locator('#chat .ct').click(position={'x':30,'y':10},force=True);c1=await pg.evaluate("getComputedStyle(document.querySelector('#chat .cl')).display")
        g=await pg.evaluate("(()=>{const a=document.getElementById('atk').getBoundingClientRect(),c=document.querySelector('#chat .ct').getBoundingClientRect();return Math.round(c.top-a.bottom)})()")
        check(c0=='none' and c1!='none',f'聊天預設收成一行，點一下展開（{c0}→{c1}）')
        await pg.wait_for_timeout(200);sc=await pg.evaluate("(()=>{const c=document.getElementById('chatL');return Math.round(c.scrollHeight-c.scrollTop-c.clientHeight)})()");check(sc<=4,f'展開聊天時直接顯示最新訊息（離底部 {sc}px）')
        check(not errs,'沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])));await ctx.close()
async def train(b):
    print('[英雄練功場]')
    pg,errs,_=await newpage(b,'trn','練');await pg.add_style_tag(content='#evNote,#xmNote,#wbNote,#ann,#exitDlg{display:none!important}');await dismiss(pg)
    await pg.evaluate("(()=>{const t=__t;t.XM_FORCE=false;t.pl.lv=20;t.pl.owned=Object.keys(t.ALLY_LV);t.pl.party=['ayu',null,null];t.syncParty();for(const k in t.ALLY_LV)t.ALLY_LV[k]={lv:1,exp:0};t.pl.x=t.RX(370)*t.F;t.pl.y=610*t.F})()")
    await pg.wait_for_timeout(9000)
    r=await pg.evaluate("""(()=>{const t=__t,B=t.trnBox(),TF=t.TF,inF=o=>{const lx=o.x/t.F,ly=o.y/t.F;return o.x>t.RX(TF.x0+20)*t.F&&o.x<t.RX(TF.x1-10)*t.F&&ly>TF.y0+6&&ly<TF.y1-6};
      return {trees:t.objs.filter(o=>(o.sh==='tree'||o.sh==='dead'||o.sh==='rock'||o.sh==='bush')&&inF(o)).length,mobs:t.TRN.length,inSl:t.TRN.some(m=>t.slimes.includes(m)),rest:t.RESTERS.length,fight:t.RESTERS.filter(r=>r.T).length}})()""")
    check(r['trees']==0 and r['mobs']>=10 and not r['inSl'],f"練功場內沒有樹石、生出大量魔物，且魔物不在主角的戰鬥清單裡（{r}）")
    check(r['rest']>=3 and r['fight']>=3,f"休憩所的隊友會自己去練功場打怪（{r}）")
    x=await pg.evaluate("""(()=>{const t=__t,now=Date.now(),g0=t.pl.gold,m0=JSON.stringify(t.pl.mats),b0=t.pl.bag.length,P=t.ALLY_LV.ayu.lv;t.STA.idleAt=now-2*3600e3;const R=t.idleRun(now);
      const lv=t.idleIds().map(id=>t.ALLY_LV[id].lv);return {off:R.off,n:R.rep.length,up:lv.every(v=>v>1),cap:lv.every(v=>v<=t.pl.lv),gold:t.pl.gold===g0,mats:JSON.stringify(t.pl.mats)===m0,bag:t.pl.bag.length===b0,party:t.ALLY_LV.ayu.lv===P}})()""")
    check(x['off'] and x['n']>=3 and x['up'] and x['cap'],f"離線 2 小時：休憩所隊友都升級，且不超過主角等級（{x}）")
    check(x['gold'] and x['mats'] and x['bag'],f"練功場只給經驗：金幣、素材、背包都沒變（{x}）")
    check(x['party'],f"帶上場的隊友不會拿到練功經驗（{x}）")
    y=await pg.evaluate("""(()=>{const t=__t,now=Date.now();for(const k in t.ALLY_LV)if(k!=='ayu')t.ALLY_LV[k]={lv:15,exp:0};t.STA.idleAt=now-48*3600e3;t.idleRun(now);const a=t.idleIds().map(id=>t.ALLY_LV[id].lv);
      t.pl.lv=99;for(const k in t.ALLY_LV)if(k!=='ayu')t.ALLY_LV[k]={lv:1,exp:0};t.STA.idleAt=now-48*3600e3;t.idleRun(now);const lv12=t.ALLY_LV[t.idleIds()[0]].lv;
      for(const k in t.ALLY_LV)if(k!=='ayu')t.ALLY_LV[k]={lv:1,exp:0};t.STA.idleAt=now-12*3600e3;t.idleRun(now);const lv12b=t.ALLY_LV[t.idleIds()[0]].lv;
      const S=t.snap();t.applySnap(S);const l0=t.ALLY_LV[t.idleIds()[0]].lv,e0=t.ALLY_LV[t.idleIds()[0]].exp;t.idleRun(now);const same=t.ALLY_LV[t.idleIds()[0]].lv===l0&&t.ALLY_LV[t.idleIds()[0]].exp===e0;
      return {capped:a.every(v=>v===20),c48:lv12,c12:lv12b,same,saved:S.sta&&S.sta.idleAt===now}})()""")
    check(y['capped'],f"練到主角等級就停（{y}）")
    check(y['c48']==y['c12'],f"離線最多只算 12 小時（48h Lv {y['c48']}／12h Lv {y['c12']}）")
    check(y['same'] and y['saved'],f"存檔讀檔後不會重複領離線經驗（{y}）")
    hp0=await pg.evaluate("(()=>{const t=__t;t.pl.hp=t.pl.max;return t.pl.hp})()");await pg.wait_for_timeout(2500);hp1=await pg.evaluate("__t.pl.hp")
    check(hp1>=hp0,f"站在練功場裡不會被練功魔物攻擊（HP {hp0}→{hp1}）")
    check(not errs,'沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])))
async def hd2d(b):
    print('[HD-2D 畫面]')
    pg,errs,_=await newpage(b,'hd','高');await pg.add_style_tag(content='#evNote,#xmNote,#wbNote,#ann{display:none!important}');await dismiss(pg);await pg.wait_for_timeout(600)
    r=await pg.evaluate("""(()=>{const t=__t,H=t.HD,g=document.getElementById('game'),c=document.getElementById('hd');return {ok:H.ok,on:H.on,op:getComputedStyle(g).opacity,hdv:!!c&&getComputedStyle(c).display!=='none',w:c&&c.width,vw0:H.VW0,vw:t.VW,blur:getComputedStyle(document.getElementById('fxBlur')).display}})()""")
    if not r['ok']:
        check(not r['on'] and r['op']=='1',f'不支援 WebGL 時自動用經典 2D（{r}）')
    else:
        check(r['on'] and r['op']=='0' and r['hdv'] and r['w']==r['vw0'] and r['vw']>r['vw0'] and r['blur']=='none',f'預設開啟 HD-2D：WebGL 畫面取代舊景深，2D 畫布左右多畫一些（{r}）')
        m=await pg.evaluate("""(()=>{const t=__t,k=t.hdK(),e=1e-4,Y=t.HD.Yp,[u0,v0]=t.hdFwd(.5,Y),[u1]=t.hdFwd(.5+e,Y),[,v1]=t.hdFwd(.5,Y+e);const sx=(u1-u0)/e*t.HD.VW0/t.VW,sy=(v1-v0)/e;
          let err=0;for(const[x,y]of[[.1,.1],[.5,.5],[.9,.8],[.3,.95]]){const[u,v]=t.hdFwd(x,y),[x2,y2]=t.hdInv(u,v);err=Math.max(err,Math.abs(x2-x),Math.abs(y2-y))}
          const [tu]=t.hdInv(0,0),[tu2]=t.hdInv(1,0);return {sx:+sx.toFixed(3),sy:+sy.toFixed(3),err,top:[+tu.toFixed(3),+tu2.toFixed(3)]}})()""")
        check(abs(m['sx']-m['sy'])<.03 and .9<m['sx']<1.1,f"主角那一列不變形（橫 {m['sx']}／直 {m['sy']}）")
        check(m['err']<1e-6 and -.02<m['top'][0]<=.01 and .99<=m['top'][1]<1.02,f"鏡頭換算可逆（點哪打哪），畫面上緣剛好填滿（{m}）")
        l=await pg.evaluate("""(()=>{const t=__t,el=[...document.querySelectorAll('#labels span')].find(e=>e.textContent==='高'),[x,y]=t.scrXY(t.pl.x,t.pl.y+8);return el?[+parseFloat(el.style.left).toFixed(0),+x.toFixed(0),+parseFloat(el.style.top).toFixed(0),+y.toFixed(0)]:null})()""")
        check(l and abs(l[0]-l[1])<=2 and abs(l[2]-l[3])<=2,f'HD-2D 開啟時名牌仍貼在主角腳下（{l}）')
        await pg.evaluate("(()=>{const t=__t;t.SET.hd2d=0;t.hdApply()})()");await pg.wait_for_timeout(300)
        o=await pg.evaluate("(()=>{const t=__t;return {on:t.HD.on,op:getComputedStyle(document.getElementById('game')).opacity,vw:t.VW,vw0:t.HD.VW0,hd:getComputedStyle(document.getElementById('hd')).display}})()")
        check(not o['on'] and o['op']=='1' and o['vw']==o['vw0'] and o['hd']=='none',f'設定關閉 HD-2D 立刻回到經典 2D（{o}）')
        await pg.evaluate("(()=>{const t=__t;t.SET.hd2d=1;t.hdApply()})()")
    check(not errs,'沒有程式錯誤'+('' if not errs else '：'+'；'.join(errs[:3])))
async def main():
    httpd=serve()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None)
        for vw,vh in [(1280,720),(844,390)]:await menus(b,vw,vh)
        await mobilehud(b);await hd2d(b);await train(b);await trade(b);await worldboss(b);await events(b);await bigboss(b);await endgame(b);await b.close()
    httpd.shutdown()
    print('\n全部通過 ✔' if not FAIL else f'\n{len(FAIL)} 項失敗 ✘');sys.exit(1 if FAIL else 0)
if __name__=="__main__":asyncio.run(main())
