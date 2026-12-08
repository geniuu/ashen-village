/* ===== 場景：地城第一層 ===== */
let scene='village',VSTATE=null,DG=null,boss=null;const TS=32,hazards=[],waves=[];
const MOBDEF={slime:{hp:30,dmg:18,exp:12},gslime:{hp:34,dmg:16,exp:12},bat:{hp:18,dmg:10,exp:8},skel:{hp:48,dmg:18,exp:16},mush:{hp:36,dmg:10,exp:12},ghost:{hp:30,dmg:12,exp:14},boss:{hp:900,dmg:22,exp:200}};
const BAT=[spr(["kk..........kk","kWk...kk...kWk","kWWk.kBBk.kWWk","kWWWkBeeBkWWWk",".kWWkBBBBkWWk.","..kkkBBBBkkk..",".....kBBk.....","......kk......","..............",],{k:'#120c18',W:'#5a4a70',B:'#2e2440',e:'#ff4040'}),
 spr(["..............","......kk......",".....kBBk.....","....kBeeBk....","..kkkBBBBkkk..",".kWWkBBBBkWWk.","kWWWWkBBkWWWWk","kWWk.kkkk.kWWk","kk..........kk"],{k:'#120c18',W:'#5a4a70',B:'#2e2440',e:'#ff4040'})];
const SKEL=spr(["....kkkkk.....","...kBBBBBk....","..kBBBBBBBk...","..kBkkBkkBk...","..kBkrBkrBk...","..kBBBkBBBk...","...kBkBkBk....","....kkkkk.....","..kkBBBBBkk...",".kBkBkBkBkBk..",".kBkkBBBkkBk..",".kBkBkBkBkBk..","kBk.kBBBk.kBk.","kBk.kkBkk.kBk.","kk...kBk...kk.","....kBkBk.....","...kBk.kBk....","...kBk.kBk....","...kBk.kBk....","..kBBk.kBBk...","..kkkk.kkkk...",".............."],{k:'#1a1418',B:'#d8d0c0',r:'#ff5040'});
const MUSH2=spr(["....kkkkkk....","..kkRRWRRRkk..",".kRRWWRRRWRRk.","kRRRRRRRWWRRRk","kRWRRRRRRRRWRk","kkkkkkkkkkkkkk","...kSSSSSSk...","...kSkSSkSk...","...kSSSSSSk...","...kSSkkSSk...","...kSSSSSSk...","..kSSSSSSSSk..","..kkkkkkkkkk..",".............."],{k:'#1a1018',R:'#8a3aa8',W:'#e0c8f0',S:'#e8dcc0'});
const GHOST=spr(["....kkkkk.....","...kWWWWWk....","..kWWWWWWWk...",".kWWkWWWkWWk..",".kWWkWWWkWWk..",".kWWWWWWWWWk..",".kWWWWkkWWWk..",".kWWWWkkWWWk..",".kWWWWWWWWWk..","kWWWWWWWWWWWk.","kWWWWWWWWWWWk.","kWWWWWWWWWWWk.","kWWkWWWkWWWkk.","kWk.kWk.kWk...",".k...k...k....",".............."],{k:'#3a4a6a',W:'#c8d8f0'});
const GSLIME=spr(["....kkkk....","..kkGGGGkk..",".kGLLGGGGGk.",".kGLGGGGGGk.","kGGGGGGGGGGk","kGGeGGGGeGGk","kGGkGGGGkGGk","kGGGGGGGGGDk",".kDGGGGGGDk.","..kkkkkkkk.."],{k:'#0a2010',G:'#4aa84a',L:'#b8f0a0',D:'#2a6a2a',e:'#ffe070'});
const CROWN=spr(["Y....Y....Y","YY..YYY..YY","YYYYYYYYYYY","YrYYYbYYYrY","YYYYYYYYYYY"],{Y:'#f0c040',r:'#e04040',b:'#4080ff'});
const CHEST=spr(["..kkkkkkkkkk..",".kWWWWWWWWWWk.","kWwwwwwwwwwwWk","kYYYYYkkYYYYYk","kwwwwwkYkwwwwk","kwwwwwwkwwwwwk","kwwwwwwwwwwwwk","kYYYYYYYYYYYYk","kwwwwwwwwwwwwk","kWWWWWWWWWWWWk","kkkkkkkkkkkkkk"],{k:'#1a0c08',W:'#8a5a2a',w:'#6a4220',Y:'#e8c050'});
const CHEST_O=spr(["..kkkkkkkkkk..",".kKKKGKKKKGKk.","kKKGKKKKGKKKKk","kYYYYYYYYYYYYk","kwwwwwkYkwwwwk","kwwwwwwkwwwwwk","kwwwwwwwwwwwwk","kYYYYYYYYYYYYk","kwwwwwwwwwwwwk","kWWWWWWWWWWWWk","kkkkkkkkkkkkkk"],{k:'#1a0c08',W:'#8a5a2a',w:'#6a4220',Y:'#e8c050',K:'#2a1808',G:'#ffe070'});
const big=(c,k)=>{const o=cv(c.width*k,c.height*k),g=o.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,o.width,o.height);return o};
const tint=(c,col)=>{const o=cv(c.width,c.height),g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return o};
const MOBIMG={bat:BAT.map(b=>up2c(b)),skel:up2c(SKEL),skelR:tint(up2c(SKEL),'rgba(255,60,40,.45)'),mush:up2c(MUSH2),ghost:up2c(GHOST),gslime:up2c(GSLIME),boss:big(SLIME,6),bossW:big(whiten(SLIME),6),bossR:tint(big(SLIME,6),'rgba(255,40,40,.35)'),crown:big(CROWN,4)};
const MOBW={};for(const k of['skel','mush','ghost','gslime'])MOBW[k]=whiten(MOBIMG[k]);MOBW.bat=MOBIMG.bat.map(whiten);
Object.assign(ITEMS,{c4:{slot:'acc',name:'幽光護符',int:3,mp:10,desc:'地城深處找到的護符，散發淡淡的藍光。'},w4:{slot:'weapon',name:'黏液王劍',atk:11,str:2,desc:'從黏液之王體內找到的劍，意外地鋒利。'},c5:{slot:'acc',name:'黏液王冠',vit:5,def:2,desc:'黏液之王的王冠，戴起來黏黏的。'}});
const CHE={2:[4.5,2.6,1.8,1.4],3:[2.2,1.6,1.5,1.2],4:[1.8,1.6,1.3,1.1]},CHB={2:[2.5,1.55,1.15,1.05],3:[1.65,1.15,1.55,1],4:[1.25,1.45,1,1]},CHBB={2:[3,1.8,1.3,1],3:[1.4,1.15,1,1],4:[1,1,1,1]};
const CHM={2:[1.1,1],3:[1.44,1.155],4:[1.56,1.21]},CHBM={2:[1.1,1],3:[1.38,1.155],4:[1.5,1.21]};
/* 魔王召喚物：不吃「前幾層加成」，血量 ×0.75、傷害 ×0.8，場上最多 5 隻 */
function sumFix(q){const CB=curCh>1&&curFloor<=4?CHB[curCh][curFloor-1]:1;q.hp=q.max=q.ghost=Math.max(1,Math.round(q.hp/CB*.75));q.dmg=Math.max(1,Math.round(q.dmg/Math.pow(CB,.6)*.8));q.exp=Math.round(q.exp*.5);return q}
const sumOK=()=>slimes.filter(m=>m.summon&&m.hp>0).length<5;
function mob(kind,tx,ty){const d=MOBDEF[kind],XM=scene==='dungeon'&&kind!=='boss'&&CHM[curCh]||[1,1],L=scene==='dungeon'&&typeof NATIVE!=='undefined'&&NATIVE[kind]?Math.max(0,curFloor+(curCh-1)*10-NATIVE[kind]):0,CB=scene==='dungeon'&&curCh>1&&curFloor<=4?CHB[curCh][curFloor-1]:1,hm=(1+.45*L)*CB,dm=(1+.22*L)*Math.pow(CB,.6),em=(1+.3*L)*(scene==='dungeon'&&curCh>1&&curFloor<=4?CHE[curCh][curFloor-1]:1)*(scene==='dungeon'?[1,1,1.3,1.5,1.5][curCh]:1),hp=Math.round(d.hp*hm*XM[0]);return{kind,x:tx*TS+16,y:ty*TS+24,hp,max:hp,ghost:hp,dmg:Math.round(d.dmg*dm*XM[1]),exp:Math.round(d.exp*em),z:0,hop:0,timer:Math.random()*1.5,vx:0,vy:0,kx:0,ky:0,hurt:0,t:Math.random()*5,aggro:false,atkCd:0,wind:0}}
const SP_RAT=spr(["..kk...........", "..kPk.kkkkk....", ".kGGkkGGGGGkk..", "kGeGGGGGGGGGGk.", "kPGGGGGGGGGGGGk", ".kkGGGGGGGGGGk.", "..kGk.kk.kGk.TT", "..kk..kk..kk..T"],{"k": "#1a1418", "G": "#7a6a5a", "P": "#e8a0a8", "e": "#ff3030", "T": "#d88890"});
const SP_SPIDER=spr(["..k..........k..", "...k..kkkk..k...", "k...kkPPPPkk...k", ".k.kPPPPPPPPk.k.", "..kPPeePPeePPk..", "kkkPPPYYYYPPPkkk", "..kPPPPYYPPPPk..", ".k.kkPPPPPPkk.k.", "k....kkkkkk....k"],{"k": "#120a10", "P": "#4a2a3a", "e": "#ff3a3a", "Y": "#d8a020"});
const SP_SPIDER2=spr(["...k........k...", "..k...kkkk...k..", ".k..kkPPPPkk..k.", "k..kPPPPPPPPk..k", "..kPPeePPeePPk..", "kkkPPPYYYYPPPkkk", "..kPPPPYYPPPPk..", "k..kkPPPPPPkk..k", ".k...kkkkkk...k."],{"k": "#120a10", "P": "#4a2a3a", "e": "#ff3a3a", "Y": "#d8a020"});
const SP_FROG=spr(["..kk......kk..", ".kWbk....kWbk.", ".kGGkkkkkkGGk.", "kGGGGGGGGGGGGk", "kGGLLLLLLLLGGk", "kGkkkkkkkkkkGk", ".kGGGGGGGGGGk.", "kGGk.kkkk.kGGk", "kkk........kkk"],{"k": "#0c1a0c", "G": "#4a9a3a", "L": "#a8d878", "W": "#ffffff", "b": "#101010"});
const SP_PLANT=spr(["....kkkkkk....", "..kkRRRRRRkk..", ".kRRWRRRRWRRk.", "kRRRRRRRRRRRRk", "kRkWkWkWkWkRRk", "kRkkkkkkkkkkRk", "kRWkWkWkWkWRRk", ".kRRRRRRRRRRk.", "..kkRRRRRRkk..", "......kGk.....", "..kk..kGk..kk.", ".kGGk.kGk.kGGk", "..kGGkkGkkGGk.", "....kkGGGkk...", "...kDDDDDDDk..", "...kkkkkkkkk.."],{"k": "#1a0c10", "R": "#c83a4a", "W": "#f8f0e0", "G": "#3a8a3a", "D": "#5a3a20"});
const SP_BEETLE=spr(["......kkkk......", "....kkHHHHkk....", "...kHSSSSSSHk...", "..kHSSSSSSSSHk..", ".kHSSSSkkSSSSHk.", "kkHSSSSkkSSSSHkk", ".kHSSSSkkSSSSHk.", "..kkSSSkkSSSkk..", ".k.kkkkkkkkkk.k.", "k..k..k..k..k..k"],{"k": "#0a1018", "S": "#3a5a7a", "H": "#8ab0d0"});
const SP_IMP=spr(["k..........k", "kk.kkkkkk.kk", ".kkRRRRRRkk.", "..kRYRRYRk..", "..kRRRRRRk..", "..kRkWWkRk..", "...kRRRRk...", "..kkRRRRkk..", ".kRkRRRRkRk.", "kRk.kRRk.kRk", "....kRRk..kk", "...kRkkRk.kR", "...kk..kk..k"],{"k": "#1a0808", "R": "#b8302a", "Y": "#ffe040", "W": "#ffffff"});
const SP_WISP=spr([".....Y......", "....YY..Y...", "...YOOY.YY..", "..YOOOOYOY..", "..OORROOOO..", ".OORRRRROO..", ".ORRWRRWROO.", ".ORRRRRRRRO.", ".ORRRkkRRRO.", "..ORRRRRRO..", "...ORRRRO...", "....OOOO....", ".....OO....."],{"Y": "#ffe060", "O": "#ff9a30", "R": "#e0401a", "W": "#ffffff", "k": "#5a1008"});
const SP_GOLEM=spr([".....kkkkkkkk.....", "....kSSSSSSSSk....", "...kSSHSSSSHSSk...", "...kSSOSSSSOSSk...", "...kSSSSSSSSSSk...", ".kkkkSSSSSSSSkkkk.", "kSSSSkkkkkkkkSSSSk", "kSHSSSLSSSSLSSSHSk", "kSSSSSSLSSLSSSSSSk", "kSSkSSSSLLSSSSkSSk", "kSSkSSSSSSSSSSkSSk", "kSSkSSSLSSSSSSkSSk", "kSSkkSSSSSSSSkkSSk", "kkkk.kSSSSSSk.kkkk", ".....kSSkkSSk.....", "....kSSSk.kSSSk...", "....kkkkk.kkkkk..."],{"k": "#1a1210", "S": "#6a5a50", "H": "#9a8a7a", "O": "#ff8a20", "L": "#ff6a1a"});
const SP_LIZARD=spr(["..kkk...........", ".kRRRk..........", "kRYRRRkkkkkk....", "kRRRRRRRRRRRkk..", ".kkRRRRRRRRRRRkk", "..kRkRRkkRRkRk.k", "..kk.kk..kk.kk.."],{"k": "#1a0804", "R": "#d0501a", "Y": "#ffe040"});
const SP_LICH=spr(["....kkkkkk....", "...kPPPPPPk...", "..kPkkkkkkPk..", "..kPkBBBBkPk..", "..kPBrBBrBPk..", "..kPkBBBBkPk..", "...kPkBBkPk...", "..kPPPPPPPPk..", ".kPPPPGPPPPPk.", ".kPPPGGGPPPPk.", "kPPPPPGPPPPPPk", "kPPPPPPPPPPPPk", "kPPPPPPPPPPPPk", ".kPPPPPPPPPPk.", ".kPPPPPPPPPPk.", "..kkkkkkkkkk.."],{"k": "#0c0814", "P": "#3a2a5a", "B": "#d8d0c0", "r": "#ff3030", "G": "#40e070"});
/* ===== 地城樓層：樓層選單、進入／離開地下城 ===== */
const FLOORS={
 1:{name:'黏液地窖',mx:0,my:0,pal:{fl:[[78,74,86],[88,83,96],[98,92,106]],wf:[[70,64,80],[80,74,90],[62,56,70]],wt:[[30,26,36],[22,18,28]],line:'#1c1820',moss:[52,70,48],top:'#6a6274',tint:'rgba(90,20,30,.18)'},
  map:{slime:'slime',gslime:'gslime',bat:'bat',skel:'skel',mush:'mush',ghost:'ghost'},boss:{bk:1,hp:900,dmg:22,exp:200,name:'黏液之王 古魯姆'},chest:'c4',reward:['w4','c5']},
 2:{name:'腐水蛛巢',mx:1,my:0,pal:{fl:[[62,84,78],[70,94,86],[56,76,70]],wf:[[52,72,66],[60,82,74],[46,64,58]],wt:[[18,30,28],[12,22,20]],line:'#142220',moss:[70,110,60],top:'#5a7a70',tint:'rgba(60,80,20,.18)',puddle:1},
  map:{slime:'rat',gslime:'frog',bat:'spider',skel:'beetle',mush:'plant',ghost:'frog'},boss:{bk:2,hp:1800,dmg:28,exp:450,name:'織網女王 茵娜'},chest:'a4',reward:['w5','c6']},
 3:{name:'熔岩遺跡',mx:1,my:1,pal:{fl:[[86,64,58],[96,72,64],[78,56,50]],wf:[[78,56,50],[88,64,56],[68,48,44]],wt:[[34,18,14],[24,12,10]],line:'#24140e',moss:[150,60,20],top:'#8a6a5a',tint:'rgba(160,40,10,.2)',lava:1},
  map:{slime:'imp',gslime:'lizard',bat:'wisp',skel:'golem',mush:'lich',ghost:'imp'},boss:{bk:3,hp:2800,dmg:34,exp:800,name:'熔岩魔像 布隆'},chest:'a5',reward:['w6','c7']}};
const cleared={1:false,2:false,3:false},DGS={},DGS_ORD=[];let curFloor=1;
let curCh=1,floorCh=1;const cleared2={},CHN={1:'第一章',2:'第二章'},CHT={1:'灰燼地城',2:'星墟迷宮'},CH2_OPEN=10;
const CH2F={1:['苔光古道','苔甲巨蝸 莫斯'],2:['沉鐘水殿','沉鐘魚后 瑟蓮'],3:['鏽蝕機庫','鏽鐵機兵 K-9'],4:['霜語冰窟','霜語雪女 雪奈'],5:['腐根森窟','腐根樹妖 根伯'],6:['亡者鐘樓','鐘樓亡靈 洛克'],7:['星砂礦脈','星砂蠍王 塞爾'],8:['虛月迴廊','虛月魔導 露娜'],9:['赤焰熔爐','赤焰獸王 炎牙'],10:['星墟王座','第二章魔王 阿稭']};
const flName=(f,ch)=>ch===4?CH4F[f][0]:ch===3?CH3F[f][0]:ch>1?CH2F[f][0]:FLOORS[f].name,bossNm=(f,ch)=>ch===4?CH4F[f][1]:ch===3?CH3F[f][1]:ch>1?CH2F[f][1]:FLOORS[f].boss.name;const clr=()=>curCh===1?cleared:curCh===2?cleared2:curCh===3?cleared3:cleared4;const totalCleared=()=>Object.values(cleared).filter(Boolean).length+Object.values(cleared2).filter(Boolean).length+Object.values(cleared3).filter(Boolean).length+Object.values(cleared4).filter(Boolean).length;
const unlockedFloor=()=>{let u=1;while(u<MAXF&&cleared[u])u++;return u};
Object.assign(MOBDEF,{rat:{hp:42,dmg:22,exp:20},spider:{hp:55,dmg:20,exp:24},frog:{hp:65,dmg:26,exp:24},plant:{hp:75,dmg:18,exp:22},beetle:{hp:120,dmg:28,exp:32},spiderling:{hp:22,dmg:16,exp:6},
 imp:{hp:80,dmg:30,exp:38},wisp:{hp:65,dmg:24,exp:36},golem:{hp:230,dmg:38,exp:60},lizard:{hp:90,dmg:34,exp:40},lich:{hp:95,dmg:26,exp:45}});
Object.assign(ITEMS,{a4:{slot:'armor',name:'蛛絲披風',def:4,agi:2,desc:'用女王巢穴的蛛絲織成，輕又堅韌。'},w5:{slot:'weapon',name:'女王毒牙',atk:15,int:2,desc:'織網女王的毒牙磨成的短刃。'},c6:{slot:'acc',name:'蛛后之眼',int:5,mp:15,desc:'閃著紅光的寶石，能看穿黑暗。'},
 a5:{slot:'armor',name:'熔岩護甲',def:8,vit:3,desc:'表面還帶著餘溫的岩石鎧甲。'},w6:{slot:'weapon',name:'熔核法杖',atk:12,int:8,desc:'鑲著熔岩魔像核心的法杖。'},c7:{slot:'acc',name:'炎魔之冠',str:4,int:4,desc:'燃燒不熄的王冠。'}});
/* ===== 第一章：地下 4～10 層 ===== */
(()=>{const P=(fl,wf,wt,line,moss,top,tint,ex)=>Object.assign({fl,wf,wt,line,moss,top,tint},ex||{});
 const D=[
  [4,'冰封迴廊',0,1,P([[86,104,122],[96,116,134],[78,94,112]],[[70,88,108],[80,98,118],[62,78,96]],[[18,28,40],[12,20,30]],'#16202c',[150,200,230],'#8aa8c4','rgba(80,160,255,.16)',{puddle:1}),{slime:'gslime',gslime:'frog',bat:'bat',skel:'skel',mush:'spider',ghost:'ghost'},{bk:1,name:'冰晶黏液王 寒霜'}],
  [5,'菌絲沼澤',1,1,P([[70,62,84],[80,70,94],[62,56,76]],[[58,52,72],[68,60,82],[50,44,62]],[[22,16,30],[14,10,20]],'#1a1424',[120,200,90],'#7a6a90','rgba(120,200,60,.14)',{puddle:1}),{slime:'rat',gslime:'frog',bat:'spider',skel:'beetle',mush:'mush',ghost:'plant'},{bk:2,name:'劇毒蛛后 維諾'}],
  [6,'骸骨墓穴',0,0,P([[96,92,86],[106,100,94],[86,82,78]],[[82,78,72],[92,88,80],[72,68,64]],[[28,26,24],[20,18,16]],'#1e1c1a',[150,150,130],'#a8a090','rgba(200,190,160,.12)'),{slime:'skel',gslime:'ghost',bat:'bat',skel:'golem',mush:'lich',ghost:'imp'},{bk:3,name:'骨岩巨像 格拉斯'}],
  [7,'水晶礦坑',1,0,P([[64,86,96],[72,98,108],[58,78,88]],[[54,74,86],[62,84,96],[48,66,76]],[[12,26,32],[8,18,24]],'#10222a',[90,230,220],'#6ab0c0','rgba(60,230,220,.15)'),{slime:'gslime',gslime:'lizard',bat:'wisp',skel:'beetle',mush:'plant',ghost:'spider'},{bk:1,name:'水晶黏液王 璀璨'}],
  [8,'暗影深淵',0,1,P([[50,44,66],[58,50,76],[44,38,58]],[[42,36,58],[50,42,68],[36,30,50]],[[14,10,22],[8,6,14]],'#0e0a16',[130,90,200],'#5a4a7a','rgba(120,60,220,.18)'),{slime:'imp',gslime:'spiderling',bat:'bat',skel:'beetle',mush:'lich',ghost:'ghost'},{bk:2,name:'暗影織網者 諾克斯'}],
  [9,'熔核之心',1,1,P([[96,56,44],[108,64,50],[86,48,40]],[[86,50,40],[96,58,46],[76,42,36]],[[40,14,8],[28,8,6]],'#2a0e08',[220,80,20],'#9a5a40','rgba(255,70,10,.22)',{lava:1}),{slime:'imp',gslime:'lizard',bat:'wisp',skel:'golem',mush:'lich',ghost:'wisp'},{bk:3,name:'炎核巨像 伊格尼'}],
  [10,'灰燼王座',0,0,P([[74,70,72],[84,80,82],[66,62,64]],[[64,60,62],[74,70,72],[56,52,54]],[[22,20,22],[14,12,14]],'#161416',[200,120,60],'#8a8488','rgba(255,120,40,.16)',{lava:1}),{slime:'imp',gslime:'lizard',bat:'spider',skel:'golem',mush:'lich',ghost:'beetle'},{bk:3,name:'灰燼之王 阿什'}]];
 const WN=['冰霜','劇毒','骸骨','水晶','暗影','熔核','灰燼'],SL=['weapon','armor','acc'];
 for(const[f,name,mx,my,pal,map,B]of D){const k=f-3,t=WN[f-4];
   ITEMS['g'+f]={slot:k%2?'armor':'acc',name:t+(k%2?'鎧甲':'護符'),...(k%2?{def:5+f,vit:Math.floor(f/2)}:{int:2+f,mp:5+f*2}),desc:'地下 '+f+' 層找到的'+(k%2?'防具':'飾品')+'。'};
   ITEMS['gw'+f]={slot:'weapon',name:t+(f%2?'法杖':'之刃'),...(f%2?{atk:6+f,int:3+f}:{atk:10+f*2,str:Math.floor(f/2)}),desc:B.name+'守護的武器。'};
   ITEMS['gc'+f]={slot:'acc',name:t+'王冠',str:Math.floor(f/2),int:Math.floor(f/2),vit:Math.floor(f/2),desc:'打倒'+B.name+'後得到的王冠。'};
   FLOORS[f]={name,mx,my,pal,map,boss:{bk:B.bk,hp:900+(f-1)*900,dmg:22+(f-1)*4,exp:200*f,name:B.name},chest:'g'+f,reward:['gw'+f,'gc'+f]};cleared[f]=false}})();
const MAXF=10,NATIVE={slime:1,gslime:1,bat:1,skel:1,mush:1,ghost:1,rat:2,spider:2,frog:2,plant:2,beetle:2,spiderling:2,imp:3,wisp:3,golem:3,lizard:3,lich:3};

function dgTiles(P){const FL=[0,1,2,3].map(v=>paint(32,32,(x,y)=>{const row=y>>4,off=row%2?8:0,bx=(x+off)>>4,lx=(x+off)&15,ly=y&15;if(lx===0||ly===0)return rgb(P.line);const s=hash(bx+v*7,row+v*3,77);let c=(s<.33?P.fl[0]:s<.66?P.fl[1]:P.fl[2]).slice();if(lx===1||ly===1)c=c.map(q=>q+16);if(lx===15||ly===15)c=c.map(q=>q-14);if(hash(x,y,v)<.06)c=c.map(q=>q-10);if(hash(x>>1,y>>1,v+9)<.03)c=P.moss.slice();return c}));
  const WF=[0,1,2].map(v=>paint(32,32,(x,y)=>{if(y<3)return y===0?rgb('#0c0a10'):rgb(P.top);if(y>=29)return P.wt[0].map(q=>q-8);const row=(y-3)>>3,off=row%2?8:0,lx=(x+off+v*5)&15,ly=(y-3)&7;if(lx===0||ly===0)return rgb(P.line);const s=hash((x+off+v*5)>>4,row,v+31);let c=(s<.33?P.wf[0]:s<.66?P.wf[1]:P.wf[2]).slice();if(ly===1)c=c.map(q=>q+12);if(ly===7)c=c.map(q=>q-12);return c}));
  const WT=paint(32,32,(x,y)=>bay(x,y)<.15?P.wt[0]:P.wt[1]);return{FL,WF,WT}}
function buildDungeon(f,ch){ch=ch||1;const FD=ch===4?FL4[f]:ch===3?FL3[f]:FLOORS[f],P=FD.pal,GL=f>1||ch>=3?genLayout(f,ch):null,MX=GL?0:FD.mx,MY=GL?0:FD.my,W=GL?GL.W:64,H=GL?GL.H:48,g=new Uint8Array(W*H);const tr=(x,y,w,h)=>[MX?W-x-w:x,MY?H-y-h:y,w,h],tp=(x,y)=>[MX?W-1-x:x,MY?H-1-y:y],tp2=(x,y)=>[MX?W-2-x:x,MY?H-2-y:y];
  const carve=(x,y,w,h)=>{[x,y,w,h]=tr(x,y,w,h);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)g[j*W+i]=1};
  const R={};if(GL){GL.rooms.forEach((r,i)=>{carve(...r);R[r===GL.start?'start':r===GL.boss?'boss':'r'+i]=r});for(const c of GL.cors)carve(...c)}else{const R0={start:[3,38,9,8],r1:[16,36,12,10],r2:[16,18,12,10],r3:[3,4,11,10],r5:[18,3,12,9],r6:[34,4,10,10],r4:[34,24,10,10],r7:[48,28,12,10],boss:[46,4,17,16]};for(const[k,r]of Object.entries(R0)){carve(...r);R[k]=tr(...r)}
  carve(11,40,5,3);carve(20,28,3,8);carve(13,21,3,3);carve(10,14,4,10);carve(14,7,4,3);carve(30,7,4,3);carve(38,14,3,10);carve(44,29,4,3);carve(52,20,3,8)}
  const doorTiles=GL?GL.door:[[52,20],[53,20],[54,20]].map(([x,y])=>tp(x,y)),doorSet=new Set(doorTiles.map(([i,j])=>i+','+j));
  const D={f,W:W*TS,H:H*TS,R,g,tw:W,th:H,door:false,doorTiles,tp};
  const fl=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&g[j*W+i]===1;
  D.solidAt=(x,y)=>{const i=Math.floor(x/TS),j=Math.floor(y/TS);if(!fl(i,j))return true;if(D.door&&doorSet.has(i+','+j))return true;return false};
  const T=dgTiles(P),c=cv(W*TS,H*TS),gx=c.getContext('2d');const inB=(i,j)=>i>=R.boss[0]&&i<R.boss[0]+R.boss[2]&&j>=R.boss[1]&&j<R.boss[1]+R.boss[3];const pools=[];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=i*TS,y=j*TS;if(fl(i,j)){gx.drawImage(T.FL[(hash(i,j,5+f)*4)|0],x,y);
      const boss=inB(i,j);if(boss){gx.fillStyle=P.tint;gx.fillRect(x,y,TS,TS)}
      if(!fl(i,j-1)){for(let k=0;k<18;k++){gx.fillStyle=`rgba(0,0,0,${(.55*Math.pow(1-k/18,1.6)).toFixed(3)})`;gx.fillRect(x,y+k,TS,1)}}if(!fl(i-1,j)){gx.fillStyle='rgba(0,0,0,.3)';gx.fillRect(x,y,4,TS)}if(!fl(i+1,j)){gx.fillStyle='rgba(0,0,0,.25)';gx.fillRect(x+TS-3,y,3,TS)}
      const h2=hash(i,j,91+f);
      if(P.puddle&&h2<.06&&!boss&&fl(i+1,j)&&fl(i,j+1)){gx.fillStyle='rgba(30,70,60,.7)';gx.beginPath();gx.ellipse(x+24,y+20,20,9,0,0,7);gx.fill();gx.fillStyle='rgba(140,200,180,.35)';gx.fillRect(x+12,y+16,10,1);gx.fillRect(x+28,y+22,6,1)}
      else if(P.lava&&h2<.05&&!boss&&fl(i+1,j)&&fl(i,j+1)){gx.fillStyle='#3a0a04';gx.beginPath();gx.ellipse(x+24,y+20,19,9,0,0,7);gx.fill();gx.fillStyle='#e0501a';gx.beginPath();gx.ellipse(x+24,y+20,16,7,0,0,7);gx.fill();gx.fillStyle='#ffb040';gx.fillRect(x+16,y+18,8,2);gx.fillRect(x+28,y+21,6,1);pools.push([x+24,y+20])}
      else if(h2<.05&&!boss){gx.fillStyle='#d8d0c0';gx.fillRect(x+8,y+18,10,2);gx.fillRect(x+7,y+17,2,4);gx.fillRect(x+17,y+17,2,4);gx.fillStyle='#e8e0d0';gx.fillRect(x+20,y+10,5,4);gx.fillStyle='#1a1418';gx.fillRect(x+21,y+11,1,1);gx.fillRect(x+23,y+11,1,1)}
      else if(h2<.12){gx.fillStyle=P.lava?'#c04010':P.line;let px=x+6+(hash(i,j,3)*18|0),py=y+6;for(let k=0;k<14;k++){gx.fillRect(px,py,1,1);px+=hash(i+k,j,4)<.5?1:0;py+=1}}
      if(!fl(i-1,j)&&!fl(i,j-1)){gx.fillStyle='rgba(220,220,230,.35)';for(let k=0;k<10;k++){gx.fillRect(x+k,y+k,1,1);gx.fillRect(x+k,y+2,1,1);gx.fillRect(x+2,y+k,1,1)}}}
    else if(fl(i,j+1)){gx.drawImage(T.WF[(hash(i,j,6)*3)|0],x,y)}else{gx.drawImage(T.WT,x,y);if(fl(i-1,j)||fl(i+1,j)||fl(i,j+1)){gx.fillStyle=P.top;if(fl(i-1,j))gx.fillRect(x,y,2,TS);if(fl(i+1,j))gx.fillRect(x+TS-2,y,2,TS)}}}
  const[stx,sty]=GL?[GL.start[0]+1,GL.start[1]+1]:tp2(5,38);{const x=stx*TS,y=sty*TS;for(let k=0;k<5;k++){gx.fillStyle=k%2?'#5a5464':'#6e6878';gx.fillRect(x+4+k*2,y+4+k*10,56-k*4,9);gx.fillStyle='#24202a';gx.fillRect(x+4+k*2,y+12+k*10,56-k*4,1)}gx.fillStyle='rgba(160,200,255,.25)';gx.fillRect(x+10,y+4,44,6)}
  D.ground=c;D.exitA={x:stx*TS+32,y:sty*TS+40};
  const objs2=[],lights2=[];const torch=(tx,ty)=>{objs2.push({torch:true,x:tx*TS+16,y:ty*TS+22,ox:0,oy:0,r:4,box:null,img:null});lights2.push({x:tx*TS+16,y:ty*TS-20,r:110,col:P.lava?'#ff7a30':P.puddle?'#c0ff90':'#ff9a40',f:1})};
  for(const[k,r]of Object.entries(R)){const[x,y,w]=r;for(let i=x+1;i<x+w-1;i+=4)torch(i,y)}
  for(const[px,py]of pools)lights2.push({x:px,y:py,r:60,col:'#ff6a20',f:1});
  lights2.push({x:D.exitA.x,y:D.exitA.y-20,r:90,col:'#8ab8ff',f:0});
  const prop=(img,ox,oy,box,sh)=>{const[tx,ty]=tp(ox,oy);if(!fl(tx,ty))return;const c2=up2c(img);objs2.push({img:c2,x:tx*TS+16,y:ty*TS+28,ox:-(c2.width>>1),oy:-c2.height+2,box,sh,sy:-6,r:18})};
  let c1,c2,eb,st;if(GL){const B=GL.boss,bx=B[0]+(B[2]>>1),by=B[1]+(B[3]>>1),Rr=GL.R;for(const[tx,ty]of[[B[0]+2,B[1]+2],[B[0]+B[2]-3,B[1]+2],[B[0]+2,B[1]+B[3]-3],[B[0]+B[2]-3,B[1]+B[3]-3]])prop(PILLARS[2],tx,ty,[-12,-8,24,8],'pil');
    D.spots=[];for(const r of GL.rooms){if(r===GL.start||r===GL.boss)continue;const[x,y,w,h]=r;if(w>=11&&h>=9){prop(PILLARS[(x+y)%3],x+2,y+2,[-12,-8,24,8],'pil');prop(PILLARS[(x+y+1)%3],x+w-3,y+h-3,[-12,-8,24,8],'pil')}if(Rr()<.7)prop(Rr()<.5?BARREL:CRATE,x+1,y+1,[-10,-6,20,6],null);if(Rr()<.5)prop(Rr()<.5?BARREL:CRATE,x+w-2,y+1,[-10,-6,20,6],null);
      const n=Math.round(w*h/36*(1+f*(ch>1?.04:.07))*(ch===4?.65:ch===3?.8:ch>1?1.1:1));for(let k=0;k<n;k++)D.spots.push([x+2+Math.floor(Rr()*(w-4)),y+2+Math.floor(Rr()*(h-4))])}
    const cr=(GL.side[0]||GL.rooms[Math.floor(GL.rooms.length/2)]);c1=[cr[0]+(cr[2]>>1),cr[1]+(cr[3]>>1)];c2=[bx,by-1];eb=[bx,B[1]+2];st=[GL.start[0]+(GL.start[2]>>1),GL.start[1]+(GL.start[3]>>1)+1];D.bossPos=[bx,by+1]}
  else{for(const[tx,ty]of[[48,6],[60,6],[48,17],[60,17]])prop(PILLARS[2],tx,ty,[-12,-8,24,8],'pil');for(const[tx,ty]of[[17,19],[26,19],[19,4],[28,4],[35,25],[42,25],[35,5],[42,12],[49,29],[58,36]])prop(PILLARS[(tx+ty+f)%3],tx,ty,[-12,-8,24,8],'pil');
  for(const[tx,ty,img]of[[4,5,BARREL],[5,5,CRATE],[42,26,BARREL],[27,37,CRATE],[26,37,BARREL],[16,37,CRATE],[29,4,BARREL],[57,29,CRATE],[58,29,BARREL]])prop(img,tx,ty,[-10,-6,20,6],null);
  c1=tp(8,8);c2=tp(54,11);eb=tp(54,7);st=tp(7,41);D.bossPos=tp(54,12)}
  D.chests=[{x:c1[0]*TS+16,y:c1[1]*TS+20,item:FD.chest,open:false},{x:c2[0]*TS+16,y:c2[1]*TS+12,item:FD.reward[0],extra:FD.reward[1],open:false,hidden:true}];for(const ch of D.chests){ch.obj={chest:ch,x:ch.x,y:ch.y,box:[-14,-8,28,8],r:16};if(!ch.hidden)objs2.push(ch.obj)}
  D.exitB={x:eb[0]*TS+16,y:eb[1]*TS+20,hidden:true};D.objs=objs2;D.lights=lights2;D.start={x:st[0]*TS+16,y:st[1]*TS+16};return D}
function spawnDungeonMobs(){slimes.length=0;const FD=curCh===4?FL4[curFloor]:curCh===3?FL3[curFloor]:FLOORS[curFloor];
  if(DG.spots){let sd=curFloor*31+Math.floor(Math.random()*1000);const pool=FD.pool;for(const[tx,ty]of DG.spots){sd=(sd*16807)%2147483647;slimes.push(mob(pool[sd%pool.length],tx,ty))}}
  else{const L=[['slime',19,39],['slime',24,42],['gslime',22,38],['bat',26,44],['skel',19,21],['skel',25,24],['mush',17,26],['mush',26,20],['bat',22,23],['ghost',6,7],['ghost',11,11],['skel',8,10],['bat',22,6],['bat',27,9],['mush',24,5],['ghost',38,7],['skel',41,10],['mush',36,12],['bat',36,28],['skel',41,27],['ghost',39,31],['gslime',37,32],['skel',51,31],['skel',56,34],['mush',58,32],['bat',53,36],['ghost',50,35]];
    L.forEach(([k,x,y],i)=>{const[tx,ty]=DG.tp(x,y);slimes.push(mob(FD.map[k],tx,ty));if(curCh>1&&i%2===0){const m=mob(FD.map[k],tx,ty);m.x+=20;m.y+=12;if(!DG.solidAt(m.x,m.y))slimes.push(m)}})}
  {const[bx,by]=DG.bossPos,B=FD.boss,cm=curCh>1?3:1;boss=mob('boss',bx,by);boss.bk=curCh>=3?B.bk:curCh>1?(curFloor<=9?20+curFloor:30):B.bk;const BB=curCh>1&&curFloor<=4?CHBB[curCh][curFloor-1]:1;boss.hp=boss.max=boss.ghost=Math.round(B.hp*(curCh>=3?1:cm)*BB);boss.dmg=Math.round(B.dmg*(curCh===2?1.8:1)*Math.sqrt(BB));boss.exp=Math.round((curCh>=3?B.exp:B.exp*cm)*BB);{const BM=CHBM[curCh];if(BM){boss.hp=boss.max=boss.ghost=Math.round(boss.hp*BM[0]);boss.dmg=Math.round(boss.dmg*BM[1])}}boss.rad=boss.bk===30||boss.bk===50||boss.bk===70?30:boss.bk>=21?38:B.bk===3?40:B.bk>=4?36:34;boss.state='idle';boss.st=0;boss.n=0;slimes.push(boss)}floorTune();modApply()}
const CHF={1:['灰燼地城','🔥','#f0a040','灰燼與熔岩的古老地城'],2:['星墟迷宮','✦','#6fe3a0','沉睡在地底的星之遺跡'],3:['時之裂隙','⌛','#7ab8ff','通往失落世界的時空縫隙'],4:['終焉神域','✟','#c070ff','最終章・世界的盡頭']};
function chOpen(c){return c===1||(c===2&&!!cleared[10])||(c===3&&!!cleared2[10])||(c===4&&!!cleared3[10])}
function rFloor(){const u=unlockedFloor(),CL={1:cleared,2:cleared2,3:cleared3,4:cleared4},OP={1:MAXF,2:CH2_OPEN,3:CH3_OPEN,4:CH4_OPEN};
  const tabs=`<div class="chcards">`+[1,2,3,4].map(c=>{const F=CHF[c],o=chOpen(c),n=Object.values(CL[c]).filter(Boolean).length;return `<button class="chc${floorCh===c?' on':''}${o?'':' lock'}" style="--cc:${F[2]}" data-act="floorch" data-v="${c}" ${o?'':'disabled'}><span class="ic">${o?F[1]:'🔒'}</span><span class="tx"><small>第${'一二三四'[c-1]}章${c===4?'・最終章':''}</small><b>${F[0]}</b><em>${o?F[3]:'打倒上一章魔王後開放'}</em></span><span class="pg">${n}/10</span></button>`}).join('')+`</div>`;
  const C=floorCh,CC=CL[C];const list=Array.from({length:MAXF},(_,i)=>i+1).map(f=>{const HM=hardOn&&chDone(C),HD=STA.hard||{},ok=chOpen(C)&&f<=OP[C]&&(C===1?f<=u:(f===1||CC[f-1]))&&(!HM||(f===1?(C===1||HD[(C-1)+'-'+MAXF]):HD[C+'-'+(f-1)])),cl=CC[f],why=f>OP[C]?'尚未開放':HM?(f===1?'困難模式需先通過 '+(C-1)+'-'+MAXF:'困難模式需先通過第 '+(f-1)+' 層'):'需先打倒第 '+(f-1)+' 層的王';
    return `<button class="fb${cl?' cl':''}" style="--cc:${CHF[C][2]}" data-act="floor" data-v="${C}-${f}" ${ok?'':'disabled'}><span class="flv">${C}-${f}</span><span class="tx"><b>${flName(f,C)}</b><small>${!ok?'🔒 '+why:(cl?'✓ ':'')+'王：'+bossNm(f,C)}${STA.hard&&STA.hard[C+'-'+f]?'<span class="hs">🔥</span>':''}</small></span></button>`}).join('');
  return rChallenge()+tabs+`<div class="fpanel" style="--cc:${CHF[C][2]}"><div class="fsec in"><span>${CHF[C][1]}</span>第${'一二三四'[C-1]}章・${CHF[C][0]}　選擇樓層</div><div class="flist2">`+list+`</div></div>`}

/* ===== 新魔物 AI ===== */
Object.assign(MOBIMG,{rat:up2c(SP_RAT),spider:[up2c(SP_SPIDER),up2c(SP_SPIDER2)],spiderling:[SP_SPIDER,SP_SPIDER2],frog:up2c(SP_FROG),plant:up2c(SP_PLANT),beetle:up2c(SP_BEETLE),beetleR:tint(up2c(SP_BEETLE),'rgba(255,60,40,.45)'),imp:up2c(SP_IMP),wisp:up2c(SP_WISP),golem:up2c(SP_GOLEM),golemR:tint(up2c(SP_GOLEM),'rgba(255,80,20,.4)'),lizard:up2c(SP_LIZARD),lich:up2c(SP_LICH),
  queen:[big(SP_SPIDER,5),big(SP_SPIDER2,5)],queenR:[tint(big(SP_SPIDER,5),'rgba(255,40,40,.3)'),tint(big(SP_SPIDER2,5),'rgba(255,40,40,.3)')],queenW:whiten(big(SP_SPIDER,5)),gk:big(SP_GOLEM,4),gkR:tint(big(SP_GOLEM,4),'rgba(255,90,20,.4)'),gkW:whiten(big(SP_GOLEM,4))});
for(const k of['rat','frog','plant','beetle','imp','wisp','golem','lizard','lich'])MOBW[k]=whiten(MOBIMG[k]);MOBW.spider=MOBIMG.spider.map(whiten);MOBW.spiderling=MOBIMG.spiderling.map(whiten);
function bodyD(o,x,y){const y0=o.y-34,y1=o.y-6,cy=Math.max(y0,Math.min(y1,y));return Math.hypot(x-o.x,y-cy)}
function shoot(s,ang,o){hazards.push(Object.assign({type:'blob',x:s.x,y:s.y-(o.h||16),vx:Math.cos(ang)*(o.sp||150),vy:Math.sin(ang)*(o.sp||150),t:0,life:o.life||2,col:o.col,eff:o.eff,dmg:o.dmg,src:s},o))}
function tele(x,y,r,delay,dmg,eff,col){if(typeof isBig==='function'&&isBig()){dmg=Math.round(dmg*1.6);delay+=.15}hazards.push({type:'tele',x,y,r,t:0,life:delay+.35,delay,dmg,eff,col:col||'#ff4060',done:false})}
/* 魔王的身體碰撞：每 1 秒最多一次，而且只給很短的無敵時間，
   避免貼在魔王身上時，碰撞傷害的無敵時間把魔王的招式全部擋掉（看起來像魔王不攻擊） */
function touch(s,r){const d=Math.hypot(pl.x-s.x,pl.y-s.y);if(d<r){if(s===boss){if(time-(pl.tT??-9)>=1&&!(pl.inv>0)){const h0=pl.hp;hurtPlayer(s,s.dmg);if(pl.hp<h0){pl.tT=time;if(pl.hp>0)pl.inv=Math.min(pl.inv,.2)}}}else hurtPlayer(s,s.dmg)}for(const al of allies)if(al.ko<=0&&near2(s,al,r))hurtAlly(al,s.dmg,s)}
function updateMob2(s,dt,d){const a=Math.atan2(pl.y-s.y,pl.x-s.x);
  const go=(sp,away)=>{const k=away?-1:1,mx=Math.cos(a)*sp*dt*k,my=Math.sin(a)*sp*dt*k;if(!blocked(s.x+mx,s.y,6,3))s.x+=mx;if(!blocked(s.x,s.y+my,6,3))s.y+=my;s.face=Math.cos(a)<0?-1:1};
  const keep=(lo,hi,sp)=>{if(d>hi)go(sp);else if(d<lo)go(sp*.8,true);else s.face=Math.cos(a)<0?-1:1};
  switch(s.kind){
  case 'rat':case 'spiderling':go(s.kind==='rat'?92:105);touch(s,15);break;
  case 'lizard':go(100);touch(s,18);break;
  case 'spider':keep(100,170,55);if(s.atkCd<=0&&d<230){s.atkCd=2.6;shoot(s,a,{col:'#e8e8f0',eff:'slow',dmg:14,sp:170,h:10});sfx('throw')}touch(s,14);break;
  case 'plant':s.face=Math.cos(a)<0?-1:1;if(s.atkCd<=0&&d<240){s.atkCd=2.2;shoot(s,a,{col:'#80d040',eff:'poison',dmg:16,sp:180,h:30});sfx('throw')}touch(s,18);break;
  case 'wisp':s.z=10+Math.sin(s.t*3)*4;keep(110,180,48);if(s.atkCd<=0&&d<240){s.atkCd=2.4;shoot(s,a,{col:'#ff8a30',eff:'burn',dmg:20,sp:160,h:24});sfx('throw')}break;
  case 'lich':keep(130,190,40);if(s.atkCd<=0&&d<250){s.atkCd=3.2;for(let i=-1;i<=1;i++)shoot(s,a+i*.3,{col:'#a070ff',dmg:22,sp:140,h:30});sfx('throw')}break;
  case 'frog':if(s.hopping){s.hp2+=dt;const p=Math.min(1,s.hp2/.55);s.x=s.fx+(s.tx-s.fx)*p;s.y=s.fy+(s.ty-s.fy)*p;s.z=Math.sin(PI*p)*26;if(p>=1){s.hopping=false;s.z=0;s.atkCd=1.5;burst(s.x,s.y,['#6aa040','#a8d878'],8,50);touch(s,26)}}
    else{s.face=Math.cos(a)<0?-1:1;if(s.atkCd<=0&&d<230){const L=Math.min(d,120);const tx=s.x+Math.cos(a)*L,ty=s.y+Math.sin(a)*L;if(!blocked(tx,ty,6,3)){s.hopping=true;s.hp2=0;s.fx=s.x;s.fy=s.y;s.tx=tx;s.ty=ty;sfx('swing')}else s.atkCd=.5}}break;
  case 'beetle':if(s.dash>0){s.dash-=dt;const mx=Math.cos(s.da)*270*dt,my=Math.sin(s.da)*270*dt;if(!blocked(s.x+mx,s.y,6,3))s.x+=mx;else s.dash=0;if(!blocked(s.x,s.y+my,6,3))s.y+=my;else s.dash=0;touch(s,20)}
    else if(s.wind>0){s.wind-=dt;if(s.wind<=0){s.dash=.45;s.da=a;sfx('swing');s.atkCd=2.4}}else if(s.atkCd<=0&&d<150){s.wind=.6}else go(30);break;
  case 'imp':go(58);touch(s,16);s.blink=(s.blink||2+Math.random()*2)-dt;if(s.blink<=0&&d<280){s.blink=3+Math.random();for(let k=0;k<20;k++){const an=Math.random()*PI*2,r=40+Math.random()*20,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!blocked(x,y,6,3)){burst(s.x,s.y-14,['#a040ff','#ff60a0'],10,60);s.x=x;s.y=y;burst(x,y-14,['#a040ff','#ff60a0'],10,60);break}}}break;
  default:if(AIDEF[s.kind])updateAI(s,dt,d);break;
  case 'golem':if(s.atkCd<=0&&d<56){s.atkCd=3;s.wind=.8;tele(s.x,s.y,48,.8,30,'burn','#ff6a20')}if(s.wind>0)s.wind-=dt;else go(26);touch(s,20);break;}}
/* 織網女王 */
function bossSpider(s,dt,d){const rage=s.hp<s.max*.3,a=Math.atan2(pl.y-s.y,pl.x-s.x);s.st-=dt;
  if(s.state==='idle'||s.state==='rest'){const mx=Math.cos(a)*34*dt,my=Math.sin(a)*34*dt;if(!DG.solidAt(s.x+mx,s.y))s.x+=mx;if(!DG.solidAt(s.x,s.y+my))s.y+=my;s.face=Math.cos(a)<0?-1:1;
    if(s.st<=0){s.n++;if(s.n%4===0){s.state='summon';s.st=.9;sfx('dig')}else if(s.n%3===0||rage&&s.n%2===0){s.state='wind';s.st=rage?.55:.75;s.da=a}else{s.state='web';s.st=.5}}}
  else if(s.state==='summon'){if(s.st<=0){for(let i=0;i<(rage?4:3);i++){const an=i*1.7+Math.random(),m=sumFix(mob('spiderling',0,0));m.x=s.x+Math.cos(an)*50;m.y=s.y+Math.sin(an)*36;m.aggro=true;m.summon=1;if(!DG.solidAt(m.x,m.y)&&sumOK())slimes.push(m)}say('織網女王召喚了小蜘蛛！');s.state='rest';s.st=.9}}
  else if(s.state==='wind'){if(s.st<=0){s.state='dash';s.st=.6;sfx('swing')}}
  else if(s.state==='dash'){const mx=Math.cos(s.da)*360*dt,my=Math.sin(s.da)*360*dt;if(!DG.solidAt(s.x+mx,s.y)&&!DG.solidAt(s.x,s.y+my)){s.x+=mx;s.y+=my}else s.st=0;touch(s,s.rad);if(s.st<=0){s.state='rest';s.st=rage?.6:1;if(SET.shake)shake=.2}}
  else if(s.state==='web'){if(s.st<=0){const n=rage?7:5;for(let i=0;i<n;i++)shoot(s,a+(i-(n-1)/2)*.22,{col:'#e8e8f0',eff:'slow',dmg:16,sp:180,h:22});sfx('throw');s.state='rest';s.st=rage?.7:1}}
  if(s.state!=='dash'&&d<s.rad)touch(s,s.rad)}
/* 熔岩魔像 */
function bossGolem(s,dt,d){const rage=s.hp<s.max*.3,a=Math.atan2(pl.y-s.y,pl.x-s.x);s.st-=dt;
  if(s.state==='idle'||s.state==='rest'){const mx=Math.cos(a)*22*dt,my=Math.sin(a)*22*dt;if(!DG.solidAt(s.x+mx,s.y))s.x+=mx;if(!DG.solidAt(s.x,s.y+my))s.y+=my;s.face=Math.cos(a)<0?-1:1;
    if(s.st<=0){s.n++;if(s.n%4===0){s.state='summon';s.st=.9}else if(s.n%2===0){s.state='rain';s.st=.6}else{s.state='slam';s.st=.4}}}
  else if(s.state==='slam'){if(s.st<=0){tele(pl.x,pl.y,70,rage?.75:1,36,'burn','#ff5020');if(rage)tele(s.x,s.y,60,.9,30,'burn','#ff5020');sfx('dig');s.state='rest';s.st=rage?1.1:1.5}}
  else if(s.state==='rain'){if(s.st<=0){const n=rage?8:5;for(let i=0;i<n;i++){const an=Math.random()*PI*2,r=Math.random()*120;const x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!DG.solidAt(x,y))tele(x,y,32,.9+i*.12,24,'burn','#ff8a30')}say('熔岩從天而降！');s.state='rest';s.st=1.4}}
  else if(s.state==='summon'){if(s.st<=0){for(let i=0;i<2;i++){const m=sumFix(mob('wisp',0,0));m.x=s.x+(i?60:-60);m.y=s.y+10;m.aggro=true;m.summon=1;if(!DG.solidAt(m.x,m.y)&&sumOK())slimes.push(m)}burst(s.x,s.y-30,['#ff8a30','#ffe060'],20,90);s.state='rest';s.st=1}}
  touch(s,s.rad)}
function drawBoss2(s,X,Y){if(s.kind!=='boss')return false;if(s.bk===10){drawHong(s,X,Y);return true}if(s.bk===30){drawJie(s,X,Y);return true}if(s.bk===50){drawZhi(s,X,Y);return true}if(s.bk===70){drawWei(s,X,Y);return true}if(s.bk>=4){drawBossX(s,X,Y);return true}
  if(s.bk===2){const fr=Math.floor(s.t*(s.state==='dash'?14:5))%2,img=s.hurt>0?MOBIMG.queenW:(s.hp<s.max*.3?MOBIMG.queenR:MOBIMG.queen)[fr];
    if(s.state==='wind'){ctx.globalAlpha=.35;ctx.fillStyle='#ff4060';for(let r=0;r<320;r+=4)ctx.fillRect(Math.round(X+Math.cos(s.da)*r)-2,Math.round(Y-8+Math.sin(s.da)*r)-2,4,4);ctx.globalAlpha=1}
    ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+4));return true}
  if(s.bk===3){const img=s.hurt>0?MOBIMG.gkW:s.hp<s.max*.3?MOBIMG.gkR:MOBIMG.gk,b=Math.floor(s.t*2)%2;ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2-b));return true}
  return false}

const SPN={};
SPN.frostling=spr(["....kkkk....", "..kkWWWWkk..", ".kWWLLLLWWk.", ".kWLLLLLLWk.", "kWLLeLLeLLWk", "kWLLkLLkLLWk", "kWLLLLLLLLWk", "kWLLLkkLLLWk", ".kWLLLLLLWk.", "..kkkkkkkk.."],{"k": "#0a1a30", "W": "#c8ecff", "L": "#6ab8f0", "e": "#ffffff"});
SPN.icebat=spr(["kk..........kk", "kCk...kk...kCk", "kCCk.kBBk.kCCk", "kCCCkBeeBkCCCk", ".kCCkBBBBkCCk.", "..kkkBBBBkkk..", ".....kBBk.....", "......kk......"],{"k": "#0a1a30", "C": "#a8e0ff", "B": "#4a7ab0", "e": "#ffffff"});
SPN.snowmage=spr(["....kkk.....", "...kWWWk....", "..kWWWWWk...", ".kWWWWWWWk..", "..kSSSSSk...", "..kSeSeSk...", "..kSSSSSk...", ".kBBBBBBBk..", "kBBBWBBBBBk.", "kBBBWBBBBBk.", "kBBBBBBBBBk.", ".kBBBBBBBk..", "..kkkkkkk..."],{"k": "#0c1424", "W": "#f0f8ff", "S": "#e8d0c0", "e": "#3060c0", "B": "#4a8ad8"});
SPN.sporeling=spr(["...kkkkkk...", "..kPPYPPPk..", ".kPYPPPPYPk.", "kPPPPPPPPPPk", "kkkkkkkkkkkk", "...kSSSSk...", "...kSkkSk...", "...kSSSSk...", "..kSSSSSSk..", "..kk.kk.kk.."],{"k": "#140a18", "P": "#9a4ab8", "Y": "#e8f080", "S": "#d8c8a0"});
SPN.leech=spr([".kkkkkkkkkk...", "kGGGGGGGGGGk..", "kGRRGGGGGGGGk.", "kGRRGGGGGGGGGk", ".kGGGGGGGGGGk.", "..kkkkkkkkkk.."],{"k": "#0c1a0c", "G": "#4a6a2a", "R": "#e04040"});
SPN.shroomknight=spr(["...kkkkkkk....", "..kRRWRRRRk...", ".kRRRRRWRRRk..", "kkkkkkkkkkkkk.", "..kSSSSSSk....", "..kSeSSeSk....", "..kSSSSSSk....", ".kMMMMMMMMk...", "kMkMMMMMMkMk..", "kMkMMMMMMkMk.k", "..kMMkkMMk..kk", "..kMk..kMk...."],{"k": "#140a0a", "R": "#b8402a", "W": "#f0e0d0", "S": "#e8d0a0", "e": "#202020", "M": "#6a7a4a"});
SPN.skelarcher=spr(["....kkkkk.....", "...kBBBBBk.k..", "...kBkBkBk.kk.", "...kBBBBBk.k.k", "....kkkkk..k.k", "..kkBBBBkk.k.k", ".kBkBkBkBkBk.k", ".kBkkBBkkBkkk.", ".kBkBkBkBk.k..", "...kBBBBk..k..", "...kBk.kBk....", "...kBk.kBk....", "..kkk...kkk..."],{"k": "#1a1418", "B": "#e0d8c8"});
SPN.bonehound=spr(["..kk..........", "..kBk.........", ".kBBBkkkkkkk..", "kBeBBBBBBBBBBk", "kBBBkBkBkBkBk.", ".kkkBBBBBBBBk.", "...kBk.kBk.kBk", "...kk..kk..kk."],{"k": "#1a1418", "B": "#d8d0c0", "e": "#ff3030"});
SPN.wraith=spr(["....kkkkk...", "...kGGGGGk..", "..kGGkGkGGk.", "..kGGrGrGGk.", "..kGGGGGGGk.", ".kGGGkkkGGGk", ".kGGGGGGGGGk", "kGGGGGGGGGGk", "kGGkGGGkGGGk", ".kk.kGk.kGk.", ".....k...k.."],{"k": "#1a2a20", "G": "#7ab890", "r": "#ff4040"});
SPN.crystalgolem=spr(["......kk........", ".....kCCk.......", "....kCLCCk......", "..kkkCCCCkkk....", ".kSSSkkkkSSSk...", "kSSOSSSSSSOSSk..", "kSSSSSSSSSSSSk..", "kSCkSSSSSSkCSk..", "kSSkSSCCSSkSSk..", ".kkkSSSSSSkkk...", "...kSSkkSSk.....", "..kSSSk.kSSSk...", "..kkkkk.kkkkk..."],{"k": "#0c1a20", "S": "#4a6a7a", "C": "#7af0ff", "L": "#e0ffff", "O": "#ffffff"});
SPN.gemscarab=spr(["......kkkk......", "....kkCCCCkk....", "...kCLCCCCCCk...", "..kCCCCkkCCCCk..", ".kCCCCCkkCCCCCk.", "kkCCCCCkkCCCCCkk", ".kkCCCCkkCCCCkk.", "k.kkkkkkkkkkkk.k"],{"k": "#100a20", "C": "#c050e0", "L": "#ffd0ff"});
SPN.prism=spr(["....kk....", "...kWLk...", "..kWLLCk..", ".kWLLCCMk.", "kWLLCCMMPk", ".kLCCMMPk.", "..kCMMPk..", "...kMPk...", "....kk...."],{"k": "#101828", "W": "#ffffff", "L": "#a8f0ff", "C": "#60c8ff", "M": "#a070ff", "P": "#ff70c0"});
SPN.shade=spr(["....kkkk....", "...kDDDDk...", "..kDDDDDDk..", "..kDwDDwDk..", "..kDDDDDDk..", ".kDDDDDDDDk.", "kDDDDDDDDDDk", "kDDkDDDkDDDk", ".k..kDk..kk.", "......k....."],{"k": "#000000", "D": "#2a1a40", "w": "#c0a0ff"});
SPN.voideye=spr(["...kkkkkk...", "..kPPPPPPk..", ".kPWWWWWWPk.", "kPWWRRRRWWPk", "kPWRRkkRRWPk", "kPWRRkkRRWPk", "kPWWRRRRWWPk", ".kPWWWWWWPk.", "..kPPPPPPk..", "...kkkkkk..."],{"k": "#0a0612", "P": "#4a2a70", "W": "#e8e0f0", "R": "#a020d0"});
SPN.nightstalker=spr(["..kk.........kk.", ".kDDk.......kDDk", "kDwDDkkkkkkkDDDk", ".kDDDDDDDDDDDDk.", "..kDDDDDDDDDDk..", "..kDkDDkkDDkDk..", "..kk.kk..kk.kk.."],{"k": "#000000", "D": "#3a2a5a", "w": "#ff60ff"});
SPN.magmaslime=spr(["....kkkk....", "..kkRRRRkk..", ".kROOROORRk.", ".kRORRRRRRk.", "kRRRRRRRRRRk", "kRRYRRRRYRRk", "kRRkRRRRkRRk", "kRRRRRRRRROk", ".kORRRRRROk.", "..kkkkkkkk.."],{"k": "#2a0804", "R": "#d0401a", "O": "#ff9a30", "Y": "#ffe060"});
SPN.firebat=spr(["kk..........kk", "kOk...kk...kOk", "kOOk.kRRk.kOOk", "kOOOkRYYRkOOOk", ".kOOkRRRRkOOk.", "..kkkRRRRkkk..", ".....kRRk.....", "......kk......"],{"k": "#2a0804", "O": "#ff9a30", "R": "#c8301a", "Y": "#ffe060"});
SPN.salamander=spr(["..kkk............", ".kRRRk...........", "kRYRRRkkkkkk.....", "kRRRRRRORRRRkk...", ".kkRRRRRRRRRRRkkk", "..kRkRRkkRRkRk..k", "..kk.kk..kk.kk..."],{"k": "#2a0804", "R": "#e05020", "O": "#ffb040", "Y": "#ffff60"});
SPN.ashknight=spr(["....kkkkk.....", "...kAAAAAk....", "..kAkkkkkAk...", "..kAkOOOkAk...", "..kAAAAAAAk...", "..kkAAAAAkk...", ".kAAAAAAAAAk.k", "kAAkAAAAAkAAkk", "kAAkAOOAAkAAk.", "kkkkAAAAAkkkk.", "...kAAkAAk....", "..kAAk.kAAk...", "..kkkk.kkkk..."],{"k": "#100c0c", "A": "#5a5458", "O": "#ff8a30"});
SPN.cinderwraith=spr(["....kkkkk...", "...kAAAAAk..", "..kAAOAOAAk.", "..kAAAAAAAk.", ".kAAAkkkAAAk", "kAAAAAAAAAAk", "kAOAAAOAAAOk", ".kk.kAk.kAk.", "....kOk..k..", ".....k......"],{"k": "#100808", "A": "#4a4040", "O": "#ff6a20"});
SPN.ashlich=spr(["...kOkkkOk....", "...kOOOOOk....", "....kkkkk.....", "...kAAAAAk....", "..kAkkkkkAk...", "..kAkBBBkAk...", "..kABrBrBAk...", "..kAkBBBkAk...", "..kAAAAAAAAk..", ".kAAAAOAAAAAk.", "kAAAAOOOAAAAAk", "kAAAAAOAAAAAAk", ".kAAAAAAAAAAk.", "..kkkkkkkkkk.."],{"k": "#0c0808", "A": "#3a3438", "O": "#ff8a30", "B": "#d8d0c0", "r": "#ff3030"});
SPN.b4=spr(["..kk...........kk...", ".kWWk.........kWWk..", ".kWWWk.......kWWWk..", "..kWWWkkkkkkkWWWk...", "..kWWWWWWWWWWWWWk...", ".kWWeeWWWWWWWeeWWk..", ".kWWekWWWWWWWekWWk..", "kWWWWWWWWWWWWWWWWk..", "kWWWWWWkkkkWWWWWWk..", "kLWWWWWkRRkWWWWWLk..", ".kLWWWWWkkWWWWWLk...", "..kLLWWWWWWWWLLk....", "...kkLLLLLLLLkk.....", "....kLk.kLk.kLk.....", "....kk..kk..kk......"],{"k": "#0a1a30", "W": "#c8e8ff", "L": "#6aa8e0", "e": "#40c0ff", "R": "#ff6080"});
SPN.b5=spr(["......kkkkkkkk......", "....kkPPYPPPPPkk....", "..kkPPPPPPPYPPPPkk..", ".kPPYPPPPPPPPPPYPPk.", "kPPPPPPPYPPPPPPPPPPk", "kPPPPPPPPPPPPPYPPPPk", "kkkkkkkkkkkkkkkkkkkk", ".....kSSSSSSSSk.....", ".....kSeSSSSeSk.....", ".....kSSSkkSSSk.....", ".....kSSSSSSSSk.....", "....kSSSSSSSSSSk....", "...kSSSSSSSSSSSSk...", "...kkkkkkkkkkkkkk..."],{"k": "#140a18", "P": "#8a3ab0", "Y": "#e8f080", "S": "#e0d0a8", "e": "#ff3030"});
SPN.b6=spr(["....Y.Y.Y.Y.........", "....YYYYYYY.........", "...kkkkkkkkk........", "..kBBBBBBBBBk.......", "..kBkkBBBkkBk.......", "..kBkrBBBkrBk.......", "..kBBBBkBBBBk.......", "...kBkBkBkBk........", ".kkkkkkkkkkkkk......", "kPPkBkBkBkBkPPk.....", "kPPkBBBBBBBkPPk.....", "kPPkBkBkBkBkPPk.....", "kPPPkBBBBBkPPPk.....", "kPPPPkkkkkPPPPk.....", ".kPPPkBkBkPPPk......", "..kkkBk.kBkkk.......", "....kBk.kBk.........", "....kkk.kkk........."],{"k": "#100c10", "B": "#e0d8c8", "r": "#ff3030", "Y": "#f0c040", "P": "#4a2a5a"});
SPN.b7=spr([".........kk.........", "........kCCk........", ".......kCLLCk.......", "......kCLLLLCk......", ".....kCCLLLLCCk.....", "..kkkCCCCLLCCCCkkk..", ".kSSSkkkkkkkkkkSSSk.", "kSSCSSSSSSSSSSSSCSSk", "kSSSSSSOOOOOOSSSSSSk", "kSCSSSSOWWWWOSSSSCSk", "kSSSSSSOOOOOOSSSSSSk", ".kSSSSSSSSSSSSSSSSk.", "..kkkSSSSSSSSSSkkk..", "....kSSSk..kSSSk....", "...kSSSSk..kSSSSk...", "...kkkkkk..kkkkkk..."],{"k": "#0c1a20", "S": "#4a6a7a", "C": "#7af0ff", "L": "#e0ffff", "O": "#40c0ff", "W": "#ffffff"});
SPN.b8=spr(["......kkkkkkkk......", "....kkPPPPPPPPkk....", "..kkPPPPPPPPPPPPkk..", ".kPPPWWWWWWWWWWPPPk.", "kPPWWWWWRRRRWWWWWPPk", "kPWWWWRRRRRRRRWWWWPk", "kPWWWRRRkkkkRRRWWWPk", "kPWWWRRRkkkkRRRWWWPk", "kPWWWWRRRRRRRRWWWWPk", "kPPWWWWWRRRRWWWWWPPk", ".kPPPWWWWWWWWWWPPPk.", "..kkPPPPPPPPPPPPkk..", ".k..kkPPPPPPPPkk..k.", "k.k...kkkkkkkk...k.k", "....k..k....k..k...."],{"k": "#0a0612", "P": "#3a1a60", "W": "#e8e0f0", "R": "#b020e0"});
SPN.b9=spr(["kk.................", "kOk......kkk.......", "kOOk....kRRRk......", "kOOOk..kRYRRRk.....", ".kOOOkkRRRRRRRk....", "..kOOOkRRRRRkkRk...", "...kkRRRRRRRk.kRk..", "...kRRRRRRRRRk.kk..", "..kRRRRORORRRRk....", "..kRRRROOORRRRRk...", "...kRRRRRRRRRRRkk..", "....kRRkkkRRkkRRRk.", "....kRk...kRk..kkk.", "....kkk...kkk......"],{"k": "#2a0804", "R": "#c83a1a", "O": "#ff9a30", "Y": "#ffff60"});
SPN.b10=spr([".....Y.Y.Y.Y.Y......", ".....YYYYYYYYY......", "....kkkkkkkkkkk.....", "...kAAAAAAAAAAAk....", "...kAkkkkkkkkkAk....", "...kAkOOOOOOOkAk....", "...kAAAAAAAAAAAk....", ".kkkkAAAAAAAAAkkkk..", "kAAAAkkkkkkkkkAAAAk.", "kAOAAAAAAAAAAAAAOAk.", "kAAAkAAAAOAAAAkAAAk.", "kAAAkAAAOOOAAAkAAAk.", "kkkkkAAAAOAAAAkkkkk.", "....kAAAAAAAAAk.....", "....kAAAkkAAAAk.....", "...kAAAAk.kAAAAk....", "...kkkkkk.kkkkkk...."],{"k": "#0c0808", "A": "#4a4448", "O": "#ff7a20", "Y": "#f0c040"});
/* ===== 新魔物定義（4～10 層） ===== */
const AIDEF={
 frostling:{f:4,hp:150,dmg:40,exp:70,ai:'chase',sp:70,touch:16,eff:'slow'},
 icebat:{f:4,hp:95,dmg:34,exp:60,ai:'chase',sp:110,touch:14,fly:12,anim:0},
 snowmage:{f:4,hp:120,dmg:32,exp:75,ai:'shoot',keep:[120,190],sp:40,cd:2.4,proj:{col:'#c8ecff',eff:'slow',n:3,spread:.25,psp:170}},
 sporeling:{f:5,hp:140,dmg:36,exp:80,ai:'slam',sp:30,cd:3,r:44,eff:'poison',col:'#b070d0'},
 leech:{f:5,hp:110,dmg:42,exp:70,ai:'chase',sp:120,touch:14,eff:'poison'},
 shroomknight:{f:5,hp:230,dmg:48,exp:95,ai:'charge',sp:34,touch:20},
 skelarcher:{f:6,hp:150,dmg:44,exp:95,ai:'shoot',keep:[140,210],sp:44,cd:2,proj:{col:'#e8e0d0',n:1,psp:240}},
 bonehound:{f:6,hp:170,dmg:50,exp:90,ai:'chase',sp:125,touch:16},
 wraith:{f:6,hp:160,dmg:46,exp:100,ai:'blink',sp:50,touch:16,alpha:.7},
 crystalgolem:{f:7,hp:380,dmg:60,exp:140,ai:'slam',sp:26,cd:2.8,r:54,col:'#7af0ff'},
 gemscarab:{f:7,hp:240,dmg:56,exp:120,ai:'charge',sp:40,touch:20},
 prism:{f:7,hp:180,dmg:48,exp:120,ai:'shoot',keep:[120,200],sp:36,cd:2.4,fly:10,proj:{col:'#c0a0ff',n:5,spread:.4,psp:160}},
 shade:{f:8,hp:220,dmg:58,exp:140,ai:'blink',sp:60,touch:16,alpha:.75},
 voideye:{f:8,hp:240,dmg:52,exp:150,ai:'shoot',keep:[130,200],sp:34,cd:2.2,fly:14,proj:{col:'#b020e0',n:3,spread:.3,psp:190}},
 nightstalker:{f:8,hp:280,dmg:66,exp:160,ai:'charge',sp:60,touch:18},
 magmaslime:{f:9,hp:300,dmg:62,exp:170,ai:'hop',touch:26,eff:'burn'},
 firebat:{f:9,hp:200,dmg:56,exp:150,ai:'chase',sp:130,touch:14,fly:12,eff:'burn'},
 salamander:{f:9,hp:280,dmg:60,exp:180,ai:'shoot',keep:[110,180],sp:60,cd:2,proj:{col:'#ff8a30',eff:'burn',n:3,spread:.22,psp:200}},
 ashknight:{f:10,hp:520,dmg:78,exp:230,ai:'charge',sp:36,touch:22},
 cinderwraith:{f:10,hp:330,dmg:70,exp:210,ai:'blink',sp:60,touch:16,eff:'burn',alpha:.8},
 ashlich:{f:10,hp:360,dmg:64,exp:240,ai:'shoot',keep:[140,210],sp:36,cd:2.2,proj:{col:'#ff7a20',eff:'burn',n:5,spread:.3,psp:170}}};
for(const[k,d]of Object.entries(AIDEF)){MOBDEF[k]={hp:d.hp,dmg:d.dmg,exp:d.exp};NATIVE[k]=d.f;const im=up2c(SPN[k]);MOBIMG[k]=im;MOBW[k]=whiten(im);if(d.ai==='charge')MOBIMG[k+'R']=tint(im,'rgba(255,60,40,.45)')}
MOBIMG.icebat=[up2c(SPN.icebat),up2c(SPN.icebat)];MOBW.icebat=MOBIMG.icebat.map(whiten);MOBIMG.firebat=[up2c(SPN.firebat),up2c(SPN.firebat)];MOBW.firebat=MOBIMG.firebat.map(whiten);
function updateAI(s,dt,d){const D=AIDEF[s.kind],a=Math.atan2(pl.y-s.y,pl.x-s.x);if(D.fly)s.z=D.fly+Math.sin(s.t*3)*3;
  const go=(sp,away)=>{const k=away?-1:1,mx=Math.cos(a)*sp*dt*k,my=Math.sin(a)*sp*dt*k;if(!blocked(s.x+mx,s.y,6,3))s.x+=mx;if(!blocked(s.x,s.y+my,6,3))s.y+=my;s.face=Math.cos(a)<0?-1:1};
  const hit=r=>{const dd=Math.hypot(pl.x-s.x,pl.y-s.y);if(dd<r&&pl.inv<=0){if(D.eff)applyEff(D.eff);hurtPlayer(s,s.dmg)}for(const al of allies)if(al.ko<=0&&near2(s,al,r))hurtAlly(al,s.dmg,s)};
  if(D.ai==='chase'){go(D.sp);hit(D.touch)}
  else if(D.ai==='shoot'){const[lo,hi]=D.keep;if(d>hi)go(D.sp);else if(d<lo)go(D.sp*.8,true);else s.face=Math.cos(a)<0?-1:1;if(s.atkCd<=0&&d<hi+50){s.atkCd=D.cd;const P=D.proj,n=P.n||1;for(let i=0;i<n;i++)shoot(s,a+(i-(n-1)/2)*(P.spread||0),{col:P.col,eff:P.eff||null,dmg:Math.round(s.dmg*.6),sp:P.psp,h:18+(D.fly||0)});sfx('throw')}}
  else if(D.ai==='slam'){if(s.atkCd<=0&&d<D.r+30){s.atkCd=D.cd;s.wind=.8;tele(s.x,s.y,D.r,.8,s.dmg,D.eff||null,D.col)}if(s.wind>0)s.wind-=dt;else go(D.sp);hit(18)}
  else if(D.ai==='charge'){if(s.dash>0){s.dash-=dt;const mx=Math.cos(s.da)*300*dt,my=Math.sin(s.da)*300*dt;if(!blocked(s.x+mx,s.y,6,3))s.x+=mx;else s.dash=0;if(!blocked(s.x,s.y+my,6,3))s.y+=my;else s.dash=0;hit(D.touch)}
    else if(s.wind>0){s.wind-=dt;if(s.wind<=0){s.dash=.45;s.da=a;sfx('swing');s.atkCd=2.2}}else if(s.atkCd<=0&&d<170){s.wind=.55}else{go(D.sp);hit(D.touch)}}
  else if(D.ai==='blink'){go(D.sp);hit(D.touch);s.blink=(s.blink||1.5+Math.random()*2)-dt;if(s.blink<=0&&d<300){s.blink=2.6+Math.random();for(let k=0;k<20;k++){const an=Math.random()*PI*2,r=36+Math.random()*24,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!blocked(x,y,6,3)){burst(s.x,s.y-14,['#a040ff','#ffffff'],10,60);s.x=x;s.y=y;burst(x,y-14,['#a040ff','#ffffff'],10,60);break}}}}
  else if(D.ai==='hop'){if(s.hopping){s.hp2+=dt;const p=Math.min(1,s.hp2/.6);s.x=s.fx+(s.tx-s.fx)*p;s.y=s.fy+(s.ty-s.fy)*p;s.z=Math.sin(PI*p)*34;if(p>=1){s.hopping=false;s.z=0;s.atkCd=1.4;tele(s.x,s.y,40,.01,s.dmg,D.eff,'#ff6a20')}}
    else{s.face=Math.cos(a)<0?-1:1;if(s.atkCd<=0&&d<240){const L=Math.min(d,140),tx=s.x+Math.cos(a)*L,ty=s.y+Math.sin(a)*L;if(!blocked(tx,ty,6,3)){s.hopping=true;s.hp2=0;s.fx=s.x;s.fy=s.y;s.tx=tx;s.ty=ty}else s.atkCd=.5}}}}
/* ===== 新王（4～10 層） ===== */
const BOSSX={4:{img:'b4',sc:4,moves:['dash','fan','dash','sig'],col:'#a8e0ff',eff:'slow',summon:'icebat'},
 5:{img:'b5',sc:4,moves:['rain','ring','sig','rain'],col:'#b070d0',eff:'poison',summon:'sporeling'},
 6:{img:'b6',sc:4,moves:['blink','fan','sig','blink','ring'],col:'#e8e0d0',eff:null,summon:'bonehound'},
 7:{img:'b7',sc:4,moves:['ring','slam','sig','wave','fan'],col:'#7af0ff',eff:null,summon:'prism'},
 8:{img:'b8',sc:4,moves:['fan','blink','ring','sig','fan'],col:'#b020e0',eff:null,summon:'voideye'},
 9:{img:'b9',sc:4,moves:['dash','rain','sig','fan','dash','slam'],col:'#ff8a30',eff:'burn',summon:'firebat'},
 10:{img:'b10',sc:4,moves:['dash','rain','ring','summon','slam','wave','fan'],col:'#ff7a20',eff:'burn',summon:'ashknight'}};
for(const[f,B]of Object.entries(BOSSX)){const im=big(SPN[B.img],B.sc);MOBIMG['bx'+f]=im;MOBIMG['bx'+f+'W']=whiten(im);MOBIMG['bx'+f+'R']=tint(im,'rgba(255,40,40,.3)')}
function bossX(s,dt,d){const B=BOSSX[s.bk],rage=s.hp<s.max*.3,a=Math.atan2(pl.y-s.y,pl.x-s.x);s.st-=dt;const spd=rage?1.35:1;
  const P=(n,spread,sp)=>{for(let i=0;i<n;i++)shoot(s,a+(i-(n-1)/2)*spread,{col:B.col,eff:B.eff,dmg:Math.round(s.dmg*.6),sp,h:30})};
  if(s.state==='idle'||s.state==='rest'){const mx=Math.cos(a)*30*dt,my=Math.sin(a)*30*dt;if(!DG.solidAt(s.x+mx,s.y))s.x+=mx;if(!DG.solidAt(s.x,s.y+my))s.y+=my;s.face=Math.cos(a)<0?-1:1;
    if(s.st<=0){s.mv=B.moves[(s.n++)%B.moves.length];s.state='wind';s.st=(s.mv==='dash'?.7:s.mv==='sig'?1:.55)/spd;s.da=a}}
  else if(s.state==='wind'){if(s.st<=0){const m=s.mv;s.state='rest';s.st=(rage?.8:1.2);
      if(m==='sig'){doSig(s)}
      else if(m==='dash'){s.state='dash';s.st=.6;sfx('swing')}
      else if(m==='fan'){P(rage?9:7,.18,190);sfx('throw')}
      else if(m==='ring'){const n=rage?20:14;for(let i=0;i<n;i++)shoot(s,i/n*PI*2,{col:B.col,eff:B.eff,dmg:Math.round(s.dmg*.55),sp:150,h:30});sfx('throw')}
      else if(m==='rain'){const n=rage?9:6;for(let i=0;i<n;i++){const an=Math.random()*PI*2,r=Math.random()*130,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!DG.solidAt(x,y))tele(x,y,34,.9+i*.1,Math.round(s.dmg*.8),B.eff,B.col)}}
      else if(m==='slam'){tele(pl.x,pl.y,72,rage?.7:.95,s.dmg+10,B.eff,B.col);tele(s.x,s.y,64,.9,s.dmg,B.eff,B.col)}
      else if(m==='wave'){waves.push({x:s.x,y:s.y,t:0,max:130,hit:new Set()});if(SET.shake)shake=.3;sfx('splat')}
      else if(m==='summon'){for(let i=0;i<(rage?3:2);i++){const an=i*2.2+Math.random(),q=sumFix(mob(B.summon,0,0));q.x=s.x+Math.cos(an)*60;q.y=s.y+Math.sin(an)*40;q.aggro=true;q.summon=1;if(!DG.solidAt(q.x,q.y)&&sumOK())slimes.push(q)}burst(s.x,s.y-30,[B.col,'#ffffff'],20,90)}
      else if(m==='cage'){bxCage(s,B.col,Math.round(s.dmg*.6),B.eff);sfx('dig')}else if(m==='spiral'){bxSpiral(s,B.col,Math.round(s.dmg*.45),rage?16:12,rage?4:3)}
      else if(m==='cross'){bxCross(s,rage&&s.n%2,B.col,Math.round(s.dmg*.6),B.eff);sfx('dig')}else if(m==='chase'){bxChase(s,B.col,Math.round(s.dmg*.7),rage?5:4)}
      else if(m==='spell'){P(rage?7:5,.2,230);sfx('throw')}
      else if(m==='aoe'){const n=rage?8:5;for(let i=0;i<n;i++){const an=Math.random()*PI*2,r=20+Math.random()*110,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!DG.solidAt(x,y))tele(x,y,38,.9+i*.08,Math.round(s.dmg*.8),null,'#c070ff')}tele(pl.x,pl.y,46,1.1,s.dmg,null,'#c070ff')}
      else if(m==='banana'){const n=rage?5:3;for(let i=0;i<n;i++){const an=Math.random()*PI*2,r=i?30+Math.random()*80:0,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!DG.solidAt(x,y))throwBanana(s,x,y)}say('阿鴻丟出了香蕉！');sfx('throw')}
      else if(m==='blink'){for(let k=0;k<20;k++){const an=Math.random()*PI*2,r=60+Math.random()*30,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!DG.solidAt(x,y)&&inBossRoom(x,y)){burst(s.x,s.y-30,[B.col,'#ffffff'],16,80);s.x=x;s.y=y;burst(x,y-30,[B.col,'#ffffff'],16,80);break}}tele(s.x,s.y,60,.6,s.dmg,B.eff,B.col)}}}
  else if(s.state==='dash'){const mx=Math.cos(s.da)*380*dt,my=Math.sin(s.da)*380*dt;if(!DG.solidAt(s.x+mx,s.y)&&!DG.solidAt(s.x,s.y+my)){s.x+=mx;s.y+=my}else s.st=0;touch(s,s.rad);if(s.st<=0){s.state='rest';s.st=rage?.7:1.1;if(SET.shake)shake=.2}}
  if(s.state!=='dash'&&d<s.rad)touch(s,s.rad)}
function drawBossX(s,X,Y){const k='bx'+s.bk,img=s.hurt>0?MOBIMG[k+'W']:s.hp<s.max*.3?MOBIMG[k+'R']:MOBIMG[k],b=Math.floor(s.t*2)%2;
  if(s.state==='wind'&&s.mv==='dash'){ctx.globalAlpha=.35;ctx.fillStyle='#ff4060';for(let r=0;r<340;r+=4)ctx.fillRect(Math.round(X+Math.cos(s.da)*r)-2,Math.round(Y-8+Math.sin(s.da)*r)-2,4,4);ctx.globalAlpha=1}
  if(s.state==='wind'){ctx.globalAlpha=.3+Math.sin(time*20)*.15;ctx.fillStyle=BOSSX[s.bk].col;ctx.beginPath();ctx.ellipse(X,Y,s.rad+6,(s.rad+6)*.4,0,0,7);ctx.fill();ctx.globalAlpha=1}
  if(s.face>0){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2-b));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2-b))}
