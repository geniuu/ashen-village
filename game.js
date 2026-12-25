/* 灰燼村 主程式（由 tools/build.py 從 src/js/ 組合產生，請改 src/js/ 內的檔案） */
{
/* ==========================================================================
   灰燼村 Ashen Village — 主程式（單一檔案的 Canvas 2D 動作 RPG）
   --------------------------------------------------------------------------
   程式依下列區段排列（可用 Ctrl+F 搜尋區段標題快速跳轉）：
   【基礎】     座標轉換 RX／亂數雜訊／像素繪圖工具（cv、draw、paint、spr）
   【美術】     角色骨架、主角、村民、物件圖、地圖與物件擺放
   【核心】     狀態、輸入、對話、更新（主迴圈邏輯）、繪製、小地圖
   【系統】     支援隊友、金幣、時間天氣、素材掉落、成就、角色數值／技能／裝備
                設定與音效、選單框架（MENUS／openMenu／renderMenu）
                英雄祭壇、英雄休憩所、商人收購、雲端存檔資料（snap／applySnap）
   【地下城】   地城樓層、魔物 AI、四個章節的魔物與魔王定義、隨機地城生成
   【線上功能】 排行榜、雲端存檔、其他玩家同步、聊天、背景音樂、公告、改版通知
   【擴充功能】 第二技能與增益、終極技能、技能冷卻、村長、英雄祝福、王冠、
                小地圖地標、噴水池、各層難度表（FLT／BOSS_UP）、裝備圖示、
                新手說明、四大魔王機制、傷害排名、死亡視窗、中途存檔、
                新建築與 NPC（阿瓈／鐵匠／服飾店）、隊友裝備、玩家交易、
                魔王招牌技、四人介面（裝備／技能／隊伍／角色）、
                小地圖淡出、退出地下城、自動攻擊
   【登入】     登入畫面與連線初始化（檔案最後）
   網路層在 net.js（Firebase 或本機測試模式），Firebase 設定在 firebase-config.js。
   ========================================================================== */
/* ===== 基礎工具：村莊座標轉換、亂數與雜訊、像素圖繪製 ===== */
const TF={x0:300,x1:440,y0:556,y1:668},ARP={x:412,y:356};/* 英雄練功場、影子競技場石碑（村莊座標） *//* 英雄練功場（村莊座標） */
const GX=840,RX=x=>x<=450?x*1.35:x<=560?607.5+(x-450):717.5+(x-560)*.55,IRX=X=>X<=607.5?X/1.35:X<=717.5?450+(X-607.5):560+(X-717.5)/.55;/* 村莊橫向放大、野外壓縮 */
const PI=Math.PI,F=2.5;const ALTAR_ROWS=["...........kk.............", "..........kPPk............", "..kk.....kPLLPk.....kk....", ".kYYk....kPLPPk....kYYk...", ".kYYk...kPPPPPPk...kYYk...", ".kSSk...kPPPPPPk...kSSk...", ".kSSk....kPPPPk....kSSk...", ".kSDk.....kPPk.....kSDk...", ".kSDk......kk......kSDk...", ".kSDk...kkkkkkkk...kSDk...", ".kSDk..kYYYYYYYYk..kSDk...", ".kSDk..kSSSSSSSSk..kSDk...", ".kSDk..kSDDSSDDSk..kSDk...", ".kSDk..kSSSSSSSSk..kSDk...", ".kSDk..kSDDSSDDSk..kSDk...", ".kSDk..kSSSSSSSSk..kSDk...", "kSSSSkkkkkkkkkkkkkkSSSSk..", "kkkkkkSSSSSSSSSSSSkkkkkk..", "kSSSSSSSSSSSSSSSSSSSSSSk..", "kDDDDDDDDDDDDDDDDDDDDDDk..", "kSSSSSSSSSSSSSSSSSSSSSSSk.", "kkkkkkkkkkkkkkkkkkkkkkkkk."],ALTAR_PAL={"k": "#1a1420", "Y": "#e8c060", "S": "#b8b0a8", "D": "#7a7270", "P": "#b060ff", "L": "#f0d0ff"};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y,s){let h=(x*374761393+y*668265263+(s||0)*982451653)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const BAY=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],bay=(x,y)=>BAY[y&3][x&3]/16;
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function gridOf(rows){const w=rows[0].length;rows.forEach((r,i)=>{if(r.length!==w)console.error('row',i,r,r.length,w)});return rows.map(r=>r.split(''))}
function draw(grid,pal){const h=grid.length,w=grid[0].length,c=cv(w,h),g=c.getContext('2d');for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=grid[y][x];if(ch!=='.'&&pal[ch]){g.fillStyle=pal[ch];g.fillRect(x,y,1,1)}}return c}
function mixHex(a,b,t){const A=rgb(a),B=rgb(b);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
const GRP={h:1,H:1,I:1,s:2,S:2,a:3,A:3,b:3,B:3,p:4,P:4,q:4,w:5,W:5,v:6,V:6,c:7,e:8,y:9,Y:9,l:10,L:11,g:12,G:12,T:13,R:13,t:13,m:14,M:14,n:14,u:15,U:15};
function shadeOf(grid,x,y,col){const row=grid[y],gp=GRP[row[x]];if(!gp)return col;let xl=x,xr=x;while(xl>0&&GRP[row[xl-1]]===gp)xl--;while(xr<row.length-1&&GRP[row[xr+1]]===gp)xr++;
  const len=xr-xl+1,t=(x-xl+.5)/len,up=y>0?GRP[grid[y-1][x]]:0,dn=y<grid.length-1?GRP[grid[y+1][x]]:0,top=up!==gp,bot=dn!==gp;
  let sc=len<=2?(x===xl&&len===2?.3:x===xr&&len===2?-.35:0):(.5-t)*1.25;if(top)sc+=.32;if(bot)sc-=.28;
  if(sc>.4)return mixHex(col,'#fff2d6',gp===2?.16:.24);if(sc<-.72)return mixHex(col,'#24123a',.46);if(sc<-.4)return mixHex(col,'#2e1a44',.3);return col}
function drawSel(grid,pal){const h=grid.length,w=grid[0].length,c=cv(w,h),g=c.getContext('2d');
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?'.':grid[y][x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=grid[y][x];if(ch==='.'||!pal[ch])continue;let col=pal[ch];if(ch!=='k')col=shadeOf(grid,x,y,col);
    if(ch==='k'){const up=at(x,y-1)==='.',lf=at(x-1,y)==='.',rt=at(x+1,y)==='.',dn=at(x,y+1)==='.';
      if((up||lf)&&!dn){let src=null;for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]]){const n=at(x+dx,y+dy);if(n!=='.'&&n!=='k'&&pal[n]){src=pal[n];break}}if(src)col=mixHex(src,pal.k,up&&lf?.62:.5)}
      else if(rt&&!dn&&!up){let src=null;for(const[dx,dy]of[[-1,0],[0,1],[0,-1]]){const n=at(x+dx,y+dy);if(n!=='.'&&n!=='k'&&pal[n]){src=pal[n];break}}if(src)col=mixHex(src,pal.k,.72)}}
    g.fillStyle=col;g.fillRect(x,y,1,1)}return c}
const spr=(rows,pal,over)=>{const g=gridOf(rows);if(over)for(const[x,y,ch]of over)g[y][x]=ch;return draw(g,pal)};
function paint(w,h,fn){const c=cv(w,h),g=c.getContext('2d'),id=g.createImageData(w,h),d=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const col=fn(x,y);if(col){const i=(y*w+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=col[3]===undefined?255:col[3]}}g.putImageData(id,0,0);return c}
function whiten(img){const c=cv(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return c}
const mirror=rows=>rows.map(r=>r+r.split('').reverse().join(''));
const K=rgb('#0c0a10');

/* ================= 角色骨架 24×40（歧路旅人風 約 3 頭身） ================= */
const P={k:'#1a1018',h:'#6a4428',H:'#8e5e34',I:'#c08a4e',s:'#f2cfae',S:'#d29c7a',i:'#2a1a22',z:'#c07060',
 a:'#2e5a8a',A:'#4a80b8',b:'#1e3c62',B:'#142a46',c:'#c03030',e:'#ece4d4',y:'#d8b050',Y:'#f4d878',l:'#4a2e1c',
 p:'#3a3040',P:'#28202e',q:'#4c4256',w:'#5a3a22',W:'#3a2414',v:'#8a2228',V:'#5a1418',
 m:'#d4dce8',M:'#8a94a6',n:'#5a6274',L:'#3a2418',g:'#ecebf0',G:'#a8a8b4',T:'#6a4628',t:'#2e1c10',R:'#8a6038'};
const H_DOWN=[".........kkk",".......kkhHH","......khhHHI",".....khhhHHI",".....khhhhHH",".....khhhhhh",".....khhhhhh",".....khhshhh",".....khsssss",".....khssiss",".....khSsiss",".....khSssss","......khSsss",".......kSSsz","........kkSS"];
const B_DOWN=["......kkcccc",".....kAAAcce","....kAaaaaye","....kaaaaaye","....kakaaaye","....kakaaaye","....kakbaaye","....kakllllY","....ksbaaaye","....kSbaaayp",".....kbaaayp",".....kbbaypp"];
const LEG=["......kbbppk","......kbkppk","......kkpppk","......kpppPk","......kpppPk","......kpppPk","......kwwwWk","......kwwwWk","......kwwwWk","......kWwwWk",".....kwwwwWk",".....kwwwWWk",".....kkkkkkk"];
const H_UP=H_DOWN.slice(0,7).concat([".....khhhhhh",".....khhhhhh",".....khhhhhh",".....khhhhhh",".....khhhhhh","......khhhhh",".......kkhhh","........kkSS"]);
const B_UP=["......kkcccc",".....kAAAaaa","....kAaaaaaa","....kaaaaaaa","....kakaaaaa","....kakaaaaa","....kakbaaaa","....kaklllll","....ksbaaaaa","....kSbaaaaa",".....kbaaaaa",".....kbbaaab"];
const DOWN=mirror(H_DOWN.concat(B_DOWN,LEG)),UP=mirror(H_UP.concat(B_UP,["......kbbbbb"],LEG.slice(1)));
const SIDE=["...........kkk..........",".........kkhHHk.........","........khhhHHIk........",".......khhhhHHIhk.......",".......khhhhhHHhhk......",".......khhhhhhhhhk......",".......khhhhhhhhhhk.....",".......khhhhhhhhshk.....",".......khhhhhhsssk......",".......khhhSShssisk.....",".......khhhSShssisk.....",".......khhhhhhsssssk....","........khhhhSssssk.....",".........kkhhSSssk......","...........kkSSSk.......",
 "..........kcccck........",".........kAAccaek.......",".........kAaaayek.......",".........kaakaayk.......",".........kaakaayk.......",".........kaakaayk.......",".........kbakaayk.......",".........kblkllYk.......",".........kbaksSyk.......",".........kbaaaayk.......",".........kbbaaayk.......","..........kbbbbk........",
 "..........kpPkpqk.......","..........kpPkpqk.......","..........kpPkpqk.......","..........kpPkpqk.......","..........kpPkpqk.......","..........kPPkPPk.......","..........kwWkwwk.......","..........kwWkwwk.......","..........kwWkwwWk......","..........kwWkwwWk......",".........kwwWkwwwWk.....",".........kwwWkwwwwWk....",".........kkkkkkkkkkk...."];
function liftLeg(g,c0,c1){for(let r=29;r<=39;r++)for(let c=c0;c<=c1;c++)g[r][c]=r+2<=39?g[r+2][c]:'.'}
function stride(g){const o=g.map(r=>r.slice());for(let r=27;r<=39;r++){for(let c=7;c<=22;c++)g[r][c]='.';for(let c=9;c<=13;c++)if(o[r][c]!=='.')g[r][c-2]=o[r][c];for(let c=20;c>=13;c--)if(o[r][c]!=='.'&&c+2<24)g[r][c+2]=o[r][c]}}
function blink(g,v){const cs=v==='side'?[16]:v==='down'?[9,14]:[];for(const c of cs){g[9][c]='s';g[10][c]='k'}}
function breathe(g){for(let r=14;r>0;r--)g[r]=g[r-1].slice();g[0]=g[0].map(()=>'.')}
const isHair=ch=>ch==='h'||ch==='H'||ch==='I';
const setIf=(g,x,y,ch,cond)=>{if(y>=0&&y<g.length&&x>=0&&x<24&&(!cond||cond(g[y][x])))g[y][x]=ch};
const OVER={
 spiky(g,v){if(v==='side'){for(const[x,y,c]of[[9,0,'k'],[10,0,'k'],[9,1,'h'],[8,1,'k'],[7,2,'k'],[6,3,'k'],[7,3,'h'],[6,4,'k'],[5,5,'k'],[6,5,'h'],[6,6,'k'],[13,0,'k'],[14,0,'.'],[12,0,'h']])setIf(g,x,y,c);return}
   for(const[x,y,c]of[[7,0,'k'],[7,1,'h'],[6,1,'k'],[16,0,'k'],[16,1,'h'],[17,1,'k'],[4,2,'k'],[5,2,'k'],[5,3,'h'],[4,3,'k'],[19,2,'k'],[18,2,'k'],[18,3,'h'],[19,3,'k'],[4,6,'k'],[19,6,'k'],[5,6,'h'],[18,6,'h']])setIf(g,x,y,c)},
 cape(g,v){if(v==='up'){for(let r=15;r<=34;r++)for(let c=5;c<=18;c++){if(r===15&&g[r][c]==='c')continue;g[r][c]=(c===5||c===18||r===34)?'k':(c===8||c===12||c===15)?'V':'v'}return}
   if(v==='side'){for(let r=15;r<=34;r++){const w=r>27?3:2;for(let c=8-w;c<=8;c++)if(g[r][c]==='.')g[r][c]=c===8-w||r===34?'k':(c===8?'V':'v')}return}
   for(let r=16;r<=34;r++)for(const[c0,c1]of[[2,3],[20,21]])for(let c=c0;c<=c1;c++)if(g[r][c]==='.')g[r][c]=(c===2||c===21||r===34)?'k':'V'},
 hipsword(g,v){const S={down:[[19,19,'Y'],[19,20,'l'],[18,21,'y'],[19,21,'Y'],[20,21,'y'],[17,21,'k'],[21,21,'k'],[19,22,'L'],[20,23,'L'],[20,24,'L'],[21,25,'L'],[21,26,'L'],[21,27,'L'],[22,28,'y'],[20,22,'k'],[21,23,'k'],[21,24,'k'],[22,25,'k'],[22,26,'k'],[22,27,'k']],
   up:[[4,19,'Y'],[4,20,'l'],[3,21,'y'],[4,21,'Y'],[5,21,'y'],[4,22,'L'],[3,23,'L'],[3,24,'L'],[2,25,'L'],[2,26,'L'],[2,27,'L'],[1,28,'y']],
   side:[[13,19,'Y'],[12,20,'l'],[11,21,'y'],[12,21,'Y'],[13,21,'y'],[10,22,'L'],[9,23,'L'],[8,24,'L'],[8,25,'L'],[7,26,'L'],[6,27,'L'],[5,28,'y']]}[v];for(const[x,y,c]of S)setIf(g,x,y,c)},
 beard(g,v){if(v==='up')return;if(v==='down'){for(let r=11;r<=16;r++){const a=[6,6,7,8,9,10][r-11],b=23-a;for(let c=a;c<=b;c++)if(g[r][c]!=='.')g[r][c]=r>=15?'G':'g'}g[12][11]='G';g[12][12]='G'}
   else for(let r=11;r<=15;r++)for(let c=13;c<=19;c++)if(g[r][c]!=='.'&&g[r][c]!=='k')g[r][c]=r>=14?'G':'g'},
 stubble(g,v){if(v==='up')return;const a=v==='down'?7:13,b=v==='down'?16:19;for(let r=11;r<=13;r++)for(let c=a;c<=b;c++)if(g[r][c]==='s'||g[r][c]==='S'||g[r][c]==='z')g[r][c]='G'},
 hat(g,v){for(let r=0;r<=5;r++)for(let c=0;c<24;c++)if(isHair(g[r][c]))g[r][c]=r===5?'t':(r<=2&&c<11?'R':'T');
   const a=v==='side'?4:2,b=v==='side'?21:21;for(let c=a;c<=b;c++)g[6][c]=(c===a||c===b)?'k':'T';for(let c=a+1;c<b;c++)if(g[7][c]==='.')g[7][c]='k'},
 helm(g,v){for(let c=5;c<=18;c++)if(g[7][c]!=='.')g[7][c]=g[7][c]==='k'?'k':'n';if(v==='down')for(let r=7;r<=10;r++){g[r][11]='m';g[r][12]='M'}},
 spear(g,v){const x=v==='down'?20:v==='up'?3:18;g[0][x]='m';g[1][x]='m';g[2][x]='M';g[1][x-1]='k';g[1][x+1]='k';g[2][x-1]='k';g[2][x+1]='k';g[3][x]='y';for(let r=4;r<=38;r++){g[r][x]='L';if(g[r][x+1]==='.')g[r][x+1]='k'}},
 hood(g,v){if(v==='side'){for(let r=2;r<=16;r++){setIf(g,6,r,'k',c=>c==='.');setIf(g,7,r,'h',c=>c==='k'||c==='.')}for(let r=14;r<=16;r++)for(let c=8;c<=14;c++)setIf(g,c,r,'H',c2=>c2==='k'||c2==='S'||c2==='.');return}
   for(let r=3;r<=16;r++){g[r][4]='k';g[r][5]=r>10?'H':'h';g[r][19]='k';g[r][18]=r>10?'H':'h'}for(let r=14;r<=16;r++)for(let c=6;c<=17;c++)if(v==='up'||'kSc'.includes(g[r][c]))g[r][c]='H'},
 longhair(g,v){if(v==='side'){for(let r=8;r<=26;r++)for(let c=5;c<=9;c++){if(c>=8&&r<15)continue;if(g[r][c]==='.'||'kcaAbB'.includes(g[r][c]))g[r][c]=c===5||r===26?'k':c===6?'H':'h'}return}
   if(v==='up'){for(let r=12;r<=27;r++)for(let c=5;c<=18;c++)g[r][c]=(c===5||c===18||r===27)?'k':(c===9||c===14)?'H':'h';return}
   for(let r=8;r<=25;r++)for(const[c0,c1]of[[3,6],[17,20]])for(let c=c0;c<=c1;c++){const out=c===3||c===20||r===25;if(r<12&&(c===6||c===17))continue;g[r][c]=out?'k':(c===4||c===19)?'H':'h'}},
 robe(g,v){const a0=v==='side'?9:6,b0=v==='side'?16:17;for(let r=25;r<=38;r++){const sp=r>32?1:0,a=a0-sp,b=b0+sp;for(let c=0;c<24;c++){if(c<a||c>b){if(r>=27&&'pPqwWk'.includes(g[r][c])&&c>=a-2&&c<=b+2)g[r][c]='.';continue}
     g[r][c]=(c===a||c===b||r===38)?'k':r===37?'y':(c<=a+1?'A':c>=b-2?'b':'a')}}g[39]=g[39].map(()=>'.');for(const c of v==='side'?[11,14]:[8,9,14,15])g[38][c]='W'},
 apron(g,v){if(v==='up')return;const a=v==='down'?8:11,b=v==='down'?15:15;for(let r=17;r<=30;r++)for(let c=a;c<=b;c++)if('aAbBceylpPq'.includes(g[r][c]))g[r][c]=(c===a||c===b)?'L':'R'}};
function detail(g,v){if(v==='down'){setIf(g,12,11,'S',c=>c==='s');setIf(g,10,7,'h',c=>c==='s');setIf(g,13,8,'s',isHair);setIf(g,16,8,'S',c=>c==='s');setIf(g,9,4,'I',isHair);setIf(g,14,3,'I',isHair);setIf(g,8,5,'H',isHair);setIf(g,15,5,'H',isHair);setIf(g,11,19,'Y',c=>c==='e');setIf(g,12,21,'Y',c=>c==='e')}
  else if(v==='side'){setIf(g,10,4,'I',isHair);setIf(g,13,23,'s',c=>c==='S')}
  else{setIf(g,9,8,'H',isHair);setIf(g,14,10,'H',isHair);setIf(g,11,12,'I',isHair);setIf(g,12,12,'I',isHair)}}
const TPL={down:DOWN,up:UP,side:SIDE};
function buildChar(view,frame,pal,overs,opt){const g=gridOf(TPL[view]);
  if(view==='side'){if(frame===1)stride(g)}else{if(frame===1)liftLeg(g,6,11);if(frame===2)liftLeg(g,12,17)}
  if(opt&&opt.blink)blink(g,view);detail(g,view);for(const o of overs)OVER[o](g,view);if(opt&&opt.breathe)breathe(g);for(const i of[32,31,30,19])g.splice(i+1,0,g[i].slice());return drawSel(g,pal)}
/* ===== 主角 32×48（原創，3/4 角度，逐格繪製） ===== */
const HERO_T={"armed":{"down":["............kkhhhhkk............","..........kkhhIIIIIhkk..........",".........khhIIhhhhHHHhk.........",".........khIhHhHHHhhhhk.........","........khhHHhhhhhhHhhhk........","........khHhhhhhhhhhHHhk........",".......khhhhhhhhhhhhhhHhk.......",".......khhhhhhhhhhhhhhhhk.......",".......khhhhHhhhHhhhHhhhhk......",".......khhhhhshshsshhhhkk.......",".......khHhhSkkssskkshhk........","........kkhhSiisssiishhk........","........khhhsjjsSsjjsShk........",".........kkkhSsszzssSkk.........","............kkhhhhkkk...........","........kkkkcccSSSccck..........",".......kAAAAccccccccckkk........","......kAAAAAcccccccccbbbk.......","......kAAAAACCCCCCCcccbbbk......",".......kAAAAaayeeeyccCbbk.......",".......kaaaaaayeeeyacCbbk.......",".......kaaaaaayeeayacCbbk.......",".......kaaaaaaayeyaacCcbk.......",".......kaaaaaaayeyaaccCbk.......",".......kaaYaaaayeyaaccCyyk......",".......kyyyyaaayayaaacCbk.......",".......kaLallllYYllllcCssk......","......kvLssllllYYlllllsssk......","......kvLssalLyaaayaaasssk......","......kvLssaLLyaaayaaaVVVk......","......kLvaaaLLykkayaaaaVVk......","......kLvaaaayk..kayaaaVVk......",".....kLvvaaaaykk.kayaaaVVk......",".....kLvvaaayppPkppayaaVVk......",".....kLvvvaayppPkpppyaVVVk......","....kLvvvvkkpppPkpppPkVVVk......","....kLvvvvkkpppPkpppPkVVVk......","....kyvvvk.kpppPkpppPkkkVk......","....kvvvvk.kpppPkpppPk..k.......","....kvvvvk.kpppPkpppPk..........",".....kkvvk.kpppPkpppPk..........",".......kk..kWWWWkWWWWk..........","...........kwwwwkwwwwk..........","..........kwwwwwkwwwwwk.........","..........kwwwwwkwwwwwk.........","..........kwwwwwkwwwwwk.........","..........kWWWWWkWWWWWWk........","...........kkkkk.kkkkkk........."],"up":["............kkhhhhkk............","..........kkhhhIIhhhkk..........",".........khhIIIhhIIIhhk.........",".........khIhhhhhhhhhhk.........","........khhhhHHhhhHhhhhk........","........khhhHhhhhhhHhhhk........",".......khhHHhhhhhhhhHHhhk.......",".......khhhhhhhhhhhhhhHhk.......",".......khhhhhhhhhhhhhhhhk.......","........khhhHhhHhhHhHhhk........","........khhhHhhHhhHhHhhk........",".........khhHhhHhhHhHhk.........",".........khhHhhHhhHhHhk.........","..........khHhhHhhHhHk..........","..........kkkkhhhhkkkkk.........",".........kccccccccccccck........",".........kccccccccccccck........","........kkCCCCCCCCCCCCCkk.......",".......kaavvvvvvvvvvvvaaak......",".......kavvvvvvvvvvvvvvaak......",".......kavvvVvvvVvvvVvvaak......",".......kavvvVvvvVvvvVvvaak......",".......kavvvVvvvVvvvVvvaak......",".......kvvvvVvvvVvvvVvvvak......",".......kvvvvVvvvVvvvVvvvYk......",".......kvvvvVvvvVvvvVvvyyyk.....",".......kvvvvVvvvVvvvVvvvaLk.....",".......kvvvvVvvvVvvvVvvvaLk.....",".......kvvvvVvvvVvvvVvvvskLk....",".......kvvvVvvvvVvvvvVvvskLk....",".......kvvvVvvvvVvvvvVvvk.kLk...",".......kvvvVvvvvVvvvvVvvk.kLk...","......kvvvvVvvvvVvvvvVvvvkkLk...","......kvvvvVvvvvVvvvvVvvvk.kLk..","......kvvvvVvvvvVvvvvVvvvk.kLk..","......kvvvvVvvvvVvvvvVvvvk.kLk..","......kvvvvVvvvvVvvvvVvvvk.kyk..","......kvvvvVvvvvVvvvvVvvvk..k...",".......kkkvvvvppkpvvvvkkk.......","..........kkppppkppppk..........","...........kppppkppppk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kWWWWkWWWWWk.........","............kkkk.kkkkk.........."],"side":["...........kkhhhhkk.............","..........khhIIIIIIk............",".........khIIhhhhhhhk...........","........khIhhhHHHHHHHk..........",".......khIhhHhhhhhhhhhk.........",".......khhhHhhhhhhhhhhk.........",".......khHHHhhhhhhhhhhhk........",".......kHhhhhhhsshhhhhhk........",".......khhhhhhhSShhhhhk.........",".......khhHhhhhShhshksk.........",".......khhhhhhhSssssiisk........",".......khHhhHhhSSsssjjk.........","........kkhhhhhSSsssssSk........","........khkhhhhssssskzk.........",".........k.kkhhhhSSkkk..........","............kcccSSScck..........","..........kkccccccccck..........",".........kccccccccccck..........","........kccCaAAAAAaeek..........",".......kccCcaAAAAAaeek..........",".......kcCvvaaAAAaaeek..........","......kcCkvvaaAAAaaeek..........",".......kkkvvaaAAAAaeek..........","........kvvvaaaAAAaeek..........","........kvVvaYaAAAaeek..........","........kvVvyyyyyyaayk..........",".......kvvVvLllAAAllYlk.........",".......kvVvLlllsssllllk.........",".......kvVLvaaasssaaak..........",".......kvVLvaaasssaaaak.........","......kvvLvvaaaakaaaaak.........","......kvLVvvaaaakkaaaak.........","......kvLVvvaakk.kaaaak.........","......kvLvvvaaPPkpaaaak.........",".....kvLVvvkkPPPkppakk..........",".....kyvVvvkkPPPkpppk...........","......kvvvk.kPPPkpppk...........",".......kkvk.kPPPkpppk...........",".........k..kPPPkpppk...........","............kPPPkpppk...........","............kPPPkpppk...........","...........kWWWWkwwwk...........","...........kWWWWkwwwwk..........","...........kWWWWkwwwwk..........","...........kWWWWkwwwwwk.........","...........kWWWWkwwwwwk.........","...........kWWWWkWWWWWWk........","............kkkk.kkkkkk........."]},"bare":{"down":["............kkhhhhkk............","..........kkhhIIIIIhkk..........",".........khhIIhhhhHHHhk.........",".........khIhHhHHHhhhhk.........","........khhHHhhhhhhHhhhk........","........khHhhhhhhhhhHHhk........",".......khhhhhhhhhhhhhhHhk.......",".......khhhhhhhhhhhhhhhhk.......",".......khhhhHhhhHhhhHhhhhk......",".......khhhhhshshsshhhhkk.......",".......khHhhSkkssskkshhk........","........kkhhSiisssiishhk........","........khhhsjjsSsjjsShk........",".........kkkhSsszzssSkk.........","............kkhhhhkkk...........","........kkkkcccSSSccck..........",".......kAAAAccccccccckkk........","......kAAAAAcccccccccbbbk.......","......kAAAAACCCCCCCcccbbbk......",".......kAAAAaayeeeyccCbbk.......",".......kaaaaaayeeeyacCbbk.......",".......kaaaaaayeeayacCbbk.......",".......kaaaaaaayeyaacCcbk.......",".......kaaaaaaayeyaaccCbk.......",".......kaaaaaaayeyaaccCyyk......",".......kyyyyaaayayaaacCbk.......",".......kaaallllYYllllcCssk......","......kvsssllllYYlllllsssk......","......kvsssalLyaaayaaasssk......","......kvsssaLLyaaayaaaVVVk......","......kvvaaaLLykkayaaaaVVk......","......kvvaaaayk..kayaaaVVk......",".....kvvvaaaaykk.kayaaaVVk......",".....kvvvaaayppPkppayaaVVk......",".....kvvvvaayppPkpppyaVVVk......",".....kvvvvkkpppPkpppPkVVVk......",".....kvvvvkkpppPkpppPkVVVk......",".....kvvvk.kpppPkpppPkkkVk......","....kvvvvk.kpppPkpppPk..k.......","....kvvvvk.kpppPkpppPk..........",".....kkvvk.kpppPkpppPk..........",".......kk..kWWWWkWWWWk..........","...........kwwwwkwwwwk..........","..........kwwwwwkwwwwwk.........","..........kwwwwwkwwwwwk.........","..........kwwwwwkwwwwwk.........","..........kWWWWWkWWWWWWk........","...........kkkkk.kkkkkk........."],"up":["............kkhhhhkk............","..........kkhhhIIhhhkk..........",".........khhIIIhhIIIhhk.........",".........khIhhhhhhhhhhk.........","........khhhhHHhhhHhhhhk........","........khhhHhhhhhhHhhhk........",".......khhHHhhhhhhhhHHhhk.......",".......khhhhhhhhhhhhhhHhk.......",".......khhhhhhhhhhhhhhhhk.......","........khhhHhhHhhHhHhhk........","........khhhHhhHhhHhHhhk........",".........khhHhhHhhHhHhk.........",".........khhHhhHhhHhHhk.........","..........khHhhHhhHhHk..........","..........kkkkhhhhkkkkk.........",".........kccccccccccccck........",".........kccccccccccccck........","........kkCCCCCCCCCCCCCkk.......",".......kaavvvvvvvvvvvvaaak......",".......kavvvvvvvvvvvvvvaak......",".......kavvvVvvvVvvvVvvaak......",".......kavvvVvvvVvvvVvvaak......",".......kavvvVvvvVvvvVvvaak......",".......kvvvvVvvvVvvvVvvvak......",".......kvvvvVvvvVvvvVvvvak......",".......kvvvvVvvvVvvvVvvvak......",".......kvvvvVvvvVvvvVvvvak......",".......kvvvvVvvvVvvvVvvvak......",".......kvvvvVvvvVvvvVvvvsk......",".......kvvvVvvvvVvvvvVvvsk......",".......kvvvVvvvvVvvvvVvvk.......",".......kvvvVvvvvVvvvvVvvk.......","......kvvvvVvvvvVvvvvVvvvk......","......kvvvvVvvvvVvvvvVvvvk......","......kvvvvVvvvvVvvvvVvvvk......","......kvvvvVvvvvVvvvvVvvvk......","......kvvvvVvvvvVvvvvVvvvk......","......kvvvvVvvvvVvvvvVvvvk......",".......kkkvvvvppkpvvvvkkk.......","..........kkppppkppppk..........","...........kppppkppppk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kwwwwkwwwwk..........","...........kWWWWkWWWWWk.........","............kkkk.kkkkk.........."],"side":["...........kkhhhhkk.............","..........khhIIIIIIk............",".........khIIhhhhhhhk...........","........khIhhhHHHHHHHk..........",".......khIhhHhhhhhhhhhk.........",".......khhhHhhhhhhhhhhk.........",".......khHHHhhhhhhhhhhhk........",".......kHhhhhhhsshhhhhhk........",".......khhhhhhhSShhhhhk.........",".......khhHhhhhShhshksk.........",".......khhhhhhhSssssiisk........",".......khHhhHhhSSsssjjk.........","........kkhhhhhSSsssssSk........","........khkhhhhssssskzk.........",".........k.kkhhhhSSkkk..........","............kcccSSScck..........","..........kkccccccccck..........",".........kccccccccccck..........","........kccCaAAAAAaeek..........",".......kccCcaAAAAAaeek..........",".......kcCvvaaAAAaaeek..........","......kcCkvvaaAAAaaeek..........",".......kkkvvaaAAAAaeek..........","........kvvvaaaAAAaeek..........","........kvVvaaaAAAaeek..........","........kvVvaayyyyaayk..........",".......kvvVvlllAAAllYlk.........",".......kvVvvlllsssllllk.........",".......kvVvvaaasssaaak..........",".......kvVvvaaasssaaaak.........","......kvvVvvaaaakaaaaak.........","......kvvVvvaaaakkaaaak.........","......kvvVvvaakk.kaaaak.........","......kvVvvvaaPPkpaaaak.........",".....kvvVvvkkPPPkppakk..........",".....kvvVvvkkPPPkpppk...........","......kvvvk.kPPPkpppk...........",".......kkvk.kPPPkpppk...........",".........k..kPPPkpppk...........","............kPPPkpppk...........","............kPPPkpppk...........","...........kWWWWkwwwk...........","...........kWWWWkwwwwk..........","...........kWWWWkwwwwk..........","...........kWWWWkwwwwwk.........","...........kWWWWkwwwwwk.........","...........kWWWWkWWWWWWk........","............kkkk.kkkkkk........."]}};
const PH={"k":"#1a1018","h":"#2a2a48","H":"#3e4270","I":"#6a74a8","s":"#f2cfae","S":"#d29c7a","i":"#2a1a22","j":"#4a6a9a","e":"#f4eee4","z":"#c07060","a":"#256a7a","A":"#3a90a0","b":"#184c5a","B":"#10343e","c":"#c03030","C":"#8a1e22","y":"#d8b050","Y":"#f4d878","l":"#5a3a22","L":"#3a2418","p":"#38323e","P":"#262030","q":"#4c4456","w":"#6a4428","W":"#40281a","v":"#6a2028","V":"#461418","m":"#d4dce8","M":"#8a94a6"};
function heroGrid(v,armed,f,bl){const g=gridOf(HERO_T[armed?'armed':'bare'][v]);
  const lift=(c0,c1)=>{for(let r=33;r<=47;r++)for(let c=c0;c<=c1;c++)g[r][c]=r+2<=47?g[r+2][c]:'.'};
  if(v==='side'){if(f===1){const o=g.map(r=>r.slice());for(let r=33;r<=47;r++){for(let c=9;c<=26;c++)g[r][c]='.';for(let c=11;c<=16;c++)if(o[r][c]!=='.')g[r][c-2]=o[r][c];for(let c=24;c>=16;c--)if(o[r][c]!=='.'&&c+2<32)g[r][c+2]=o[r][c]}}}
  else{if(f===1)lift(10,16);if(f===2)lift(17,23)}
  if(bl){const cs=v==='side'?[20,21]:v==='down'?[13,14,18,19]:[];const r0=v==='side'?9:10;for(const c of cs){g[r0][c]='s';g[r0+1][c]='k';g[r0+2][c]='s'}}
  return g}
const SPR={};for(const v of['down','up','side'])SPR[v]=(v==='side'?[0,1]:[0,1,2]).map(f=>[drawSel(heroGrid(v,0,f),PH),drawSel(heroGrid(v,1,f),PH)]);
const BLINK=drawSel(heroGrid('down',1,0,1),PH);

/* ================= 村民 ================= */
const NPCS=[
 {id:'elder',name:'村長 艾德溫',route:[[240,140],[268,150],[240,160],[212,150]],pal:{h:'#a8a8b0',H:'#cacad2',I:'#ececf2',a:'#7a2a2e',A:'#a03a3c',b:'#561c20',B:'#3a1014',c:'#d8b050',e:'#e8d8b8',y:'#e0b850',Y:'#f4d878',l:'#3a2418',w:'#3a2418',W:'#24160c'},over:['beard','robe'],
  lines:['[開心]歡迎來到灰燼村，阿祥。','[擔心]自從東邊地城的封印鬆動，這裡的夜晚就再也沒亮過。','[思考]如果你願意，就去看看那扇石門吧。路上點著的燈，是村裡最後的燈油了。']},
 {id:'merchant',name:'商人 老莫',route:[[338,214],[372,214],[372,236]],pal:{h:'#a04a28',H:'#c86a38',I:'#e8925a',a:'#3a7a4a',A:'#58a06a',b:'#285a36',B:'#183c24',c:'#f0e0c0',e:'#f4ead4',y:'#e8c060',Y:'#f8e090',l:'#5a3a22'},over:['longhair','hat','robe'],
  lines:['[大笑]哎呀！阿祥，你來啦！','[滿足]我老莫走遍七個城鎮，背包裡什麼都有一點。','[困惑]不過藥水、火把、乾糧……今天剛好全賣光了。','[微笑]等南邊的商隊到了，我再好好招待你！']},
 {id:'smith',name:'鐵匠 葛倫',route:[[110,338],[110,372],[150,372]],pal:{h:'#1e1618',H:'#2e2428',I:'#463a3e',a:'#5a5466',A:'#746e82',b:'#3e3a48',B:'#28252e',c:'#8a8496',e:'#c8c0b0',y:'#8a8496',Y:'#b8b0c0',g:'#2a2228',G:'#4a3a36',R:'#7a5232',L:'#4a2e1c',p:'#2e2a34',P:'#1c1a20'},over:['stubble','apron'],
  lines:['阿祥，你那把劍保養得不錯。','等你從地城帶回黑鐵礦，我替你打一把更好的。']},
 {id:'guard',name:'守衛 雷恩',route:[[406,254],[406,292]],pal:{h:'#6a7284',H:'#9aa2b4',I:'#d0d6e2',a:'#2a4a8a',A:'#4a6ab0',b:'#1c3466',B:'#122244',c:'#9aa2b4',e:'#c8ccd8',y:'#c8d0dc',Y:'#e8ecf4',p:'#3a3e4a',P:'#262a34'},over:['helm','spear'],
  lines:['[嚴肅]站住！……啊，是阿祥啊。','[通常]東邊的石門我會守著，你放心進去。','[驚訝]聽說地城越往下越危險，最下面還有熔岩？','[微笑]晚上我會提著燈巡邏，回村時找不到路就找我。']},
 {id:'healer',name:'藥師 米亞',route:[[420,150],[438,170],[404,182]],pal:{h:'#c89a48',H:'#e8c068',I:'#fae2a0',a:'#e8e4f0',A:'#ffffff',b:'#b8b4cc',B:'#8884a0',c:'#3a6ac8',e:'#f4f0f8',y:'#3a6ac8',Y:'#6a9ae8',l:'#3a6ac8'},over:['longhair','robe'],
  lines:['阿祥，墓地旁邊會發光的蘑菇，可以拿來做藥。','不過……千萬別生吃。']},
 {id:'traveler',name:'旅人 凱爾',route:[[330,402]],pal:{h:'#3a4a34',H:'#4e6246',I:'#6a805c',a:'#6a5a44',A:'#8a765a',b:'#4a3e2e',B:'#2e261c',c:'#a89a7a',e:'#d8ccb0',y:'#a89a7a',Y:'#c8b890'},over:['hood'],
  lines:['[微笑]嗨，阿祥！我是到處旅行的凱爾。','[思考]我習慣把冒險者的事蹟記在手札裡。','[大笑]來看看你目前完成了哪些成就吧！']},
 {id:'bard',name:'吟遊詩人 洛溫',route:[[262,196],[290,196]],pal:{},over:[],lines:['阿祥，要聽一首關於灰燼村的歌嗎？','……從前，這裡的燈火從不熄滅。直到那扇石門再次打開。']},
 {id:'chef',name:'廚師 貝特',route:[[100,236],[100,262]],pal:{},over:[],lines:['[大笑]哈哈哈！阿祥，聞到香味了吧？','[開心]今天的燉菜用了森林裡採的蘑菇和紅蘿蔔。','[擔心]……只是地城的怪物越來越多，食材越來越難買了。','[微笑]吃飽了才有力氣冒險，記得常回來！']},
 {id:'girl',name:'小女孩 莉莉',route:[[178,480],[204,474]],pal:{},over:[],lines:['[通常]阿祥哥哥你看！綿羊又跑到柵欄邊了！','[通常]阿祥哥哥，你要去打怪物嗎？要小心喔。']},
 {id:'man',name:'居民 阿明',route:[[100,472],[200,472]],pal:{},over:[],lines:['[開心]喔！阿祥，早啊！','[困惑]最近晚上老是聽到東邊傳來奇怪的聲音……','[驚慌]該不會是地城裡的東西跑出來了吧？']},
 {id:'woman',name:'居民 小芳',route:[[160,316],[214,316]],pal:{},over:[],lines:['[微笑]阿祥，廣場的花開得很漂亮吧？','[思考]我想在這裡多種一點，讓村子亮一些。','[閉眼]……雖然晚上還是好暗。']},
 {id:'granny',name:'王婆婆',route:[[336,326],[356,314]],pal:{},over:[],lines:['[通常]阿祥啊，要多吃點，看你瘦的。','[通常]去冒險可以，記得平安回來。']},
 {id:'grandpa',name:'陳爺爺',route:[[392,330],[412,342]],pal:{},over:[],lines:['[通常]當年我也進過那座地城……只走到第二層就逃回來了。','[通常]阿祥，裡面的史萊姆黏得很，小心別被纏住。']},
 {id:'boy',name:'小男孩 小志',spd:46,route:[[180,250],[300,250],[300,300],[180,300]],pal:{},over:[],lines:['[通常]阿祥哥哥！教我用劍好不好？','[通常]我以後也要去地城探險！']}];
NPCS.splice(0,NPCS.length,...NPCS.filter(n=>!['smith','healer','bard'].includes(n.id)));
for(const n of NPCS){const pal={...P,...n.pal};n.route=n.route.map(([x,y])=>[RX(x)*F,y*F]);n.x=n.route[0][0];n.y=n.route[0][1];n.ti=0;n.wait=1+Math.random()*2;n.dir='down';n.walk=0;n.moving=false;
  n.spr={};n.idle={};for(const v of['down','up','side']){n.spr[v]=(v==='side'?[0,1]:[0,1,2]).map(f=>buildChar(v,f,pal,n.over));n.idle[v]={blink:buildChar(v,0,pal,n.over,{blink:1}),breathe:buildChar(v,0,pal,n.over,{breathe:1})}}n.img=n.spr.down[0];n.blinkT=2+Math.random()*3;n.lookT=2+Math.random()*3;n.ph=Math.random()*2}
/* ================= 物件 ================= */
const TREE={o:rgb('#0e140a'),t:['#1c2a14','#2c4018','#40581e','#5e7428','#869a3a'].map(rgb)};
const BUSH={o:rgb('#0e140a'),t:['#22341a','#34501e','#4a6a26','#6a8a34','#94ac4a'].map(rgb)};
const BARK={o:rgb('#0e0806'),t:['#1e1410','#2e2018','#443024'].map(rgb)};
function canopy(w,h,circles,pal,seed){
  const inC=(x,y)=>{let best=-1e9,bc=null;for(const c of circles){const m=c[2]-Math.hypot(x+.5-c[0],y+.5-c[1]);if(m>best){best=m;bc=c}}return[best,bc]};
  return(x,y)=>{const[m,c]=inC(x,y);
    if(m<0){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(inC(x+dx,y+dy)[0]>=0)return pal.o;return null}
    const nx=(x+.5-c[0])/c[2],ny=(y+.5-c[1])/c[2];
    const v=(-nx*.6-ny*.8)*.9+(m<1.3?-.28:0)-(y/h)*.5+.25+(hash(x>>1,y>>1,seed)-.5)*.35+(bay(x,y)-.5)*.4;
    return pal.t[v>.66?4:v>.26?3:v>-.15?2:v>-.5?1:0]}}
function makeTree(seed,k=2){const r=rng(seed);
  const cs=[[16,12,9],[9,17,7],[23,17,7],[16,21,8],[11,8,6],[21,9,6]].map(c=>[(c[0]+Math.round(r()*2-1))*k,(c[1]+Math.round(r()*2-1))*k,(c[2]+(r()<.5?0:1))*k]);
  const can=canopy(32*k,30*k,cs,TREE,seed);
  const c=paint(32*k,40*k,(x,y)=>{const cc=y<30*k?can(x,y):null;if(cc&&cc!==TREE.o)return cc;const yy=y/k;
    const x0=(yy>=37?11:yy>=35?12:13)*k,x1=((yy>=37?20:yy>=35?19:18)+1)*k-1;
    if(y>=24*k&&y<39*k&&x>=x0-1&&x<=x1+1){if(x===x0-1||x===x1+1||y>=39*k-1)return BARK.o;const rel=(x-x0)/(x1-x0);let i=rel<.3?2:rel<.75?1:0;if(hash(x>>1,y>>2,seed)<.2)i=Math.max(0,i-1);return BARK.t[i]}
    return cc});c._hd=1;return c}
function makeBush(seed,k=2){const c=paint(18*k,14*k,canopy(18*k,14*k,[[9*k,7*k,6*k],[5*k,9*k,4*k],[13*k,9*k,4*k]],BUSH,seed));c._hd=1;return c}
const DT=['#241e24','#3a3036','#524448'].map(rgb);
function makeDead(seed,k=2){const W2=30*k,H2=42*k,g=Array.from({length:H2},()=>new Array(W2).fill(0)),r=rng(seed);
  const line=(x0,y0,x1,y1,t)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);for(let k=0;k<t;k++){const xx=x+k;if(xx>=0&&xx<W2&&y>=0&&y<H2)g[y][xx]=Math.max(g[y][xx],k===0?3:k===t-1?1:2)}}};
  const j=()=>Math.round(r()*4-2);
  const L=(a,b,c,d,t)=>line(a*k,b*k,c*k,d*k,t*k);L(14,40,15,12,4);L(12,40,18,40,1);L(15,24,5+j(),12+j(),2);L(16,19,26+j(),8+j(),2);L(15,14,10+j(),3,1);L(17,28,25,22+j(),1);L(8,16,3,15,1);L(23,12,27,13,1);L(16,12,19,4,1);
  const out=paint(W2,H2,(x,y)=>{const v=g[y][x];if(v)return DT[v-1];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const yy=y+dy,xx=x+dx;if(yy>=0&&yy<H2&&xx>=0&&xx<W2&&g[yy][xx])return K}return null});out._hd=1;return out}
const RP={k:'#0e0e14',L:'#7a7c88',m:'#55586a',M:'#3c3e4c',D:'#2a2c38',g:'#3e5a3a'};
const ROCK=spr(["....kkkkkk....","..kkLLgmmmkk..",".kLLLmmmmmmMk.",".kLmmmmmmmMMk.","kLmmmmmmmMMMDk","kmmmmmmmMMMDDk","kmmmmmMMMMDDDk","kMmmMMMMDDDDk.",".kDDDDDDDDDk..","..kkkkkkkkk..."],RP,[[5,1,'g'],[6,1,'g'],[8,1,'g']]);
const GRAVE=spr(["..kkkkkk..",".kLLmmmMk.","kLmmmmmMMk","kLmmkmmMMk","kmmkkkmMMk","kLmmkmmMMk","kmmmkmmMDk","kLmmmmmMDk","kmgmmmmDDk","kDDDDDDDDk","kkkkkkkkkk"],RP);
const WD={k:'#0c0806',w:'#4a3020',W:'#2e1e14',L:'#6a4a30',n:'#3a3c48',N:'#555866'};
const FENCE=spr([".kk.............","kwWk............","kwWkkkkkkkkkkkkk","kwWkwwwwwwwwwwww","kwWkWWWWWWWWWWWW","kwWkkkkkkkkkkkkk","kwWk............","kwWkkkkkkkkkkkkk","kwWkwwwwwwwwwwww","kwWkWWWWWWWWWWWW","kwWkkkkkkkkkkkkk","kkkk............"],WD);
const POST=spr([".kk.","kwWk","kwWk","kwWk","kwWk","kwWk","kwWk","kwWk","kwWk","kwWk","kwWk","kkkk"],WD);
const BARREL=spr(["..kkkkkk..",".kLwwwwWk.","kLkkkkkkWk","kwwwwwwwWk","knnnnnnnNk","kwwwwwwwWk","kwwwwwwWWk","knnnnnnnNk","kwwwwwwWWk",".kwwwwWWk.","..kkkkkk.."],WD);
const CRATE=spr(["kkkkkkkkkkkk","kLLLLLLLLLwk","kLwwwwwwwwWk","kLkkkkkkkkWk","kLwwwwwwwwWk","kLwwwwwwwwWk","kLkkkkkkkkWk","kLwwwwwwwwWk","kLwwwwwwwwWk","kwWWWWWWWWWk","kkkkkkkkkkkk"],WD);
const LP={k:'#0c0a10',y:'#2a2830',W:'#fff0c0',O:'#ffc060',n:'#3a3c48',N:'#555866'};
const LAMP=spr(["..kkkk..",".kyyyyk.","kyWOOWyk","kyOOOOyk","kyWOOWyk",".kyyyyk.","..kkkk..","...kk...",...Array(17).fill("...Nk..."),"..kNnk..",".kNnnnk.","kkkkkkkk"],LP);
const MUSH=spr([".kkk.","kcCck","kkkkk",".kSk.",".kkk."],{k:'#0a1414',c:'#3ac8b8',C:'#b8fff4',S:'#a8b0a0'});
const SL={k:'#1a0a2a',G:'#7a3ab0',L:'#d0a0ff',D:'#4a1e78',e:'#ffe070'};
const SLIME=spr(["....kkkk....","..kkGGGGkk..",".kGLLGGGGGk.",".kGLGGGGGGk.","kGGGGGGGGGGk","kGGeGGGGeGGk","kGGkGGGGkGGk","kGGGGGGGGGDk",".kDGGGGGGDk.","..kkkkkkkk.."],SL);
const SLIME_W=whiten(SLIME);
const FLAME=[["..o..","..o..",".oYo.",".YWY.","oYWYo",".oYo."],[".o...","..o..",".oYo.","oYWY.",".YWYo",".oYo."],["...o.","..o..",".oYo.",".YWYo","oYWY.",".oYo."]].map(f=>spr(f,{o:'#c84a1a',Y:'#f0a030',W:'#fff0b0'}));
const BRACKET=spr(["kkkkk",".knk.",".knk.","..k.."],{k:'#0c0a10',n:'#4a4c58'});
const ST=['#3a342c','#6e6a62','#8c867a','#b0a898'].map(rgb),WOOD=['#2a1c12','#4a3220','#6a4a2e'].map(rgb),GLOW=['#f0a040','#ffe090'].map(rgb),GOLD=rgb('#e8c060');
const ROOFS=[['#1e1c22','#2c2a32','#3c3a44','#56545e'],['#2a1814','#3e241c','#523226','#6e4632'],['#1a2224','#26323a','#34444c','#4c606a']].map(a=>a.map(rgb));
const BRK=['#5a5248','#8a8274','#a29a8a','#bab2a0','#d6cebc'].map(rgb),TIM=['#2a1c12','#4a3220'].map(rgb),SHUT=['#4a2e18','#6e4628','#8a5a32'].map(rgb),FLW=['#d8463a','#f08a5a','#3a6a24','#5a8a30'].map(rgb);
function makeHouse(w,roof,seed,k=2){const r=rng(seed),W=w*k,WALL=34*k,half=(W-8*k)/2,rise=Math.round(half*.6),DEP=15*k,H=WALL+rise+DEP+10*k,wallTop=H-WALL,cx=(W-1)/2,apexY=wallTop-rise,M=4*k;
  const gy=x=>wallTop-(1-Math.abs(x-cx)/(half+.5))*rise;
  const DW=11*k,DH=20*k,doorX=Math.round(cx-DW/2+[0,-12*k,12*k][r()*3|0]),doorTop=H-DH,chX=Math.round(cx+half*.42),CW=7*k;
  const WW=9*k,WH=10*k,SW=3*k,wins=[[9*k,H-27*k],[W-18*k,H-27*k],[Math.round(cx)-4*k,H-27*k]].filter(([x])=>x+WW+SW<doorX||x-SW>doorX+DW);
  function brick(x,y){const row=Math.floor(y/4),ly=y%4,off=(row%2)*4,bx=(x+off)%8;if(ly===3||bx===0)return BRK[0];if(ly===0&&bx<6&&bx>0)return BRK[4];const v=hash((x+off)>>3,row,seed);return v<.25?BRK[1]:v<.75?BRK[2]:BRK[3]}
  const chB=Math.round(gy(chX+CW/2))-DEP,chTop=chB-6*k;
  const img=paint(W,H,(x,y)=>{const g=gy(x);
    if(x>=chX&&x<chX+CW&&y>=chTop&&y<chB+7*k){if(x===chX||x===chX+CW-1||y===chTop)return K;if(y<=chTop+k)return BRK[4];const by=y-chTop,bx=x-chX+((by>>2)&1)*3;return by%4===3||bx%6===0?BRK[0]:x<chX+CW/2?BRK[3]:BRK[2]}
    if(y<=g+.5&&y>=g-DEP&&x>=0&&x<W){const t=g-y;if(y<=g-DEP+1||x===0||x===W-1||t<1.2)return K;
      if(Math.abs(x-cx)<1.6)return t%3<1?roof[2]:roof[3];
      const row=Math.floor(t/3),lt=t%3,col=Math.floor((x+(row%2)*3)/5);if(lt<1)return roof[0];
      let i=hash(col,row,seed)<.3?1:2;if(lt>2.1)i=Math.min(3,i+1);if(x>cx)i=Math.max(0,i-1);return roof[i]}
    if(y>g+.5&&x>=M&&x<=W-1-M){if(x===M||x===W-1-M||y===H-1)return K;
      if(y<wallTop){if(y<g+2*k)return TIM[0];const aw=Math.round(cx);
        if(x>=aw-3*k&&x<=aw+3*k&&y>=apexY+5*k&&y<=apexY+11*k){const lx=x-aw,ly=y-apexY-5*k;if(Math.abs(lx)>=3*k-1||ly<=1||ly>=6*k-1)return K;if(Math.abs(lx)<1||Math.abs(ly-3*k)<1)return TIM[0];return lx<0&&ly<3*k?GLOW[1]:GLOW[0]}
        if(Math.abs(x-aw)<1&&y>apexY+11*k)return TIM[1];return brick(x,y)}
      if(y<=wallTop+k)return TIM[y===wallTop?0:1];
      if(y>=H-4*k)return(x+((y-(H-4*k))>>2)*5)%10===0||y===H-4*k?BRK[0]:BRK[1];
      if(x>=doorX&&x<doorX+DW&&y>=doorTop){const dx=x-doorX,dy=y-doorTop,ar=3*k;if(dy<ar&&(dx<ar-dy||dx>DW-1-(ar-dy)))return brick(x,y);
        if(dx===0||dx===DW-1||dy===0||(dy<ar&&(dx===ar-dy||dx===DW-1-(ar-dy))))return K;if(dy===5*k||dy===13*k)return TIM[0];if(Math.abs(dx-(DW-3*k))<1&&Math.abs(dy-10*k)<1)return GOLD;return dx%4===1?TIM[1]:dx<DW/2?SHUT[2]:SHUT[1]}
      for(const[wx,wy]of wins){if(y>=wy&&y<wy+WH+3*k&&x>=wx-SW&&x<wx+WW+SW){const lx=x-wx,ly=y-wy;
        if(ly>=WH){if(lx<-k||lx>WW)break;if(ly<WH+k)return hash(x,y,seed)<.5?FLW[0]:FLW[hash(x,y,seed+1)<.5?1:3];if(ly<WH+2*k)return SHUT[1];return K}
        if(lx<0)return lx===-SW?K:(ly>>1)%2?SHUT[0]:SHUT[2];
        if(lx>=WW)return lx===WW+SW-1?K:(ly>>1)%2?SHUT[0]:SHUT[1];
        if(lx===0||lx===WW-1||ly===0||ly===WH-1)return K;if(lx===WW>>1||ly===WH>>1)return TIM[0];return lx+ly<WW*.6?GLOW[1]:GLOW[0]}}
      return brick(x,y)}
    return null});img._hd=1;
  return{img,w,h:H/k,wins:wins.map(([x,y])=>[(x+WW/2)/k,(y+WH/2)/k])}}
function makeConifer(seed,k=2){const cx=12.5*k;const hwAt=(px,py)=>{const q=py/k-1,t=Math.floor(q/8),l=q-t*8;return(1.5+t*2.1+l*.95)*k};
  const inside=(px,py)=>py>=k&&py<=41*k&&Math.abs(px+.5-cx)<=hwAt(px,py)-(hash(px,py,seed)<.22?1:0);
  const out=paint(26*k,50*k,(x,y)=>{if(inside(x,y)){const l=((y/k-1)%8+8)%8,hw=hwAt(x,y),rel=(x+.5-cx)/hw;const v=-rel*.7-l/8*.55+.4+(bay(x,y)-.5)*.45+(hash(x>>1,y,seed)-.5)*.3;return TREE.t[v>.62?4:v>.25?3:v>-.15?2:v>-.5?1:0]}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(inside(x+dx,y+dy))return TREE.o;
    if(y>=41*k&&y<49*k&&x>=11*k&&x<15*k){if(x===11*k||x===15*k-1||y>=49*k-1)return BARK.o;return x<13*k?BARK.t[2]:BARK.t[1]}return null});out._hd=1;return out}
const BRAZ=spr(["kkkkkkkkkkkk","kNnnnnnnnnNk",".kNnnnnnnNk.","..kkNnnNkk..","...knNNnk...","...kn..nk...","..kn....nk..","..kk....kk.."],{k:'#0c0a10',n:'#3a3c48',N:'#6a6e7c'});
const BANNER=paint(14,48,(x,y)=>{if(y<=2&&x>=0&&x<=3)return y===0||x===0||x===3?K:GOLD;if(x>=1&&x<=2&&y<=47)return x===1?WOOD[2]:WOOD[0];
  if(x>=3&&x<=13&&y>=5&&y<=28-Math.max(0,3-Math.abs(x-8))*0){const bot=26+Math.abs(x-8)*.6;if(y>bot)return null;if(x===13||y===5||y>bot-1)return K;if(y===6)return GOLD;
    const ex=Math.abs(x-8)+Math.abs(y-15);if(ex<=3)return ex===3?[200,196,180]:ex<=1?[240,236,220]:[40,110,60];return x<6?[60,150,80]:x>10?[30,96,52]:[44,124,64]}return null});
const STALL=paint(36,30,(x,y)=>{if(y<=8){if(y===0||x===0||x===35)return K;const sc=y>=7&&((x%6)>(y===7?4:3)||(x%6)<(y===7?1:2));if(sc)return y===8?null:K;if(y===8)return K;const red=Math.floor(x/6)%2===0;return red?(y<3?[216,80,64]:[184,58,50]):(y<3?[248,236,212]:[224,212,186])}
  if((x===2||x===3||x===32||x===33)&&y<=29)return x===2||x===32?WOOD[2]:WOOD[0];
  if(y>=19&&y<=22&&x>=1&&x<=34)return y===19||y===22||x===1||x===34?K:y===20?WOOD[2]:WOOD[1];
  if(y>=14&&y<=18&&x>=5&&x<=30){const c=Math.floor((x-5)/5),lx=(x-5)%5,ly=y-14;const shape=Math.abs(lx-2)+Math.abs(ly-2)*.8<=2.4;if(!shape)return null;const cols=[[200,50,40],[240,150,40],[90,150,50],[200,50,40],[240,200,80]];const b=cols[c%5];return lx<2&&ly<2?b.map(v=>Math.min(255,v+50)):b}
  if(y>=23&&y<=28&&x>=8&&x<=27)return y===23||x===8||x===27||y===28?K:(x+y)%4===0?WOOD[0]:WOOD[1];return null});
const PLANTER=paint(22,10,(x,y)=>{if(y>=5){if(y===9||x===0||x===21||y===5)return K;return x<4?ST[3]:ST[2]}if(y>=1&&x>=1&&x<=20){const v=hash(x,y,7);if(v<.18)return y<3?null:FLW[2];if(v<.45)return[[216,70,58],[240,140,90],[180,110,200],[240,220,120]][(hash(x>>1,y,8)*4)|0];return v<.7?FLW[3]:FLW[2]}return null});
const SHEEP=spr(["....kkkkk.....","..kkWWWWWkkk..",".kWWWwWWWWkffk","kWWwWWWWWWkfek","kWWWWWWwWWkffk","kwWWWWWWWWWkk.",".kwwWWWWWwwk..","..kkkkkkkkk...","..kfk...kfk...","..kkk...kkk..."],{k:'#1a1418',W:'#f4ecdc',w:'#cbbfa8',f:'#2a2220',e:'#f4ecdc'});
function makeArch(){return paint(48,46,(x,y)=>{
  const outer=p=>{const[px,py]=p;return px>=0&&px<48&&py>=0&&py<46&&(py>=22?true:Math.hypot(px+.5-24,py+.5-22)<=23.5)};
  const inner=p=>{const[px,py]=p;return px>=13&&px<35&&py<46&&(py>=24?true:Math.hypot(px+.5-24,py+.5-24)<=11.5)};
  if(!outer([x,y]))return null;
  for(const[dx,dy]of[[1,0],[-1,0],[0,-1]])if(!outer([x+dx,y+dy]))return K;
  if(inner([x,y])){if(!inner([x-1,y])||!inner([x+1,y])||!inner([x,y-1]))return K;if(y<28)return[10,4,18];const t=(y-28)/17,ly=(y-28)%4;const b=Math.round(10+t*34);return ly===0?[b+18,b+14,b+28]:[b,b-4,b+10]}
  const moss=hash(x,y,31)<.06&&y<30;
  if(y<24){const ang=Math.atan2(y+.5-22,x+.5-24),seg=Math.floor((ang+PI)/(PI/9)),rad=Math.hypot(x+.5-24,y+.5-22);
    const a2=Math.atan2(y-.5-22,x+.5-24),s2=Math.floor((a2+PI)/(PI/9));if(seg!==s2&&rad>12)return ST[0];
    if(rad<13.2)return K;if(Math.abs(rad-18)<.6)return ST[0];if(moss)return[50,72,46];return rad<18?(x<24?ST[3]:ST[2]):(x<24?ST[2]:ST[1])}
  const by=y-24,off=(Math.floor(by/4)%2)*3,bx=(x+off)%6;if(by%4===3||bx===0)return ST[0];if(moss)return[50,72,46];if(by%4===0&&bx<4)return ST[3];return x<24?ST[2]:ST[1]})}
function makePillar(seed,hgt){const r=rng(seed),tops=Array.from({length:14},()=>Math.round(r()*5));return paint(14,hgt,(x,y)=>{
  const base=y>=hgt-4,top=tops[x]+2;if(y<top)return null;
  const inside=base?x>=0&&x<14:x>=2&&x<12;if(!inside)return null;
  if(y===top||y===hgt-1||(base?x===0||x===13:x===2||x===11)||(y===hgt-4&&(x<2||x>11)))return K;
  if(base)return x<6?ST[3]:ST[2];if(hash(x,y,seed)<.05)return[50,72,46];
  if(y<top+2)return ST[1];return x===5||x===8?ST[1]:x<5?ST[3]:ST[2]})}
function shadow(w,h){return paint(w,h,(x,y)=>{const dx=(x+.5-w/2)/(w/2),dy=(y+.5-h/2)/(h/2);return dx*dx+dy*dy<=1?[0,0,0,90]:null})}
const SH={tree:shadow(48,12),rock:shadow(32,10),bush:shadow(36,10),p:shadow(22,6),sl:shadow(18,5),dead:shadow(32,8),pil:shadow(32,10),well:shadow(60,12)};
const UPC=new Map();function up2c(c){if(!c||c._hd)return c;let o=UPC.get(c);if(!o){o=cv(c.width*2,c.height*2);const g=o.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,o.width,o.height);UPC.set(c,o)}return o}
const TREES=[makeTree(11),makeTree(27),makeTree(53)],BUSHES=[makeBush(5),makeBush(9),makeBush(14)],DEADS=[makeDead(3),makeDead(8)];
const PILLARS=[makePillar(4,30),makePillar(9,22),makePillar(13,34)],ARCH=makeArch();
const CONIFERS=[makeConifer(3),makeConifer(17),makeConifer(29)];
const HOUSES=[makeHouse(56,ROOFS[0],1),makeHouse(64,ROOFS[1],2),makeHouse(52,ROOFS[2],3),makeHouse(56,ROOFS[1],4),makeHouse(60,ROOFS[0],5)];

/* ================= 地圖 ================= */
/* 村莊橫向放大 1.35 倍、東邊野外壓縮為 0.55 倍：舊座標 x → RX(x) */
let MW=Math.round(RX(1024)*F),MH=704*F;const SPX=RX(240)*F,SPY=352*F;
const ROADS0=[{w:10,p:[[350,262],[440,256],[520,240],[610,268],[700,296],[780,292],[GX,300]]},{w:8,p:[[232,340],[236,420],[226,520],[236,620],[232,720]]},{w:6,p:[[290,176],[320,140],[380,116],[440,108]]}];
const ROADS=ROADS0.map(r=>({w:r.w*F,p:r.p.map(([x,y])=>[RX(x)*F,y*F])}));
const DF=new Float32Array(MW*MH).fill(99);
function buildRoads(){for(const rd of ROADS){const c=rd.p;for(let i=0;i<c.length-1;i++){const p0=c[Math.max(0,i-1)],p1=c[i],p2=c[i+1],p3=c[Math.min(c.length-1,i+2)],n=Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/1.5);
  for(let s=0;s<=n;s++){const t=s/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3),sx=f(0),sy=f(1),R=rd.w+16;
    for(let y=Math.max(0,Math.floor(sy-R));y<=Math.min(MH-1,sy+R);y++)for(let x=Math.max(0,Math.floor(sx-R));x<=Math.min(MW-1,sx+R);x++){const d=Math.hypot(x-sx,y-sy)-rd.w,i2=y*MW+x;if(d<DF[i2])DF[i2]=d}}}}}
const roadD=(x,y)=>(x<0||y<0||x>=MW||y>=MH)?99:DF[(y|0)*MW+(x|0)];
const pondE=(x,y)=>(x=IRX(x/F),y/=F,((x-810)/104)**2+((y-560)/56)**2+(vnoise(x/22,y/22,9)-.5)*.3);
const inPlaza=(x,y)=>{x=IRX(x/F);y/=F;const j=(hash(Math.floor(x/2),Math.floor(y/2),21)-.5)*3,qx=Math.max(120-x,0,x-360),qy=Math.max(184-y,0,y-342);if(qx>j||qy>j)return false;const cx=x<146?146:x>334?334:x,cy=y<210?210:y>316?316:y;return Math.hypot(x-cx,y-cy)<=26+j};
const G=['#3e4622','#535c2a','#6a7434','#8e964a'].map(rgb),D=['#5a4630','#7a6244','#94785a'].map(rgb),PEB=['#b8a888','#3a2c20'].map(rgb);
const WA=['#162a30','#1e3a42','#2a5058'].map(rgb),FOAM=rgb('#8aa8a0'),SAND=['#8a7a58','#6a5c42'].map(rgb);
const CB={m:rgb('#3a342c'),s:['#7a7468','#8a8476','#989282'].map(rgb),hi:rgb('#c4bcaa'),sh:rgb('#5a544a')};
const SC={L:rgb('#a8a456'),D:G[0],M:G[3],W:rgb('#f0ead8'),Y:rgb('#e8c040'),R:rgb('#d84a3a'),B:rgb('#7a9ad8'),P:rgb('#c87ab0'),S:rgb('#3a4a1e')};
const TUFTS=[["L..L",".LL.",".DD."],[".L.","LML","D.D"],["L.L.L","DLDLD"],["..L","LL.","DD."]];
const FLOWER=[".P.","PYP",".P.",".S."];
let ground,shimmer=[];
/* 練功場的地面範圍（世界座標）：<1 在場內 */
function trainE(x,y){const lx=IRX(x/F),ly=y/F,cx=(TF.x0+TF.x1)/2,cy=(TF.y0+TF.y1)/2,dx=Math.abs(lx-cx)/((TF.x1-TF.x0)/2),dy=Math.abs(ly-cy)/((TF.y1-TF.y0)/2);return Math.pow(dx**4+dy**4,.25)}
function buildGround(){
  ground=cv(MW,MH);const g=ground.getContext('2d'),id=g.createImageData(MW,MH),gd=id.data,T=new Uint8Array(MW*MH);
  const put=(x,y,c)=>{const i=(y*MW+x)*4;gd[i]=c[0];gd[i+1]=c[1];gd[i+2]=c[2];gd[i+3]=255};
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const b=bay(x,y);let c,t=0;
    if(inPlaza(x,y)){t=4;const row=Math.floor(y/7),ly=y%7,off=(row%2)*6+((hash(row,0,3)*4)|0),bx=Math.floor((x+off)/12),lx=(x+off)%12;
      if(ly===6||lx===0)c=CB.m;else if(ly===0&&lx<9&&lx>0||lx===1&&ly<4)c=CB.hi;else if(ly===5||lx===11)c=CB.sh;else c=CB.s[(hash(bx,row,8)*3)|0];
      if(hash(x,y,44)<.012)c=G[2]}
    else{const e=pondE(x,y);
      if(e<1){t=2;if(e>.94)c=e>.975?SAND[1]:FOAM;else{const q=e+(b-.5)*.12;c=q<.42?WA[0]:q<.78?WA[1]:WA[2]}}
      else if(e<1.1+(b-.5)*.05){t=3;c=hash(x,y,5)<.15?SAND[1]:SAND[0]}
      else if(trainE(x,y)+(vnoise(x/18,y/18,9)-.5)*.14<1){t=1;const te=trainE(x,y),q=vnoise(x/9,y/9,13)+(b-.5)*.3;c=te>.93?D[0]:q>.66?D[2]:D[1];if(hash(x,y,6)<.01)c=PEB[0];else if(hash(x,y,7)<.008)c=PEB[1]}
      else{const rd=roadD(x,y)-vnoise(x/30,y/30,3)*3;
        if(rd<0){t=1;if(rd>-1.6)c=D[0];else{const q=vnoise(x/7,y/7,4)+(b-.5)*.3;c=q>.68?D[2]:D[1];if(hash(x,y,6)<.014)c=PEB[0];else if(hash(x,y,7)<.012)c=PEB[1]}}
        else{const n=vnoise(x/48,y/48,1)*.7+vnoise(x/14,y/14,2)*.3,grave=Math.hypot(IRX(x/F)-480,y/F-110)<70,east=(IRX(x/F)-560)/300;let q=n+(b-.5)*.14-(grave?.25:0)-Math.max(0,east)*.15;c=q<.36?G[0]:q<.6?G[1]:G[2];if(rd<1.3&&b<.5)c=G[0]}}}
    T[y*MW+x]=t;put(x,y,c)}
  const stamp=(s,x0,y0,map)=>{for(let j=0;j<s.length;j++)for(let i=0;i<s[j].length;i++){let ch=s[j][i];if(ch==='.')continue;if(map&&map[ch])ch=map[ch];const x=x0+i,y=y0+j;if(x<0||y<0||x>=MW||y>=MH||T[y*MW+x]!==0)continue;put(x,y,SC[ch])}};
  for(let ty=0;ty<MH/16;ty++)for(let tx=0;tx<MW/16;tx++){const r=rng(tx*131+ty*7919+3),k=1+(r()*3|0);
    for(let i=0;i<k;i++)stamp(TUFTS[r()*4|0],tx*16+(r()*13|0),ty*16+(r()*13|0));
    if(r()<(vnoise(tx/5,ty/5,11)>.6?.4:.06)){const f=['W','R','B','P','Y'][r()*5|0];stamp(FLOWER,tx*16+1+(r()*12|0),ty*16+1+(r()*11|0),{P:f,Y:f==='Y'?'R':'Y'})}}
  g.putImageData(id,0,0);
  const r=rng(77);while(shimmer.length<320){const x=r()*MW|0,y=r()*MH|0;if(pondE(x,y)<.82)shimmer.push([x,y,r()*6.28,2+(r()*3|0)])}
}

/* ================= 擺放 ================= */
const objs=[],lights=[];const R=rng(2024);
function add(o){objs.push(o);return o}
const putObj=(img,x,y,ox,oy,box,sh,sy,r)=>add({img:up2c(img),x:Math.round(RX(x)*F),y:Math.round(y*F),ox:ox*2,oy:oy*2,box:box?box.map(v=>v*2):null,sh,sy:(sy||-3)*2,r:(r||8)*2});
const addTree=(x,y)=>R()<.45?putObj(CONIFERS[R()*3|0],x,y,-13,-48,[-3,-3,6,3],'dead',-2,9):putObj(TREES[R()*3|0],x,y,-16,-38,[-4,-4,8,4],'tree',-3,11);
const village=(x,y)=>(x<450&&y>70&&y<500)||(x<215&&y>500&&y<670);
function free(x,y,rad){const X=RX(x)*F,Y=y*F;if(((RX(x)-800)/100)**2+((y-168)/80)**2<1||pondE(X,Y)<1.4||roadD(X,Y)<10*F||village(x,y)||Math.hypot(x-480,y-110)<64||Math.hypot(x-GX,y-290)<60)return false;for(const o of objs)if(Math.hypot(o.x-X,o.y-Y)<rad*2+o.r)return false;return true}
function placeAll(){
  const HP=[[168,176,0],[300,176,1],[72,316,2],[150,454,3],[322,454,4]];
  for(const[x,y,i]of HP){const H=HOUSES[i];const o=putObj(H.img,x,y,-(H.w>>1),-H.h+1,[-(H.w>>1)+1,-30,H.w-2,30],null,0,H.w/2);for(const[wx,wy]of H.wins)lights.push({x:x-(H.w>>1)+wx,y:y-H.h+1+wy,r:20,col:'#ffb050',f:4})}
  {const fo=putObj(FOUNT_IMG,240,284,-32,-45,[-29,-10,58,12],null,0,30);fo.fount=true;{const c3=cv(FOUNT_IMG.width*3,FOUNT_IMG.height*3),g3=c3.getContext('2d');g3.imageSmoothingEnabled=false;g3.drawImage(FOUNT_IMG,0,0,c3.width,c3.height);fo.img=c3}fo.ox=-32*3;fo.oy=-45*3+8;fo.box=[-84,-26,168,30];fo.r=90;lights.push({x:240,y:268,r:52,col:'#7ac8ff',f:3})}
  for(const[x,y]of[[136,200],[346,200],[136,346],[346,346],[420,272]]){putObj(LAMP,x,y,-4,-27,[-2,-2,4,2],null,0,4);lights.push({x,y:y-24,r:46,col:'#ffb050',f:1})}
  for(let x=28;x<210;x+=16)putObj(FENCE,x,494,0,-11,[0,-3,16,3],null,0,6);putObj(POST,204,494,0,-11,[0,-3,4,3]);
  for(let x=256;x<430;x+=16)putObj(FENCE,x,494,0,-11,[0,-3,16,3],null,0,6);putObj(POST,432,494,0,-11,[0,-3,4,3]);
  for(const[img,x,y]of[[BARREL,208,184],[CRATE,222,186],[CRATE,216,177],[BARREL,352,182],[BARREL,104,322],[CRATE,190,462],[BARREL,286,462]])putObj(img,x,y,-(img.width>>1),-img.height+1,[-(img.width>>1),-4,img.width,4]);
  {const o=putObj(MAILB,MBX,MBY,-8,-25,[-7,-4,14,4],null,0,8);o.mailbox=1}
  putObj(RANKB,378,292,-14,-29,[-13,-4,26,4],null,0,14);lights.push({x:378,y:270,r:30,col:'#ffd070',f:1});
  {const H=makeHouse(70,ROOFS[1],7);const o=putObj(H.img,240,118,-(H.w>>1),-H.h+1,[-(H.w>>1)+1,-30,H.w-2,30],null,0,H.w/2);for(const[wx,wy]of H.wins)lights.push({x:240-(H.w>>1)+wx,y:118-H.h+1+wy,r:20,col:'#ffb050',f:4});putObj(BANNER,208,122,-1,-47,[0,-2,3,2],null,0,3);putObj(BANNER,270,122,-1,-47,[0,-2,3,2],null,0,3)}
  {const AL=spr(ALTAR_ROWS,ALTAR_PAL);putObj(AL,42,252,-13,-21,[-12,-6,24,6],null,0,14);lights.push({x:42,y:236,r:40,col:'#b060ff',f:1,purple:true})}
  {const H=makeHouse(74,ROOFS[0],8);putObj(H.img,120,588,-(H.w>>1),-H.h+1,[-(H.w>>1)+1,-30,H.w-2,30],null,0,H.w/2);for(const[wx,wy]of H.wins)lights.push({x:120-(H.w>>1)+wx,y:588-H.h+1+wy,r:20,col:'#ffb050',f:4});for(let x=40;x<200;x+=16)putObj(FENCE,x,664,0,-11,[0,-3,16,3],null,0,6);putObj(POST,200,664,0,-11,[0,-3,4,3]);putObj(LAMP,176,596,-4,-27,[-2,-2,4,2],null,0,4);lights.push({x:176,y:572,r:46,col:'#ffb050',f:1})}
  {const o=putObj(PILLARS[2],ARP.x,ARP.y,-7,-PILLARS[2].height+1,[-6,-4,12,4],'pil',-3,9);o.arena=1;lights.push({x:ARP.x,y:ARP.y-40,r:34,col:'#b070ff',f:3,purple:true})}
  putObj(BLESS_IMG,BLESS.x,BLESS.y,-22,-45,[-21,-6,42,6],null,0,22);lights.push({x:BLESS.x,y:BLESS.y-30,r:44,col:'#ffd070',f:1},{x:BLESS.x,y:BLESS.y-14,r:18,col:'#7ad0ff',f:3});
  for(const[x,y]of[[452,90],[472,94],[494,90],[456,124],[478,128],[500,122],[520,104]])putObj(GRAVE,x,y,-5,-10,[-5,-3,10,3],null,0,6);
  putObj(DEADS[0],530,86,-15,-41,[-3,-3,6,3],'dead',-2,8);
  for(const[x,y]of[[440,140],[512,140],[462,72],[534,124]]){putObj(MUSH,x,y,-2,-4,null,null,0,3);lights.push({x,y:y-2,r:14,col:'#40e0d0',f:3})}
  for(const[x,y,i]of[[640,420,0],[676,404,1],[714,430,2],[600,640,1],[930,450,0]])putObj(PILLARS[i],x,y,-7,-PILLARS[i].height+1,[-6,-4,12,4],'pil',-3,9);
  const A=putObj(ARCH,GX,300,-24,-45,[-24,-6,48,6],null,0,26);A.arch=true;
  for(const x of[GX-30,GX+30]){const t=add({torch:true,x:RX(x)*F,y:302*F,ox:-2,oy:-26,r:2,box:null,img:null});lights.push({x,y:286,r:48,col:'#ff8a30',f:1})}
  lights.push({x:GX,y:284,r:30,col:'#8a40ff',f:0,purple:true});
  const edge=(x,y,dead)=>{if(roadD(RX(x)*F,y*F)>20*F){if(dead)putObj(DEADS[R()*2|0],x,y,-15,-41,[-3,-3,6,3],'dead',-2,8);else addTree(x,y)}};
  for(let x=6;x<1024;x+=17){edge(x+R()*6,30+R()*8,x>620&&R()<.4);edge(x+R()*6,702-R()*5,x>620&&R()<.4)}
  for(let y=56;y<692;y+=19){if(y<200||y>300)edge(8+R()*6,y);edge(1016-R()*6,y,R()<.5)}
  const scatter=(n,rad,fn)=>{let k=0,tries=0;while(k<n&&tries++<4000){const x=30+R()*964,y=60+R()*624;if(free(x,y,rad)){fn(x,y);k++}}};
  scatter(30,13,(x,y)=>x>600&&R()<.35?putObj(DEADS[R()*2|0],x,y,-15,-41,[-3,-3,6,3],'dead',-2,8):addTree(x,y));
  scatter(14,6,(x,y)=>putObj(ROCK,x,y,-7,-9,[-6,-5,12,5],'rock'));
  scatter(18,6,(x,y)=>putObj(BUSHES[R()*3|0],x,y,-9,-13,[-6,-4,12,4],'bush'));
  scatter(16,3,(x,y)=>{putObj(MUSH,x,y,-2,-4,null,null,0,3);if(x>560)lights.push({x,y:y-2,r:12,col:'#40e0d0',f:3})});
  putObj(STALL,232,214,-18,-29,[-17,-8,34,8],null,0,18);putObj(BANNER,196,214,-1,-47,[0,-2,3,2],null,0,3);
  for(const[x,y]of[[196,334],[286,334]])putObj(PLANTER,x,y,-11,-9,[-11,-4,22,4],null,0,11);
  for(const[x,y]of[[128,262],[352,330]]){add({brazier:true,x:RX(x)*F,y:y*F,box:[-10,-5,20,5],r:12});lights.push({x,y:y-12,r:56,col:'#ff9a40',f:1})}
  for(const[x,y]of[[24,420],[440,40],[400,40],[120,40]])putObj(CONIFERS[R()*3|0],x,y,-13,-48,[-3,-3,6,3],'dead',-2,9);
  {const H=makeHouse(60,ROOFS[2],11);putObj(H.img,SMITHY.x,SMITHY.y,-(H.w>>1),-H.h+1,[-(H.w>>1)+1,-30,H.w-2,30],null,0,H.w/2);for(const[wx,wy]of H.wins)lights.push({x:SMITHY.x-(H.w>>1)+wx,y:SMITHY.y-H.h+1+wy,r:20,col:'#ffb050',f:4});
   const fg=putObj(FORGE_IMG,SMITHY.x+40,SMITHY.y+8,-13,-22,[-12,-5,24,5],null,0,13);fg.forge=true;lights.push({x:SMITHY.x+40,y:SMITHY.y-4,r:40,col:'#ff7a20',f:1});putObj(SIGN_SMITH,SMITHY.x-32,SMITHY.y+6,-6,-24,[-2,-2,4,2],null,0,4)}
  {const H=makeHouse(58,ROOFS[0],12);putObj(H.img,TAILOR.x,TAILOR.y,-(H.w>>1),-H.h+1,[-(H.w>>1)+1,-30,H.w-2,30],null,0,H.w/2);for(const[wx,wy]of H.wins)lights.push({x:TAILOR.x-(H.w>>1)+wx,y:TAILOR.y-H.h+1+wy,r:20,col:'#ffb050',f:4});
   putObj(MANNEQ,TAILOR.x+36,TAILOR.y+6,-6,-24,[-4,-3,8,3],null,0,6);putObj(SIGN_TAILOR,TAILOR.x-34,TAILOR.y+6,-6,-24,[-2,-2,4,2],null,0,4)}
  putObj(QBOARD,LIPOS.x+18,LIPOS.y-6,-10,-26,[-9,-3,18,3],null,0,10);lights.push({x:LIPOS.x+24,y:LIPOS.y-24,r:30,col:'#ffd070',f:1});
  {/* 英雄練功場：清掉場內的樹和石頭，上下加圍欄（西邊開口對著英雄祝福） */const inF=(x,y)=>x>TF.x0-14&&x<TF.x1+14&&y>TF.y0-30&&y<TF.y1+40;
   for(let i=objs.length-1;i>=0;i--){const o=objs[i];if(!o.npc&&inF(IRX(o.x/F),o.y/F))objs.splice(i,1)}for(let i=lights.length-1;i>=0;i--)if(inF(lights[i].x,lights[i].y))lights.splice(i,1);
   for(let x=TF.x0+18;x<TF.x1-8;x+=16){putObj(FENCE,x,TF.y0-4,0,-11,[0,-3,16,3],null,0,6);putObj(FENCE,x,TF.y1+6,0,-11,[0,-3,16,3],null,0,6)}
   for(const[x,y]of[[TF.x0+14,TF.y0-4],[TF.x0+14,TF.y1+6]])putObj(POST,x,y,0,-11,[0,-3,4,3]);
   putObj(LAMP,TF.x0+6,TF.y0+14,-4,-27,[-2,-2,4,2],null,0,4);putObj(LAMP,TF.x0+6,TF.y1-10,-4,-27,[-2,-2,4,2],null,0,4);lights.push({x:TF.x0+6,y:TF.y0-10,r:46,col:'#ffb050',f:1},{x:TF.x0+6,y:TF.y1-34,r:46,col:'#ffb050',f:1})}
  for(const n of NPCS)n.obj=add({npc:n,x:n.x,y:n.y,box:[-8,-4,16,5],r:12});
  for(const L of lights){L.x=RX(L.x)*F;L.y*=F;L.r*=1.6}
}
const sheep=[];
function solid(x,y,ign){if(scene==='dungeon'){if(DG.solidAt(x,y))return true}else{if(x<4||y<22||x>MW-4||y>MH-2)return true;if(pondE(x,y)<1)return true}for(const o of objs){const b=o.box;if(b&&o!==ign&&x>=o.x+b[0]&&x<o.x+b[0]+b[2]&&y>=o.y+b[1]&&y<o.y+b[1]+b[3])return true}return false}
const blocked=(x,y,hw,hh,ign)=>solid(x-hw,y-hh,ign)||solid(x+hw,y-hh,ign)||solid(x-hw,y,ign)||solid(x+hw,y,ign);

/* ================= 狀態：主角 pl、目前場景、相機等共用變數 ================= */
const cvs=document.getElementById('game'),ctx=cvs.getContext('2d'),wrap=document.getElementById('wrap'),msg=document.getElementById('msg');
const dlg=document.getElementById('dlg'),dn=document.getElementById('dn'),dt=document.getElementById('dt'),ab=document.getElementById('atk');
let S=3,VW=240,VH=150;
/* HD-2D 狀態（31-hd2d.js）：VW0／ox0 是螢幕上實際顯示的寬度與位移；HD 開啟時 2D 畫布左右會多畫一些 */
const HD={on:false,ok:null,gl:null,cv:null,t:.24,Yp:.52,VW0:240,ox0:0};
let CS=3;const fxB=document.getElementById('fxBlur').getContext('2d'),fxL=document.getElementById('fxBloom').getContext('2d');
function fit(){const dpr=window.devicePixelRatio||1,w=wrap.clientWidth,h=wrap.clientHeight,wd=Math.round(w*dpr),hd=Math.round(h*dpr);
  S=Math.max(1,Math.floor(Math.min(wd,hd)/520*4)/4,wd/MW,hd/MH);VW=Math.ceil(wd/S);VH=Math.ceil(hd/S);CS=S/dpr;HD.VW0=VW;HD.ox0=(w-VW*CS)/2;if(HD.on)VW=Math.ceil(VW/hdDp());HD.k=null;cvs.width=VW;cvs.height=VH;cvs.style.width=VW*CS+'px';cvs.style.height=VH*CS+'px';ctx.imageSmoothingEnabled=false;offX=(w-VW*CS)/2;offY=(h-VH*CS)/2;
  for(const[c,k]of[[fxB.canvas,1],[fxL.canvas,2]]){c.width=Math.ceil(VW/k);c.height=Math.ceil(VH/k);c.style.width=cvs.style.width;c.style.height=cvs.style.height}fxB.imageSmoothingEnabled=false}
let offX=0,offY=0;
/* 世界座標 → 畫面上的 px（HD-2D 開啟時經過鏡頭換算） */
function scrXY(wx,wy){let u=(wx-camX)/VW,v=(wy-camY)/VH;if(!HD.on)return[u*VW*CS+offX,v*VH*CS+offY];[u,v]=hdFwd(u,v);return[u*HD.VW0*CS+HD.ox0,v*VH*CS+offY]}
const ro=new ResizeObserver(fit);ro.observe(wrap);
const ATK=.26,BASE={down:PI/2,up:-PI/2,right:0,left:PI},PIV={down:[-7,-19],up:[7,-19],right:[1,-19],left:[-1,-19]};
const pl={x:SPX,y:SPY,dir:'down',walk:0,moving:false,atk:0,hp:100,max:100,ghost:100,mp:40,maxMp:40,lv:1,exp:0,inv:0,calm:0,kx:0,ky:0,hits:null};
const slimes=[],parts=[],flies=[];let shake=0,time=0,camX=0,camY=0,near=null,talk=null,archMsg=0;
function spawnSlime(){const r=Math.random;for(let i=0;i<300;i++){const x=RX(560+r()*404)*F,y=(70+r()*594)*F;if(Math.hypot(x-pl.x,y-pl.y)>260&&!blocked(x,y,8,4)&&pondE(x,y)>1.3&&((x/F-800)/100)**2+((y/F-168)/80)**2>=1){const P=typeof totalCleared==='function'?totalCleared():0,hp=Math.round(30*(1+.5*P));slimes.push({x,y,hp,max:hp,ghost:hp,dmg:Math.round(18*(1+.25*P)),exp:Math.round(12*(1+.5*P)),z:0,hop:0,timer:r()*1.5,vx:0,vy:0,kx:0,ky:0,hurt:0});return}}}
const PART_MAX=450,FX_MAX=90,POP_MAX=45;
function burst(x,y,cols,n,sp){if(parts.length>PART_MAX*.6)n=Math.ceil(n*(parts.length>PART_MAX*.85?.25:.5));for(let i=0;i<n;i++){const a=Math.random()*PI*2,v=sp*(.4+Math.random());parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.35+Math.random()*.35,col:cols[i%cols.length]})}}
for(let i=0;i<50;i++)flies.push({x:RX(560+Math.random()*440)*F,y:(60+Math.random()*620)*F,ph:Math.random()*9});

/* ================= 輸入：鍵盤、滑鼠、觸控搖桿與按鈕 ================= */
const K2={};let actQ=false;const pad={x:0,y:0};
const KM={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
const KM2={w:'up',a:'left',s:'down',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'},KC={87:'up',65:'left',83:'down',68:'right',38:'up',37:'left',40:'down',39:'right'};
const dirOf=e=>KM[e.code]||KM2[(e.key||'').toLowerCase()]||KC[e.keyCode];
const codeOf=e=>{if(e.code&&e.code!=='Unidentified')return e.code;const k=(e.key||'').toLowerCase();return({j:'KeyJ',k:'KeyK',l:'KeyL',c:'KeyC',p:'KeyP',' ':'Space',enter:'Enter',escape:'Escape'})[k]||({74:'KeyJ',75:'KeyK',76:'KeyL',67:'KeyC',80:'KeyP',32:'Space',13:'Enter',27:'Escape'})[e.keyCode]||''};
addEventListener('keydown',e=>{if(netBlk()||menuOpen)return;const dd=dirOf(e),cc=codeOf(e);if(dd){K2[dd]=true;e.preventDefault()}if(cc==='KeyJ'||cc==='Space'||cc==='Enter'){if(!e.repeat)actQ=true;e.preventDefault()}});
addEventListener('keyup',e=>{const dd=dirOf(e);if(dd)K2[dd]=false});addEventListener('blur',()=>{for(const d in K2)K2[d]=false;showFocusHint()});addEventListener('focus',showFocusHint);
const joy=document.getElementById('joy'),knob=joy.querySelector('i');let joyId=null,jx=0,jy=0;
function showFocusHint(){document.getElementById('fhint').hidden=document.hasFocus()}
wrap.addEventListener('pointerdown',()=>{try{wrap.focus({preventScroll:true})}catch(_){}setTimeout(showFocusHint,0)},true);
let mouseAim=null;function aimAt(e){const r=(HD.on&&HD.cv?HD.cv:cvs).getBoundingClientRect();let u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;if(HD.on)[u,v]=hdInv(u,v);mouseAim={x:camX+u*VW,y:camY+v*VH+14,t:time}}
wrap.addEventListener('contextmenu',e=>{if(!e.target.closest('#menu,#imp'))e.preventDefault()});
wrap.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&mouseAim)aimAt(e)});
wrap.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===2)releaseCharge(0)});
wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button,#dlg,.top,#imp,#menu,#chat'))return;if(e.pointerType==='mouse'){if(menuOpen||talk)return;aimAt(e);if(e.button===0){actQ=true;actMouse=true}else if(e.button===2){startCharge(0);if(charge)charge.viaM=true}e.preventDefault();return}if(SET.joy==='left'){const r0=wrap.getBoundingClientRect();if(e.clientX-r0.left>r0.width/2)return}if(joyId!==null||(e.pointerType==='mouse'&&e.button!==0))return;
  {const ce=document.getElementById('chat');if(ce&&e.pointerType!=='mouse'&&e.clientY>ce.getBoundingClientRect().top)return}joyId=e.pointerId;jx=e.clientX;jy=e.clientY;const r=wrap.getBoundingClientRect();joy.style.left=(jx-r.left)+'px';joy.style.top=(jy-r.top)+'px';knob.style.transform='';joy.hidden=false;try{wrap.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
wrap.addEventListener('pointermove',e=>{if(e.pointerId!==joyId)return;let dx=e.clientX-jx,dy=e.clientY-jy;const l=Math.hypot(dx,dy),RR=46;if(l>RR){dx*=RR/l;dy*=RR/l}
  knob.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';if(l<8){pad.x=pad.y=0}else{const m=Math.min(1,l/RR);pad.x=dx/Math.hypot(dx,dy)*Math.max(.55,m);pad.y=dy/Math.hypot(dx,dy)*Math.max(.55,m)}});
const endJoy=e=>{if(e.pointerId!==joyId)return;joyId=null;pad.x=pad.y=0;joy.hidden=true};
wrap.addEventListener('pointerup',endJoy);wrap.addEventListener('pointercancel',endJoy);
ab.addEventListener('pointerdown',e=>{actQ=true;e.preventDefault()});
dlg.addEventListener('pointerdown',e=>{actQ=true;e.preventDefault()});

/* ================= 對話 ================= */
const FACE_SRC={"traveler": {"通常": ASSET.i93e99eda87, "微笑": ASSET.i373af2d63d, "大笑": ASSET.i30a08d9c03, "驚訝": ASSET.i554bf7b2fd, "生氣": ASSET.i8a85f22be1, "擔心": ASSET.i26c6a7d665, "思考": ASSET.i3fa47758e2, "開心": ASSET.i08e5acb69e},"chef": {"通常": ASSET.i54f13afc69, "微笑": ASSET.ic3592ed5a4, "大笑": ASSET.i8459a76577, "驚訝": ASSET.i346ac91e8c, "困惑": ASSET.i594f0030e5, "擔心": ASSET.ia28c8f5ded, "開心": ASSET.i3759cc9ab7},"guard": {"通常": ASSET.i2e3ea44a00, "興奮": ASSET.i396b927bfc, "開心": ASSET.id78f62707f, "大笑": ASSET.i34549a4c00, "滿足": ASSET.i5a4f21feca, "生氣": ASSET.i2a67602e4e, "嚴肅": ASSET.i0a66325365, "驚訝": ASSET.ie422216ccd, "困惑": ASSET.i02b0ae46f6, "思考": ASSET.id2e7e7e0e0, "微笑": ASSET.ie09fa5e6e7},"elder": {"通常": ASSET.i000b5cdd53, "開心": ASSET.i0126be2f67, "驚訝": ASSET.ic627f71d97, "思考": ASSET.id0e55a21ba, "閉眼": ASSET.i522c82c33c, "擔心": ASSET.ia310ba2018}, "merchant": {"通常": ASSET.i945b42da45, "大笑": ASSET.i4c8306c09d, "開心": ASSET.ifee00236c5, "滿足": ASSET.iac1b8b5dcb, "興奮": ASSET.i562a4dc574, "微笑": ASSET.i40d28d23a5, "安心": ASSET.i857a0a0cca, "驚訝": ASSET.ifdff820fe6, "思考": ASSET.i501921703b, "閉眼": ASSET.i1c1b631faf, "困惑": ASSET.ie22f2e3e89}, "man": {"通常": ASSET.ie4d46ddcf1, "微笑": ASSET.i64dd604e32, "驚訝": ASSET.id176eca0c5, "開心": ASSET.i4d0cbf62f2, "思考": ASSET.i6c9c9cabf9, "困惑": ASSET.i3be438526a, "閉眼": ASSET.ie2a3ed291b, "驚慌": ASSET.i5de73fe1e6}, "woman": {"通常": ASSET.ic71436a394, "微笑": ASSET.if1f0e09f1f, "驚訝": ASSET.i20c9393038, "開心": ASSET.i22eaaba8bd, "思考": ASSET.ide8e054ecd, "困惑": ASSET.iccf76dfa98, "閉眼": ASSET.i5e0ab00b65, "驚慌": ASSET.ic96e3325a8}, "granny": {"通常": ASSET.i05475f1b59}, "grandpa": {"通常": ASSET.i8f2435c6b4}, "boy": {"通常": ASSET.i378b9f9d53}, "girl": {"通常": ASSET.i8fef6dc479}},FACE_IMG={};for(const[id,m]of Object.entries(FACE_SRC)){FACE_IMG[id]={};for(const[e,u]of Object.entries(m)){const im=new Image();im.src=u;FACE_IMG[id][e]=im}}
const FALLBACK={微笑:['開心','通常'],開心:['微笑','通常'],驚訝:['驚慌','通常'],驚慌:['驚訝','擔心','通常'],擔心:['困惑','驚慌','思考','通常'],困惑:['思考','擔心','通常'],思考:['困惑','通常'],閉眼:['思考','通常'],生氣:['困惑','通常']};
const parseLine=L=>{const m=/^\[(.+?)\]([\s\S]*)$/.exec(L);return m?[m[1],m[2]]:['通常',L]};
function setDlgFace(n,ex){const c=document.getElementById('dface'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,56,56);const set=FACE_IMG[n.id];
  if(set){for(const e of[ex,...(FALLBACK[ex]||[]),'通常',Object.keys(set)[0]]){const im=set[e];if(im&&im.complete&&im.naturalWidth){g.drawImage(im,0,0,56,56);return}}}
  const C=n.custom,im=C?C.dirs.down[C.idle]:n.img;if(!im)return;const sw=Math.min(im.width,Math.round(im.height*.48));g.fillStyle='#1e243a';g.fillRect(0,0,56,56);g.drawImage(im,(im.width-sw)>>1,0,sw,sw,0,0,56,56)}
function showLine(){const[ex,txt]=parseLine(talk.lines[talk.i]);talk.txt=txt.replace(/阿祥/g,PNAME);setDlgFace(talk.n,ex)}
function openTalk(n){sfx('talk');document.getElementById('keys').style.opacity=0;let L=n.lines;if(cleared[1]&&n.after&&!n.afterSeen){L=n.after;n.afterSeen=1}else{const sets=[n.lines,...(n.more||[])];L=sets[(n.ti2||0)%sets.length];n.ti2=(n.ti2||0)+1}talk={n,i:0,c:0,lines:L};dn.textContent=n.name;dt.textContent='';dlg.hidden=false;showLine()}
function stepTalk(){sfx('talk');const L=talk.txt;if(talk.c<L.length){talk.c=L.length;dt.textContent=L;return}talk.i++;talk.c=0;if(talk.i>=talk.lines.length){const wasT=talk.n.id==='traveler',wasM=talk.n.id==='merchant',wasE=talk.n.id==='elder';if(wasE)setTimeout(()=>{chiefMsg='';openMenu('chief')},60);talk=null;dlg.hidden=true;if(wasT)setTimeout(()=>openMenu('achv'),60);if(wasM)setTimeout(()=>openMenu('shop'),60);return}dt.textContent='';showLine()}

/* ================= 更新：每一格（frame）的遊戲邏輯，移動、攻擊、魔物、掉落等 ================= */
function updateNPCs(dtm){for(const n of NPCS){n.blinkT-=dtm;if(n.blinkT<0)n.blinkT=2.5+Math.random()*3;const dx0=pl.x-n.x,dy0=pl.y-n.y,dpl=Math.hypot(dx0,dy0),engaged=(talk&&talk.n===n)||dpl<46;
  if(engaged){n.moving=false;n.walk=0;if(dpl>1)n.dir=Math.abs(dx0)>Math.abs(dy0)?(dx0>0?'right':'left'):(dy0>0?'down':'up');continue}
  if(n.route.length<2||n.wait>0){n.wait-=dtm;n.moving=false;n.walk=0;n.lookT-=dtm;if(n.lookT<0){n.lookT=1.4+Math.random()*2.6;const opts=['down','down','left','right','up'].filter(d=>d!==n.dir);n.dir=opts[Math.random()*opts.length|0]}continue}
  const[tx,ty]=n.route[(n.ti+1)%n.route.length],dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy);
  if(d<1){n.ti=(n.ti+1)%n.route.length;n.wait=1.5+Math.random()*2.5;n.moving=false;continue}
  const st=Math.min((n.spd||30)*dtm,d),mx=dx/d*st,my=dy/d*st;
  if(blocked(n.x+mx,n.y+my,8,3,n.obj)){n.ti=(n.ti+1)%n.route.length;n.wait=.6;continue}
  n.x+=mx;n.y+=my;n.obj.x=n.x;n.obj.y=n.y;n.moving=true;n.walk+=dtm;n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}}
/* 等級上限 300（v15.2）：299→300 的經驗需求 ×20，300 等之後不再累積經驗 */
const MAX_LV=300,needBase=lv=>Math.round(40+lv*25+lv*lv*6),need=lv=>lv>=MAX_LV?Infinity:needBase(lv)*(lv===MAX_LV-1?20:1);
function gainExp(v){v=Math.round(v*EVM('exp')*(1+petP('exp')));STA.expGain=(STA.expGain||0)+v;if(MOD&&MOD.exp)v=Math.round(v*MOD.exp);if(AF('exp'))v=Math.round(v*(1+.3*AF('exp')));for(const a of allies)allyGain(a,v);pl.exp+=v;if(pl.lv>=MAX_LV)pl.exp=0;pop(pl.x,pl.y-62,'EXP +'+v,'#f4d878');while(pl.exp>=need(pl.lv)){pl.exp-=need(pl.lv);pl.lv++;pl.pts+=3;if(pl.lv>=MAX_LV)pl.exp=0;recalc(true);sfx('level');if(pl.lv===5){updateSkillBtns();setTimeout(()=>say('學會了技能「彈鼻屎」！'+(matchMedia('(pointer:coarse)').matches?'按右下技能鈕蓄力':'按住右鍵或 K 蓄力')),2600)}say('升級！Lv '+pl.lv+'　獲得 3 點屬性點，到「角色」分配');burst(pl.x,pl.y-30,['#ffd27a','#ffffff','#f0a030'],26,100)}}
const HB={};for(const c of['hp','mp','xp']){const el=document.getElementById('s'+c);HB[c]={el,v:el.querySelector('strong'),m:el.querySelector('small'),pc:el.querySelector('.pc'),fl:el.querySelector('.fl'),gh:el.querySelector('.gh'),last:''}}
const lvEl=document.getElementById('lv');let lastLv=0;
function setBar(k,v,m,g){const b=HB[k],f=Math.max(0,Math.min(1,v/m)),gv=g===undefined?v:g,key=Math.round(v)+'/'+m+'/'+Math.round(gv*2);if(key===b.last)return;b.last=key;
  b.fl.style.width=(f*100).toFixed(1)+'%';b.gh.style.width=(Math.min(1,gv/m)*100).toFixed(1)+'%';b.v.textContent=Math.round(v);b.m.textContent='/ '+m;b.pc.textContent=Math.floor(f*100)+'%';
  if(k==='hp')b.el.className='stat'+(f<=.25?' low':f<=.5?' mid':'')}
function updateHud(){updateInfo();setBar('hp',pl.hp,pl.max,pl.ghost);setBar('mp',pl.mp,pl.maxMp);if(pl.lv>=MAX_LV){setBar('xp',1,1);const x=document.querySelector('#sxp strong');if(x)x.textContent='MAX';const sm=document.querySelector('#sxp small');if(sm)sm.textContent='滿等'}else setBar('xp',pl.exp,need(pl.lv));if(lastLv!==pl.lv){lastLv=pl.lv;lvEl.textContent='Lv '+pl.lv}}
const ANI={},critters=[],DEFAULT_NPC={};
function aniSheet(img){const w=img.width/4,h=img.height/4,d={};['down','left','right','up'].forEach((dir,r)=>{d[dir]=[0,1,2,3].map(c=>{const o=cv(w,h);o.getContext('2d').drawImage(img,c*w,r*h,w,h,0,0,w,h);return o})});return{d}}
function toCanvas(img){const c=cv(img.width,img.height);c.getContext('2d').drawImage(img,0,0);return c}
function addCritter(img,n,R,spd,o){R=[RX(R[0])*F,R[1]*F,RX(R[2])*F,R[3]*F];spd*=1.3;for(let i=0;i<n;i++){let x,y,t=0;do{x=R[0]+Math.random()*(R[2]-R[0]);y=R[1]+Math.random()*(R[3]-R[1])}while((blocked(x,y,5,3)||pondE(x,y)<1.15)&&++t<60);
  const c=Object.assign({img,x,y,R,spd,vx:0,vy:0,t:Math.random()*3,walk:false,face:Math.random()<.5?-1:1,walkT:0},o||{});c.obj=add({critter:c,x,y,box:null,r:4});critters.push(c)}}
function placeCritters(){if(!ANI.dog)return;
  addCritter(ANI.dog,1,[150,200,340,330],34);addCritter(ANI.cat,2,[60,180,420,470],14);
  addCritter(ANI.chickena,3,[40,340,135,430],12);addCritter(ANI.chickenb,3,[40,340,135,430],10,{hop:1});
  addCritter(ANI.sheepa,3,[42,514,204,658],8);addCritter(ANI.sheepb,2,[42,514,204,658],8);
  addCritter(ANI.ducka,2,[700,470,925,650],9);addCritter(ANI.duckb,3,[700,470,925,650],9);
  addCritter(ANI.rabbit,3,[480,60,1000,680],28,{shy:1});addCritter(ANI.squirrel,2,[480,60,1000,400],32,{shy:1});
  addCritter(ANI.deera,1,[600,380,1000,680],16,{shy:1});addCritter(ANI.deerb,1,[600,380,1000,680],16,{shy:1});
  addCritter(ANI.foxa,1,[560,60,1000,300],24,{shy:1});addCritter(ANI.boara,1,[560,560,1000,690],14);addCritter(ANI.boarb,1,[560,560,1000,690],14);
  addCritter(ANI.birda,2,[450,60,1000,680],22,{hop:1,shy:1});addCritter(ANI.birdb,2,[40,60,440,500],22,{hop:1,shy:1})}
function updateCritters(dt){for(const c of critters){c.t-=dt;if(c.t<0){c.walk=Math.random()<.55;c.t=c.walk?1+Math.random()*2.5:1.5+Math.random()*3.5;const a=Math.random()*PI*2;c.vx=Math.cos(a)*c.spd;c.vy=Math.sin(a)*c.spd*.7}
  if(c.shy&&Math.hypot(pl.x-c.x,pl.y-c.y)<64){const a=Math.atan2(c.y-pl.y,c.x-pl.x);c.vx=Math.cos(a)*c.spd*1.7;c.vy=Math.sin(a)*c.spd*1.2;c.walk=true;c.t=Math.max(c.t,.5)}
  if(c.walk){const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt,R=c.R;if(nx>R[0]&&nx<R[2]&&ny>R[1]&&ny<R[3]&&!blocked(nx,ny,5,3)){c.x=nx;c.y=ny;c.walkT+=dt}else c.t=0;if(Math.abs(c.vx)>.5)c.face=c.vx<0?-1:1}
  c.obj.x=c.x;c.obj.y=c.y}}
function drawCritter(c){const X=Math.round(c.x)-camX,Y=Math.round(c.y)-camY;let img,flip=false,bob=0;const k=Math.floor(c.walkT*8);
  if(c.img.d){if(c.walk){c.dir=Math.abs(c.vx)>=Math.abs(c.vy)?(c.vx<0?'left':'right'):(c.vy<0?'up':'down')}img=c.img.d[c.dir||'down'][c.walk?k%4:0]}
  else if(c.img.side){if(c.walk&&Math.abs(c.vy)>Math.abs(c.vx)*1.2){img=c.vy>0?c.img.down:c.img.up;bob=k%2}else{img=c.walk?c.img.side[k%3]:c.img.side[1];flip=c.face>0}}
  else{img=c.img;flip=c.face>0;if(c.walk)bob=c.hop?(k%2)*2:k%2}
  ctx.drawImage(SH.sl,X-9,Y-3);const y0=Y-img.height+1-bob;if(flip){ctx.save();ctx.translate(X+(img.width>>1),y0);ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,X-(img.width>>1),y0)}
function updateSheep(dtm){for(const sh of sheep){sh.t-=dtm;if(sh.t<0){sh.walk=Math.random()<.5;sh.t=1.5+Math.random()*3;const a=Math.random()*PI*2;sh.vx=Math.cos(a)*9;sh.vy=Math.sin(a)*6;if(sh.vx)sh.dir=sh.vx<0?-1:1}
  if(sh.walk){const nx=sh.x+sh.vx*dtm,ny=sh.y+sh.vy*dtm;if(nx>40&&nx<205&&ny>512&&ny<660&&!blocked(nx,ny,4,2)){sh.x=nx;sh.y=ny}else sh.t=0}sh.obj.x=sh.x;sh.obj.y=sh.y}}
function update(dtm){
  time+=dtm;const fr=Math.pow(.002,dtm);updateClock(dtm);sgUpdate(dtm);wxUpdate(dtm);updateCoins(dtm);updateMats(dtm);if(Math.floor(time*2)!==Math.floor((time-dtm)*2))checkAch();if(scene==='village'){updateNPCs(dtm);updateSheep(dtm);updateCritters(dtm);if(WBE)updateHazards(dtm)}else updateHazards(dtm);
  if(talk){if(actQ)stepTalk();else if(talk){const L=talk.txt;if(talk.c<L.length){talk.c=Math.min(L.length,talk.c+dtm*28);dt.textContent=L.slice(0,Math.floor(talk.c))}}actQ=false;pl.moving=false;return}
  if(pl.blind>0)pl.blind-=dtm;autoUpdate(dtm);let ix=(K2.right?1:0)-(K2.left?1:0)+pad.x+AUTO.ix,iy=(K2.down?1:0)-(K2.up?1:0)+pad.y+AUTO.iy;if(pl.stun>0){pl.stun-=dtm;ix=iy=0;actQ=false;if(charge)charge=null;if(Math.random()<dtm*8)parts.push({x:pl.x+(Math.random()-.5)*16,y:pl.y-52,vx:0,vy:-10,life:.4,col:'#ffe040'})}const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
  pl.moving=l>.15;
  if(pl.moving&&pl.atk<=0)pl.dir=Math.abs(ix)>Math.abs(iy)?(ix>0?'right':'left'):(iy>0?'down':'up');
  const sp=pl.spd*(1+petP('spd'))*(1+.12*AF('spd'))*(TB.agi>0?1+(TB.agiP||.25):1)*(pl.atk>0?.25:charge?.55:1)*(pl.slow>0?.5:1),nx=pl.x+(pl.moving?ix*sp:0)*dtm+pl.kx*dtm,ny=pl.y+(pl.moving?iy*sp:0)*dtm+pl.ky*dtm;
  pl.cd=Math.max(0,pl.cd-dtm);updateNose(dtm);updateAllies(dtm);sepAllies(dtm);if(pl.spin>0)pl.spin-=dtm;if(pl.dash>0){pl.dash-=dtm;const b=BASE[pl.dir],dx=Math.cos(b)*420*dtm,dy=Math.sin(b)*420*dtm;if(!blocked(pl.x+dx,pl.y,8,4))pl.x+=dx;if(!blocked(pl.x,pl.y+dy,8,4))pl.y+=dy;if(Math.random()<.6)parts.push({x:pl.x+(Math.random()-.5)*14,y:pl.y-Math.random()*40,vx:-Math.cos(b)*40,vy:-10,life:.3,col:'#cfe6ff'})}
  const stuck=blocked(pl.x,pl.y,8,4);if(stuck||!blocked(nx,pl.y,8,4))pl.x=nx;if(stuck||!blocked(pl.x,ny,8,4))pl.y=ny;pl.kx*=fr;pl.ky*=fr;
  pl.walk=pl.moving?pl.walk+dtm:0;pl.inv=Math.max(0,pl.inv-dtm);pl.calm+=dtm;pl.mp=Math.min(pl.maxMp,pl.mp+dtm*(scene==='village'&&pl.x<RX(450)*F?4:.2)*(1+AF('mpreg')));for(const k in pl.cds)pl.cds[k]=Math.max(0,pl.cds[k]-dtm*(1+.25*AF('cdr'))*(1+riftB('cd')));updCdBtns();if(pl.calm>3&&pl.hp<pl.max)pl.hp=Math.min(pl.max,pl.hp+dtm*(scene==='village'&&pl.x<RX(450)*F?16:2));pl.ghost=pl.ghost>pl.hp?Math.max(pl.hp,pl.ghost-dtm*40):pl.hp;for(const s of slimes)s.ghost=s.ghost>s.hp?Math.max(s.hp,s.ghost-dtm*25):s.hp;
  near=null;let best=40;sceneInteract();if(scene==='village')for(const n of NPCS){const d=Math.hypot(n.x-pl.x,n.y-pl.y);if(d<best){best=d;near=n}}
  ab.textContent=near?'談':nearAct?nearAct.l:'攻';ab.classList.toggle('talk',!!(near||nearAct));
  if(SET.autoAtk&&!AUTO.hold&&(scene==='dungeon'||WBE||(scene==='village'&&siegeLive()))&&!actQ&&!menuOpen&&pl.atk<=0&&!charge&&!nearAct&&time>=(pl.autoT||0)&&nearestFoe(ATK_RANGE)){actQ=true;actMouse=false;pl.autoT=time+.333/(1+.25*AF('aspd'))}
  if(actQ&&pl.atk<=0&&!charge){if(near){openTalk(near);actQ=false;return}if(doInteract()){actQ=false;return}pl.atk=ATK/(1+.25*AF('aspd'));pl.atkD=pl.atk;pl.shot=0;const viaM=actMouse;actMouse=false;const T0=viaM?pickTargetR(ATK_RANGE):nearestFoe(ATK_RANGE);if(!T0&&viaM&&mouseAim&&time-mouseAim.t<4){const dx=mouseAim.x-pl.x,dy=mouseAim.y-pl.y;pl.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}if(T0)pl.dir=Math.abs(T0.x-pl.x)>Math.abs(T0.y-pl.y)?(T0.x>pl.x?'right':'left'):(T0.y>pl.y?'down':'up');pl.shotT=T0;engage(null)}actQ=false;
  if(pl.atk>0){pl.atk-=dtm;const p=1-Math.max(0,pl.atk)/(pl.atkD||ATK);if(p>.3&&!pl.shot){pl.shot=1;fireShot(pl.shotT)}}
  updateShots(dtm);mobGuard(dtm);
  for(const s of slimes){if(s.hp<=0)continue;if(s.kind!=='boss'){if(s.wet>0&&s._ox!==undefined){s.x=s._ox+(s.x-s._ox)*.45;s.y=s._oy+(s.y-s._oy)*.45}else if(weather==='snow'&&s._ox!==undefined){s.x=s._ox+(s.x-s._ox)*.8;s.y=s._oy+(s.y-s._oy)*.8}s._ox=s.x;s._oy=s.y}if(s.burn>0){s.burn-=dtm;s.bacc+=dtm;if(Math.random()<dtm*10)parts.push({x:s.x+(Math.random()-.5)*14,y:s.y-10-Math.random()*10,vx:0,vy:-40,life:.4,col:Math.random()<.5?'#ff6a20':'#ffd040'});if(s.bacc>=1){s.bacc=0;const bd=Math.max(2,Math.round((s.burnA?s.burnA.atk:8)*.45));s.hp-=bd;s.hurt=.1;pop(s.x,s.y-26,bd,'#ff9a40');if(s.hp<=0){killSlime(s);continue}}}if(s.wet>0){s.wet-=dtm;if(Math.random()<dtm*8)parts.push({x:s.x+(Math.random()-.5)*14,y:s.y-14,vx:0,vy:30,life:.4,col:'#7ad0ff'})}if(s.dumb>0){s.dumb-=dtm;if(s.kind!=='boss'){dumbWander(s,dtm);continue}}if(s.kind&&s.kind!=='slime'&&s.kind!=='gslime'){updateMob(s,dtm);continue}s.hurt=Math.max(0,s.hurt-dtm);s.timer-=dtm;let mx=s.kx,my=s.ky;
    if(s.stun>0){s.stun-=dtm;s.z=0;s.hop=0}else if(s.hop>0){s.hop-=dtm;s.z=Math.sin(PI*(1-s.hop/.45))*9;mx+=s.vx;my+=s.vy}
    else{s.z=0;if(s.timer<=0){const dx=pl.x-s.x,dy=pl.y-s.y,d=Math.hypot(dx,dy),a=d<150?Math.atan2(dy,dx)+(Math.random()-.5)*.6:Math.random()*PI*2;s.vx=Math.cos(a)*46;s.vy=Math.sin(a)*46;s.hop=.45;s.timer=.95+Math.random()*.9}}
    const ex=s.x+mx*dtm,ey=s.y+my*dtm;if(!blocked(ex,s.y,8,3)&&(scene!=='village'||ex>RX(540)*F))s.x=ex;if(!blocked(s.x,ey,8,3))s.y=ey;s.kx*=fr;s.ky*=fr;
    if(pl.inv<=0&&s.z<3&&!(s.stun>0)&&Math.hypot(pl.x-s.x,pl.y-s.y)<18){engage(s);const dm=Math.round(Math.max(3,(s.dmg||18)*dmM(pl)-pl.defP));pl.hp=Math.max(0,pl.hp-dm);pop(pl.x,pl.y-54,dm,'#ff9a8a');sfx('hurt');pl.calm=0;pl.inv=1.1;const a=Math.atan2(pl.y-s.y,pl.x-s.x);pl.kx=Math.cos(a)*160;pl.ky=Math.sin(a)*160;shake=.2;burst(pl.x,pl.y-14,['#ff8080','#ffffff'],6,50);
      if(pl.hp<=0){pl.hp=pl.ghost=pl.max;pl.x=SPX;pl.y=SPY;trail.length=0;for(const a of allies){a.x=SPX-20;a.y=SPY+14;a.combat=0;a.ko=0;a.hp=a.max}pl.kx=pl.ky=0;say('倒下了……醒來時回到村子廣場')}}}
  for(let i=slimes.length-1;i>=0;i--)if(slimes[i].hp<=0)slimes.splice(i,1);
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.life-=dtm;q.x+=q.vx*dtm;q.y+=q.vy*dtm;q.vy+=120*dtm;q.vx*=.95;if(q.life<=0)parts.splice(i,1)}
  shake=Math.max(0,shake-dtm);
}
function swing(dir,p){const e=1-(1-p)*(1-p),a0=dir==='left'?1.25:-1.25;return[a0,a0-2*a0*e]}

/* ================= 繪製：場景、角色、特效、光影與 HUD ================= */
function dot(g,x,y,c,a){g.globalAlpha=a===undefined?1:a;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),1,1)}
function drawSword(g,cx,cy,dir,p,noBlade){const base=BASE[dir],[sa,ca]=swing(dir,p),a=base+ca,co=Math.cos(a),si=Math.sin(a);
  if(p<.85){const step=.05*Math.sign(ca-sa);for(let t=sa;step>0?t<ca:t>ca;t+=step){const k=Math.abs(ca-t)/1.4;if(k>1)continue;for(let r=20;r<=31;r++)dot(g,cx+Math.cos(base+t)*r,cy+Math.sin(base+t)*r,r>27?'#a8d8ff':'#ffffff',(1-k)*(r===31?.4:.8))}}
  if(noBlade){g.globalAlpha=1;return}
  for(let r=0;r<=29;r++){const x=cx+co*r,y=cy+si*r;
    if(r===0)dot(g,x,y,'#d8a838');else if(r<=4)dot(g,x,y,r%2?'#6a4228':'#432818');
    else if(r===5){for(let q=-4;q<=4;q++)dot(g,x-si*q,y+co*q,Math.abs(q)===4?'#120e16':q<0?'#d8a838':'#9a6c20')}
    else{dot(g,x,y,r>=26?'#ffffff':'#d4dce8');if(r<27)dot(g,x+si,y-co,'#7a8496');if(r<24&&r>7)dot(g,x-si,y+co,'#eef4ff',.6)}}
  g.globalAlpha=1}
function frameFor(){const d=pl.dir==='left'||pl.dir==='right'?'side':pl.dir;if(!pl.moving||pl.atk>0)return[d,0];const n=Math.floor(pl.walk*7);return[d,d==='side'?(n%2?0:1):[1,0,2,0][n%4]]}
function getPiv(){if(!pl.custom)return PIV[pl.dir];const y=-Math.round((pl.custom.h-pl.custom.foot)*.42);return{down:[-5,y],up:[5,y],right:[3,y],left:[-3,y]}[pl.dir]}
function drawSliced(img,X,top,breath,step){const w=img.width,h=img.height,x0=X-(w>>1),hb=Math.round(h*.46),fy=Math.round(h*.78),hw=w>>1;
  ctx.drawImage(img,0,fy,hw,h-fy,x0,top+fy-(step===0?2:0),hw,h-fy);ctx.drawImage(img,hw,fy,w-hw,h-fy,x0+hw,top+fy-(step===1?2:0),w-hw,h-fy);
  ctx.drawImage(img,0,hb,w,fy-hb,x0,top+hb-(step>=0?1:0),w,fy-hb);ctx.drawImage(img,0,0,w,hb,x0,top+breath-(step>=0?1:0),w,hb)}
function drawCustom(C,X,Y,dir,moving,walk,p,npc){const fr=C.dirs[dir]||C.dirs.down;const fi=moving?C.cycle[Math.floor(walk*7)%C.cycle.length]:C.idle;let img=fr[Math.min(fi,fr.length-1)];
  if(npc&&p===0){const blink=npc.blinkT<.13&&C.blink&&(C.still||C.front||dir==='down');if(blink&&(C.still||!moving))img=C.blink;const breath=!moving&&(time+npc.ph)%2.4<.8?1:0;
    if(C.still){drawSliced(img,X,Y-img.height+C.foot,breath,moving?Math.floor(walk*6)%2:-1);return}
    if(!moving){drawSliced(img,X,Y-img.height+C.foot,breath,-1);return}}
  const lunge=p>.15&&p<.7?1:0,b=BASE[dir],lx=Math.round(Math.cos(b))*lunge,ly=Math.round(Math.sin(b))*lunge,[px,py]=C===pl.custom?getPiv():[0,0];
  if(p>0&&C.atk&&(dir==='left'||dir==='right')){const a=C.atk,ax=C.atkX;if(dir==='left'){ctx.save();ctx.translate(X+ax+lx,Y-a.height+C.foot+ly);ctx.scale(-1,1);ctx.drawImage(a,0,0);ctx.restore()}else ctx.drawImage(a,X-ax+lx,Y-a.height+C.foot+ly);return}
  ctx.drawImage(img,X-(img.width>>1)+lx,Y-img.height+C.foot+ly)}
function pRing(X,Y,col){const a=.75+.25*Math.sin(time*3.2);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=col;ctx.globalAlpha=a*.3;ctx.beginPath();ctx.ellipse(X,Y,13,5,0,0,7);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.globalAlpha=a;ctx.beginPath();ctx.ellipse(X,Y,13,5,0,0,7);ctx.stroke();ctx.globalAlpha=a*.5;ctx.beginPath();ctx.ellipse(X,Y,15.5,6,0,0,7);ctx.stroke();ctx.restore()}
function fullClear(){return!!(cleared[10]&&cleared2[10]&&cleared3[10]&&cleared4[10])}
function goldAura(X,Y,front){const t=time,a=.55+.25*Math.sin(t*2.6);ctx.save();ctx.globalCompositeOperation='lighter';if(!front){const g=ctx.createRadialGradient(X,Y-22,2,X,Y-22,30);g.addColorStop(0,`rgba(255,220,110,${a*.55})`);g.addColorStop(1,'rgba(255,190,60,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(X,Y-22,26,34,0,0,7);ctx.fill()}else{for(let i=0;i<4;i++){const ph=(t*.7+i/4)%1,ax=X+Math.sin(t*1.7+i*2.1)*12,ay=Y-6-ph*44;ctx.globalAlpha=(1-ph)*.9;ctx.fillStyle=i%2?'#fff0a0':'#ffc840';ctx.fillRect(ax,ay,i%2?1:2,i%2?1:2)}}ctx.restore()}
function drawPlayer(){
  const X=Math.round(pl.x)-camX,Y=Math.round(pl.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);if(ONLINE)pRing(X,Y,'#ffcc50');const GA=fullClear();if(GA)goldAura(X,Y,0);
  if(pl.inv>0&&Math.floor(pl.inv*18)%2)return;
  if(pl.custom){drawCustom(pl.custom,X,Y,pl.dir,pl.moving&&pl.atk<=0,pl.walk,pl.atk>0?1-Math.max(0,pl.atk)/ATK:0);if(GA)goldAura(X,Y,1);drawEmote();return}
  const[d,fi]=frameFor();let img=SPR[d][fi][pl.atk>0?0:1];if(d==='down'&&fi===0&&pl.atk<=0&&time%3.2<.13)img=BLINK;
  const p=pl.atk>0?1-Math.max(0,pl.atk)/ATK:0,lunge=p>.15&&p<.7?1:0,b=BASE[pl.dir],lx=Math.round(Math.cos(b))*lunge,ly=Math.round(Math.sin(b))*lunge;
  const[px,py]=getPiv(),sx=X+px+lx,sy=Y+py+ly;
  if(pl.atk>0&&pl.dir==='up')drawSword(ctx,sx,sy,'up',p);
  if(pl.dir==='left'){ctx.save();ctx.translate(X+lx+16,Y-47+ly);ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,X-16+lx,Y-47+ly);
  if(pl.atk>0&&pl.dir!=='up')drawSword(ctx,sx,sy,pl.dir,p)}
const lc=cv(1,1),lg=lc.getContext('2d');
/* 光影（v13 重寫）：光罩用一半解析度計算（像素量只剩 1/4），放大時自然柔化成光暈；
   看不到的光源、白天的螢火蟲不計算；光源顏色光暈只畫在畫面內 */
function lighting(){const LW=Math.ceil(VW/2),LH=Math.ceil(VH/2);
  if(lc.width!==LW||lc.height!==LH){lc.width=LW;lc.height=LH}
  lg.globalCompositeOperation='source-over';lg.globalAlpha=1;lg.clearRect(0,0,LW,LH);lg.fillStyle=scene==='dungeon'?'rgba(10,6,18,.42)':ambientFill();lg.fillRect(0,0,LW,LH);
  lg.globalCompositeOperation='destination-out';lg.fillStyle='#000';const nf=scene==='village'?nightF():1;
  const mobL=scene==='dungeon'?slimes.filter(m=>m.hp>0&&m.x>camX-120&&m.x<camX+VW+120&&m.y>camY-120&&m.y<camY+VH+140).map(m=>({x:m.x,y:m.y-12-(m.z||0),r:m.kind==='boss'?90:34,f:0})):[];
  const all=lights.concat([{x:pl.x,y:pl.y-24,r:(scene==='dungeon'?190:150)*riftDark(),f:-1}],mobL,allies.filter(a=>a.ko<=0).map(a=>({x:a.x,y:a.y-20,r:60,f:0})),(scene==='village'&&nf>.05?flies:[]).map(f=>({x:f.x+Math.sin(time*.7+f.ph)*12,y:f.y+Math.cos(time*.5+f.ph)*8,r:7,f:3})));
  const vis=[];
  for(const L of all){const x=Math.round(L.x-camX),y=Math.round(L.y-camY);if(x<-L.r||y<-L.r||x>VW+L.r||y>VH+L.r)continue;
    const fl=L.f===1?Math.round(Math.sin(time*13+L.x)*1.2+Math.sin(time*7.3+L.y)):L.f===3?Math.round(Math.sin(time*2+L.x)*1.5):L.f===4?Math.round(Math.sin(time*5.1+L.x*.7)*1.1+Math.sin(time*11.3+L.y)*.7+(Math.sin(time*.9+L.x)>.93?-2:0)):0;vis.push([L,x,y,fl]);
    for(const[k,a]of[[1,.28],[.74,.36],[.5,.55]]){lg.globalAlpha=a;lg.beginPath();lg.arc(x/2,y/2,Math.max(1,(L.r*k+fl)/2),0,7);lg.fill()}}
  lg.globalAlpha=1;const sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;ctx.drawImage(lc,0,0,LW,LH,0,0,LW*2,LH*2);ctx.imageSmoothingEnabled=sm;
  ctx.globalCompositeOperation='lighter';
  for(const[L,x,y,fl]of vis){if(!L.col)continue;ctx.fillStyle=L.col;for(const[k,a]of[[.7,.08],[.4,.1]]){ctx.globalAlpha=a*(L.purple?2:1);ctx.beginPath();ctx.arc(x,y,Math.round(L.r*k+fl),0,7);ctx.fill()}}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
function hpBar(wx,wy,w,f,gf,me){const x=Math.round(wx)-camX-(w>>1),y=Math.round(wy)-camY+3;
  ctx.fillStyle='#05040a';ctx.fillRect(x-1,y-1,w+2,me?5:4);const ih=me?3:2;ctx.fillStyle='#2a2030';ctx.fillRect(x,y,w,ih);
  const gw=Math.round(w*gf),fw=Math.round(w*f);ctx.fillStyle='#f0e4d0';ctx.fillRect(x,y,gw,ih);
  const col=me?(f>.5?['#5ec05a','#a8f080']:f>.25?['#d8b030','#ffe080']:['#c83a3a','#ff9080']):['#c040a0','#f090d8'];
  ctx.fillStyle=col[0];ctx.fillRect(x,y,fw,ih);ctx.fillStyle=col[1];ctx.fillRect(x,y,fw,1);}
const labelsEl=document.getElementById('labels'),LBL=new Map();
function label(key,text,me){let el=LBL.get(key);if(!el){el=document.createElement('span');el.textContent=text;el.className=me?'me':'npc';labelsEl.appendChild(el);LBL.set(key,el)}return el}
function placeLabels(){if(scene!=='village')for(const n of NPCS){const el=LBL.get(n.id);if(el){el.style.display='none';el._d='none'}}for(const[k,el]of LBL)if(k.startsWith('al_')&&!allies.find(a=>'al_'+a.id===k)){el.style.display='none';el._d='none'}const items=(scene==='village'?NPCS:[]).map(n=>[n.id,n.name,n.x,n.y+3,false]);for(const a of allies)items.push(['al_'+a.id,a.name,a.x,a.y+8,true]);items.push(['me',PNAME,pl.x,pl.y+8,true]);for(const[k,el]of LBL)if((k.startsWith('bd_')||k.startsWith('rh_'))&&(scene!=='village'||(k.startsWith('rh_')&&!RESTERS.find(r=>'rh_'+r.id===k)))){el.style.display='none';el._d='none'}if(scene==='village'){items.push(['bd_altar','英雄祭壇',RX(42)*F,212*F,false],['bd_rank','排行榜',RX(378)*F,300*F,false],['bd_rest','英雄休憩所',RX(120)*F,520*F,false],['bd_bless','英雄祝福',RX(BLESS.x)*F,(BLESS.y-48)*F,false],['bd_arena','影子競技場',RX(ARP.x)*F,(ARP.y+14)*F,false],['bd_train','英雄練功場',RX((TF.x0+TF.x1)/2)*F,(TF.y0-26)*F,false],['bd_chief','村長家',RX(240)*F,52*F,false],['bd_smithy','鐵匠鋪',RX(SMITHY.x)*F,(SMITHY.y-74)*F,false],['bd_tailor','服飾店',RX(TAILOR.x)*F,(TAILOR.y-72)*F,false]);for(const n of CNPCS)if(n.wx!=null)items.push(['cn_'+n.id,n.name,n.wx,n.wy+3,false]);for(const r of RESTERS)items.push(['rh_'+r.id,r.name,r.x,r.y+8,true])}
  stepOPS();opItems(items);const WW=wrap.clientWidth,WH=wrap.clientHeight;for(const[k,t,wx,wy,me]of items){const el=label(k,t,me),[sx,sy]=scrXY(wx,wy),on=!(talk&&!me&&talk.n.id!==k)&&sx>-60&&sx<WW+60&&sy>-20&&sy<WH+40;
    const dsp=on?'':'none';if(el._d!==dsp){el.style.display=dsp;el._d=dsp}if(on){const L=sx.toFixed(1)+'px',T=sy.toFixed(1)+'px';if(el._l!==L){el.style.left=L;el._l=L}if(el._t!==T){el.style.top=T;el._t=T}}}}
function drawFire(X,Y,w){const t=Math.floor(time*12);for(let y=0;y<11;y++){const half=Math.max(0,Math.round((w/2)*(1-y/11)*(1+.25*Math.sin(t*1.3+y))));const sway=Math.round(Math.sin(t*.9+y*.7)*(y/6));
  for(let x=-half;x<=half;x++){const e=Math.abs(x)/(half+.01);if(hash(x+t*3,y,t)<.12*(y/4))continue;ctx.fillStyle=e<.35&&y<6?'#fff0b0':e<.7&&y<9?'#f8b040':'#d85a1c';ctx.fillRect(X+x+sway,Y-1-y,1,1)}}
  if(Math.random()<.08)parts.push({x:X+camX+(Math.random()-.5)*4,y:Y+camY-8,vx:(Math.random()-.5)*10,vy:-30-Math.random()*20,life:.6,col:'#ffc060'})}
const dust=Array.from({length:70},()=>({x:Math.random()*700,y:Math.random()*400,vx:.04+Math.random()*.08,vy:-.03-Math.random()*.06,ph:Math.random()*9,c:Math.random()<.7?'#ffe2a8':'#fff6e0'}));
function dgCam(){const px=pl.x,py=pl.y-14;let room=null;for(const r of Object.values(DG.R)){const x=r[0]*TS,y=r[1]*TS,w=r[2]*TS,h=r[3]*TS;if(px>=x-6&&px<=x+w+6&&py>=y-20&&py<=y+h+10){room=[x,y,w,h];break}}
  let tx=px-VW/2,ty=py-VH/2;if(room){const[x,y,w,h]=room,pad=TS;const ax=(lo,len,view,p)=>len+2*pad<=view?lo+len/2-view/2:Math.min(Math.max(p-view/2,lo-pad),lo+len+pad-view);tx=ax(x,w,VW,px);ty=ax(y-TS,h+TS,VH,py)}return[tx,ty]}
let camS={k:null,x:0,y:0};
function render(){const R0=PROF?performance.now():0;
  if(scene==='dungeon'&&DG){const t=dgCam();if(camS.k!==DG){camS={k:DG,x:t[0],y:t[1]}}else{const k=Math.min(1,(RDT||.016)*9);camS.x+=(t[0]-camS.x)*k;camS.y+=(t[1]-camS.y)*k}camX=Math.round(camS.x);camY=Math.round(camS.y)}
  else{camS.k=null;let fx=pl.x,fy=pl.y-14;if(WBE){const d=Math.hypot(WBE.x-pl.x,WBE.y-pl.y),w=Math.max(0,Math.min(1,(650-d)/250))*.45;fx+=(WBE.x-fx)*w*.6;fy+=(WBE.y-100-fy)*w}camX=Math.round(Math.min(Math.max(fx-VW/2,0),MW-VW));camY=Math.round(Math.min(Math.max(fy-VH/2,0),MH-VH))}
  if(shake>0&&SET.shake){camX+=Math.round((Math.random()-.5)*2);camY+=Math.round((Math.random()-.5)*2)}
  ctx.globalAlpha=1;if(scene==='dungeon'){ctx.fillStyle='#07060a';ctx.fillRect(0,0,VW,VH)}ctx.drawImage(ground,camX,camY,VW,VH,0,0,VW,VH);if(PROF)pfa('r.ground',R0);
  if(scene==='village'){drawWBArena();drawWBZones()}
  if(scene==='village')for(const[x,y,ph,len]of shimmer){const v=Math.sin(time*1.6+ph);if(v>.6&&x>=camX-4&&x<camX+VW&&y>=camY&&y<camY+VH){ctx.fillStyle=v>.88?'#7aa8c8':'#3a6680';ctx.fillRect(x-camX,y-camY,len,1)}}
  const vis=(xmDecoObjs()?objs.concat(XM_DECO):objs).filter(o=>o.x>camX-200&&o.x<camX+VW+200&&o.y>camY-40&&o.y<camY+VH+320);
  for(const o of vis)if(o.sh){const s=SH[o.sh];ctx.drawImage(s,o.x-camX-(s.width>>1),o.y-camY+o.sy)}
  /* 2.5D：白天每個高的物件依照自己的形狀投出斜影，太陽方向跟著遊戲時間（早上影子往西、傍晚往東） */
  const D25=!!SET.d25,sunA=D25&&scene==='village'?(1-nightF())*.38:0;
  if(sunA>.02){const h=Math.max(7,Math.min(17,gMin/60)),c=(h-12)/5*-.85,d=-(.26+.22*Math.abs(c));ctx.save();ctx.globalAlpha=sunA;const T0=ctx.getTransform();
    for(const o of vis)if(o.img&&!o.xd&&o.img.height>=40){ctx.setTransform(T0);ctx.translate(o.x-camX,o.y-camY);ctx.transform(1,0,c,d,0,0);ctx.drawImage(silOf(o.img),o.ox,o.oy)}ctx.restore()}
  const midX=camX+VW/2;
  for(const s of slimes)if(s.x>camX-30&&s.x<camX+VW+30&&s.y>camY-10&&s.y<camY+VH+30)ctx.drawImage(SH.sl,Math.round(s.x)-camX-9,Math.round(s.y)-camY-3);
  const list=vis.map(o=>({y:o.y,f:o.xd?()=>o.xd(o):o.npc?()=>{const n=o.npc,X=Math.round(n.x)-camX,Y=Math.round(n.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);if(n.custom){drawCustom(n.custom,X,Y,n.dir,n.moving,n.walk,0,n);return}const v=n.dir==='left'||n.dir==='right'?'side':n.dir;let fi=0;if(n.moving){const k=Math.floor(n.walk*6);fi=v==='side'?(k%2?0:1):[1,0,2,0][k%4]}let img=n.spr[v][fi];if(!n.moving){if(n.blinkT<.13)img=n.idle[v].blink;else if((time+n.ph)%2.2<.75)img=n.idle[v].breathe}if(n.dir==='left'){ctx.save();ctx.translate(X+12,Y-43);ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,X-12,Y-43);}
    :o.fount?()=>drawFount(o):o.brazier?()=>{const X=o.x-camX,Y=o.y-camY;ctx.drawImage(up2c(BRAZ),X-12,Y-16);drawFire(X,Y-16,13)}
    :o.critter?()=>drawCritter(o.critter)
    :o.sheep?()=>{const sh=o.sheep,X=Math.round(sh.x)-camX,Y=Math.round(sh.y)-camY-(sh.walk&&Math.sin(time*12)>0?1:0);ctx.drawImage(SH.sl,X-5,Y-2);if(sh.dir<0){ctx.save();ctx.translate(X+7,Y-9);ctx.scale(-1,1);ctx.drawImage(SHEEP,0,0);ctx.restore()}else ctx.drawImage(SHEEP,X-7,Y-9)}
    :o.chest?()=>drawChest(o):o.stairs?()=>drawStairsObj(o)
    :o.torch?()=>{const X=o.x-camX,Y=o.y-camY-52;ctx.drawImage(up2c(BRACKET),X-5,Y+10);ctx.drawImage(up2c(FLAME[Math.floor(time*10+o.x)%3]),X-5,Y-2)}
    :o.mailbox?()=>{ctx.drawImage(o.img,o.x-camX+o.ox,o.y-camY+o.oy);ctx.save();ctx.font='700 13px "Noto Serif TC",serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.fillStyle='#f4e8d0';ctx.strokeText('信箱',o.x-camX,o.y-camY+18);ctx.fillText('信箱',o.x-camX,o.y-camY+18);ctx.restore();if(mailUnread())drawExcl({excl:1,wx:o.x,wy:o.y+16})}
    :D25&&o.img&&o.img.height>=60?()=>{/* 2.5D：高的建築和樹，上半部跟著鏡頭微微透視（離畫面中心越遠越斜） */const k=Math.max(-.08,Math.min(.08,(o.x-midX)/VW*.16));ctx.save();ctx.translate(o.x-camX,o.y-camY);ctx.transform(1,0,-k,1,0,0);ctx.drawImage(o.img,o.ox,o.oy);ctx.restore()}
    :()=>ctx.drawImage(o.img,o.x-camX+o.ox,o.y-camY+o.oy)}));
  const inV=(x,y,m=60)=>x>camX-m&&x<camX+VW+m&&y>camY-m&&y<camY+VH+m*2;
  for(const s of slimes)if(inV(s.x,s.y,90))list.push({y:s.y,f:s.kind&&s.kind!=='slime'&&s.kind!=='gslime'?()=>drawMob(s):()=>{const bob=s.hop<=0&&Math.sin(time*7+s.x)>.3?1:0;ctx.drawImage(s.hurt>0?up2c(SLIME_W):s.poison?SLIME_P:s.kind==='gslime'?MOBIMG.gslime:up2c(SLIME),Math.round(s.x)-camX-12,Math.round(s.y-s.z)-camY-19+bob)}});
  list.push({y:pl.y,f:drawPlayer});for(const a of allies)list.push({y:a.y,f:()=>drawAlly(a)});if(scene==='village')for(const r of RESTERS)if(inV(r.x,r.y))list.push({y:r.y,f:()=>{const X=Math.round(r.x)-camX,Y=Math.round(r.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);const b=BASE[r.dir],lx=r.punch>0?Math.round(Math.cos(b)*3):0,ly=r.punch>0?Math.round(Math.sin(b)*3):0;drawCustom(r.custom,X+lx,Y+ly,r.dir,r.moving,r.walk,0,r)}});if(scene==="village")for(const m of TRN)if(inV(m.x,m.y))list.push({y:m.y,f:()=>trnDraw(m)});if(zkids.length&&(!boss||boss.hp<=0||scene!=='dungeon'))zkids.length=0;for(const k of zkids)list.push({y:k.y,f:()=>drawKid(k)});
  petDrawItems(list);
  if(scene==='village'){for(const o of OPS.values())if(inV(o.x,o.y))list.push({y:o.y,f:()=>drawOP(o)});for(const n of CNPCS)if(n.wx!=null)list.push({y:n.wy,f:()=>drawCN(n)})}const RS=PROF?performance.now():0;if(PROF)pfa('r.pre',R0);list.sort((a,b)=>a.y-b.y);for(const it of list)it.f();if(PROF){pfa('r.draw',RS);pfa('r.world',R0);PFT.items=(PFT.items||0)+list.length}const R1=PROF?performance.now():0;
  /* 2.5D：主角或隊友走到建築、樹後面時，淡淡顯示人物 */
  if(D25){const behind=c=>vis.some(o=>o.img&&!o.xd&&o.img.height>=40&&o.y>c.y+2&&c.x>o.x+o.ox+6&&c.x<o.x+o.ox+o.img.width-6&&c.y-22>o.y+o.oy&&c.y-22<o.y);
    ctx.save();ctx.globalAlpha=.42;if(behind(pl))drawPlayer();for(const a of allies)if(!a.dead&&behind(a))drawAlly(a);ctx.restore();ctx.globalAlpha=1}
  drawCrowns();
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life*3);ctx.fillStyle=q.col;ctx.fillRect(Math.round(q.x)-camX,Math.round(q.y)-camY,1,1)}
  drawCoins();drawMats();ctx.globalAlpha=1;const RL=PROF?performance.now():0;lighting();if(PROF)pfa('r.light',RL);drawMotes();drawWeather();drawWx(RDT);xmSnow();drawBlind();
  for(const f of flies){const x=Math.round(f.x+Math.sin(time*.7+f.ph)*12)-camX,y=Math.round(f.y+Math.cos(time*.5+f.ph)*8)-camY;if(Math.sin(time*3+f.ph)>-.3){ctx.fillStyle='#b8ffe8';ctx.fillRect(x,y,1,1)}}
  for(const d of dust){d.x+=d.vx;d.y+=d.vy;if(d.x>VW+2)d.x=-2;if(d.y<-2)d.y=VH+2;const a=(Math.sin(time*1.7+d.ph)+1)/2;if(a<.25)continue;ctx.globalAlpha=a*.85;ctx.fillStyle=d.c;ctx.fillRect(Math.round(d.x),Math.round(d.y),1,1)}ctx.globalAlpha=1;
  drawFX();if(scene==='village')drawTShots();drawHazards();drawShots();drawHearts(RDT);drawYT(RDT);drawSplash(RDT);for(const a of allies){if(!a.chg)continue;const c=a.chg,k=Math.min(1,c.t/c.dur),X=Math.round(a.x)-camX,Y=Math.round(a.y)-camY;ctx.fillStyle=c.col;for(let an=0;an<k*PI*2;an+=.09)ctx.fillRect(Math.round(X+Math.sin(an)*16),Math.round(Y+2-Math.cos(an)*6),1,1);ctx.globalAlpha=.25+k*.3;ctx.beginPath();ctx.ellipse(X,Y+2,10+k*6,4+k*2,0,0,7);ctx.fill();ctx.globalAlpha=1}drawNose();drawArrows();drawStun();drawHealFx(RDT);drawPops(RDT);for(const a of allies)if(a.ko<=0)hpBar(a.x,a.y,20,a.hp/a.max,a.ghost/a.max,true);
  hpBar(pl.x,pl.y,24,pl.hp/pl.max,pl.ghost/pl.max,true);
  for(const s of slimes)if(s.kind!=='boss'&&(s.hp<s.max||s.ghost>s.hp+.01))hpBar(s.x,s.y,22,s.hp/s.max,s.ghost/s.max,false);
  placeLabels();updateHud();
  if(!HD.on){if(SET.dof)fxB.drawImage(cvs,0,0);if(SET.bloom)fxL.drawImage(cvs,0,0,fxL.canvas.width,fxL.canvas.height)}
}
let sayT;function say(t){msg.textContent=t;msg.style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>msg.style.opacity=0,2800)}
let last=0,RDT=0;

/* ===== v13 畫面升級 ===== */
/* 魔王登場演出：上下黑邊滑入、魔王名稱大字橫幅，2.6 秒後淡出（只是畫面演出，不暫停、不影響戰鬥） */
function bossIntro(name,ch,f){const w=document.getElementById('wrap');let el=document.getElementById('bIntro');if(!el){el=document.createElement('div');el.id='bIntro';const c0=w.querySelector('canvas');w.insertBefore(el,c0?c0.nextSibling:w.firstChild)}
  const fl=typeof RF!=='undefined'&&RF?'無盡裂隙':`第 ${ch||1} 章・地下 ${f} 層`;el.innerHTML=`<i class="lb t"></i><i class="lb b"></i><div class="bn"><small>${fl}</small><b>${name}</b><em></em></div>`;
  el.classList.remove('go');void el.offsetWidth;el.classList.add('go');clearTimeout(bossIntro.t);bossIntro.t=setTimeout(()=>el.classList.remove('go'),2900)}
/* 環境微粒：地城裡緩緩飄浮的火光塵埃、白天村莊的光點（螢幕空間，數量固定、很便宜） */
const MOTES=Array.from({length:34},()=>({x:Math.random(),y:Math.random(),s:.3+Math.random()*.7,p:Math.random()*6.28}));
function drawMotes(){if(!SET.d25)return;const dun=scene==='dungeon',day=scene==='village'&&nightF()<.3;if(!dun&&!day)return;const dt=RDT||0;ctx.save();ctx.globalCompositeOperation='lighter';
  for(const m of MOTES){m.p+=dt*.8*m.s;m.y-=dt*.012*m.s;m.x+=Math.sin(m.p)*dt*.004;if(m.y<-.02){m.y=1.02;m.x=Math.random()}const X=((m.x-camX*.00025*m.s)%1+1)%1*VW,Y=m.y*VH,a=(.18+.22*Math.sin(m.p*1.7))*(dun?1:.7);if(a<=0)continue;
    ctx.fillStyle=dun?`rgba(255,180,100,${a.toFixed(3)})`:`rgba(255,250,210,${(a*.8).toFixed(3)})`;ctx.fillRect(Math.round(X),Math.round(Y),m.s>.75?2:1,m.s>.75?2:1)}
  ctx.restore()}
/* ===== 小地圖 ===== */
const mini=document.getElementById('mini'),mctx=mini.getContext('2d');let miniT=0;
function miniReveal(D){const tw=D.tw,th=D.th;if(!D.seen){D.seen=new Uint8Array(tw*th);D.miniC=cv(tw,th);D.miniX=D.miniC.getContext('2d');D.miniI=D.miniX.createImageData(tw,th)}
  const g=D.g,id=D.miniI.data,B=D.R.boss;let dirty=false;
  const fl=(i,j)=>i>=0&&j>=0&&i<tw&&j<th&&g[j*tw+i]===1;
  const rev=(i,j)=>{if(i<0||j<0||i>=tw||j>=th)return;const k=j*tw+i;if(D.seen[k])return;D.seen[k]=1;let c=null;
    if(g[k]===1)c=B&&i>=B[0]&&i<B[0]+B[2]&&j>=B[1]&&j<B[1]+B[3]?[176,92,84]:[168,158,136];else if(fl(i-1,j)||fl(i+1,j)||fl(i,j-1)||fl(i,j+1)||fl(i-1,j-1)||fl(i+1,j+1)||fl(i-1,j+1)||fl(i+1,j-1))c=[62,58,74];
    if(c){const p=k*4;id[p]=c[0];id[p+1]=c[1];id[p+2]=c[2];id[p+3]=255;dirty=true}};
  const pi=Math.floor(pl.x/TS),pj=Math.floor(pl.y/TS);
  for(const r of Object.values(D.R)){if(!Array.isArray(r)||r.seen)continue;if(pi>=r[0]&&pi<r[0]+r[2]&&pj>=r[1]&&pj<r[1]+r[3]){r.seen=1;for(let j=r[1]-1;j<=r[1]+r[3];j++)for(let i=r[0]-1;i<=r[0]+r[2];i++)rev(i,j)}}
  for(let dj=-3;dj<=3;dj++)for(let di=-3;di<=3;di++)if(di*di+dj*dj<=10)rev(pi+di,pj+dj);
  if(dirty)D.miniX.putImageData(D.miniI,0,0)}
function drawMini(){miniT-=RDT||.016;if(miniT>0)return;miniT=.1;const W=mini.width,H=mini.height,SQ=Math.max(VW,VH),RH=SQ;mctx.clearRect(0,0,W,H);mctx.imageSmoothingEnabled=true;
  const vx=camX+VW/2-SQ/2,vy=camY+VH/2-SQ/2,sc=W/SQ,ox=0,oy=0;const dot=(x,y,r,c)=>{const X=ox+(x-vx)*sc,Y=oy+(y-vy)*sc;if(X<-r||Y<-r||X>W+r||Y>H+r)return;mctx.fillStyle=c;mctx.beginPath();mctx.arc(X,Y,r,0,7);mctx.fill()};
  if(scene==='dungeon'&&DG){const D=DG;miniReveal(D);mctx.imageSmoothingEnabled=false;const s2=TS*sc;mctx.drawImage(D.miniC,vx/TS,vy/TS,SQ/TS,SQ/TS,0,0,W,H);
    const B=D.R.boss;if(B&&B.seen){mctx.strokeStyle='#ff6a50';mctx.lineWidth=2;mctx.strokeRect(ox+(B[0]*TS-vx)*sc,oy+(B[1]*TS-vy)*sc,B[2]*s2,B[3]*s2)}
    const seenAt=(x,y)=>{const i=Math.floor(x/TS),j=Math.floor(y/TS);return D.seen[j*D.tw+i]};
    for(const m of slimes)if(m.hp>0&&seenAt(m.x,m.y))dot(m.x,m.y,m.kind==='boss'?5:2.6,m.kind==='boss'?'#ff4040':'#ff7a6a');
    for(const c of D.chests)if(!c.open&&!c.hidden&&seenAt(c.x,c.y))dot(c.x,c.y,3.2,'#ffd040')}
  else{mctx.drawImage(ground,vx,vy,SQ,SQ,0,0,W,H);mctx.fillStyle='rgba(176,138,96,.9)';for(const o of objs)if(o.box&&o.box[2]>=48){const b=o.box;mctx.fillRect(ox+(o.x+b[0]-vx)*sc,oy+(o.y+b[1]-b[3]*.6-vy)*sc,Math.max(3,b[2]*sc),Math.max(3,b[3]*1.6*sc))}
    for(const n of NPCS)if(n.x!==undefined)dot(n.x,n.y,2.6,'#ffe070');for(const r of RESTERS)dot(r.x,r.y,2.6,'#9ad0ff');for(const m of slimes)if(m.hp>0)dot(m.x,m.y,2.6,'#ff7a6a')}
  for(const a of allies)if(a.ko<=0)dot(a.x,a.y,3.4,'#7ab8ff');
  miniPOI(vx,vy,sc,W,H);
  dot(pl.x,pl.y,5.5,'#ffffff');mctx.strokeStyle='#202030';mctx.lineWidth=1.5;mctx.beginPath();mctx.arc(ox+(pl.x-vx)*sc,oy+(pl.y-vy)*sc,5.5,0,7);mctx.stroke()}
/* 省電：手機預設 30fps（設定可改 60fps）；開選單或死亡畫面時背景只補畫兩幀就停，不再每秒重畫 60 次 */
let pausedDraws=0,RCNT=0;
/* 效能量測（只有網址加 ?prof 才記錄）：各段耗時累計在 window.__pft */let PROF=/[?&]prof/.test(location.search);const PFT=window.__pft={};const pfa=(k,t)=>{PFT[k]=(PFT[k]||0)+performance.now()-t};const frameGap=()=>SET.hfps?14:30;
/* 必殺技停格（v14.8）：HITSTOP 秒內戰鬥整個暫停（不跑 update），畫面照畫，讓立繪演出時怪物、子彈都定住 */
let HITSTOP=0;
function loop(t){if(last&&t-last<frameGap()){requestAnimationFrame(loop);return}const d=Math.min(.05,(t-last)/1000||0);last=t;const frz=!menuOpen&&HITSTOP>0;if(HITSTOP>0)HITSTOP=Math.max(0,HITSTOP-d);const paused=menuOpen||(frz?'frz':null);RDT=paused?0:d;let t0=PROF?performance.now():0;if(!paused){update(d);updateRest(d)}if(PROF){pfa('update',t0);t0=performance.now()}
  if(!paused||pausedDraws<2||RENDER_ONCE||paused==='cut'||paused==='frz'){/* 過場時鏡頭還會移動，所以照常畫 */render();if(PROF){pfa('render',t0);t0=performance.now()}if(HD.on){hdPost();if(PROF){pfa('hd',t0);t0=performance.now()}}drawMini();if(PROF){pfa('mini',t0);PFT.frames=(PFT.frames||0)+1}RCNT++;pausedDraws=paused?pausedDraws+1:0;RENDER_ONCE=false}requestAnimationFrame(loop)}
let RENDER_ONCE=false;const redraw=()=>{RENDER_ONCE=true};

/* ================= 設定稿 ================= */

const fsB=document.getElementById('fs');fsB.addEventListener('click',()=>{try{const d=document;if(d.fullscreenElement)d.exitFullscreen();else{const p=wrap.requestFullscreen?wrap.requestFullscreen():null;if(p&&p.catch)p.catch(()=>{fsB.hidden=true})}}catch(e){fsB.hidden=true}});
if(!document.fullscreenEnabled)fsB.hidden=true;
setTimeout(()=>{const k=document.getElementById('keys');k.style.opacity=0},9000);
function setFace(im,sx,sy,sw,sh){const fc=document.getElementById('face').getContext('2d'),W=fc.canvas.width;fc.imageSmoothingEnabled=false;fc.clearRect(0,0,W,W);fc.drawImage(im,sx,sy,sw,sh,0,0,W,W)}
/* ===== 支援隊友 ===== */
const ALLY_COST={ayu:[8,6,0],aya:[8,5,192],hui:[10,5,256],yun:[10,5,256],yang:[8,6,0],song:[0,8,256],shui:[10,5,224],tian:[10,5,192]};
const ALLY_DEF={ayu:{name:'阿瑜',role:'atk',tank:1,skill:'瑜祥拳',desc:'【坦克】單體重擊，造成 180% 攻擊力的傷害，有 40% 機率讓敵人暈眩 2 秒，並挑釁目標與周圍敵人（魔王 2.5 秒、其他 4 秒），讓牠們改打阿瑜。冷卻 6 秒。被動：生命與防禦大幅提高、受到傷害 -25%，每 3 秒自動挑釁身邊的小怪。'},aya:{name:'阿雅',role:'range',skill:'來一發',desc:'弓箭二連矢：連續射出兩箭，每箭造成 120% 攻擊力的傷害。冷卻 5 秒；平時會與敵人保持距離，單發射擊。'},tian:{name:'阿天',role:'magic',el:'fire',skill:'丟菸頭',desc:'單體火屬性魔法攻擊：彈出燒紅的菸頭砸向敵人，造成 180% 攻擊力的傷害並引燃，讓敵人「燃燒」4 秒，每秒受到額外火焰傷害。平時會保持距離，用火星普攻。'},shui:{name:'阿水',role:'magic',el:'water',skill:'水啦',desc:'單體水屬性魔法攻擊：在敵人頭上召喚水球砸下，造成 220% 攻擊力的傷害，並讓敵人「濕透」3 秒（移動變慢）。平時會保持距離，用水彈普攻。'},song:{name:'阿松',role:'mana',skill:'上班 YT',desc:'單體補魔：替魔力比例最低的人（含阿祥，低於 60% 時）回復 10＋等級×3 的魔力。本身不耗魔力，但冷卻較長。'},yang:{name:'阿羊',role:'atk',skill:'喂~立偉',dumb:1,desc:'單體攻擊，造成 160% 攻擊力的傷害，有 45% 機率讓敵人「智力下降」5 秒：敵人會頭冒問號、原地亂晃不追人，造成的傷害降低 30%（王只會降傷害）。冷卻 6 秒。'},yun:{name:'阿云',role:'heal',skill:'老公~',pri:1,desc:'單體補血：優先照顧阿祥（阿祥血量低於 85% 就會施放），回復 26＋等級×9 的生命，並附帶愛心特效。冷卻 5 秒。'},hui:{name:'阿惠',role:'heal',skill:'露奶罩',desc:'單體補血：替隊伍中血量比例最低的人（含阿祥）回復 30＋等級×8 的生命。血量低於 70% 時自動施放，冷卻 5 秒。'}};
const hearts=[],ytFx=[],splashes=[];function drawSplash(dt){for(let i=splashes.length-1;i>=0;i--){const w=splashes[i],T=w.T;w.t+=dt;if(!T||T.hp<=0&&!w.hit){splashes.splice(i,1);continue}const X=Math.round(T.x)-camX,Yg=Math.round(T.y)-camY;
  if(w.el==='fire'){if(w.t<.4){const p=w.t/.4,cx=Math.round(w.sx+(T.x-w.sx)*p)-camX,cy=Math.round(w.sy+(T.y-14-w.sy)*p-Math.sin(PI*p)*40)-camY,an=w.t*22;ctx.save();ctx.translate(cx,cy);ctx.rotate(an);ctx.fillStyle='#e8e0d0';ctx.fillRect(-4,-1,6,3);ctx.fillStyle='#d89040';ctx.fillRect(-6,-1,2,3);ctx.fillStyle='#ff4a10';ctx.fillRect(2,-1,2,3);ctx.fillStyle='#ffe060';ctx.fillRect(3,0,1,1);ctx.restore();if(Math.random()<.6)parts.push({x:cx+camX,y:cy+camY,vx:(Math.random()-.5)*10,vy:-10,life:.4,col:Math.random()<.5?'#ff8a30':'#9a9090'})}
    else{if(!w.hit){w.hit=true;allyHit(w.a,T,1.8,true);if(T.hp>0){T.burn=4;T.burnA=w.a;T.bacc=0;pop(T.x,T.y-40,'燃燒','#ff9a40')}if(SET.shake)shake=.12;sfx('splat');burst(T.x,T.y-10,['#ff4a10','#ff9a30','#ffe060','#ffffff'],24,110)}const q=(w.t-.4)/.45;if(q>1){splashes.splice(i,1);continue}for(let k=0;k<3;k++)parts.push({x:T.x+(Math.random()-.5)*18,y:T.y-6,vx:(Math.random()-.5)*20,vy:-60-Math.random()*40,life:.45,col:['#ff4a10','#ff9a30','#ffe060'][k]})}continue}
  if(w.t<.45){const p=w.t/.45,yy=Math.round(Yg-110+p*96),r=7+Math.round(p*3);ctx.globalAlpha=.35;ctx.fillStyle='#2a8ad8';ctx.beginPath();ctx.ellipse(X,Yg,10+p*8,4+p*3,0,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#0c3a6a';ctx.fillRect(X-r-1,yy-r-1,2*r+2,2*r+2);ctx.fillStyle='#3aa8f0';ctx.fillRect(X-r,yy-r,2*r,2*r);ctx.fillStyle='#9ae0ff';ctx.fillRect(X-r+2,yy-r+2,r,3);ctx.fillStyle='#fff';ctx.fillRect(X-r+3,yy-r+2,2,2)}
  else{if(!w.hit){w.hit=true;allyHit(w.a,T,2.2,true);if(T.hp>0){T.wet=3;pop(T.x,T.y-40,'濕透','#7ad0ff')}if(SET.shake)shake=.12;sfx('splat');burst(T.x,T.y-8,['#3aa8f0','#9ae0ff','#ffffff','#1a6ab8'],22,110)}const q=(w.t-.45)/.4;if(q>1){splashes.splice(i,1);continue}ctx.globalAlpha=1-q;ctx.fillStyle='#9ae0ff';for(let an=0;an<PI*2;an+=.08)ctx.fillRect(Math.round(X+Math.cos(an)*(8+q*30)),Math.round(Yg+Math.sin(an)*(3+q*12)),2,1);ctx.globalAlpha=1}}}function drawYT(dt){for(let i=ytFx.length-1;i>=0;i--){const f=ytFx[i];f.t+=dt;if(f.t>1.2){ytFx.splice(i,1);continue}const X=Math.round(f.x)-camX-7,Y=Math.round(f.y)-camY-96-Math.round(f.t*10);ctx.globalAlpha=Math.min(1,(1.2-f.t)*3);ctx.fillStyle='#1a0a0a';ctx.fillRect(X-1,Y-1,16,12);ctx.fillStyle='#e02a2a';ctx.fillRect(X,Y,14,10);ctx.fillStyle='#fff';ctx.fillRect(X+5,Y+2,1,6);ctx.fillRect(X+6,Y+3,1,4);ctx.fillRect(X+7,Y+3,1,4);ctx.fillRect(X+8,Y+4,1,2);ctx.globalAlpha=1}}function drawHearts(dt){for(let i=hearts.length-1;i>=0;i--){const h=hearts[i];h.t+=dt;h.x+=h.vx*dt;h.y-=22*dt;if(h.t>1.1){hearts.splice(i,1);continue}const X=Math.round(h.x)-camX,Y=Math.round(h.y)-camY;ctx.globalAlpha=1-h.t/1.1;ctx.fillStyle='#ff6aa8';ctx.fillRect(X-2,Y-1,2,2);ctx.fillRect(X+1,Y-1,2,2);ctx.fillRect(X-2,Y,5,2);ctx.fillRect(X-1,Y+2,3,1);ctx.fillRect(X,Y+3,1,1);ctx.fillStyle='#ffd8ea';ctx.fillRect(X-1,Y-1,1,1);ctx.globalAlpha=1}}
const ALLY_C={},allies=[],trail=[],healFx=[],arrows=[];pl.party=[null,null,null];pl.owned=[];const ROSTER=['ayu','hui','aya','yun','yang','song','shui','tian'];
const canCast=a=>(a.lv||1)>=5&&a.skT<=0&&a.mp>=ALLY_COST[a.id][0];const cast=a=>{a.mp-=ALLY_COST[a.id][0];a.skT=ALLY_COST[a.id][1];if(typeof skillFlare==='function')skillFlare(a.x,a.y,SK_COL(a.id))};
function allyStats(a,full){a.lv=(ALLY_LV[a.id]||{lv:1}).lv;const hr=a.max?a.hp/a.max:1;const role=ALLY_DEF[a.id].role,heal=role==='heal'||role==='mana';a.max=(heal?70:role==='range'||role==='magic'?72:80)+a.lv*(heal?10:11);a.atk=(heal?5:role==='range'||role==='magic'?7:8)+a.lv*(heal?2.2:3);const eb=allyEqBonus(a);a.max+=eb.hp;a.atk+=eb.atk;const mr=a.maxMp?a.mp/a.maxMp:1;a.maxMp=(heal||role==='magic'?40:30)+a.lv*(heal||role==='magic'?5:4);a.maxMp+=eb.mp;a.mp=full?a.maxMp:Math.round(a.maxMp*mr);if(ALLY_DEF[a.id].tank){a.max=Math.round(a.max*1.6);a.atk*=.85}a.def=(ALLY_DEF[a.id].tank?4+a.lv*1.8:2+a.lv)+eb.def;a.def=Math.round(a.def);a.hp=full?a.max:Math.max(1,Math.round(a.max*hr));a.ghost=Math.min(Math.max(a.ghost||0,a.hp),a.max)}
function makeAlly(id){const a={id,name:ALLY_DEF[id].name,x:pl.x-24,y:pl.y+14,dir:pl.dir,walk:0,moving:false,hp:0,max:0,ghost:0,inv:0,atkT:0,skT:1.5,combat:0,target:null,ko:0,blinkT:3,ph:Math.random()*2,punch:0,custom:ALLY_C[id]};allyStats(a,true);return a}
/* ===== 隊友等級 ===== */
const ALLY_LV={};for(const id of Object.keys(ALLY_DEF))ALLY_LV[id]={lv:1,exp:0};
function allyGain(a,v){const L=ALLY_LV[a.id];L.exp+=v;let up=false;while(L.exp>=need(L.lv)){L.exp-=need(L.lv);L.lv++;up=true}if(L.lv>=MAX_LV)L.exp=0;if(up){allyStats(a,true);pop(a.x,a.y-64,'Lv '+L.lv+'！','#ffd27a');burst(a.x,a.y-30,['#ffd27a','#ffffff'],14,70);say(a.name+' 升到 Lv '+L.lv+'！');ahudC._k=''}}
/* ===== 金幣 ===== */
const coins=[];pl.gold=0;
function dropGold(s){const base=s.kind==='boss'?(s.bk===3?600:s.bk===2?320:150):Math.max(2,Math.round((s.exp||12)*.6));let total=Math.round(base*(.8+Math.random()*.5)*(1+.5*AF('gold'))*(MOD&&MOD.gold||1)*EVM('gold')*(1+petP('gold'))),n=s.kind==='boss'?14:Math.min(4,1+Math.floor(total/12));
  for(let i=0;i<n;i++){const v=i===n-1?total:Math.max(1,Math.floor(total/n));total-=v;const a=Math.random()*PI*2,sp=30+Math.random()*50;coins.push({x:s.x,y:s.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6,z:4,vz:70+Math.random()*50,v,t:0})}}
function updateCoins(dt){updHearts(dt);for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.t+=dt;c.vz-=260*dt;c.z+=c.vz*dt;if(c.z<=0){c.z=0;c.vz=-c.vz*.4;if(Math.abs(c.vz)<20)c.vz=0}c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=Math.pow(.05,dt);c.vy*=Math.pow(.05,dt);
    const d=Math.hypot(pl.x-c.x,pl.y-c.y);
    if(c.t>.3&&d<ATK_RANGE){pl.gold+=c.v;STA.goldTotal+=c.v;logGold(c.v);pop(pl.x,pl.y-70,'+'+c.v+' G','#ffe070');sfx('ui');coins.splice(i,1);continue}if(c.t>40)coins.splice(i,1)}}
function drawCoins(){drawLH();for(const c of coins){const X=Math.round(c.x)-camX,Y=Math.round(c.y-c.z)-camY,w=Math.max(1,Math.round(Math.abs(Math.cos(time*6+c.x))*3));ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.fillRect(Math.round(c.x)-camX-2,Math.round(c.y)-camY+1,5,1);ctx.globalAlpha=1;ctx.fillStyle='#7a4a08';ctx.fillRect(X-w-1,Y-4,w*2+2,6);ctx.fillStyle='#f0c030';ctx.fillRect(X-w,Y-3,w*2,4);ctx.fillStyle='#fff4a0';ctx.fillRect(X-w,Y-3,1,1)}}
/* ===== 時間與天氣 ===== */
const WEATHERS={sun:{n:'晴',i:'☀'},cloud:{n:'陰',i:'☁'},rain:{n:'雨',i:'☂'},fog:{n:'霧',i:'≋'}};
let gMin=8*60,gDay=1,weather='sun',wNext=0,rainP=0,fogP=0,cloudP=0;const rainDrops=[];
let GMIN_FORCE=null;function updateClock(dt){const D=new Date();gMin=GMIN_FORCE!=null?GMIN_FORCE:D.getHours()*60+D.getMinutes()+D.getSeconds()/60;wNext-=dt;if(wNext<=0){wNext=2;/* 全服共用天氣（35-weather.js） */const nw=wxAt();if(nw!==weather){const first=!WEATHERS._init;weather=nw;WEATHERS._init=1;if(!first)say('天氣變了：'+wxDesc(nw))}}
  const tg=v=>v?1:0,k=Math.min(1,dt*.4);rainP+=(tg(weather==='rain'||weather==='storm')-rainP)*k;fogP+=(tg(weather==='fog')-fogP)*k;cloudP+=(tg(weather==='cloud'||weather==='rain'||weather==='storm'||weather==='snow')-cloudP)*k}
const SIL_C=new WeakMap();function silOf(img){let c=SIL_C.get(img);if(!c){c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0a1006';g.fillRect(0,0,c.width,c.height);SIL_C.set(img,c)}return c}
function nightF(){const h=gMin/60;if(h>=7&&h<17)return 0;if(h>=17&&h<20)return (h-17)/3;if(h>=5&&h<7)return 1-(h-5)/2;return 1}
function ambientFill(){const n=nightF(),c=cloudP*.12+rainP*.06+fogP*.04;const r=Math.round(30-20*n),g=Math.round(14-2*n),b=Math.round(10+34*n);return `rgba(${r},${g},${b},${(.2+.38*n+c).toFixed(3)})`}
function drawWeather(){if(scene!=='village')return;
  if(fogP>.02){for(let i=0;i<7;i++){const x=((i*173+time*12)%(VW+260))-130,y=(i*97)%VH;ctx.globalAlpha=.10*fogP;ctx.fillStyle='#dfe6ee';ctx.beginPath();ctx.ellipse(x,y,140,60,0,0,7);ctx.fill()}ctx.globalAlpha=.12*fogP;ctx.fillStyle='#cfd8e2';ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1}
  if(rainP>.02){const n=Math.round(160*rainP);while(rainDrops.length<n)rainDrops.push({x:Math.random()*VW,y:Math.random()*VH,s:220+Math.random()*120});ctx.fillStyle='#a8c4e8';for(let i=0;i<n;i++){const d=rainDrops[i];d.y+=d.s*RDT;d.x-=d.s*.25*RDT;if(d.y>VH){d.y=-8;d.x=Math.random()*(VW+60)}if(d.x<0)d.x+=VW;ctx.globalAlpha=.45*rainP;ctx.fillRect(Math.round(d.x),Math.round(d.y),1,6);if(Math.random()<.004){ctx.globalAlpha=.5*rainP;ctx.fillRect(Math.round(d.x)-2,Math.round(Math.random()*VH),5,1)}}ctx.globalAlpha=1}}
function sizeFace(){const st=document.querySelector('#hud .st'),d=document.querySelector('#hud .dia'),hud=document.getElementById('hud');if(!st||!d)return;d.style.width=d.style.height='0px';const h=st.offsetHeight;d.style.width=d.style.height=h+'px';const r=hud.getBoundingClientRect(),w=document.getElementById('wrap').getBoundingClientRect();ahudC.style.top=(r.bottom-w.top+6)+'px'}addEventListener('resize',sizeFace);setTimeout(sizeFace,50);setTimeout(sizeFace,1500);
const chatL=document.getElementById('chatL');function chatTime(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
/* 聊天視窗分頁（v15.2，像 RO 一樣）：「聊天」只顯示玩家聊天，「掉落」顯示掉落與系統紀錄；公告兩邊都顯示。
   每筆訊息帶 data-k（chat／loot／sys），各類最多保留 80 筆，不會互相擠掉。 */
let CHAT_TAB='chat';const CHAT_UN={chat:0,loot:0};
function chatTrim(){const c={chat:0,loot:0,sys:0};for(let i=chatL.children.length-1;i>=0;i--){const e=chatL.children[i],k=e.dataset.k||'loot';if(++c[k]>80)e.remove()}}
function chatTag(el,k){el.dataset.k=k;if((k==='chat'||k==='loot')&&k!==CHAT_TAB){CHAT_UN[k]++;chatTabsUpd()}}
function chatTabsUpd(){const ch=document.getElementById('chat');if(!ch)return;ch.dataset.tab=CHAT_TAB;for(const b of ch.querySelectorAll('.ctabs button')){const k=b.dataset.ct,on=k===CHAT_TAB;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);const n=CHAT_UN[k];b.querySelector('i').textContent=n&&!on?(n>99?'99+':n):''}}
function chatSetTab(k){CHAT_TAB=k;CHAT_UN[k]=0;chatTabsUpd();chatL.scrollTop=chatL.scrollHeight}
document.addEventListener('click',e=>{const b=e.target.closest('#chat .ctabs button');if(!b)return;e.stopPropagation();chatSetTab(b.dataset.ct);sfx('ui')},true);
setTimeout(chatTabsUpd,0);
function logLoot(html){const atB=chatL.scrollHeight-chatL.scrollTop-chatL.clientHeight<30;const el=document.createElement('div');el.className='cm';el.innerHTML=`<span class="tm">${chatTime()}</span>${html}`;chatTag(el,'loot');chatL.appendChild(el);chatTrim();if(atB||chatL.children.length<4)chatL.scrollTop=chatL.scrollHeight;return el}
function logGold(v){0}
/* ===== 素材掉落 ===== */
const MATDEF={slime:['黏液','#a060e0'],gslime:['綠黏液','#6ac04a'],bat:['蝙蝠翅膀','#6a5a80'],skel:['碎骨','#e0d8c8'],mush:['毒菇孢子','#b070d0'],ghost:['靈魂碎片','#c8d8f0'],
 rat:['鼠尾','#c89090'],spider:['蛛絲','#e8e8f0'],spiderling:['蛛絲','#e8e8f0'],frog:['蛙皮','#5aa040'],plant:['食人花種子','#d04050'],beetle:['甲殼片','#5a8ab0'],
 imp:['惡魔角','#c83a2a'],wisp:['火靈精華','#ff9a30'],golem:['熔岩核心','#ff6a1a'],lizard:['蜥蜴鱗','#d0602a'],lich:['暗黑寶珠','#8050d0'],
 frostling:['冰晶','#a8e0ff'],icebat:['冰霜翅膀','#80c0f0'],snowmage:['雪花結晶','#e8f8ff'],sporeling:['菌絲','#a070c0'],leech:['水蛭黏液','#6a8a3a'],shroomknight:['菇騎士盾片','#b84a3a'],
 skelarcher:['骨箭頭','#e0d8c8'],bonehound:['骨犬牙','#f0e8d8'],wraith:['怨念之霧','#7ab890'],crystalgolem:['水晶核','#7af0ff'],gemscarab:['紫寶石','#c050e0'],prism:['稜鏡碎片','#a0c0ff'],
 shade:['暗影碎片','#5a3a8a'],voideye:['虛空之眼珠','#b020e0'],nightstalker:['夜行爪','#6a4a9a'],magmaslime:['熔岩黏液','#ff6a20'],firebat:['火焰翅膀','#ff8a30'],salamander:['火蜥蜴鱗','#e05020'],
 ashknight:['灰燼鎧片','#8a8488'],cinderwraith:['餘燼','#ff7a40'],ashlich:['灰燼法典頁','#c0a080']};
const BOSSMAT={1:'黏液王冠碎片',2:'女王毒囊',3:'熔岩魔像之心',4:'巨狼冰牙',5:'菌王孢囊',6:'骸骨王冠',7:'晶核',8:'深淵之瞳',9:'炎龍逆鱗',10:'阿鴻的眼鏡'};
const MATDEF2={slime:['星光黏液','#a060e0'],gslime:['翠玉黏液','#6ac04a'],bat:['夜蝠薄膜','#6a5a80'],skel:['星骸骨片','#e0d8c8'],mush:['螢光菇傘','#b070d0'],ghost:['幽星殘魂','#c8d8f0'],
 rat:['銀鼠鬚','#c89090'],spider:['星絲線','#e8e8f0'],spiderling:['星絲線','#e8e8f0'],frog:['雨蛙毒腺','#5aa040'],plant:['噬花蜜','#d04050'],beetle:['琉璃甲殼','#5a8ab0'],
 imp:['小惡魔尾','#c83a2a'],wisp:['鬼火燭芯','#ff9a30'],golem:['熔岩晶石','#ff6a1a'],lizard:['赤蜥之爪','#d0602a'],lich:['冥書殘頁','#8050d0'],
 frostling:['永凍冰核','#a8e0ff'],icebat:['霜翼羽膜','#80c0f0'],snowmage:['雪法師之杖','#e8f8ff'],sporeling:['腐菌囊','#a070c0'],leech:['血蛭吸盤','#6a8a3a'],shroomknight:['菇騎士頭盔','#b84a3a'],
 skelarcher:['骨弓弦','#e0d8c8'],bonehound:['骨犬項圈','#f0e8d8'],wraith:['怨靈面紗','#7ab890'],crystalgolem:['星晶核心','#7af0ff'],gemscarab:['綠寶石','#c050e0'],prism:['虹光碎片','#a0c0ff'],
 shade:['影之羽','#5a3a8a'],voideye:['虛空水晶體','#b020e0'],nightstalker:['夜行者斗篷','#6a4a9a'],magmaslime:['熔漿凝珠','#ff6a20'],firebat:['炎翼','#ff8a30'],salamander:['火精之尾','#e05020'],
 ashknight:['灰燼護手','#8a8488'],cinderwraith:['燼火靈核','#ff7a40'],ashlich:['灰燼權杖','#c0a080']};
const BOSSMAT2={1:'苔甲碎片',2:'沉鐘之鱗',3:'鏽鐵齒輪',4:'雪女的髮簪',5:'腐根之心',6:'亡靈鐘鎚',7:'星砂毒針',8:'虛月寶珠',9:'炎牙',10:'阿稭的飛刀'};
const T2SET=new Set([...Object.values(MATDEF2).map(v=>v[0]),...Object.values(BOSSMAT2)]),BOSSSET=new Set([...Object.values(BOSSMAT),...Object.values(BOSSMAT2)]);
/* 魔王素材判斷（含第三、四章）與統一顯示：金色字＋「王」標籤，所有視窗共用 */
let _bmAll=null;function isBossMat(n){if(!_bmAll){try{_bmAll=new Set([...BOSSSET,...Object.values(BOSSMAT3),...Object.values(BOSSMAT4)])}catch(_){return BOSSSET.has(n)}}return _bmAll.has(n)}
const matN=n=>isBossMat(n)?`<em class="bmt">王</em><span class="bmn">${n}</span>`:n;
const matTier=n=>T4SET.has(n)?4:T3SET.has(n)?3:T2SET.has(n)?2:1;
function matCol(n){if(isBossMat(n))return '#ffd040';for(const v of[...Object.values(MATDEF),...Object.values(MATDEF2),...Object.values(MATDEF3),...Object.values(MATDEF4)])if(v[0]===n)return v[1];return '#e8e0d0'}
function migMats(m){const o={};for(const[k,v]of Object.entries(m||{})){let n=k;const t=k.match(/\(T(\d+)\)$/);if(t){n=k.replace(/\(T\d+\)$/,'');if(t[1]!=='1'){const kd=Object.keys(MATDEF).find(q=>MATDEF[q][0]===n);if(kd&&MATDEF2[kd])n=MATDEF2[kd][0]}}o[n]=(o[n]||0)+v}return o}
pl.mats={};const matDrops=[];
const STA={kills:0,boss:0,goldTotal:0,mats:0,deaths:0,chests:0,slimes:0,bossSet:{},claimed:{}};
function dropMat(s){let nm,col='#ffe080',n=0;if(s.kind==='boss'){nm=(scene==='dungeon'&&curCh===4?BOSSMAT4[curFloor]:scene==='dungeon'&&curCh===3?BOSSMAT3[curFloor]:scene==='dungeon'&&curCh>1?BOSSMAT2[curFloor]:BOSSMAT[s.bk])||'王的遺物';col='#ffd040';if(Math.random()>=.5*(1+.3*AF('mat'))*EVM('mat')*(1+petP('mat')))return;n=1}else{const MD=scene==='dungeon'&&curCh===4?MATDEF4:scene==='dungeon'&&curCh===3?MATDEF3:scene==='dungeon'&&curCh>1?MATDEF2:MATDEF;if(MD[s.kind||'slime']&&Math.random()<.55*(1+.3*AF('mat'))*EVM('mat')*(1+petP('mat'))){[nm,col]=MD[s.kind||'slime'];n=Math.random()<.15?2:1}else return}const tier=matTier(nm);
  for(let i=0;i<n;i++){const a=Math.random()*PI*2,sp=30+Math.random()*40;matDrops.push({x:s.x,y:s.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6,z:4,vz:90,nm,col,tier,t:0,boss:s.kind==='boss'})}}
function updateMats(dt){for(let i=matDrops.length-1;i>=0;i--){const c=matDrops[i];c.t+=dt;c.vz-=260*dt;c.z+=c.vz*dt;if(c.z<=0){c.z=0;c.vz=-c.vz*.35;if(Math.abs(c.vz)<20)c.vz=0}c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=Math.pow(.05,dt);c.vy*=Math.pow(.05,dt);
    const d=Math.hypot(pl.x-c.x,pl.y-c.y);
    if(c.t>.3&&d<ATK_RANGE){pl.mats[c.nm]=(pl.mats[c.nm]||0)+1;STA.mats++;pops.push({x:pl.x,y:pl.y-80,t:c.nm,c:c.tier>3?'#d890ff':c.tier>2?'#6ab8ff':c.tier>1?'#6dff8a':'#ffffff',life:1.3});logLoot(`獲得 <b class="mt g${c.tier}" style="color:${c.col}">${micImg(c.nm)}${matN(c.nm)}</b>`);sfx('ui');matDrops.splice(i,1);continue}if(c.t>60)matDrops.splice(i,1)}}
function drawMats(){for(const c of matDrops){const X=Math.round(c.x)-camX,Y=Math.round(c.y-c.z)-camY;ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.fillRect(Math.round(c.x)-camX-3,Math.round(c.y)-camY+1,7,1);ctx.globalAlpha=.45+.3*Math.sin(time*5+c.x);ctx.fillStyle=c.tier>3?'#c060ff':c.tier>2?'#4aa8ff':c.tier>1?'#5cff7a':'#ffffff';ctx.fillRect(X-8,Y-11,16,16);ctx.globalAlpha=.25;ctx.fillRect(X-10,Y-13,20,20);ctx.globalAlpha=1;ctx.drawImage(micCanvas(c.nm),X-6,Y-9);if(c.boss&&Math.sin(time*6)>0){ctx.fillStyle='#fff4c0';ctx.fillRect(X+4,Y-9,1,3);ctx.fillRect(X+3,Y-8,3,1)}}}
const MICON={"goo": ["............", ".....kk.....", "....kcck....", "...kclcck...", "..kclccdck..", "..kcccccck..", ".kcccccccdk.", ".kccccccddk.", ".kdcccccddk.", "..kdddddk...", "...kkkkk....", "............"], "wing": ["............", "k...........", "kk..........", "klk.........", "kllkk.......", "klccckk.....", "kcccccckk...", ".kcdcdcccck.", ".kccdccdkk..", "..kkcdkk....", "....kk......", "............"], "feather": ["..........k.", ".........kck", "........kclk", ".......kcclk", "......kccdk.", ".....kccdk..", "....kccdk...", "...kcddk....", "..kcdkk.....", ".kxkk.......", "kxk.........", ".k.........."], "bone": ["............", ".kk......kk.", "kwwk....kwwk", "kwwwk..kwwwk", ".kwwwkkwwwk.", "..kwwwwwwk..", "..kwwwwwwk..", ".kwwwkkwwwk.", "kwwwk..kwwwk", "kwwk....kwwk", ".kk......kk.", "............"], "fang": ["............", "..kkkkkkkk..", ".kwwwwwwwwk.", ".kwwlwwwwwk.", "..kwwwwwwk..", "..kwwwwwwk..", "...kwwwwk...", "...kwwwdk...", "....kwwk....", "....kwdk....", ".....kk.....", "............"], "claw": ["............", "....kk..kk..", "...kck.kck..", "..kcdk.kck..", "..kck.kcdk..", ".kcdk.kck.kk", ".kck.kcdk.kc", "kcdkkcdk.kcd", "kccccccckcdk", "kcccccccccck", ".kkkkkkkkkk.", "............"], "mush": ["............", "...kkkkkk...", "..kccwcccck.", ".kcwccccwcck", "kccccwccccck", "kdddddddddck", ".kkkwwwwkkk.", "....kwwk....", "....kwwk....", "...kwwwwk...", "...kkkkkk...", "............"], "wisp": [".....kk.....", "....kllk....", "...kllclk...", "..klccccck..", "..kcclccck..", ".kccccccck..", ".kcwccwcck..", ".kccccccck..", "..kcccccck..", "..kckckckk..", "..k.k.k.k...", "............"], "tail": ["............", "......kkkk..", ".....kcccck.", "....kccddck.", "....kck.kck.", "....kck..k..", "...kcck.....", "..kccdk.....", ".kccdk......", "kccdk.......", "kcdk........", ".kk........."], "spool": ["............", "..kkkkkkkk..", "..kxxxxxxk..", "...kcccck...", "...kclcck...", "...kcccck...", "...kcclck...", "...kcccck...", "..kxxxxxxk..", "..kkkkkkkk..", ".....kc.....", "......kc...."], "flask": ["............", "....kkkk....", "....kxxk....", "....kwwk....", "...kwwwwk...", "..kccccclk..", ".kcccccccck.", ".kclcccccck.", ".kcccccccdk.", ".kcccccdddk.", "..kkkkkkkk..", "............"], "seed": ["............", "......kk....", ".....kGk....", "....kkGk....", "...kccck....", "..kcclcck...", "..kclccck...", "..kcccccck..", "..kccccdck..", "...kcddck...", "....kkkk....", "............"], "plate": ["............", "..kkkkkkkk..", ".kxcccccclk.", ".kcclcccccxk", ".kcllccccck.", ".kcccccccck.", ".kcccccccck.", "..kcccccdk..", "..kcccccdk..", "...kccddk...", "....kkkk....", "............"], "orb": ["............", "....kkkk....", "...kcccck...", "..kcllccck..", ".kcllcccccc.", ".kclcccccdk.", ".kcccccccdk.", ".kccccccddk.", "..kccccddk..", "...kcdddk...", "....kkkk....", "............"], "crystal": ["....kk......", "...kllk.....", "...klck..kk.", "..klcck.klk.", "..klccdkkck.", "..kcccdkcdk.", ".kkccddkcdk.", "klkcccdkkk..", "kcdkcdkk....", "kcdkkk......", ".kk.........", "............"], "scale": ["............", "....kkkk....", "...kllcck...", "..klccccck..", "..kcccccck..", ".kcclcccdck.", ".kcccccccdk.", ".kccccccdck.", "..kcccddck..", "...kcddck...", "....kkkk....", "............"], "page": ["............", ".kkkkkkk....", ".kwwwwwwkk..", ".kwccccwwlk.", ".kwwwwwwwwk.", ".kwccccccwk.", ".kwwwwwwwwk.", ".kwcccccwwk.", ".kwwwwwwwwk.", ".kwccccwwwk.", ".kkkkkkkkkk.", "............"], "book": ["............", "..kkkkkkkk..", ".kcccccccck.", ".kcxxcxxcck.", ".kccxxxccck.", ".kcccxcccck.", ".kccccccccl.", ".kccccccckwk", ".kddddddkwwk", ".kkkkkkkkkk.", "............", "............"], "staff": ["......kkk...", ".....kxlxk..", ".....kxcxk..", "......kxk...", "......kdk...", ".....kdk....", ".....kdk....", "....kdk.....", "....kdk.....", "...kdk......", "...kk.......", "............"], "crown": ["............", "............", "k...k..k...k", "kxk.kxkkxk.k", "kxxkxxkxxkxx", "kxxxxxxxxxxk", "kxcxxlxxcxxk", "kxxxxxxxxxxk", "kddddddddddk", ".kkkkkkkkkk.", "............", "............"], "blade": ["...........k", "..........kl", ".........klk", "........kllk", ".......kllk.", "......kllk..", ".....kllk...", "..kkkllk....", "...kxkk.....", "..kxkxk.....", ".kxk.kk.....", "kxk........."], "gear": ["............", "....k..k....", "...kckkck...", "..kkcccckk..", "..kcckkcck..", "kkcck..kcckk", "kkcck..kcckk", "..kcckkcck..", "..kkcccckk..", "...kckkck...", "....k..k....", "............"], "hammer": ["............", "..kkkkkkk...", "..kcccclk...", "..kcccccxk..", "..kcdddcxk..", "..kkkkkkk...", ".....kxk....", ".....kxk....", ".....kxk....", ".....kxk....", ".....kkk....", "............"], "pin": ["............", "..kk........", "..kcck......", "..kclck.....", "...kcck.....", "....kkxk....", ".....kxk....", "......kxk...", ".......kxk..", "........kxk.", ".........kk.", "............"], "fan": ["............", "...kkkkkk...", ".kkcclccckk.", "kcccccccccck", "kclccccccclk", "kccccccccccc", ".kkccccccck.", "...kkccck...", ".....kxk....", ".....kxk....", ".....kk.....", "............"], "glasses": ["............", "............", "............", "kkkkk..kkkkk", "kwwlk..kwwlk", "kwwwkkkkwwwk", "kwwwk..kwwwk", "kkkkk..kkkkk", "............", "............", "............", "............"], "mask": ["............", "..kkkkkkkk..", ".kwwwwwwwwk.", "kwwkkwwkkwwk", "kwkkkwwkkkwk", "kwwwwwwwwwwk", "kwwwwkkwwwwk", ".kwwcwwcwwk.", ".kwwwccwwwk.", "..kwwwwwwk..", "...kkkkkk...", "............"], "wood": ["............", "..kkkkkkk...", ".kcdcccdck..", ".kccdcccdck.", ".kdcccdccck.", ".kccdcccdck.", ".kccccdccck.", ".kcdccccdck.", ".kccdccccck.", "..kkkkkkkk..", "............", "............"], "petal": ["............", "....kkk.....", "...kclck....", "..kccllck...", "..kccccck...", "..kcccccck..", "...kcccdck..", "...kccddck..", "....kcdck...", ".....kkk....", "............", "............"], "flame": ["......k.....", ".....kck....", ".....kck.k..", "....kcck.kk.", "...kccxck.k.", "..kccxxcck..", "..kcxxwxck..", "..kcxwwxck..", "..kcxxwxck..", "...kcxxck...", "....kkkk....", "............"], "cloth": ["............", "...kkkkkk...", "..kccllcck..", ".kcccccccck.", ".kcccdcccck.", ".kccdccdcck.", "kcccdccdccck", "kccdcccdccck", "kcdccccccdck", "kkkkkkkkkkkk", "............", "............"], "dust": ["............", "....kkkk....", "...kxkkxk...", "....kxxk....", "...kccccck..", "..kccclccck.", "..kclccccck.", "..kccccccck.", "..kcccccddk.", "...kkkkkkk..", "..l.....l...", "............"], "ring": ["............", "....kkkk....", "...kxxxxk...", "..kxkkkkxk..", ".kxk....kxk.", ".kxk....kxk.", ".kxk....kxk.", "..kxkkkkxk..", "...kxxxxk...", "....kckk....", "....kclk....", "....kkk....."], "horn": ["............", "..........k.", ".........klk", "........kcck", ".......kccdk", "......kccdk.", ".....kccdk..", "...kkccdk...", "..kccddk....", ".kcdddk.....", ".kkkkk......", "............"]},MRULE=[["眼鏡", "glasses"], ["面具", "mask"], ["齒輪", "gear"], ["鐘鎚", "hammer"], ["髮簪", "pin"], ["扇", "fan"], ["王冠", "crown"], ["珊瑚冠", "crown"], ["冠", "crown"], ["鐮刃", "blade"], ["飛刀", "blade"], ["權杖", "staff"], ["杖", "staff"], ["法典", "book"], ["聖典", "book"], ["冥書", "page"], ["頁", "page"], ["斗篷", "cloth"], ["面紗", "wisp"], ["繃帶", "spool"], ["提線", "spool"], ["絲", "spool"], ["弦", "spool"], ["項圈", "ring"], ["鱗粉", "dust"], ["樹皮", "wood"], ["花瓣", "petal"], ["種子", "seed"], ["蜜", "flask"], ["毒囊", "flask"], ["毒腺", "flask"], ["吸盤", "flask"], ["孢囊", "flask"], ["囊", "flask"], ["孢子", "mush"], ["菇", "mush"], ["菌", "mush"], ["燭芯", "flame"], ["餘燼", "flame"], ["燼火", "flame"], ["精華", "flame"], ["靈核", "orb"], ["翅膀", "wing"], ["薄膜", "wing"], ["羽膜", "wing"], ["炎翼", "wing"], ["羽", "feather"], ["鉗", "claw"], ["爪", "claw"], ["毒針", "fang"], ["牙", "fang"], ["角", "horn"], ["骨", "bone"], ["魂", "wisp"], ["霧", "wisp"], ["鬚", "tail"], ["尾", "tail"], ["凝膠", "goo"], ["凝珠", "goo"], ["泥塊", "goo"], ["黏液", "goo"], ["甲殼", "plate"], ["鎧片", "plate"], ["盾片", "plate"], ["護手", "plate"], ["頭盔", "plate"], ["鏡甲", "plate"], ["鱗", "scale"], ["皮", "scale"], ["寶石", "crystal"], ["晶石", "crystal"], ["冰晶", "crystal"], ["結晶", "crystal"], ["碎片", "crystal"], ["晶", "crystal"], ["寶珠", "orb"], ["眼珠", "orb"], ["水晶體", "orb"], ["瞳", "orb"], ["核", "orb"], ["心", "orb"], ["盔", "plate"], ["屑", "dust"], ["光環", "ring"], ["劍", "blade"], ["之翼", "wing"], ["鐐銬", "ring"], ["書籤", "page"], ["燈", "flame"], ["儀", "orb"], ["天秤", "crown"]],_mic={};
function micType(n){for(const[k,t]of MRULE)if(n.includes(k))return t;return 'orb'}
function micCanvas(n){if(_mic[n])return _mic[n];const T=MICON[micType(n)],c=cv(12,12),g=c.getContext('2d'),col=matCol(n),b=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)||200);
  const P={k:'#140f18',c:col,d:`rgb(${b.map(v=>v*.6|0)})`,l:`rgb(${b.map(v=>Math.min(255,v*.5+128)|0)})`,w:'#f0ece0',x:'#f0be3c',G:'#5ab43c'};
  for(let y=0;y<12;y++)for(let x=0;x<12;x++){const ch=T[y][x];if(ch!=='.'){g.fillStyle=P[ch]||col;g.fillRect(x,y,1,1)}}c.url=c.toDataURL();_mic[n]=c;return c}
const micImg=n=>`<img class="mic" src="${micCanvas(n).url}" alt="">`;
function rMats(){const e=Object.entries(pl.mats).sort((a,b)=>matTier(a[0])-matTier(b[0])||(isBossMat(b[0])-isBossMat(a[0])));return `<p class="lead">打倒魔物掉落的素材。<span class="tglg"><i class="g1"></i>白光＝第一章　<i class="g2"></i>綠光＝第二章　<i class="g3"></i>藍光＝第三章　<i class="g4"></i>紫光＝第四章　<em class="bmt">王</em><span style="color:#ffd34a">金字＝魔王素材</span></span></p><div class="eqg">`+(e.length?e.map(([n,c])=>`<div class="eqi mi g${matTier(n)}${isBossMat(n)?' bm':''}"><span class="nm"><b>${micImg(n)}${matN(n)}</b><u>× ${c}</u></span></div>`).join(''):'<p class="hint2">還沒有素材，去打魔物吧！</p>')+`</div>`}
/* ===== 成就 ===== */
const ACH=[['kill','初出茅廬','擊倒魔物',s=>STA.kills,[10,50,200,500,1000],[50,150,400,1000,2000]],
 ['boss','王者獵人','擊敗 BOSS',s=>STA.boss,[1,5,10,20],[200,600,1500,3000]],
 ['floor','地城探索者','通關樓層',s=>totalCleared(),[1,3,5,10],[150,500,1200,5000]],
 ['slime','史萊姆剋星','擊倒史萊姆',s=>STA.slimes,[20,100],[80,300]],
 ['mat','收藏家','收集素材',s=>STA.mats,[10,50,200,500],[60,250,800,2000]],
 ['gold','小富翁','累計獲得金幣',s=>STA.goldTotal,[100,1000,5000,20000],[50,300,1000,3000]],
 ['chest','寶箱獵人','開啟寶箱',s=>STA.chests,[3,10,20],[100,400,1000]],
 ['lv','冒險老手','阿祥等級',s=>pl.lv,[5,10,20,30],[100,300,800,2000]],
 ['die','越挫越勇','倒下次數',s=>STA.deaths,[1,5],[30,100]],
 ['hong','第一章完結','擊敗第一章魔王 阿鴻',s=>STA.bossSet['1-10']?1:0,[1],[5000]],
 ['jie','第二章完結','擊敗第二章魔王 阿稭',s=>STA.bossSet['2-10']?1:0,[1],[8000]],
 ['zhi','第三章完結','擊敗第三章魔王 阿智',s=>STA.bossSet['3-10']?1:0,[1],[12000]],
 ['wei','終焉','擊敗最終魔王 阿偉',s=>STA.bossSet['4-10']?1:0,[1],[50000]],
 ['ch4','終焉挑戰者','通關第四章樓層',s=>Object.values(cleared4).filter(Boolean).length,[1,3,6,9],[5000,10000,16000,25000]],
 ['ch3','時之旅人','通關第三章樓層',s=>Object.values(cleared3).filter(Boolean).length,[1,3,6,9],[2000,4000,7000,12000]]];
function achRows(){const out=[];for(const[id,nm,desc,fn,tiers,rw]of ACH){const v=fn();tiers.forEach((t,i)=>{const done=v>=t,key=id+i;out.push({key,nm:nm+(tiers.length>1?' '+'ⅠⅡⅢⅣⅤ'[i]:''),desc:desc+' '+t.toLocaleString()+(id==='lv'?' 級':id==='gold'?' G':id==='floor'?' 層':id==='die'?' 次':' '),v:Math.min(v,t),t,done,rw:rw[i],claimed:!!STA.claimed[key]})})}return out}
function rAch(){const rows=achRows(),done=rows.filter(r=>r.done).length,can=rows.filter(r=>r.done&&!r.claimed);
  return `<p class="lead">旅人凱爾會記下你的冒險。完成成就後可以領取金幣獎勵。已完成 <strong>${done} / ${rows.length}</strong></p>${can.length>1?`<div class="acts" style="margin:0 0 8px"><button class="pri" data-act="claimall">全部領取（${can.reduce((a,r)=>a+r.rw,0)} G）</button></div>`:''}<div class="achl">`+
   rows.map(r=>`<div class="achi${r.done?' done':''}${r.claimed?' got':''}"><div class="an"><b>${r.done?'★':'☆'} ${r.nm}</b><small>${r.desc}</small><div class="ab"><i style="width:${(r.v/r.t*100).toFixed(1)}%"></i></div><small class="ap">${r.v.toLocaleString()} / ${r.t.toLocaleString()}</small></div><div class="ar"><span>${r.rw} G</span>${r.claimed?'<em>已領取</em>':`<button class="pri" data-act="claim" data-v="${r.key}" ${r.done?'':'disabled'}>領取</button>`}</div></div>`).join('')+`</div>`}
function rStatsAll(){const kk=Object.entries(STA.kk||{}).sort((a,b)=>b[1]-a[1]);const row=(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`;
  return `<div class="derive">${row('擊倒魔物',STA.kills)}${row('擊敗 BOSS',STA.boss)}${row('通關樓層',totalCleared())}${row('累計金幣',STA.goldTotal.toLocaleString()+' G')}${row('收集素材',STA.mats)}${row('開啟寶箱',STA.chests)}${row('倒下次數',STA.deaths)}${row('阿祥等級',pl.lv)}</div><h4>擊倒紀錄</h4><div class="eqg">`+(kk.length?kk.map(([k,n])=>`<div class="eqi"><span class="nm"><b>${MOBNAME[k]||k}</b><u>× ${n}</u></span></div>`).join(''):'<p class="hint2">還沒有擊倒紀錄</p>')+`</div>`}
const MOBNAME={slime:'史萊姆',gslime:'綠史萊姆',bat:'蝙蝠',skel:'骷髏',mush:'毒菇',ghost:'幽靈',rat:'鼠',spider:'毒蛛',spiderling:'小蜘蛛',frog:'沼蛙',plant:'食人花',beetle:'鐵甲蟲',imp:'小惡魔',wisp:'火靈',golem:'岩魔像',lizard:'熔岩蜥',lich:'骷髏術士',frostling:'冰晶怪',icebat:'冰蝠',snowmage:'雪法師',sporeling:'孢子菇',leech:'水蛭',shroomknight:'菇騎士',skelarcher:'骷髏弓手',bonehound:'骨犬',wraith:'怨靈',crystalgolem:'水晶魔像',gemscarab:'寶石甲蟲',prism:'稜鏡',shade:'暗影',voideye:'虛空之眼',nightstalker:'夜行者',magmaslime:'熔岩史萊姆',firebat:'火蝠',salamander:'火蜥蜴',ashknight:'灰燼騎士',cinderwraith:'餘燼怨靈',ashlich:'灰燼術士',boss:'BOSS'};
function claimAch(key){const r=achRows().find(q=>q.key===key);if(!r||!r.done||STA.claimed[key])return;STA.claimed[key]=1;pl.gold+=r.rw;0;sfx('level')}
/* 已通知過的成就記在存檔（STA.achSeen），重新登入不再重複；舊存檔第一次載入時，已達成的成就直接記為已通知 */
function checkAch(){if(typeof ONLINE==='undefined'||!ONLINE)return;const done=achRows().filter(r=>r.done);if(!Array.isArray(STA.achSeen)){STA.achSeen=done.map(r=>r.nm);return}for(const r of done)if(!STA.achSeen.includes(r.nm)){STA.achSeen.push(r.nm);logLoot(`達成成就 <b class="ac">★ ${r.nm}</b>`)}}

const infoEl=document.getElementById('info');let infoK='';
function updateInfo(){const h=Math.floor(gMin/60),m=Math.floor(gMin%60),night=nightF()>.6,W=WEATHERS[weather],ic=night&&weather==='sun'?'☾':W.i;infoEl.title=wxDesc(weather);const k=gDay+'|'+h+'|'+m+'|'+weather+'|'+pl.gold+'|'+scene+curFloor+curCh+'|'+twDow()+'|'+(MOD&&MOD.n||0);if(k===infoK)return;infoK=k;
  infoEl.innerHTML=`<span class="wx">${ic}</span><span>${scene==='dungeon'?(MOD&&MOD.kind==='rift'?'🌀 無盡裂隙 第 '+MOD.n+' 層'+(MOD.run&&MOD.run.c?' '+RCURSE[MOD.run.c].ic:''):CHN[curCh]+'・地下 '+curFloor+' 層'):String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+'　'+W.n+' '+SEASONS[seasonAt()].i}</span><span class="gd"><i></i>${pl.gold.toLocaleString()} G</span>${evChip()}`;
  const sh=document.getElementById('shafts');if(scene==='village')sh.style.opacity=String(Math.max(0,(1-nightF())*(1-cloudP*.8-fogP*.5)).toFixed(2))}

function syncParty(){setTimeout(()=>allies.sort((a,b)=>pl.party.indexOf(a.id)-pl.party.indexOf(b.id)),0);for(const id of pl.party)if(id&&!allies.find(a=>a.id===id)&&ALLY_C[id])allies.push(makeAlly(id));for(let i=allies.length-1;i>=0;i--)if(!pl.party.includes(allies[i].id))allies.splice(i,1);try{const A=aeqArr();for(let i=0;i<3;i++)if(!pl.party[i]&&Object.values(A[i]).some(Boolean)){A[i]={};say('隊友離隊，裝備已卸下放回背包')}for(const a of allies)if(a.max)allyStats(a,false)}catch(_){}updateAllyHud()}
function engage(t){for(const a of allies){if(a.ko>0)continue;a.combat=8;if(t&&t.hp>0)a.target=t}}
function allyHit(a,s,mult,skill,arrow){mult*=(1+petP('atk'))*wxEl(ALLY_DEF[a.id].el);if(!losOK(a.x,a.y,s.x,s.y))return;if(skill)mult*=1+(a.lv||1)*.012;const dmg=bossGuard(s,Math.max(1,Math.round(a.atk*mult*(1+.15*AF('team'))*atM()*(.85+Math.random()*.3))),['magic','heal','mana'].includes(ALLY_DEF[a.id].role)?'mag':'phys',a);const was=s.hp;s.hp-=dmg;dmgRec(a.id,Math.min(dmg,Math.max(0,was)));s.hurt=.18;const dx=s.x-a.x,dy=s.y-a.y,k=Math.hypot(dx,dy)||1;s.kx=dx/k*(skill?220:110);s.ky=dy/k*(skill?220:110);
  burst(s.x,s.y-10,arrow?['#e8e0c8','#a8c8ff']:skill?['#ffb040','#ffe080','#ffffff']:['#ffd8a0','#ffffff'],skill?14:5,skill?90:45);pop(s.x,s.y-26,dmg,arrow?'#cfe0ff':skill?'#ffc860':'#ffe8c8');sfx('hit');if(skill){if(SET.shake)shake=.18;const D=ALLY_DEF[a.id];if(D.role==='atk')pop(a.x,a.y-56,D.skill+(D.dumb?'':'！'),D.dumb?'#a8d8ff':'#ffb040');if(D.dumb){if(s.hp>0&&Math.random()<.45){s.dumb=5;s.wa=Math.random()*7;pop(s.x,s.y-40,'智力下降','#a8d8ff')}}else if(D.role==='atk'&&s.hp>0&&Math.random()<.4){s.stun=2;pop(s.x,s.y-40,'暈眩','#fff080')}}if(D.tank){tauntMob(s,a,4);for(const q of slimes)if(q!==s&&q.hp>0&&q.kind&&q.kind!=='slime'&&q.kind!=='gslime'&&Math.hypot(q.x-a.x,q.y-a.y)<120)tauntMob(q,a,4)}
  if(was>0&&s.hp<=0)killSlime(s)}
function moveAlly(a,tx,ty,sp,dt){sp*=1+petP('spd');const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d<1){a.moving=false;return d}const st=Math.min(sp*dt,d),mx=dx/d*st,my=dy/d*st;
  if(!blocked(a.x+mx,a.y,6,3))a.x+=mx;if(!blocked(a.x,a.y+my,6,3))a.y+=my;a.moving=true;a.walk+=dt;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');return d}
function sepAllies(dt){const A=allies.filter(a=>a.ko<=0),all=[pl,...A],R0=26;
  for(let i=1;i<all.length;i++)for(let j=0;j<i;j++){const a=all[i],b=all[j];let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d>=R0)continue;if(d<.01){const an=(i*2.4+j)%6.28;dx=Math.cos(an);dy=Math.sin(an);d=1}
    const push=Math.min((R0-d)*.5,90*dt+ (R0-d)*.15),ux=dx/d,uy=dy/d;
    const mv=(o,k)=>{if(o===pl)return;const nx=o.x+ux*push*k,ny=o.y+uy*push*k;if(!blocked(nx,o.y,6,3))o.x=nx;if(!blocked(o.x,ny,6,3))o.y=ny};
    if(b===pl)mv(a,2);else{mv(a,1);mv(b,-1)}}}
function updateAllies(dt){updateArrows(dt);const last=trail[trail.length-1];if(!last||Math.hypot(last[0]-pl.x,last[1]-pl.y)>4){trail.push([pl.x,pl.y]);if(trail.length>80)trail.shift()}
  allies.forEach((a,i)=>{a.blinkT-=dt;if(a.blinkT<0)a.blinkT=2.5+Math.random()*3;a.ghost=a.ghost>a.hp?Math.max(a.hp,a.ghost-dt*40):a.hp;
    if(a.ko>0){a.chg=null;a.ko-=dt;a.moving=false;if(a.ko<=0){a.hp=Math.round(a.max*.5);say(a.name+'重新站起來了');sfx('heal')}return}
    a.inv=Math.max(0,a.inv-dt);a.atkT-=dt*(TB.agi>0?1+(TB.agiP||.25)*1.2:1);a.skT-=dt;a.mp=Math.min(a.maxMp,a.mp+dt*(scene==='village'&&pl.x<RX(450)*F?4:.2));a.punch=Math.max(0,a.punch-dt);a.combat-=dt;
    if(a.combat<=0&&a.hp<a.max)a.hp=Math.min(a.max,a.hp+dt*(scene==='village'&&pl.x<RX(450)*F?16:2));
    const FREE=scene==='dungeon'&&DG&&DG.door&&boss&&boss.hp>0&&boss.active&&inBossRoom(a.x,a.y);if(FREE)a.combat=Math.max(a.combat,.5);/* 魔王房：隊友自由行動，不被拉回玩家身邊 */
    if(!FREE&&Math.hypot(a.x-pl.x,a.y-pl.y)>320){const b=BASE[pl.dir];a.x=pl.x-Math.cos(b)*24;a.y=pl.y-Math.sin(b)*24;a.combat=0}
    if(a.chg){const c=a.chg;c.t+=dt;a.moving=false;a.walk=0;if(c.ok&&!c.ok()){a.chg=null;a.skT=Math.max(a.skT,1);pop(a.x,a.y-58,'中斷','#c8c0b0')}else{if(Math.random()<dt*14)parts.push({x:a.x+(Math.random()-.5)*20,y:a.y-4,vx:0,vy:-36,life:.5,col:c.col});if(c.t>=c.dur){a.chg=null;c.go()}}return}
    const D=ALLY_DEF[a.id];const startChg=(dur,col,ok,go,tx,ty)=>{a.chg={t:0,dur,col,ok,go};a.dir=Math.abs(tx-a.x)>Math.abs(ty-a.y)?(tx>a.x?'right':'left'):(ty>a.y?'down':'up');pop(a.x,a.y-58,'詠唱…','#e8e0f8')};if(D.role==='mana'){if(canCast(a)){const team=[pl].concat(allies.filter(q=>q!==a&&q.ko<=0&&q.id!=='song'));let w=null,wr=.6;for(const o of team){const r=o.mp/o.maxMp;if(r<wr&&Math.hypot(o.x-a.x,o.y-a.y)<ALLY_COST[a.id][2]){wr=r;w=o}}
      if(w){startChg(1,'#8ab8ff',()=>w===pl||w.ko<=0,()=>{const v=12+a.lv*4.5,b4=w.mp;w.mp=Math.min(w.maxMp,w.mp+v);pop(a.x,a.y-58,D.skill,'#9cc8ff');pop(w.x,w.y-52,'MP +'+Math.round(w.mp-b4),'#8ab8ff');for(let k=0;k<18;k++){const an=Math.random()*PI*2,r=6+Math.random()*14;parts.push({x:w.x+Math.cos(an)*r,y:w.y-20+Math.sin(an)*r*.6,vx:0,vy:-30-Math.random()*30,life:.6+Math.random()*.4,col:k%3?'#8ab8ff':'#e8f0ff'})}ytFx.push({x:a.x,y:a.y,t:0});sfx('heal');cast(a);a.punch=.3;a.dir=Math.abs(w.x-a.x)>Math.abs(w.y-a.y)?(w.x>a.x?'right':'left'):(w.y>a.y?'down':'up')},w.x,w.y);return}}}else if(D.role==='heal'){if(canCast(a)){const team=[{o:pl,max:pl.max}].concat(allies.filter(q=>q.ko<=0).map(q=>({o:q,max:q.max})));let w=null,wr=.7;for(const m of team){const r=m.o.hp/m.max-(D.pri&&m.o===pl?.15:0);if(r<wr){wr=r;w=m}}
      if(w&&Math.hypot(w.o.x-a.x,w.o.y-a.y)<ALLY_COST[a.id][2]){startChg(.8,D.pri?'#ffb0d8':'#9cf0a0',()=>w.o===pl||w.o.ko<=0,()=>{const v=D.pri?26+a.lv*9:30+a.lv*8,b4=w.o.hp;w.o.hp=Math.min(w.max,w.o.hp+v);const got=Math.round(w.o.hp-b4);pop(a.x,a.y-58,D.pri?D.skill:D.skill+'！',D.pri?'#ffb0d8':'#9cf0c0');if(D.pri)for(let k=0;k<6;k++)hearts.push({x:w.o.x+(Math.random()-.5)*26,y:w.o.y-30-Math.random()*16,t:0,vx:(Math.random()-.5)*14});pop(w.o.x,w.o.y-52,'+'+got,'#9cf0a0');for(let k=0;k<20;k++){const an=Math.random()*PI*2,r=6+Math.random()*14;parts.push({x:w.o.x+Math.cos(an)*r,y:w.o.y-20+Math.sin(an)*r*.6,vx:0,vy:-30-Math.random()*30,life:.6+Math.random()*.4,col:k%3?'#9cf0a0':'#f4fff0'})}healFx.push({x:w.o.x,y:w.o.y,t:0});sfx('heal');cast(a);a.punch=.3;a.dir=Math.abs(w.o.x-a.x)>Math.abs(w.o.y-a.y)?(w.o.x>a.x?'right':'left'):(w.o.y>a.y?'down':'up')},w.o.x,w.o.y);return}}}
    let T=null;if(a.combat>0){T=a.target&&a.target.hp>0&&(FREE||Math.hypot(a.target.x-pl.x,a.target.y-pl.y)<280)&&seeMe(a.target)?a.target:null;
      if(!T){let bd=FREE?900:230;for(const s of slimes){if(s.hp<=0||!seeMe(s))continue;const d=Math.hypot(s.x-a.x,s.y-a.y);if(d<bd&&(FREE?inBossRoom(s.x,s.y):Math.hypot(s.x-pl.x,s.y-pl.y)<260)){bd=d;T=s}}a.target=T}if(!T)a.combat=0}
    if(T&&D.role!=='atk'){const d=Math.hypot(T.x-a.x,T.y-a.y);if(d>150)moveAlly(a,T.x,T.y,100,dt);else if(d<70){const k=d||1;moveAlly(a,a.x-(T.x-a.x)/k*30,a.y-(T.y-a.y)/k*30,90,dt)}else{a.moving=false}
      a.dir=Math.abs(T.x-a.x)>Math.abs(T.y-a.y)?(T.x>a.x?'right':'left'):(T.y>a.y?'down':'up');
      if(d<=ALLY_COST[a.id][2]&&D.role==='magic'&&canCast(a)&&a.punch<=.15){const TT=T;startChg(1,D.el==='fire'?'#ff9a40':'#7ad0ff',()=>TT.hp>0,()=>{cast(a);pop(a.x,a.y-58,D.skill+'！',D.el==='fire'?'#ffa860':'#7ad0ff');splashes.push({a,T:TT,t:0,hit:false,el:D.el,sx:a.x,sy:a.y-34});a.atkT=1.2;a.punch=.35;sfx('throw')},T.x,T.y);return}
      if(d<=Math.max(170,ALLY_COST[a.id][2])){if(D.role==='range'&&canCast(a)&&d<=ALLY_COST[a.id][2]){cast(a);pop(a.x,a.y-58,D.skill+'！','#cfe0ff');arrows.push({a,T,x:a.x,y:a.y-22,m:1.2,delay:0},{a,T,x:a.x,y:a.y-22,m:1.2,delay:.16});a.atkT=1.1;a.punch=.2;sfx('throw')}else if(a.atkT<=0&&a.punch<=.15){arrows.push({a,T,x:a.x,y:a.y-22,m:1,delay:0,orb:D.role==='range'?0:D.role==='magic'?(D.el==='fire'?'#ff8a30':'#4ab8ff'):D.role==='mana'?'#8ab8ff':D.pri?'#ff8ac0':'#9cf0a0'});a.atkT=D.role==='range'?1.1:1.4;a.punch=.12;sfx('throw')}}}
    else if(T){const d=Math.hypot(T.x-a.x,T.y-a.y);if(d>22)moveAlly(a,T.x-(T.x>a.x?16:-16),T.y,108,dt);else{a.moving=false;a.dir=Math.abs(T.x-a.x)>Math.abs(T.y-a.y)?(T.x>a.x?'right':'left'):(T.y>a.y?'down':'up');
        if(canCast(a)){cast(a);allyHit(a,T,ALLY_DEF[a.id].dumb?1.6:1.8,true);a.atkT=.8;a.punch=.25}else if(a.atkT<=0){allyHit(a,T,1,false);a.atkT=.8;a.punch=.16}}}
    else{const idx=Math.max(0,trail.length-1-(i+1)*9-(petPos?6:0)),p=trail[idx]||[pl.x,pl.y];const d=Math.hypot(p[0]-a.x,p[1]-a.y);if(d>8&&Math.hypot(pl.x-a.x,pl.y-a.y)>30)moveAlly(a,p[0],p[1],Math.max(pl.spd*1.08,d>80?150:0),dt);else{a.moving=false;a.walk=0}}
    for(const s of slimes){if(s.hp<=0||a.inv>0||s.z>=3||s.stun>0||(s.kind&&s.kind!=='slime'&&s.kind!=='gslime'))continue;if(Math.hypot(s.x-a.x,s.y-a.y)<16){const dm=Math.max(2,(s.dmg||18)-a.def);a.hp=Math.max(0,a.hp-dm);a.inv=1;pop(a.x,a.y-50,dm,'#ff9a8a');sfx('hurt');engage(s);
        if(a.hp<=0){a.ko=12;a.combat=0;a.target=null;say(a.name+'倒下了……12 秒後會重新站起來')}break}}});updateAllyHud()}
function drawAlly(a){const X=Math.round(a.x)-camX,Y=Math.round(a.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);if(!a.custom)return;
  if(a.ko>0){ctx.globalAlpha=.45;drawCustom(a.custom,X,Y,'down',false,0,0,a);ctx.globalAlpha=1;return}
  if(a.inv>0&&Math.floor(a.inv*18)%2)return;const b=BASE[a.dir],lx=a.punch>0?Math.round(Math.cos(b)*3):0,ly=a.punch>0?Math.round(Math.sin(b)*3):0;drawCustom(a.custom,X+lx,Y+ly,a.dir,a.moving,a.walk,0,a)}
function drawHealFx(dt){for(let i=healFx.length-1;i>=0;i--){const h=healFx[i];h.t+=dt;if(h.t>.6){healFx.splice(i,1);continue}const X=Math.round(h.x)-camX,Y=Math.round(h.y)-camY,r=8+h.t*40;ctx.globalAlpha=1-h.t/.6;ctx.fillStyle='#9cf0a0';for(let a=0;a<PI*2;a+=.12)ctx.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.4),1,1);ctx.globalAlpha=1}}
function updateArrows(dt){for(let i=arrows.length-1;i>=0;i--){const r=arrows[i];if(r.delay>0){r.delay-=dt;if(r.delay<=0){r.x=r.a.x;r.y=r.a.y-22;if(r.m>1)sfx('throw')}continue}
  const T=r.T;if(!T||T.hp<=0){arrows.splice(i,1);continue}const tx=T.x,ty=T.y-10-T.z,dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy),st=380*dt;r.ang=Math.atan2(dy,dx);
  if(d<=st+4){arrows.splice(i,1);allyHit(r.a,T,r.m,false,true);continue}r.x+=dx/d*st;r.y+=dy/d*st}}
function drawArrows(){for(const r of arrows){if(r.delay>0||r.ang===undefined)continue;if(r.orb){const X=Math.round(r.x-camX),Y=Math.round(r.y-camY);ctx.globalAlpha=.35;ctx.fillStyle=r.orb;ctx.fillRect(X-4,Y-4,8,8);ctx.globalAlpha=1;ctx.fillRect(X-2,Y-2,5,5);ctx.fillStyle='#fff';ctx.fillRect(X-1,Y-1,2,2);continue}const co=Math.cos(r.ang),si=Math.sin(r.ang),X=r.x-camX,Y=r.y-camY;
  for(let k=-7;k<=2;k++){ctx.fillStyle=k>=1?'#d8dce8':k<=-6?'#f4f0e6':'#8a5a32';ctx.fillRect(Math.round(X+co*k),Math.round(Y+si*k),1,1)}ctx.fillStyle='#f4f0e6';ctx.fillRect(Math.round(X-co*6-si),Math.round(Y-si*6+co),1,1);ctx.fillRect(Math.round(X-co*6+si),Math.round(Y-si*6-co),1,1)}}
function drawStun(){for(const s of slimes){if(s.dumb>0&&s.hp>0){const X=Math.round(s.x)-camX,Y=Math.round(s.y-s.z)-camY-(s.kind==='boss'?150:s.kind==='skel'?52:30)+Math.round(Math.sin(time*4)*2);ctx.fillStyle='#0c1020';ctx.fillRect(X-3,Y-6,7,11);ctx.fillStyle='#a8d8ff';ctx.fillRect(X-2,Y-5,5,1);ctx.fillRect(X+2,Y-4,1,2);ctx.fillRect(X,Y-2,2,1);ctx.fillRect(X,Y-1,1,2);ctx.fillRect(X,Y+2,1,2)}if(!(s.stun>0)||s.hp<=0)continue;const X=Math.round(s.x)-camX,Y=Math.round(s.y-s.z)-camY-24;for(let i=0;i<3;i++){const a=time*5+i*2.1,x=Math.round(X+Math.cos(a)*9),y=Math.round(Y+Math.sin(a)*3);ctx.fillStyle='#fff080';ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}}}
const ahudC=document.getElementById('ahudC');
function updateAllyHud(){const k=allies.map(a=>a.id+ALLY_LV[a.id].lv+(a.ko>0?'ko':Math.round(a.hp)+'/'+a.max+'/'+Math.round(a.mp))).join('|');if(ahudC._k===k)return;ahudC._k=k;
  if(ahudC.children.length!==allies.length||[...ahudC.children].some((r,i)=>r.dataset.id!==allies[i].id||r.dataset.lv!=ALLY_LV[allies[i].id].lv)){ahudC.innerHTML='';for(const a of allies){const r=document.createElement('div');r.className='ahud'+(ALLY_DEF[a.id].role==='heal'?' heal':ALLY_DEF[a.id].role==='range'?' range':ALLY_DEF[a.id].role==='mana'?' mana':ALLY_DEF[a.id].role==='magic'?(ALLY_DEF[a.id].el==='fire'?' magic fire':' magic'):'');r.dataset.id=a.id;r.dataset.lv=ALLY_LV[a.id].lv;r.innerHTML='<canvas width="40" height="40"></canvas><div><b></b><div class="ln"><i class="fl"></i></div><div class="ln mp"><i class="fm"></i></div><span></span></div>';const f=ALLY_C[a.id]&&ALLY_C[a.id].face;if(f){const g=r.querySelector('canvas').getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(f,0,0,40,40)}r.querySelector('b').innerHTML=a.name+' <em>Lv '+ALLY_LV[a.id].lv+'</em>';ahudC.appendChild(r)}}
  allies.forEach((a,i)=>{const r=ahudC.children[i];r.querySelector('.fl').style.width=(a.hp/a.max*100).toFixed(1)+'%';r.querySelector('.fm').style.width=(a.mp/a.maxMp*100).toFixed(1)+'%';r.querySelector('span').textContent=a.ko>0?'倒下':Math.round(a.hp)+' / '+a.max;r.classList.toggle('ko',a.ko>0)})}

/* ===== 角色數值／技能／裝備 ===== */
const ITEMS={
 w1:{slot:'weapon',name:'旅人短劍',atk:3,desc:'輕巧好用的短劍。'},
 w2:{slot:'weapon',name:'鐵匠長劍',atk:7,agi:-1,desc:'葛倫打造的長劍，沉但鋒利。'},
 w3:{slot:'weapon',name:'學者手杖',atk:1,int:4,desc:'刻有符文的手杖，能提升魔力。'},
 a1:{slot:'armor',name:'旅行斗篷',def:2,desc:'擋風遮雨的藍色斗篷。'},
 a2:{slot:'armor',name:'鑲釘皮甲',def:5,agi:-1,desc:'厚實耐打的皮甲。'},
 a3:{slot:'armor',name:'學者長袍',def:1,int:3,desc:'寬鬆的長袍，便於施法。'},
 c1:{slot:'acc',name:'幸運草護符',agi:2,desc:'據說能帶來好運。'},
 c2:{slot:'acc',name:'生命墜飾',vit:3,desc:'溫暖的紅色寶石。'},
 c3:{slot:'acc',name:'魔力戒指',mp:15,desc:'戒面閃著藍光。'}};
const SLOTN={weapon:'武器',armor:'防具',acc:'飾品'},STATN={str:'力量',vit:'體力',int:'智力',agi:'敏捷'};
const STATD={str:'提升攻擊力（每點 +2）',vit:'提升生命上限與防禦',int:'提升魔力上限與魔法攻擊（彈鼻屎）',agi:'提升移動速度'};
const SKILLS={nose:{name:'彈鼻屎',mp:6,cd:3,range:256,lv:5,el:'毒',desc:'單體毒屬性魔法攻擊：按住先挖鼻孔蓄力（至少 0.4 秒），放開後用手指把鼻屎彈向鎖定的敵人。蓄力越久傷害越高（90%～200% 魔法攻擊力），並有 30%～70% 機率讓敵人中毒 4 秒，每秒受到傷害。傷害隨「智力」提升。'}};
Object.assign(pl,{base:{str:5,vit:5,int:5,agi:5},pts:5,eq:{weapon:'w1',armor:'a1',acc:null},bag:Object.keys(ITEMS),slot:['nose',null],kills:0,spin:0,dash:0,cd:0,atkP:10,defP:2,spd:100});
function totals(){const t={...pl.base,atk:0,def:0,mp:0};{const bb=blessStats();for(const k in bb)t[k]+=bb[k]}for(const id of Object.values(pl.eq)){if(!id)continue;for(const k of['str','vit','int','agi','atk','def','mp'])t[k]+=itemStat(id,k)}return t}
function derive(t){return{max:Math.round((60+t.vit*8+pl.lv*10)*(1+riftB('hp'))),maxMp:20+t.int*4+t.mp+pl.lv*2,atk:4+t.str*2+t.atk,matk:Math.round(4+t.int*2.5)+pl.lv,def:Math.floor(t.vit/2)+t.def,spd:Math.round(100+36*(1-Math.exp(-t.agi/30)))}}
function recalc(full){const d=derive(totals()),hr=pl.max?pl.hp/pl.max:1;pl.max=d.max;pl.maxMp=d.maxMp;pl.atkP=d.atk;pl.matkP=d.matk;pl.defP=d.def;pl.spd=d.spd;
  if(full){pl.hp=pl.max;pl.mp=pl.maxMp}else{pl.hp=Math.max(1,Math.min(pl.max,Math.round(pl.max*hr)));pl.mp=Math.min(pl.mp,pl.maxMp)}pl.ghost=Math.min(Math.max(pl.ghost,pl.hp),pl.max)}
recalc(true);
const pops=[];function pop(x,y,t,c){const s=typeof t==='number'?String(Math.round(t)):String(t),sk=/！$/.test(s)&&s.length>=3;/* 技能名稱提示字（「XXX！」）往上移、停久一點、字大一點 */pops.push({x,y:sk?y-30:y,t:s,c,life:sk?1.3:.9,sk:sk?1:0,age:0})}
function killSlime(s){if(s.kind==='wboss')return;if(riftB('vamp')&&pl.hp>0)pl.hp=Math.min(pl.max,pl.hp+pl.max*riftB('vamp'));if(AF('killheal')&&pl.hp>0)pl.hp=Math.min(pl.max,pl.hp+pl.max*.03*AF('killheal'));if(s.siege)siegeKill(s);else{dropGold(s);dropMat(s)}dropHeart(s);STA.kills++;petOnKill(s);xmOnKill(s);STA.kk=STA.kk||{};const kn=s.kind||'slime';STA.kk[kn]=(STA.kk[kn]||0)+1;if(!s.kind||s.kind==='slime'||s.kind==='gslime'||s.kind==='magmaslime')STA.slimes++;if(s.kind==='boss'){STA.boss++;STA.bossSet[curCh+'-'+curFloor]=1;if(scene==='dungeon'&&cutOk()&&!cutSeen(curCh,'post')){const c=curCh;setTimeout(()=>{if(scene==='dungeon'&&curCh===c)cutPlay(c,'post')},2400)}}burst(s.x,s.y-10,['#7a3ab0','#d0a0ff','#4a1e78','#ffe070'],16,80);if(scene==='village'&&(!s.kind||s.kind==='slime'))setTimeout(()=>{if(scene==='village')spawnSlime()},4000);pl.kills++;sfx('kill');gainExp(s.kind==='boss'&&clr()[curFloor]?Math.round((s.exp||12)/2):(s.exp||12));if(s.kind==='boss')onBossDead(s)}
function hitSlime(s,mult,fromX,fromY,col,mag){mult*=1+petP('atk');if(!losOK(fromX??pl.x,fromY??pl.y,s.x,s.y))return;engage(s);if((s.kind==='boss'||s.kind==='wboss')&&AF('bossdmg'))mult*=1+.2*AF('bossdmg');let crit=0;if(AF('crit')&&Math.random()<.15*AF('crit')){mult*=2;crit=1}const dmg=bossGuard(s,Math.max(1,Math.round((mag?pl.matkP:pl.atkP)*mult*atM()*(.85+Math.random()*.3))),mag?'mag':'phys',pl);const was=s.hp;s.hp-=dmg;if(AF('leech')&&pl.hp>0)pl.hp=Math.min(pl.max,pl.hp+dmg*.05*AF('leech'));dmgRec('me',Math.min(dmg,Math.max(0,was)));s.hurt=.18;const dx=s.x-fromX,dy=s.y-fromY,k=Math.hypot(dx,dy)||1;s.kx=dx/k*150;s.ky=dy/k*150;if(SET.shake)shake=.12;
  burst(s.x,s.y-10,col?['#c8f060','#6a9a20']:['#ffffff','#d0a0ff'],6,50);if(crit)critFx(s,dmg);else pop(s.x,s.y-26,dmg,col||'#fff4d0');sfx('hit');if(was>0&&s.hp<=0)killSlime(s);return dmg}
/* ===== 技能：彈鼻屎（單體・毒屬性魔法） ===== */
const NOSE={min:.4,max:1.4,range:256};const boogers=[];let charge=null;
const ATK_RANGE=192,shots=[];
var actMouse=false;
/* J／攻擊鍵：直接鎖定射程內最近的敵人 */
function losOK(x0,y0,x1,y1){if(scene!=='dungeon'||!DG||!DG.solidAt)return true;const L=Math.hypot(x1-x0,y1-y0),n=Math.ceil(L/6);for(let i=1;i<n;i++){const t=i/n;if(t*L<6||(1-t)*L<10)continue;if(DG.solidAt(x0+(x1-x0)*t,y0-4+(y1-y0)*t))return false}return true}
const seeMe=s=>losOK(pl.x,pl.y,s.x,s.y);
function nearestFoe(R){let best=null,bd=R;for(const s of slimes){if(s.hp<=0||!seeMe(s))continue;const d=Math.hypot(s.x-pl.x,s.y-pl.y);if(d<=bd){bd=d;best=s}}return best}
function pickTargetR(R){if(mouseAim&&time-mouseAim.t<4){let best=null,bd=110;for(const s of slimes){if(s.hp<=0||Math.hypot(s.x-pl.x,s.y-pl.y)>R||!seeMe(s))continue;const d=Math.hypot(s.x-mouseAim.x,s.y-mouseAim.y);if(d<bd){bd=d;best=s}}return best}let best=null,bs=1e9;const b=BASE[pl.dir];for(const s of slimes){if(s.hp<=0||!seeMe(s))continue;const dx=s.x-pl.x,dy=s.y-pl.y,d=Math.hypot(dx,dy);if(d>R)continue;let rel=Math.atan2(dy,dx)-b;rel=Math.abs(Math.atan2(Math.sin(rel),Math.cos(rel)));const sc=d*(rel<1?1:1.8);if(sc<bs){bs=sc;best=s}}return best}
function fireShot(T){const sx=pl.x+(pl.dir==='left'?-8:pl.dir==='right'?8:0),sy=pl.y-26;let a;if(T&&T.hp>0)a=Math.atan2(T.y-12-(T.z||0)-sy,T.x-sx);else if(mouseAim&&time-mouseAim.t<4)a=Math.atan2(mouseAim.y-14-sy,mouseAim.x-sx);else a=BASE[pl.dir];const sp=430;shots.push({x:sx,y:sy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:ATK_RANGE/sp+.05,T,pc:AF('pierce')});if(AF('split'))for(const da of[-.3,.3])shots.push({x:sx,y:sy,vx:Math.cos(a+da)*sp,vy:Math.sin(a+da)*sp,life:ATK_RANGE/sp+.05,m:.5*AF('split'),sp:1,pc:AF('pierce')});if(AF('dbl')){const a2=a+(Math.random()-.5)*.12;shots.push({x:sx-Math.cos(a2)*30,y:sy-Math.sin(a2)*30,vx:Math.cos(a2)*sp,vy:Math.sin(a2)*sp,life:ATK_RANGE/sp+.12,T,dl:.07})}sfx('throw')}
function updateShots(dt){for(let i=shots.length-1;i>=0;i--){const b=shots[i];if(b.dl>0){b.dl-=dt;continue}b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.random()<.7)parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.18,col:'#bfe6ff'});
    if(b.life<=0||(scene==='dungeon'&&DG.solidAt(b.x,b.y+22))){shots.splice(i,1);continue}
    for(const s of slimes){if(s.hp<=0)continue;const r=s.kind==='boss'||s.kind==='wboss'?(s.rad||30):14;if(Math.hypot(s.x-b.x,s.y-12-(s.z||0)-b.y)<r&&!(b.hit&&b.hit.includes(s))){hitSlime(s,b.m||1,b.x-b.vx*.05,b.y-b.vy*.05);if(AF('chain')&&!b.sp)chainLightning(s);if(b.pc>0){b.pc--;(b.hit=b.hit||[]).push(s);break}shots.splice(i,1);break}}}}
function drawShots(){for(const b of shots){const X=Math.round(b.x)-camX,Y=Math.round(b.y)-camY,a=Math.atan2(b.vy,b.vx);ctx.globalAlpha=.35;ctx.fillStyle='#8ac8ff';ctx.fillRect(X-4,Y-4,8,8);ctx.globalAlpha=1;for(let k=0;k<6;k++){ctx.fillStyle=k<2?'#ffffff':'#a8d8ff';ctx.fillRect(Math.round(X-Math.cos(a)*k*1.5)-1,Math.round(Y-Math.sin(a)*k*1.5)-1,k<2?3:2,k<2?3:2)}}}
function keyAim(){const kx=(K2.right?1:0)-(K2.left?1:0)+(pad.x||0),ky=(K2.down?1:0)-(K2.up?1:0)+(pad.y||0);return Math.hypot(kx,ky)>.2?Math.atan2(ky,kx):null}
function aimAng(){const k=keyAim();if(k!==null)return k;if(mouseAim&&time-mouseAim.t<4)return Math.atan2(mouseAim.y-pl.y,mouseAim.x-pl.x);return pl.aimA!=null?pl.aimA:BASE[pl.dir]}
/* 單體技能：直接鎖定射程內最近的敵人（滑鼠右鍵蓄力時改以滑鼠位置瞄準）；非指定技（哈啾）才依 WASD 決定方向 */
function pickTarget(){if(charge&&charge.viaM&&mouseAim)return pickTargetR(NOSE.range);return nearestFoe(NOSE.range)}
function startCharge(i){const id=pl.slot[i];if(!id||charge||pl.stun>0||pl.cd>0||talk||menuOpen)return;const S=SKILLS[id];
  if(pl.lv<S.lv){say(S.name+'：Lv '+S.lv+' 解鎖');sfx('err');return}if((pl.cds[id]||0)>0){say(S.name+' 冷卻中（'+pl.cds[id].toFixed(1)+' 秒）');sfx('err');return}if(pl.mp<S.mp){say('魔力不足');sfx('err');return}
  charge={t:0,rel:false,slot:i,target:null,dig:0};pop(pl.x,pl.y-60,S.ch||'挖……','#e8d8a8');sfx('dig')}
function releaseCharge(i){if(charge&&charge.slot===i)charge.rel=true}
function throwBooger(){const S=SKILLS.nose,pw=Math.min(1,(charge.t-NOSE.min)/(NOSE.max-NOSE.min)),T=charge.target&&charge.target.hp>0?charge.target:pickTarget();pl.mp-=S.mp;pl.cds.nose=S.cd||0;skillFlare(pl.x,pl.y,'#a8e060');pl.cd=.35;
  const sx=pl.x+(pl.dir==='left'?-6:pl.dir==='right'?6:0),sy=pl.y-30;let tx,ty;if(T){tx=T.x;ty=T.y-10}else{const b=aimAng();tx=pl.x+Math.cos(b)*150;ty=pl.y-10+Math.sin(b)*150}
  const d=Math.hypot(tx-sx,ty-sy);boogers.push({sx,sy,tx,ty,T,t:0,dur:.1+d/900,pw,h:4+d*.02});pop(pl.x,pl.y-60,'彈！','#c8f060');sfx('throw');charge=null}
function updateNose(dt){if(charge){charge.t+=dt;charge.dig+=dt;if(charge.dig>.12){charge.dig=0;parts.push({x:pl.x+(Math.random()-.5)*6,y:pl.y-40,vx:(Math.random()-.5)*20,vy:-25,life:.35,col:Math.random()<.5?'#9ab040':'#c8d070'})}
    if(!charge.target||charge.target.hp<=0||Math.hypot(charge.target.x-pl.x,charge.target.y-pl.y)>NOSE.range)charge.target=pickTarget();
    if((charge.rel&&charge.t>=NOSE.min)||charge.t>=NOSE.max){if(pl.slot[charge.slot]==='sneeze'){const pw=Math.min(1,(charge.t-NOSE.min)/(NOSE.max-NOSE.min));charge=null;sneeze(pw)}else throwBooger()}}
  for(let i=boogers.length-1;i>=0;i--){const g=boogers[i];g.t+=dt;if(g.T&&g.T.hp>0){g.tx=g.T.x;g.ty=g.T.y-10}if(g.t<g.dur)continue;boogers.splice(i,1);
    burst(g.tx,g.ty,['#9ab040','#c8f060','#5a7a20','#e0ffb0'],22,90);fxRing(g.tx,g.ty+8,'#b8f060',6,30+22*g.pw,.4,3);fxRing(g.tx,g.ty+8,'#ffffff',4,18+12*g.pw,.25,1.5);sfx('splat');
    const T=g.T;if(T&&T.hp>0&&Math.hypot(T.x-g.tx,T.y-10-g.ty)<30){hitSlime(T,.9+1.1*g.pw,g.sx,g.sy,'#c8f060',true);if(T.hp>0&&Math.random()<.3+.4*g.pw){T.poison={t:4,acc:0};pop(T.x,T.y-38,'中毒','#9cf080')}}}
  for(const s of slimes){if(!s.poison||s.hp<=0)continue;s.poison.t-=dt;s.poison.acc+=dt;if(Math.random()<dt*4)parts.push({x:s.x+(Math.random()-.5)*14,y:s.y-14,vx:0,vy:-18,life:.5,col:'#9cf080'});
    if(s.poison.acc>=1){s.poison.acc-=1;const dm=Math.max(2,Math.round(pl.matkP*.25));s.hp-=dm;pop(s.x,s.y-26,dm,'#9cf080');if(s.hp<=0){killSlime(s);continue}}if(s.poison.t<=0)s.poison=null}}
const SLIME_P=(()=>{const c=cv(24,20),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(SLIME,0,0,24,20);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(110,210,70,.5)';g.fillRect(0,0,24,20);return c})();
function drawNose(){for(const g of boogers){const p=Math.min(1,g.t/g.dur),x=Math.round(g.sx+(g.tx-g.sx)*p-camX),gy=g.sy+(g.ty-g.sy)*p,y=Math.round(gy-Math.sin(p*PI)*g.h-camY);const r=3+3*(g.pw||0),vx=g.tx-g.sx,vy=(g.ty-g.sy)-Math.cos(p*PI)*g.h*PI,vl=Math.hypot(vx,vy)||1,ux=vx/vl,uy=vy/vl;
    for(let k=0;k<2;k++)parts.push({x:x+camX,y:y+camY,vx:(Math.random()-.5)*18,vy:(Math.random()-.5)*18,life:.35,col:Math.random()<.5?'#9cf080':'#e0ffb0'});
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25;ctx.fillStyle='#9cf080';ctx.beginPath();ctx.arc(x,y,r+6,0,7);ctx.fill();ctx.restore();
    ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,Math.round(gy-camY)+8,r,r*.35,0,0,7);ctx.fill();ctx.globalAlpha=1;
    for(let k=3;k>=1;k--){ctx.fillStyle=k===1?'#7a9a28':'#5a7a20';ctx.beginPath();ctx.arc(x-ux*k*r*.9,y-uy*k*r*.9,Math.max(1,r*(1-k*.25)),0,7);ctx.fill()}
    ctx.fillStyle='#1e2808';ctx.beginPath();ctx.arc(x,y,r+1,0,7);ctx.fill();ctx.fillStyle='#8ab030';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='#b8d850';ctx.beginPath();ctx.arc(x-r*.25,y-r*.25,r*.6,0,7);ctx.fill();
    ctx.fillStyle='#f0ffc8';ctx.fillRect(Math.round(x-r*.45),Math.round(y-r*.5),2,2);ctx.fillStyle='#4a6a18';ctx.fillRect(Math.round(x+r*.3),Math.round(y+r*.2),2,1)}
  if(!charge)return;if(pl.slot[charge.slot]==='sneeze'){const bb=aimAng(),X2=Math.round(pl.x)-camX,Y2=Math.round(pl.y)-camY-12,R2=SKILLS.sneeze.range,k2=Math.min(1,charge.t/NOSE.max);ctx.save();ctx.globalAlpha=.1+.12*k2;ctx.fillStyle='#5ac0ff';ctx.beginPath();ctx.moveTo(X2,Y2);ctx.arc(X2,Y2,R2,bb-.9,bb+.9);ctx.closePath();ctx.fill();ctx.globalAlpha=.55+Math.sin(time*8)*.2;ctx.strokeStyle='#bfe8ff';ctx.lineWidth=1.5;ctx.stroke();ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(X2,Y2,R2*k2,bb-.9,bb+.9);ctx.stroke();ctx.restore();return}const T=charge.target,k=Math.min(1,charge.t/NOSE.max),X=Math.round(pl.x)-camX,Y=Math.round(pl.y)-camY;ctx.globalAlpha=.6+Math.sin(time*6)*.15;ctx.fillStyle='#c8f060';for(let a=0;a<PI*2;a+=.012)ctx.fillRect(Math.round(X+Math.cos(a)*NOSE.range),Math.round(Y-12+Math.sin(a)*NOSE.range),2,2);ctx.globalAlpha=.06;ctx.beginPath();ctx.arc(X,Y-12,NOSE.range,0,7);ctx.fill();ctx.globalAlpha=1;
  for(let a=0;a<k*PI*2;a+=.09){ctx.fillStyle=charge.t>=NOSE.min?'#c8f060':'#e8d8a8';ctx.fillRect(Math.round(X+Math.sin(a)*16),Math.round(Y+2-Math.cos(a)*6),1,1)}
  if(T){const tx=Math.round(T.x)-camX,ty=Math.round(T.y-10-T.z)-camY,r=14+Math.round(Math.sin(time*10)),c='#c8f060';ctx.fillStyle=c;for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.fillRect(tx+sx*r-(sx>0?3:0),ty+sy*r,4,1);ctx.fillRect(tx+sx*r,ty+sy*r-(sy>0?3:0),1,4)}}}
function drawPops(dt){ctx.font='bold 9px ui-monospace,Menlo,monospace';ctx.textAlign='center';for(let i=pops.length-1;i>=0;i--){const q=pops[i];q.life-=dt;q.y-=dt*22;if(q.life<=0){pops.splice(i,1);continue}
  const x=Math.round(q.x-camX),y=Math.round(q.y-camY);q.age=(q.age||0)+dt;ctx.globalAlpha=Math.min(1,q.life*2.5);
  if(q.big||q.crit||q.sk){/* 暴擊數字：先放大再彈回；技能名稱：較大的字 */const sc=q.big?1+Math.max(0,.9-q.age*6):q.crit?1+Math.max(0,.5-q.age*4):1,fs=q.big?17:q.crit?12:11;ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.font=(q.sk?'bold ':'900 ')+fs+'px "Noto Sans TC",ui-monospace,sans-serif';ctx.lineWidth=q.big?5:4;ctx.strokeStyle=q.big||q.crit?'#5a1008':'#1a1018';ctx.strokeText(q.t,0,0);
    if(q.big){const gr=ctx.createLinearGradient(0,-fs,0,2);gr.addColorStop(0,'#ffffff');gr.addColorStop(.45,'#ffe070');gr.addColorStop(1,'#ff7a20');ctx.fillStyle=gr}else ctx.fillStyle=q.c;ctx.fillText(q.t,0,0);ctx.restore();ctx.font='bold 9px ui-monospace,Menlo,monospace';continue}
  ctx.lineWidth=3;ctx.strokeStyle='#1a1018';ctx.strokeText(q.t,x,y);ctx.fillStyle=q.c;ctx.fillText(q.t,x,y)}ctx.globalAlpha=1;ctx.textAlign='start'}

/* ===== 設定與音效 ===== */
const SET=Object.assign({joy:'any',atkSide:'right',dof:1,bloom:1,fx:1,bright:100,names:1,shake:1,master:70,sfx:80,music:50},(()=>{try{return JSON.parse(localStorage.getItem('arpg-settings')||'{}')}catch(e){return{}}})());
if(SET.hfps===undefined)SET.hfps=matchMedia('(pointer:coarse)').matches?0:1;if(SET.d25===undefined)SET.d25=1;if(SET.hd2d===undefined)SET.hd2d=1;if(SET.ultStop===undefined)SET.ultStop=1;if(SET.lite===undefined)SET.lite=matchMedia('(pointer:coarse)').matches?1:0;
if(matchMedia('(pointer:coarse)').matches&&!SET.pv){SET.dof=0;SET.bloom=0;SET.pv=1;try{localStorage.setItem('arpg-settings',JSON.stringify(SET))}catch(e){}}
function saveSet(){try{localStorage.setItem('arpg-settings',JSON.stringify(SET))}catch(e){}applySet()}
function applySet(){const $=id=>document.getElementById(id),b=SET.bright/100;document.body.classList.toggle('hudlite',!!SET.lite);$('fxBlur').style.display=SET.dof?'':'none';$('fxBloom').style.display=SET.bloom?'':'none';if(typeof hdApply==='function')setTimeout(hdApply,0);for(const id of['grade','shafts','vig'])$(id).style.display=SET.fx?'':'none';
  cvs.style.filter=b===1?'':'brightness('+b+')';$('fxBlur').style.filter=b===1?'':'blur(2.4px) saturate(1.08) brightness('+b+')';labelsEl.style.display=SET.names?'':'none';document.querySelector('.pad').classList.toggle('left',SET.atkSide==='left')}
let AC=null,NB=null;
function sfx(type){const v=SET.master/100*SET.sfx/100*.32;if(v<=0)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*.5;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended')AC.resume()}catch(e){return}
  const t=AC.currentTime;const tone=(f,f2,d,wave,vol,dl)=>{dl=dl||0;const o=AC.createOscillator(),g=AC.createGain();o.type=wave||'square';o.frequency.setValueAtTime(f,t+dl);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dl+d);g.gain.setValueAtTime(v*(vol||1),t+dl);g.gain.exponentialRampToValueAtTime(.0001,t+dl+d);o.connect(g).connect(AC.destination);o.start(t+dl);o.stop(t+dl+d+.03)};
  const noise=(d,f1,f2,vol)=>{const s=AC.createBufferSource(),bp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(f1,t);bp.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v*(vol||1),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(bp).connect(g).connect(AC.destination);s.start(t);s.stop(t+d+.02)};
  ({swing:()=>noise(.14,900,3800,1.1),hit:()=>{tone(260,90,.1,'square',.7);noise(.06,2000,800,.8)},kill:()=>{tone(520,1040,.12,'triangle',.7);tone(780,1560,.12,'triangle',.5,.06)},
    hurt:()=>tone(180,60,.2,'sawtooth',.6),heal:()=>[523,659,784,1047].forEach((f,i)=>tone(f,0,.18,'sine',.6,i*.07)),level:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,0,.22,'triangle',.6,i*.08)),
    spin:()=>{noise(.38,600,4000,1.2);tone(330,660,.3,'triangle',.3)},dash:()=>noise(.2,300,2500,1),talk:()=>tone(740,0,.05,'square',.35),dig:()=>{noise(.3,300,180,.6);tone(120,90,.25,'sine',.4)},throw:()=>{noise(.16,600,2400,.8);tone(500,900,.1,'triangle',.3)},splat:()=>{noise(.18,500,150,1);tone(140,60,.14,'sine',.6)},warn:()=>{tone(880,0,.09,'square',.45);tone(1175,0,.13,'square',.5,.12)},
    warnBig:()=>{tone(380,920,.34,'sawtooth',.45);tone(380,920,.34,'sawtooth',.45,.36);noise(.7,240,70,.7)},
    judge:()=>{tone(98,0,1.3,'triangle',.8);[196,147,110].forEach((f,i)=>tone(f,0,.9,'sine',.6,i*.28));noise(1,400,60,.5)},
    ultStart:()=>{[523,784,1047,1568].forEach((f,i)=>tone(f,0,.35,'sine',.35,i*.04));noise(.35,3000,8000,.4)},
    ult_me:()=>{noise(.9,250,1800,.9);[392,523,659,784,1047].forEach((f,i)=>tone(f,f*1.01,.4,'sine',.5,.1+i*.07));tone(130,65,.8,'triangle',.6)},
    ult_tian:()=>{tone(110,38,.55,'sawtooth',.9);noise(.55,1400,90,1.3);[262,330,392,523].forEach((f,i)=>tone(f,0,.25,'square',.35,.15+i*.06))},
    ult_shui:()=>{tone(500,1500,.45,'sine',.6);tone(700,1900,.45,'sine',.45,.1);noise(.7,2400,500,.7);[659,784,988].forEach((f,i)=>tone(f,0,.3,'triangle',.4,.35+i*.08))},
    ult_song:()=>{[659,784,988,1319,988,1319].forEach((f,i)=>tone(f,0,.16,'triangle',.5,i*.07));noise(.3,4000,9000,.4)},
    ult_yang:()=>{tone(220,880,.5,'sawtooth',.55);noise(.6,600,3200,1);tone(165,55,.6,'square',.6,.4)},
    ult_yun:()=>{[1047,1319,1568,2093].forEach((f,i)=>tone(f,f*.98,.5,'sine',.4,i*.09));tone(262,0,.9,'sine',.35)},
    ult_aya:()=>{noise(.25,5000,1200,1);noise(.25,5000,1200,1);[880,1175].forEach((f,i)=>tone(f,f/2,.2,'square',.45,.18+i*.12));tone(440,1760,.3,'sawtooth',.35,.45)},
    ult_ayu:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,0,.5,'sine',.45,i*.12));tone(1568,2093,.6,'triangle',.3,.5)},
    ult_hui:()=>{tone(150,600,.4,'sawtooth',.5);noise(.8,900,200,1);[294,370,440].forEach((f,i)=>tone(f,0,.4,'square',.35,.35+i*.05))},
    ui:()=>tone(1046,0,.04,'triangle',.4),err:()=>tone(150,0,.14,'square',.5)}[type]||(()=>{}))()}

/* ===== 選單框架：MENUS 定義每個視窗的標題／分頁／繪製函式，openMenu／renderMenu 負責開啟與重繪 ===== */
const menuEl=document.getElementById('menu'),mT=document.getElementById('mT'),mTabs=document.getElementById('mTabs'),mB=document.getElementById('mB');
let menuOpen=null,menuTab=0,tmp={str:0,vit:0,int:0,agi:0};
const MENUS={achv:{title:'旅人凱爾的冒險手札',tabs:['成就','統計'],r:[rAch,rStatsAll]},save:{title:'帳號與存檔',tabs:['儲存紀錄'],r:[]},set:{title:'設定',tabs:['操作','畫面','音效','其他'],r:[rCtl,rVid,rAud,rEtc]},floor:{title:'地城入口',tabs:['選擇樓層'],r:[rFloor]},altar:{title:'英雄祭壇',tabs:['召喚英雄'],r:[rAltar]},shop:{title:'商人老莫的收購站',tabs:['賣裝備','賣素材'],r:[rSellEq,rSellMat]}};
/* ===== 英雄祭壇 ===== */
let altarMsg='',altarLast=null;const ROLEN={atk:'近戰',heal:'治療',range:'遠程',mana:'補魔',magic:'魔法'};
function rAltar(){const left=ROSTER.filter(r=>!pl.owned.includes(r));
  return `<div class="cur"><small>持有金幣</small><b>${pl.gold.toLocaleString()} G</b><span>${altarMsg||'祭壇低語：「獻上 '+gachaCost().toLocaleString()+' 金幣，召喚一位英雄。」'}</span></div>`+
  (altarLast?`<div class="gres"><img src="${ALLY_SRC[altarLast][2]}" alt=""><div><small>召喚成功</small><b>${ALLY_DEF[altarLast].name}</b><span>${ALLY_DEF[altarLast].tank?'坦克':ROLEN[ALLY_DEF[altarLast].role]}・技能「${ALLY_DEF[altarLast].skill}」</span></div></div>`:'')+
  `<div class="gbtn"><button data-act="gacha" ${left.length&&pl.gold>=gachaCost()?'':'disabled'}>${left.length?'召喚英雄（'+gachaCost().toLocaleString()+' G）':'所有英雄都已召喚'}</button><small>${left.length?'還有 '+left.length+' 位英雄沒召喚，不會抽到重複的':'已集齊全部英雄'}${left.length?'・下一次 '+gachaCost().toLocaleString()+' G，之後每次漲價':''}${left.length&&pl.gold<gachaCost()?'・金幣不足':''}</small></div>`+
  `<div class="gall">`+ROSTER.map(id=>pl.owned.includes(id)?`<div class="gc on"><img src="${ALLY_SRC[id][2]}" alt=""><b>${ALLY_DEF[id].name}</b><small>${pl.party.includes(id)?'出戰中':'休憩所'}</small></div>`:`<div class="gc"><i>？</i><b>？？？</b><small>未召喚</small></div>`).join('')+`</div>`}
const GACHA_COST=[500,1000,2000,3000,4000,5000,6000,7000];function gachaCost(){return GACHA_COST[Math.min(GACHA_COST.length-1,pl.owned.length)]}
function doGacha(){const left=ROSTER.filter(r=>!pl.owned.includes(r));if(!left.length||pl.gold<gachaCost())return;pl.gold-=gachaCost();const id=left[Math.random()*left.length|0];pl.owned.push(id);altarLast=id;
  const slot=pl.party.indexOf(null);if(slot>=0){pl.party[slot]=id;syncParty();setTimeout(()=>{const a=allies.find(q=>q.id===id);if(a){a.x=pl.x-24;a.y=pl.y+14}},20);altarMsg=ALLY_DEF[id].name+' 回應了召喚，加入隊伍！'}else altarMsg=ALLY_DEF[id].name+' 回應了召喚！隊伍已滿，先到英雄休憩所休息。';
  sfx('level');logLoot(`英雄祭壇召喚：<b style="color:#d8a0ff">${ALLY_DEF[id].name}</b>`);ahudC._k='';burst(RX(42)*F,240*F,['#b060ff','#f0d0ff','#ffffff'],30,110)}
/* ===== 英雄休憩所 ===== */
const RESTERS=[],REST={x0:52,x1:192,y0:604,y1:650};
function updateRest(dt){if(scene!=='village')return;const want=pl.owned.filter(id=>!pl.party.includes(id)&&ALLY_C[id]);
  for(let i=RESTERS.length-1;i>=0;i--)if(!want.includes(RESTERS[i].id))RESTERS.splice(i,1);
  const rp=()=>[RX(REST.x0+Math.random()*(REST.x1-REST.x0))*F,(REST.y0+Math.random()*(REST.y1-REST.y0))*F];
  for(const id of want)if(!RESTERS.find(r=>r.id===id)){const[x,y]=rp();RESTERS.push({id,name:ALLY_DEF[id].name,custom:ALLY_C[id],x,y,dir:'down',moving:false,walk:0,t:Math.random()*3,tx:x,ty:y,blinkT:2+Math.random()*3})}
  trnUpdate(dt);
  for(const r of RESTERS){r.t-=dt;r.blinkT-=dt;if(r.blinkT<0)r.blinkT=2+Math.random()*3;if(trnRester(r,dt))continue;
    if(r.moving){const dx=r.tx-r.x,dy=r.ty-r.y,d=Math.hypot(dx,dy);if(d<3){r.moving=false;r.t=1.5+Math.random()*3.5;r.dir='down'}else{const sp=36*dt;r.x+=dx/d*sp;r.y+=dy/d*sp;r.walk+=dt;r.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}}
    else if(r.t<=0){[r.tx,r.ty]=rp();r.moving=true}}}
/* ===== 商人收購 ===== */
let shopMsg='';
const itemVal=id=>{const it=ITEMS[id];if(!it)return 0;const w={atk:6,int:6,str:8,vit:8,agi:8,def:8,mp:2};let v=0;for(const k in w)if(it[k])v+=it[k]*w[k];return Math.max(20,Math.round(v*4))};
const matVal=n=>{const t=matTier(n),b=BOSSSET.has(n);return b?[0,150,600,1500,4000][t]:[0,5,25,80,250][t]};
function sellGold(g,what){pl.gold+=g;STA.goldTotal+=g;sfx('level');shopMsg=`賣出 ${what}，獲得 ${g.toLocaleString()} G`;0;ahudC._k=''}
function shopHead(){return `<div class="cur"><small>持有金幣</small><b>${pl.gold.toLocaleString()} G</b><span>${shopMsg||'老莫：「什麼都收，價錢公道！」'}</span></div>`}
function rSellEq(){const eqd=new Set(Object.values(pl.eq).filter(Boolean)),L=pl.bag.filter(id=>ITEMS[id]&&!eqd.has(id)&&allyUsing(id)<0).sort((a,b)=>itemVal(b)-itemVal(a));
  return shopHead()+`<p class="lead">裝備中的物品不能賣，要先到「角色 → 裝備」卸下。賣掉的裝備之後還能從魔王寶箱再打到。</p><div class="sell">`+(L.length?L.map(id=>{const it=ITEMS[id];return `<div class="sr"><div class="i"><b>${itemTag(id)}</b><small>${SLOTN[it.slot]}・${itemBonus(it)}</small></div><span class="pr">${itemVal(id).toLocaleString()} G</span><button data-act="selleq" data-v="${id}">賣出</button></div>`}).join(''):'<p class="hint2">沒有可以賣的裝備</p>')+`</div>`}
function rSellMat(){const L=Object.entries(pl.mats).filter(([,c])=>c>0).sort((a,b)=>matVal(b[0])-matVal(a[0]));const tot=L.reduce((s,[n,c])=>s+matVal(n)*c,0);
  return shopHead()+`<div class="sellall"><span>全部素材共可賣 <b>${tot.toLocaleString()} G</b></span><button data-act="sellmatall" ${L.length?'':'disabled'}>全部賣出</button></div><div class="sell">`+(L.length?L.map(([n,c])=>`<div class="sr"><div class="i"><b class="mt g${matTier(n)}" style="color:${matCol(n)}">${micImg(n)}${matN(n)}</b><small>持有 ${c}・單價 ${matVal(n)} G</small></div><button data-act="sellmat" data-v="${n}">賣 1 個</button><button data-act="sellmatn" data-v="${n}">全賣 ${(matVal(n)*c).toLocaleString()} G</button></div>`).join(''):'<p class="hint2">沒有素材可以賣</p>')+`</div>`}
function openMenu(k,t){if(talk)return;menuOpen=k;menuTab=t||0;tmp={str:0,vit:0,int:0,agi:0};pad.x=pad.y=0;for(const d in K2)K2[d]=false;if(k==='party'){try{pSel=null;pMsg=''}catch(_){}}menuEl.hidden=false;menuEl.dataset.k=k;sfx('ui');renderMenu();if(HELP[k])setTimeout(()=>{if(menuOpen===k)showHelp(k)},200)}
function closeMenu(){menuOpen=null;renderMenu.k=null;menuEl.hidden=true;sfx('ui');const h=document.getElementById('helpTip');if(h)h.hidden=true}
function renderMenu(){const M=MENUS[menuOpen];if(!M)return;if(menuOpen==='shop')shopTab=menuTab;mT.textContent=M.title;mTabs.innerHTML=M.tabs.map((t,i)=>`<button role="tab" aria-selected="${i===menuTab}" data-act="tab" data-v="${i}">${t}</button>`).join('');mTabs.hidden=M.tabs.length<2;const rk=menuOpen+'|'+menuTab,same=rk===renderMenu.k,keep=same?[mB.scrollTop,[...mB.querySelectorAll('*')].filter(el=>el.scrollTop>0).map(el=>[el.className,el.scrollTop])]:null;renderMenu.k=rk;mB.innerHTML=M.r[menuTab]();
  /* 同一個視窗、同一分頁重新整理（例如強化、購買後）時保留捲動位置，不跳回頂端 */
  if(keep){mB.scrollTop=keep[0];for(const[c,t]of keep[1]){const el=c&&mB.querySelector('.'+String(c).trim().split(/\s+/).join('.'));if(el)el.scrollTop=t}}else mB.scrollTop=0}
const sgn=v=>v>0?'+'+v:String(v);
function itemBonus(it){return['atk','def','str','vit','int','agi','mp'].filter(k=>it[k]).map(k=>({atk:'攻擊',def:'防禦',mp:'MP 上限'}[k]||STATN[k])+' '+sgn(it[k])).join('、')}
function rStats(){const t=totals(),eqB=k=>t[k]-pl.base[k],left=pl.pts-Object.values(tmp).reduce((a,b)=>a+b,0);
  const pv={...t};for(const k in tmp)pv[k]+=tmp[k];const now=derive(t),nx=derive(pv);
  const row=k=>`<div class="srow"><div><b>${STATN[k]}</b><small>${STATD[k]}</small></div><div class="sv"><span>${pl.base[k]+tmp[k]}</span>${eqB(k)?`<em>${sgn(eqB(k))}</em>`:''}</div><div class="pm"><button data-act="st-" data-v="${k}" ${tmp[k]?'':'disabled'} aria-label="減少${STATN[k]}">−</button><button data-act="st+" data-v="${k}" ${left>0?'':'disabled'} aria-label="增加${STATN[k]}">＋</button></div></div>`;
  const dv=(l,a,b)=>`<div><small>${l}</small><b>${a}${b!==a?` <i>→ ${b}</i>`:''}</b></div>`;
  const row2=k=>`<div class="sc2"><div class="t"><b>${STATN[k]}</b><span class="sv"><span>${pl.base[k]+tmp[k]}</span>${eqB(k)?`<em>${sgn(eqB(k))}</em>`:''}</span></div><small>${STATD[k]}</small><div class="pm"><button data-act="st-" data-v="${k}" ${tmp[k]?'':'disabled'} aria-label="減少${STATN[k]}">−</button><button data-act="st+" data-v="${k}" ${left>0?'':'disabled'} aria-label="增加${STATN[k]}">＋</button></div></div>`;
  return `<div class="sthead"><span>阿祥　Lv ${pl.lv}</span><span>可分配點數 <strong class="big">${left}</strong></span><small>升級時獲得 3 點</small></div><div class="sgrid">${['str','vit','int','agi'].map(row2).join('')}</div>
   <div class="derive d3">${dv('生命上限',now.max,nx.max)}${dv('魔力上限',now.maxMp,nx.maxMp)}${(()=>{/* 帶上場的寵物加成直接算進顯示的數值，並標示 🐾 */const P=k=>typeof petOwn==='function'?petOwn(k):0,pa=P('atk'),pd=P('def'),ps=P('spd'),m=(v,f)=>f?Math.round(v*(1+f)):v,tg=(f,t)=>f?` <u class="petb">🐾${t||'+'+Math.round(f*100)+'%'}</u>`:'';return `${dv('攻擊力',m(now.atk,pa),m(nx.atk,pa)).replace('</b>',tg(pa)+'</b>')}${dv('魔法攻擊',m(now.matk,pa),m(nx.matk,pa)).replace('</b>',tg(pa)+'</b>')}${dv('防禦力',now.def,nx.def).replace('</b>',tg(pd,'受傷 -'+Math.round(pd*100)+'%')+'</b>')}${dv('移動速度',m(now.spd,ps),m(nx.spd,ps)).replace('</b>',tg(ps)+'</b>')}`})()}</div>
   <div class="acts"><button class="pri" data-act="stok" ${left===pl.pts?'disabled':''}>確認分配</button><button data-act="streset" ${left===pl.pts?'disabled':''}>重置</button></div>`}
function deriveWith(sl,id){const o=pl.eq[sl];pl.eq[sl]=id;const d=derive(totals());pl.eq[sl]=o;return d}
const inTown=()=>scene==='village'&&pl.x<RX(540)*F;
const SKSH={ayu:['坦克','單體重擊＋暈眩，挑釁敵人改打自己','全隊受到的傷害降低','騎野豬衝撞全畫面敵人並暈眩'],hui:['治療','替血量最低的隊友補血','甩出倒鉤刀刃範圍砍擊','全畫面黑暗攻擊'],aya:['遠程','弓箭兩連射','全隊移動速度提升','對單體連續爆射五箭'],yun:['治療','優先替阿祥補血','全隊攻擊力提升','全隊大量回血'],
 yang:['近戰','重擊並讓敵人智力下降','拖鞋啪啪單體攻擊','魔性笑聲全畫面攻擊'],song:['補魔','替魔力最低的隊友補魔','全隊回復魔力','全畫面自爆大傷害'],shui:['水魔法','水球砸擊敵人','替隊友提升防禦','24 發屎彈隨機轟炸'],tian:['火魔法','菸頭火攻並讓敵人燃燒','身邊撒滿菸頭火焰攻擊','連丟 8 瓶火煙瓶範圍燃燒']};
/* ===== 存檔資料：snap() 打包進度、applySnap() 還原進度（雲端存檔使用） ===== */
function snap(){return{v:1,dg:dgSnap(),at:Date.now(),lv:pl.lv,exp:pl.exp,gold:pl.gold,base:pl.base,pts:pl.pts,eq:pl.eq,bag:pl.bag,slot:pl.slot,kills:pl.kills,mats:pl.mats,party:pl.party,owned:pl.owned,alv:ALLY_LV,c1:cleared,c2:cleared2,c3:cleared3,c4:cleared4,sta:STA,bless:pl.bless,time:Math.floor(time)}}
function applySnap(d){if(!d||typeof d.lv!=='number')throw new Error('bad');pl.lv=d.lv;pl.exp=d.exp||0;pl.gold=d.gold||0;Object.assign(pl.base,d.base||{});pl.pts=d.pts||0;pl.bless=d.bless&&typeof d.bless.lv==='number'?{lv:d.bless.lv,exp:d.bless.exp||0}:{lv:0,exp:0};
  pl.eq={weapon:null,armor:null,acc:null};(d.bag||[]).concat(Object.values(d.eq||{})).forEach(itemAlias);for(const[k,v]of Object.entries(d.eq||{}))if(!v||ITEMS[v])pl.eq[k]=v;pl.bag=(d.bag||[]).filter(id=>ITEMS[id]);for(const id of Object.values(pl.eq))if(id&&!pl.bag.includes(id))pl.bag.push(id);
  pl.slot=(d.slot||['nose',null]).map(x=>x&&SKILLS[x]?x:null);pl.kills=d.kills||0;pl.mats=migMats(d.mats);
  pl.owned=Array.isArray(d.owned)?d.owned.filter(x=>ALLY_DEF[x]):ROSTER.slice();pl.party=(d.party||[null,null,null]).map(x=>x&&ALLY_DEF[x]&&pl.owned.includes(x)?x:null);for(const k in d.alv||{})if(ALLY_LV[k])ALLY_LV[k]=d.alv[k];
  for(const k of Object.keys(cleared))delete cleared[k];Object.assign(cleared,d.c1||{});for(const k of Object.keys(cleared2))delete cleared2[k];Object.assign(cleared2,d.c2||{});for(const k of Object.keys(cleared3))delete cleared3[k];Object.assign(cleared3,d.c3||{});for(const k of Object.keys(cleared4))delete cleared4[k];Object.assign(cleared4,d.c4||{});
  delete STA.achSeen;Object.assign(STA,d.sta||{});eqMigrate();setTimeout(()=>{try{applyOutfit()}catch(_){}},0);if(d.time)time=d.time;for(const k of Object.keys(DGS))delete DGS[k];
  recalc(true);syncParty();for(const a of allies){a.ko=0;allyStats(a,true)}updateSkillBtns();ahudC._k='';if(scene!=='village')exitDungeon(false);else placeParty()}
/* ===== 設定選單 UI 元件與各分頁（操作／畫面／音效／其他） ===== */
const tg=(k,l,d)=>`<label class="tg"><span><b>${l}</b>${d?`<small>${d}</small>`:''}</span><input type="checkbox" data-set="${k}" ${SET[k]?'checked':''}></label>`;
const sl=(k,l,mn,mx,d,dis)=>`<label class="sl"><span><b>${l}</b><output>${SET[k]}</output>${d?`<small>${d}</small>`:''}</span><input type="range" min="${mn}" max="${mx}" value="${SET[k]}" data-set="${k}" ${dis?'disabled':''}></label>`;
const seg=(k,l,opts)=>`<div class="seg"><b>${l}</b><div>${opts.map(([v,t])=>`<button data-act="set" data-v="${k}:${v}" aria-pressed="${SET[k]===v}">${t}</button>`).join('')}</div></div>`;
function rCtl(){return seg('joy','搖桿位置',[['any','畫面任意處'],['left','只在左半邊']])+seg('atkSide','攻擊鍵位置',[['right','右下'],['left','左下']])+
  `<h4>鍵盤</h4><table class="keys2"><tr><td>移動</td><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 或方向鍵</td></tr><tr><td>攻擊／交談</td><td><kbd>J</kbd> 或 <kbd>空白</kbd></td></tr><tr><td>技能 1／技能 2</td><td>按住 <kbd>K</kbd>／<kbd>L</kbd> 蓄力，放開施放</td></tr><tr><td>必殺（Lv60）</td><td><kbd>U</kbd></td></tr><tr><td>隊友 1／2／3 必殺</td><td><kbd>I</kbd>／<kbd>O</kbd>／<kbd>P</kbd>（隊友欄切成「手動」時）</td></tr><tr><td>角色／背包／裝備／技能／隊伍／寵物</td><td><kbd>C</kbd>／<kbd>B</kbd>／<kbd>E</kbd>／<kbd>H</kbd>／<kbd>G</kbd>／<kbd>Y</kbd></td></tr><tr><td>聊天</td><td><kbd>Enter</kbd></td></tr><tr><td>設定／關閉選單</td><td><kbd>Esc</kbd></td></tr></table>`}
function rVid(){return tg('ultStop','必殺技停格','必殺技立繪演出時戰鬥暫停約 1 秒，演完再繼續')+tg('hd2d','HD-2D 畫面','鏡頭往後傾斜的立體透視、遠近景深模糊、燈火泛光（關閉＝經典 2D）')+tg('d25','2.5D 立體效果','建築和樹會投出隨時間變化的影子、跟著鏡頭微微透視；走到後面會顯示人物輪廓')+tg('lite','精簡戰鬥畫面','少用的按鈕收進「☰」、隊友只顯示血條、聊天預設收成一行')+tg('hfps','流暢 60fps','關閉＝省電 30fps，手機比較不會發熱、也比較省電')+tg('dof','景深模糊（經典 2D）','畫面上下兩端的移軸模糊；HD-2D 開啟時由 HD-2D 處理')+tg('bloom','泛光（經典 2D）','燈火與亮處的柔光；HD-2D 開啟時由 HD-2D 處理')+tg('fx','光束與暗角','斜向光束、色調與四角暗角')+sl('bright','畫面亮度',70,140,'100 為預設')+tg('names','顯示名牌','角色頭上與腳下的名字')+tg('shake','畫面震動','受傷與命中時')}
function rAud(){return sl('master','主音量',0,100)+sl('sfx','音效',0,100,'揮劍、命中、技能、升級')+sl('music','音樂',0,100,'村莊與地下城的背景音樂')+`<div class="acts"><button data-act="test">試聽音效</button></div>`}
function rEtc(){return `<div class="list"><button data-act="tutorial"><b>遊戲說明</b><small>操作方式與遊玩方向</small></button>${document.getElementById('fs').hidden?'':`<button data-act="fs"><b>全螢幕</b><small>切換全螢幕顯示</small></button>`}</div>`}
mTabs.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){menuTab=+b.dataset.v;sfx('ui');renderMenu()}});
/* 素質長按連續加點（v15.2）：按住 0.35 秒後開始連加，越按越快；放開就停。長按過的那次不再算一次點擊 */
const ST_HOLD={t:0,iv:0,a:'',v:'',n:0,fired:false};
function stStep(){const left=pl.pts-Object.values(tmp).reduce((x,y)=>x+y,0);if(ST_HOLD.a==='st+'&&left>0)tmp[ST_HOLD.v]++;else if(ST_HOLD.a==='st-'&&tmp[ST_HOLD.v]>0)tmp[ST_HOLD.v]--;else{stHoldEnd();return}ST_HOLD.n++;ST_HOLD.fired=true;renderMenu();if(ST_HOLD.n%3===0)sfx('ui');clearTimeout(ST_HOLD.iv);ST_HOLD.iv=setTimeout(stStep,Math.max(25,90-ST_HOLD.n*4))}
function stHoldEnd(){clearTimeout(ST_HOLD.t);clearTimeout(ST_HOLD.iv);ST_HOLD.t=ST_HOLD.iv=0}
mB.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-act="st+"],button[data-act="st-"]');if(!b||b.disabled)return;stHoldEnd();Object.assign(ST_HOLD,{a:b.dataset.act,v:b.dataset.v,n:0,fired:false});ST_HOLD.t=setTimeout(stStep,350)});
for(const ev of['pointerup','pointercancel','blur'])addEventListener(ev,stHoldEnd);
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.v;
  if((a==='st+'||a==='st-')&&ST_HOLD.fired){ST_HOLD.fired=false;return}if(a==='st+'){tmp[v]++}else if(a==='st-'){tmp[v]--}else if(a==='streset'){tmp={str:0,vit:0,int:0,agi:0}}
  else if(a==='stok'){for(const k in tmp){pl.base[k]+=tmp[k];pl.pts-=tmp[k]}tmp={str:0,vit:0,int:0,agi:0};recalc(false);sfx('level');heroEmote()}
  else if(a==='gacha'){doGacha()}
  else if(a==='selleq'){const id=v,i=pl.bag.indexOf(id);if(i>=0&&!Object.values(pl.eq).includes(id)&&allyUsing(id)<0){pl.bag.splice(i,1);sellGold(itemVal(id),ITEMS[id].name)}}
  else if(a==='sellmat'){if(pl.mats[v]>0){pl.mats[v]--;if(!pl.mats[v])delete pl.mats[v];sellGold(matVal(v),v+' ×1')}}
  else if(a==='sellmatn'){const c=pl.mats[v]||0;if(c){delete pl.mats[v];sellGold(matVal(v)*c,v+' ×'+c)}}
  else if(a==='sellmatall'){let g=0,n=0;for(const[k,c]of Object.entries(pl.mats)){g+=matVal(k)*c;n+=c}if(n){pl.mats={};sellGold(g,'全部素材 '+n+' 個')}}
  else if(a==='floor'){const[c,f]=v.split('-').map(Number);closeMenu();enterDungeon(f,c)}else if(a==='floorch'){floorCh=+v}
  else if(a==='claim'){claimAch(v)}else if(a==='claimall'){for(const r of achRows())if(r.done&&!r.claimed)claimAch(r.key)}
  else if(a==='set'){const[k,val]=v.split(':');SET[k]=val;saveSet()}
  else if(a==='test'){sfx('swing');setTimeout(()=>sfx('hit'),180);setTimeout(()=>sfx('level'),420);return}
  else if(a==='fs'){document.getElementById('fs').click();return}
  sfx('ui');renderMenu()});
mB.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!el.dataset.set)return;const k=el.dataset.set;SET[k]=el.type==='checkbox'?(el.checked?1:0):+el.value;const o=el.parentElement.querySelector('output');if(o)o.textContent=SET[k];saveSet()});
document.getElementById('mX').addEventListener('click',closeMenu);
menuEl.addEventListener('pointerdown',e=>{if(e.target===menuEl)closeMenu()});
for(const[id,k]of[['bBag','bag'],['bEq','gear'],['bSk','skill'],['bChar','char'],['bParty','party'],['bSave','save'],['bSet','set'],['bAuto','auto']])document.getElementById(id).addEventListener('click',()=>menuOpen===k?closeMenu():openMenu(k));
const sk1=document.getElementById('sk1'),sk2=document.getElementById('sk2');
function updateSkillBtns(){sk1.textContent=pl.slot[0]?SKILLS[pl.slot[0]].name:'—';sk2.textContent=pl.slot[1]?SKILLS[pl.slot[1]].name:'—';sk1.hidden=!pl.slot[0]||pl.lv<5;sk2.hidden=!pl.slot[1]}
updateSkillBtns();
sk1.addEventListener('pointerdown',e=>{startCharge(0);e.preventDefault()});for(const ev of['pointerup','pointercancel','pointerleave'])sk1.addEventListener(ev,()=>releaseCharge(0));sk2.addEventListener('pointerdown',e=>{startCharge(1);e.preventDefault()});for(const ev of['pointerup','pointercancel','pointerleave'])sk2.addEventListener(ev,()=>releaseCharge(1));
addEventListener('keydown',e=>{if(netBlk())return;
  const cc=codeOf(e);if(cc==='Escape'){menuOpen?closeMenu():openMenu('set');e.preventDefault();return}
  if(cc==='KeyC'){menuOpen==='char'?closeMenu():openMenu('char');return}if(cc==='KeyB'){menuOpen==='bag'?closeMenu():openMenu('bag');return}if(cc==='KeyR'&&!e.repeat){toggleAutoAtk();return}if(e.code==='KeyG'){menuOpen==='party'?closeMenu():openMenu('party');return}if(cc==='KeyE'){menuOpen==='gear'?closeMenu():openMenu('gear');return}if(cc==='KeyH'){menuOpen==='skill'?closeMenu():openMenu('skill');return}
  if(menuOpen)return;if(cc==='KeyK'&&!e.repeat)startCharge(0);if(cc==='KeyL'&&!e.repeat)startCharge(1)});
addEventListener('keyup',e=>{const cc=codeOf(e);if(cc==='KeyK')releaseCharge(0);if(cc==='KeyL')releaseCharge(1)});
applySet();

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
/* ===== 隨機地城生成 ===== */
function genLayout(f,ch){let seed=f*7919+13+(ch===3?77773:ch===4?155557:0);f=ch===3?f+3:ch===4?f+5:f;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const RIFT=MOD&&MOD.kind==='rift',W=RIFT?60:Math.min(112,60+f*4),H=RIFT?50:Math.min(84,46+f*3),N=RIFT?2:5+f,rooms=[],cors=[];/* 無盡裂隙：每層只有 2 個小房間＋魔王房 */
  const ov=(a,b,m)=>a[0]-m<b[0]+b[2]&&b[0]-m<a[0]+a[2]&&a[1]-m<b[1]+b[3]&&b[1]-m<a[1]+a[3];
  const inb=r=>r[0]>=2&&r[1]>=2&&r[0]+r[2]<=W-2&&r[1]+r[3]<=H-2;
  const attach=(P,w,h,skip)=>{for(let t=0;t<40;t++){const dir=ri(0,3),gap=ri(4,8);let r,c;
      if(dir===0||dir===1){const ny=ri(P[1]-h+4,P[1]+P[3]-4);r=[dir===0?P[0]+P[2]+gap:P[0]-gap-w,ny,w,h];const o0=Math.max(ny,P[1]),o1=Math.min(ny+h,P[1]+P[3]);if(o1-o0<4)continue;const cy=ri(o0+1,o1-4);c=dir===0?[P[0]+P[2],cy,gap,3]:[P[0]-gap,cy,gap,3]}
      else{const nx=ri(P[0]-w+4,P[0]+P[2]-4);r=[nx,dir===2?P[1]+P[3]+gap:P[1]-gap-h,w,h];const o0=Math.max(nx,P[0]),o1=Math.min(nx+w,P[0]+P[2]);if(o1-o0<4)continue;const cx=ri(o0+1,o1-4);c=dir===2?[cx,P[1]+P[3],3,gap]:[cx,P[1]-gap,3,gap]}
      if(!inb(r))continue;if(rooms.some(q=>q!==P&&ov(q,r,2))||rooms.some(q=>q!==P&&ov(q,c,1))||cors.some(q=>ov(q,r,1)))continue;return{r,c,dir}}return null};
  for(let tries=0;tries<60;tries++){rooms.length=0;cors.length=0;const first=[ri(3,W-16),ri(3,H-14),ri(9,12),ri(8,10)];rooms.push(first);let ok=true;
    for(let i=1;i<N;i++){const a=attach(rooms[i-1],ri(9,14),ri(8,11));if(!a){ok=false;break}rooms.push(a.r);cors.push(a.c)}
    if(!ok)continue;const b=attach(rooms[N-1],17,16);if(!b)continue;rooms.push(b.r);cors.push(b.c);const boss=b.r,bc=b.c;
    // door tiles: corridor tiles adjacent to boss room
    let door=[];if(b.dir===0)for(let j=0;j<3;j++)door.push([boss[0]-1,bc[1]+j]);else if(b.dir===1)for(let j=0;j<3;j++)door.push([boss[0]+boss[2],bc[1]+j]);else if(b.dir===2)for(let j=0;j<3;j++)door.push([bc[0]+j,boss[1]-1]);else for(let j=0;j<3;j++)door.push([bc[0]+j,boss[1]+boss[3]]);
    const side=[];for(let i=0;i<(RIFT?0:Math.floor(f/2)+1);i++){const P=rooms[ri(1,N-1)],a=attach(P,ri(8,11),ri(7,9));if(a&&!ov(a.r,boss,3)&&!ov(a.c,boss,1)){rooms.splice(rooms.length-1,0,a.r);cors.push(a.c);side.push(a.r)}}
    return{W,H,rooms,cors,boss,door,start:rooms[0],side,R}}
  return null}

const HONG={"d": ASSET.i8a8247b406, "l": ASSET.i5df3a9176f, "u": ASSET.iae6ba1c7d4, "a": ASSET.i92e3970c33},HONGI={};for(const[k,v]of Object.entries(HONG)){const im=new Image();im.onload=()=>{const n={d:2,l:4,u:4,a:6}[k],w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}HONGI[k]=fr;HONGI[k+'W']=fr.map(whiten)};im.src=v}

function drawHong(s,X,Y){const dx=pl.x-s.x,dy=pl.y-s.y,dir=s.state==='dash'?(Math.abs(Math.cos(s.da))>.6?(Math.cos(s.da)>0?'r':'l'):(Math.sin(s.da)>0?'d':'u')):(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'));const W=s.hurt>0?'W':'';
  if(s.state==='wind'){ctx.globalAlpha=.35+Math.sin(time*20)*.15;ctx.fillStyle='#c070ff';ctx.beginPath();ctx.ellipse(X,Y,30,12,0,0,7);ctx.fill();ctx.globalAlpha=1;for(let i=0;i<3;i++){const a=time*4+i*2.1;ctx.fillStyle='#e0b0ff';ctx.fillRect(Math.round(X+Math.cos(a)*22),Math.round(Y-40+Math.sin(a)*8),2,2)}}
  if(s.hp<s.max*.3){ctx.globalAlpha=.25;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-34,26,40,0,0,7);ctx.fill();ctx.globalAlpha=1}
  if(s.state==='wind'){s.cmv=s.mv;s.cT=time+.4}if((s.state==='wind'||time<(s.cT||0))&&s.state!=='dash'&&HONGI.a){const fi={spell:1,aoe:4,banana:0,blink:3}[s.cmv]??2,img=(HONGI['a'+W]||HONGI.a)[fi],right=dx>0;
    if(right)ctx.drawImage(img,Math.round(X-26),Math.round(Y-img.height+2));else{ctx.save();ctx.translate(Math.round(X+26),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}return}
  const key=dir==='r'?'l':dir,arr=HONGI[key+W]||HONGI[key];if(!arr)return;const img=arr[Math.floor(s.t*(key==='d'?2:6))%arr.length];
  if(dir==='r'){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2))}
const JIE={"d": ASSET.i168aa16a88, "h": ASSET.i934b16bfe3, "l": ASSET.i3e4af34076, "u": ASSET.i72af693db9, "a": ASSET.i11576c5bd0},JIEI={};for(const[k,v]of Object.entries(JIE)){const im=new Image();im.onload=()=>{const n={d:3,h:1,l:4,u:4,a:4}[k],w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}JIEI[k]=fr;JIEI[k+'W']=fr.map(whiten)};im.src=v}

function drawBlind(){if(!(pl.blind>0))return;const X=Math.round(pl.x)-camX,Y=Math.round(pl.y)-camY-22,g=ctx.createRadialGradient(X,Y,16,X,Y,70);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,0,14,.97)');ctx.globalAlpha=Math.min(1,pl.blind*5);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1}
function bossJie(s,dt,d){const rage=s.hp<s.max*.3,k=rage?1.45:1,a=Math.atan2(pl.y-s.y,pl.x-s.x);s.st-=dt;s.atkT=(s.atkT||0)-dt;if(s.swing>0)s.swing-=dt;s.face=Math.cos(a)<0?-1:1;
  const mv=(an,sp)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;let ok=1;if(!DG.solidAt(s.x+mx,s.y))s.x+=mx;else ok=0;if(!DG.solidAt(s.x,s.y+my))s.y+=my;else ok=0;return ok};
  const hit=(r,mul,bl)=>{s.swing=.22;sfx('swing');if(Math.hypot(pl.x-s.x,pl.y-s.y)<r&&!(pl.inv>0)&&pl.hp>0){hurtPlayer(s,Math.round(s.dmg*mul));if(Math.random()<bl){pl.blind=1;pop(pl.x,pl.y-72,'黑暗！','#c090ff')}}for(const al of allies)if(al.ko<=0&&near2(s,al,r))hurtAlly(al,Math.round(s.dmg*mul*.8),s)};
  const behind=()=>{const V={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[pl.dir]||[0,1];for(const[ox,oy]of[[-V[0],-V[1]],[V[1],V[0]],[-V[1],-V[0]],[V[0],V[1]]]){const x=pl.x+ox*36,y=pl.y+oy*36;if(!DG.solidAt(x,y)&&!DG.solidAt(x,y-8))return[x,y]}return[s.x,s.y]};
  const poof=()=>burst(s.x,s.y-24,['#5a4a70','#8a7aa0','#2a2030','#c0a0ff'],20,80);
  if(s.state==='idle'||s.state==='rest'){if(d>34)mv(a,rage?125:100);
    if(d<44&&s.atkT<=0){s.atkT=rage?.4:.6;hit(48,.55,.25)}
    if(s.st<=0){s.n++;const M=rage?['dash','combo','cross','dash','smoke','spiral','knives','combo']:['dash','combo','knives','cross','smoke','spiral'];s.mv=M[s.n%M.length];
      if(s.mv==='dash'){s.state='wind';s.st=.42/k;s.da=a}
      else if(s.mv==='combo'){poof();const[x,y]=behind();s.x=x;s.y=y;poof();sfx('swing');s.state='combo';s.ci=0;s.st=.2}
      else if(s.mv==='knives'){s.state='knives';s.st=.25;s.ki=0}
      else if(s.mv==='cross'){poof();bxCross(s,s.n%2,'#c070ff',Math.round(s.dmg*.6));say('阿稭：「影子，交錯吧！」');s.state='rest';s.st=rage?.9:1.2}
      else if(s.mv==='spiral'){bxSpiral(s,'#d8c8ff',Math.round(s.dmg*.4),rage?14:10,rage?4:3);s.state='rest';s.st=rage?1:1.3}
      else{s.state='smoke';s.st=.9;poof();sfx('dig')}}}
  else if(s.state==='wind'){if(s.st>.14)s.da=a;if(s.st<=0){s.state='dash';s.st=.34;sfx('swing')}}
  else if(s.state==='dash'){if(!mv(s.da,470))s.st=0;parts.push({x:s.x+(Math.random()-.5)*10,y:s.y-10-Math.random()*30,vx:0,vy:0,life:.3,col:'#9a6aff'});if(d<36&&!(pl.inv>0))hit(36,.9,.35);if(s.st<=0){s.state='rest';s.st=rage?.7:1.1}}
  else if(s.state==='combo'){if(d>30)mv(a,150);if(s.st<=0){hit(58,.7,.3);s.ci++;s.st=rage?.18:.26;if(s.ci>=(rage?4:3)){s.state='rest';s.st=rage?.6:1}}}
  else if(s.state==='knives'){if(s.st<=0){const n=rage?7:5;for(let i=0;i<n;i++)shoot(s,a+(i-(n-1)/2)*.16,{col:'#e0d8f0',dmg:Math.round(s.dmg*.45),sp:300,h:26});sfx('throw');s.ki++;s.st=.22;if(s.ki>=(rage?3:2)){s.state='rest';s.st=rage?.7:1.1}}}
  else if(s.state==='smoke'){if(Math.random()<.6)parts.push({x:s.x+(Math.random()-.5)*30,y:s.y-Math.random()*40,vx:(Math.random()-.5)*20,vy:-20,life:.5,col:'#6a5a80'});if(s.st<=0){const[x,y]=behind();s.x=x;s.y=y;poof();hit(62,1.1,.6);s.state='rest';s.st=rage?.6:1}}
  if(s.state!=='dash'&&d<20)touch(s,20)}
function drawJie(s,X,Y){if(!JIEI.d)return;const ang=s.state==='dash'||s.state==='wind'?s.da:Math.atan2(pl.y-s.y,pl.x-s.x),side=Math.abs(Math.cos(ang))>.55,W=s.hurt>0?'W':'';let key,fi;
  if(s.state==='smoke'){key='a';fi=3}else if(s.state==='dash'){key='a';fi=1}else if(s.swing>0){key='a';fi=s.swing>.11?0:2}else if(s.state==='wind'){key='h';fi=0}
  else{key=side?'l':Math.sin(ang)>0?'d':'u';fi=key==='d'?Math.floor(s.t*3)%2:Math.floor(s.t*(s.moving===false?3:9))}
  const arr=JIEI[key+W]||JIEI[key];if(!arr)return;const img=arr[fi%arr.length],flip=(key==='a'||key==='l')&&Math.cos(ang)>0;
  if(s.state==='wind'){ctx.globalAlpha=.35;ctx.fillStyle='#b060ff';for(let r=0;r<170;r+=4)ctx.fillRect(Math.round(X+Math.cos(s.da)*r)-1,Math.round(Y-8+Math.sin(s.da)*r)-1,3,3);ctx.globalAlpha=1}
  if(s.hp<s.max*.3){ctx.globalAlpha=.25;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-32,24,38,0,0,7);ctx.fill();ctx.globalAlpha=1}
  ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,16,5,0,0,7);ctx.fill();ctx.globalAlpha=s.state==='smoke'&&s.st>.12?.18:1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2));ctx.globalAlpha=1;
  if(s.swing>0){const a=Math.atan2(pl.y-s.y,pl.x-s.x);ctx.globalAlpha=Math.min(1,s.swing*5);ctx.strokeStyle='#e8dcff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X,Y-22,30,a-1.1+(1-s.swing/.22)*.6,a+.6+(1-s.swing/.22)*.6);ctx.stroke();ctx.strokeStyle='#9a6aff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(X,Y-22,34,a-.9,a+.7);ctx.stroke();ctx.globalAlpha=1}}
const ZHI_SRC={"zhi": {"d": [ASSET.i3cf6b8521b, 3], "l": [ASSET.ie491ea103b, 4], "u": [ASSET.i5a09703ec4, 4], "a": [ASSET.i07101c5b7a, 2]}, "kb": {"d": [ASSET.i2ea3bbc3a8, 3], "l": [ASSET.ie20d9e64b7, 4], "u": [ASSET.i1d61f8c384, 4], "a": [ASSET.i6ce87fb86f, 3]}, "kg": {"d": [ASSET.i4672d082c5, 3], "l": [ASSET.i7fdc8caca6, 4], "u": [ASSET.ibef55611ce, 4], "a": [ASSET.ic295fc4909, 3]}},ZI={};
for(const[p,o]of Object.entries(ZHI_SRC)){ZI[p]={};for(const[k,[u,n]]of Object.entries(o)){const im=new Image();im.onload=()=>{const w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}ZI[p][k]=fr;ZI[p][k+'W']=fr.map(whiten)};im.src=u}}
const zkids=[];
function bossZhi(s,dt,d){const rage=s.hp<s.max*.3,a=Math.atan2(pl.y-s.y,pl.x-s.x),k=rage?1.35:1;s.st-=dt;s.kcd=(s.kcd===undefined?5:s.kcd)-dt;s.hcd=(s.hcd||0)-dt;s.face=Math.cos(a)<0?-1:1;
  const mv=(an,sp)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;let ok=1;if(!DG.solidAt(s.x+mx,s.y)&&inBossRoom(s.x+mx,s.y))s.x+=mx;else ok=0;if(!DG.solidAt(s.x,s.y+my)&&inBossRoom(s.x,s.y+my))s.y+=my;else ok=0;s.moving=true;s.mvA=an;return ok};
  const P=(n,spread,sp)=>{for(let i=0;i<n;i++)shoot(s,a+(i-(n-1)/2)*spread,{col:'#ffe070',dmg:Math.round(s.dmg*.55),sp,h:34})};
  s.moving=false;
  if(s.state==='idle'||s.state==='rest'){s.sd=s.sd||1;if(d<150)mv(a+Math.PI,62);else if(d>240)mv(a,55);else if(!mv(a+Math.PI/2*s.sd,36))s.sd*=-1;
    if(s.st<=0){if(s.kcd<=0&&!zkids.length){s.state='summon';s.st=1.1;s.kcd=999;say('阿智：「孩子們，出來幫爸爸！」');sfx('level')}
      else if(s.hp<s.max*.8&&s.hcd<=0&&Math.random()<.6){s.state='heal';s.st=1.5;s.hp0=s.hp;pop(s.x,s.y-96,'治癒詠唱…','#9cf0a0')}
      else{s.n=(s.n||0)+1;s.mv=['spell','aoe','cross','spell','ring','chase','cage'][s.n%7];s.state='cast';s.st=.55/k}}}
  else if(s.state==='cast'){if(s.st<=0){const m=s.mv;if(m==='spell'){P(rage?7:5,.2,230);sfx('throw')}else if(m==='cross'){bxCross(s,s.n%2,'#ffe070',Math.round(s.dmg*.6))}else if(m==='chase'){bxChase(s,'#ffe070',Math.round(s.dmg*.7),rage?5:4);say('阿智：「審判之光，跟著你！」')}else if(m==='cage'){bxCage(s,'#ffe070',Math.round(s.dmg*.6))}
      else if(m==='ring'){const n=rage?22:16;for(let i=0;i<n;i++)shoot(s,i/n*PI*2+(s.n%2)*.1,{col:'#fff0a0',dmg:Math.round(s.dmg*.5),sp:150,h:34});sfx('throw')}
      else{const n=rage?8:5;for(let i=0;i<n;i++){const an=Math.random()*PI*2,r=20+Math.random()*110,x=pl.x+Math.cos(an)*r,y=pl.y+Math.sin(an)*r;if(!DG.solidAt(x,y))tele(x,y,36,.9+i*.08,Math.round(s.dmg*.75),null,'#ffe070')}tele(pl.x,pl.y,44,1.1,s.dmg,null,'#ffe070')}
      s.state='rest';s.st=(rage?.8:1.2)}}
  else if(s.state==='heal'){if(Math.random()<dt*20)parts.push({x:s.x+(Math.random()-.5)*50,y:s.y-Math.random()*20,vx:0,vy:-40,life:.6,col:Math.random()<.5?'#9cf0a0':'#e8ffe0'});
    if(s.hp<s.hp0-s.max*.03){s.state='rest';s.st=.8;s.hcd=6;pop(s.x,s.y-96,'詠唱被打斷！','#ffd070');sfx('ui')}
    else if(s.st<=0){const v=Math.round(s.max*(rage?.06:.05));s.hp=Math.min(s.max,s.hp+v);s.ghost=Math.max(s.ghost||0,s.hp);pop(s.x,s.y-96,'+'+v,'#7dff8a');burst(s.x,s.y-40,['#9cf0a0','#ffffff','#e8ffe0'],30,90);sfx('heal');s.hcd=rage?9:12;s.state='rest';s.st=1}}
  else if(s.state==='summon'){if(s.st<=0){const life=rage?13:11;for(const[id,sg]of[['kb',-1],['kg',1]]){zkids.push({id,x:s.x+sg*34,y:s.y+18,t:0,life,st:'fight',atkT:.6,swing:0,dash:0,dcd:1.5+Math.random(),dir:'down',face:sg,moving:false,walk:0});burst(s.x+sg*34,s.y-10,['#ffe070','#ffffff','#ffb040'],22,90)}
      setTimeout(()=>{if(zkids.length)pop(zkids[0].x,zkids[0].y-60,'衝啊！','#ffe070')},300);s.state='rest';s.st=.8}}
  updateKids(s,dt);if(s.state!=='summon'&&d<s.rad)touch(s,s.rad)}
function updateKids(s,dt){for(let i=zkids.length-1;i>=0;i--){const q=zkids[i];q.t+=dt;q.atkT-=dt;q.dcd-=dt;if(q.swing>0)q.swing-=dt;q.moving=false;
  const tgt=pl.hp>0?pl:s,a=Math.atan2(tgt.y-q.y,tgt.x-q.x),d=Math.hypot(tgt.x-q.x,tgt.y-q.y);
  const go=(an,sp,free)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;if(free||!DG.solidAt(q.x+mx,q.y))q.x+=mx;if(free||!DG.solidAt(q.x,q.y+my))q.y+=my;q.moving=true;q.walk+=dt;q.dir=Math.abs(Math.cos(an))>.6?(Math.cos(an)>0?'right':'left'):(Math.sin(an)>0?'down':'up')};
  const hit=(r,mul,kb)=>{if(Math.hypot(pl.x-q.x,pl.y-q.y)<r){const can=!(pl.inv>0)&&pl.hp>0;hurtPlayer(q,Math.round(s.dmg*mul));if(kb&&can){const an=Math.atan2(pl.y-q.y,pl.x-q.x);pl.kx=Math.cos(an)*kb;pl.ky=Math.sin(an)*kb;pop(pl.x,pl.y-70,'擊退！','#ffe070')}}for(const al of allies)if(al.ko<=0&&near2(q,al,r))hurtAlly(al,Math.round(s.dmg*mul*.8),q)};
  if(q.st==='fight'){if(q.t>=q.life){q.st='back';pop(q.x,q.y-60,'回家囉～','#ffe070');continue}
    if(q.dash>0){q.dash-=dt;go(q.da,360);hit(30,.6,320);continue}
    if(q.dcd<=0&&d>60&&d<210){q.dash=.34;q.da=a;q.dcd=2.2+Math.random()*1.2;sfx('swing');continue}
    if(d>28)go(a,122);else q.dir=Math.abs(Math.cos(a))>.6?(Math.cos(a)>0?'right':'left'):(Math.sin(a)>0?'down':'up');
    if(d<40&&q.atkT<=0){q.atkT=.8;q.swing=.28;sfx('swing');hit(44,.5,240)}}
  else{const b=Math.atan2(s.y-q.y,s.x-q.x),db=Math.hypot(s.x-q.x,s.y-q.y);go(b,250,true);if(db<18){burst(s.x,s.y-30,['#ffe070','#ffffff'],18,80);zkids.splice(i,1);if(!zkids.length)s.kcd=s.hp<s.max*.3?12:16}}}}
function drawZhi(s,X,Y){const Z=ZI.zhi;if(!Z||!Z.d)return;const W=s.hurt>0?'W':'';let key,fi,ang=s.moving?s.mvA:Math.atan2(pl.y-s.y,pl.x-s.x);
  if(s.state==='heal'||s.state==='summon'){key='a';fi=0}else if(s.state==='cast'){key='a';fi=1}else{const side=Math.abs(Math.cos(ang))>.6;key=side?'l':Math.sin(ang)>0?'d':'u';fi=s.moving?Math.floor(s.t*7):(key==='d'?Math.floor(s.t*2)%2:0)}
  const arr=Z[key+W]||Z[key];if(!arr)return;const img=arr[fi%arr.length],right=Math.cos(key==='a'?Math.atan2(pl.y-s.y,pl.x-s.x):ang)>0,flip=key==='l'?right:key==='a'?!right:false;
  if(s.state==='heal'){ctx.globalAlpha=.35+.2*Math.sin(time*10);ctx.strokeStyle='#7dff8a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,34,12,0,0,7);ctx.stroke();ctx.globalAlpha=1}
  if(s.state==='summon'){ctx.globalAlpha=.5;ctx.strokeStyle='#ffe070';ctx.lineWidth=2;for(const sg of[-1,1]){ctx.beginPath();ctx.ellipse(X+sg*34,Y+18,18*(1.1-s.st/1.1)+4,7,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
  if(s.hp<s.max*.3){ctx.globalAlpha=.22;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-36,28,44,0,0,7);ctx.fill();ctx.globalAlpha=1}
  ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,18,5,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2))}
function drawKid(q){const K=ZI[q.id];if(!K||!K.d)return;const X=Math.round(q.x)-camX,Y=Math.round(q.y)-camY;let key,fi;
  if(q.dash>0){key='a';fi=2}else if(q.swing>0){key='a';fi=q.swing>.14?0:1}else{key=q.dir==='left'||q.dir==='right'?'l':q.dir==='up'?'u':'d';fi=q.moving?Math.floor(q.walk*9):Math.floor(time*2)%2}
  const arr=K[key],img=arr[fi%arr.length],right=q.dir==='right'||(key==='a'&&Math.cos(q.da||0)>0&&q.dash>0),flip=key==='l'?q.dir==='right':key==='a'?!(q.dash>0?Math.cos(q.da)>0:(pl.x>q.x)):false;
  ctx.globalAlpha=.3+.15*Math.sin(time*8);ctx.fillStyle='#ffe070';ctx.beginPath();ctx.ellipse(X,Y,14,5,0,0,7);ctx.fill();ctx.globalAlpha=q.st==='back'?.65:1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2));ctx.globalAlpha=1;
  if(Math.random()<.08)parts.push({x:q.x+(Math.random()-.5)*16,y:q.y-10-Math.random()*30,vx:0,vy:-20,life:.4,col:'#fff0a0'})}
const WEI_SRC={"d": [ASSET.ib271ae7b0d, 3], "l": [ASSET.i4970394bfa, 4], "u": [ASSET.i11baa2becc, 4], "a": [ASSET.i77f5acd82e, 3], "s": [ASSET.i40d33ad829, 4]},WI={};
for(const[k,[u,n]]of Object.entries(WEI_SRC)){const im=new Image();im.onload=()=>{const w=im.width/n,fr=[];for(let i=0;i<n;i++){const c=cv(w,im.height);c.getContext('2d').drawImage(im,i*w,0,w,im.height,0,0,w,im.height);fr.push(c)}WI[k]=fr;WI[k+'W']=fr.map(whiten)};im.src=u}
const WST={phys:['鐵壁','物理無效','#d8e0f0'],mag:['聖光護盾','魔法無效','#ffd040'],refl:['反射之盾','傷害反射','#70f0ff']};
function bossGuard(s,dmg,type,src){if(s&&s.kind==='wboss'){const st=wbStance();if(st&&st===type){if((s.gnT||0)<time){s.gnT=time+.45;pop(s.x,s.y-160,st==='phys'?'物理無效':'魔法無效',st==='phys'?'#e0e8ff':'#d090ff')}return Math.max(1,Math.round(dmg*.1))}return dmg}
  if(!s||s.bk!==70||!s.stance)return dmg;const st=s.stance;
  const note=t=>{if((s.gnT||0)<time){s.gnT=time+.45;pop(s.x,s.y-100,t,WST[st][2])}};
  if(st==='phys'&&type==='phys'){note('物理無效');return Math.max(1,Math.round(dmg*.1))}
  if(st==='mag'&&type==='mag'){note('魔法無效');return Math.max(1,Math.round(dmg*.1))}
  if(st==='refl'){note('反射！');const r=Math.round(dmg*.6);if(src===pl){if(!(pl.inv>0)&&pl.hp>0)hurtPlayer(s,r)}else if(src&&src.ko<=0)hurtAlly(src,r,s);burst(s.x,s.y-40,['#70f0ff','#ffffff'],6,60);return Math.max(1,Math.round(dmg*.3))}
  return dmg}
function bossWei(s,dt,d){const rage=s.hp<s.max*.3,a=Math.atan2(pl.y-s.y,pl.x-s.x),k=rage?1.3:1;s.st-=dt;s.atkT=(s.atkT||0)-dt;if(s.swing>0)s.swing-=dt;s.face=Math.cos(a)<0?-1:1;
  // stance cycle
  if(!s.stance){s.stance='phys';s.stT=8;s.sord=0;pop(s.x,s.y-110,WST.phys[0]+'：'+WST.phys[1],WST.phys[2]);say('阿偉：「以聖十字之名，阻擋一切！」')}
  s.stT-=dt;if(s.stT<=0){const O=['phys','mag','refl'];s.sord=(s.sord+1)%3;s.stance=O[s.sord];s.stT=s.stance==='refl'?(rage?6:5):(rage?7:8);s.stFx=1;pop(s.x,s.y-110,WST[s.stance][0]+'：'+WST[s.stance][1],WST[s.stance][2]);sfx('level')}
  if(s.stFx>0)s.stFx-=dt;
  const mv=(an,sp)=>{const mx=Math.cos(an)*sp*dt,my=Math.sin(an)*sp*dt;let ok=1;if(!DG.solidAt(s.x+mx,s.y)&&inBossRoom(s.x+mx,s.y))s.x+=mx;else ok=0;if(!DG.solidAt(s.x,s.y+my)&&inBossRoom(s.x,s.y+my))s.y+=my;else ok=0;s.moving=true;s.mvA=an;return ok};
  const hit=(r,mul)=>{if(Math.hypot(pl.x-s.x,pl.y-s.y)<r&&!(pl.inv>0)&&pl.hp>0)hurtPlayer(s,Math.round(s.dmg*mul));for(const al of allies)if(al.ko<=0&&near2(s,al,r))hurtAlly(al,Math.round(s.dmg*mul*.8),s)};
  s.moving=false;
  if(s.state==='idle'||s.state==='rest'){const spd=s.stance==='refl'?30:(rage?78:62);if(d>52)mv(a,spd);
    if(d<60&&s.atkT<=0){s.atkT=rage?.8:1.1;s.swing=.3;s.sw=0;sfx('swing');setTimeout(()=>{if(s.hp>0)hit(64,.75)},120)}
    if(s.st<=0){s.n=(s.n||0)+1;s.mv=['bash','smite','holy','cross','bash','smite','meteor'][s.n%7];s.state='wind';s.st=(s.mv==='holy'?.8:.5)/k;s.da=a}}
  else if(s.state==='wind'){if(s.st>.15)s.da=a;if(s.st<=0){if(s.mv==='bash'){s.state='bash';s.st=.38;sfx('swing')}
      else if(s.mv==='smite'){const n=rage?8:6;for(let i=1;i<=n;i++){const x=s.x+Math.cos(s.da)*i*34,y=s.y+Math.sin(s.da)*i*34;if(!DG.solidAt(x,y))tele(x,y,30,.5+i*.09,Math.round(s.dmg*.8),null,'#ffd040')}if(rage)for(const off of[-.5,.5])for(let i=2;i<=6;i++){const x=s.x+Math.cos(s.da+off)*i*34,y=s.y+Math.sin(s.da+off)*i*34;if(!DG.solidAt(x,y))tele(x,y,26,.6+i*.09,Math.round(s.dmg*.6),null,'#ffd040')}s.swing=.3;s.sw=2;s.state='rest';s.st=1.1}
      else if(s.mv==='cross'){bxCross(s,rage,'#ffd040',Math.round(s.dmg*.65));if(rage)setTimeout(()=>{if(s.hp>0&&boss===s)bxCross(s,false,'#fff0a0',Math.round(s.dmg*.6))},1100);say('阿偉：「聖十字，降臨！」');s.state='rest';s.st=1.2}
      else if(s.mv==='meteor'){bxChase(s,'#ffd040',Math.round(s.dmg*.75),rage?6:4);s.state='rest';s.st=1.3}
      else{const n=rage?20:14;for(let i=0;i<n;i++)shoot(s,i/n*PI*2,{col:'#ffe070',dmg:Math.round(s.dmg*.5),sp:170,h:40});for(let i=0;i<n;i++)setTimeout(()=>{if(s.hp>0)shoot(s,i/n*PI*2+PI/n,{col:'#fff4c0',dmg:Math.round(s.dmg*.5),sp:150,h:40})},350);s.holyT=.8;sfx('throw');s.state='rest';s.st=1.2}}}
  else if(s.state==='bash'){if(!mv(s.da,340))s.st=0;if(d<40)hit(40,.95);if(s.st<=0){s.state='rest';s.st=rage?.8:1.2}}
  if(s.holyT>0)s.holyT-=dt;
  if(s.state!=='bash'&&d<s.rad)touch(s,s.rad)}
function drawWei(s,X,Y){if(!WI.d)return;const Wh=s.hurt>0?'W':'';let key,fi,ang=s.moving?s.mvA:Math.atan2(pl.y-s.y,pl.x-s.x);
  if(s.state==='bash'){key='s';fi=0}else if(s.state==='wind'&&s.mv==='holy'||s.holyT>0){key='s';fi=1}else if(s.state==='wind'){key='a';fi=s.mv==='bash'?1:2}else if(s.swing>0){key='a';fi=s.sw||0}else if(s.stance==='refl'&&!s.moving){key='s';fi=2}else if(s.stance==='phys'&&!s.moving&&s.stFx>0){key='s';fi=3}
  else{const side=Math.abs(Math.cos(ang))>.6;key=side?'l':Math.sin(ang)>0?'d':'u';fi=s.moving?Math.floor(s.t*7):(key==='d'?Math.floor(s.t*2)%2:0)}
  const arr=WI[key+Wh]||WI[key];if(!arr)return;const img=arr[fi%arr.length],right=Math.cos(key==='a'||key==='s'?Math.atan2(pl.y-s.y,pl.x-s.x):ang)>0,flip=key==='l'?right:(key==='a'||key==='s')?!right:false;
  const C=s.stance?WST[s.stance][2]:'#ffffff';ctx.globalAlpha=.28+.12*Math.sin(time*6);ctx.fillStyle=C;ctx.beginPath();ctx.ellipse(X,Y-38,34,48,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(s.stance==='refl'){ctx.strokeStyle='#a0f8ff';ctx.lineWidth=2;ctx.globalAlpha=.7;ctx.beginPath();ctx.ellipse(X,Y-38,38+Math.sin(time*8)*2,52,0,0,7);ctx.stroke();ctx.globalAlpha=1}
  if(s.state==='wind'&&s.mv!=='holy'){ctx.globalAlpha=.4;ctx.fillStyle='#ffd040';for(let r=0;r<(s.mv==='bash'?140:220);r+=5)ctx.fillRect(Math.round(X+Math.cos(s.da)*r)-1,Math.round(Y-8+Math.sin(s.da)*r)-1,3,3);ctx.globalAlpha=1}
  if(s.hp<s.max*.3){ctx.globalAlpha=.2;ctx.fillStyle='#ff3060';ctx.beginPath();ctx.ellipse(X,Y-38,30,46,0,0,7);ctx.fill();ctx.globalAlpha=1}
  ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,20,6,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(flip){ctx.save();ctx.translate(Math.round(X+img.width/2),Math.round(Y-img.height+2));ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2));
  if(s.stance){const t=WST[s.stance];ctx.font='bold 11px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#120c18';const ty=Math.round(Y-img.height-6);ctx.strokeText('〔'+t[0]+'〕'+t[1],X,ty);ctx.fillStyle=t[2];ctx.fillText('〔'+t[0]+'〕'+t[1],X,ty);ctx.textAlign='start'}}
function throwBanana(s,tx,ty){hazards.push({type:'banana',x:s.x,y:s.y-40,sx:s.x,sy:s.y-40,tx,ty,t:0,life:9,dur:.7})}
function updateBanana(h,dt){if(h.dur){const p=Math.min(1,h.t/h.dur);h.x=h.sx+(h.tx-h.sx)*p;h.y=h.sy+(h.ty-h.sy)*p-Math.sin(PI*p)*60;if(p>=1){h.dur=0;h.x=h.tx;h.y=h.ty;h.t=0;h.life=8;sfx('splat')}return}
  if(Math.hypot(pl.x-h.x,pl.y-h.y)<14&&!(pl.stun>0)){pl.stun=1.3;pl.kx=pl.ky=0;pop(pl.x,pl.y-64,'滑倒！','#ffe040');sfx('hurt');h.life=0}}
function drawBanana(h){const X=Math.round(h.x)-camX,Y=Math.round(h.y)-camY;if(h.dur){ctx.save();ctx.translate(X,Y);ctx.rotate(h.t*14);ctx.fillStyle='#3a2a08';ctx.fillRect(-5,-2,10,5);ctx.fillStyle='#ffe040';ctx.fillRect(-4,-1,8,3);ctx.fillStyle='#fff8a0';ctx.fillRect(-3,-1,4,1);ctx.restore();return}
  ctx.globalAlpha=Math.min(1,h.life);ctx.fillStyle='#3a2a08';ctx.fillRect(X-6,Y-3,12,5);ctx.fillStyle='#ffd830';ctx.fillRect(X-5,Y-2,4,3);ctx.fillRect(X+1,Y-2,4,3);ctx.fillRect(X-2,Y-3,4,2);ctx.fillStyle='#fff8a0';ctx.fillRect(X-4,Y-2,2,1);ctx.globalAlpha=1}

/* ===== 樓層魔物池與王設定 ===== */
FLOORS[2].pool=['rat','spider','frog','plant','beetle'];FLOORS[3].pool=['imp','wisp','golem','lizard','lich'];
FLOORS[4].pool=['frostling','frostling','icebat','icebat','snowmage'];FLOORS[5].pool=['sporeling','leech','leech','shroomknight','sporeling'];
FLOORS[6].pool=['skelarcher','bonehound','bonehound','wraith','skelarcher'];FLOORS[7].pool=['crystalgolem','gemscarab','gemscarab','prism','prism'];
FLOORS[8].pool=['shade','shade','voideye','nightstalker','voideye'];FLOORS[9].pool=['magmaslime','firebat','firebat','salamander','magmaslime'];
FLOORS[10].pool=['ashknight','cinderwraith','ashlich','cinderwraith','ashknight'];
{const NM={4:'冰晶巨狼 芬里',5:'菌王 莫爾',6:'骸骨領主 格拉斯',7:'晶核守衛 璀璨',8:'深淵之眼 諾克斯',9:'炎龍 伊格尼',10:'第一章魔王 阿鴻'};for(let f=4;f<=10;f++){FLOORS[f].boss.bk=f;FLOORS[f].boss.name=NM[f]}FLOORS[10].boss.hp=12000;FLOORS[10].boss.dmg=70}
BOSSX[10]={img:'b10',sc:4,moves:['spell','banana','cage','aoe','blink','spiral','banana','cross','summon','chase'],col:'#c070ff',eff:null,summon:'cinderwraith'};
SPN.c21=spr(["........kkkkkkk.....", "......kkMMGMMMMkk...", ".....kMMGGMMMGMMMk..", "....kMGMkkkkkMMGMMk.", "....kMMkGGGGGkMMMMk.", "...kMMkGkkkkGGkMGMk.", "...kMGkGkMMkGkMMMMk.", "...kMMkGkkkMGkGMMk..", "....kMMkGGGGkMMMk...", ".....kkMMMMMMMkk....", "..k...kkkkkkkk......", ".kEk.kSSSSSSSSSkk...", "kSSSkSSSSSSSSSSSSSk.", "kSeSSSSSSSSSSSSSSSSk", ".kSSSSSSSSSSSSSSSkk.", "..kkkkkkkkkkkkkkk..."],{"k": "#0a1a0a", "M": "#4a8a3a", "G": "#9ad070", "S": "#c8b088", "E": "#c8b088", "e": "#202020"});
SPN.c22=spr([".....kkkk.........", "....kYYYYk........", "...kYkkkkYk.......", "...kYYYYYYk.......", "....kkYYkk........", "...kkHHHHkk.......", "..kHHHHHHHHk......", "..kHSeSSeSHk......", "..kHSSSSSSHk......", "...kSSkkSSk.......", "..kBBBBBBBBk......", ".kBBWBBBBWBBk.....", ".kBBBBBBBBBBk.....", "..kFFFFFFFFk......", "...kFFFFFFk..kk...", "....kFFFFFk.kFFk..", ".....kFFFFkkFFFk..", "......kkFFFFFkk...", "........kkkkk....."],{"k": "#0a1424", "Y": "#e8c050", "H": "#3aa8c8", "S": "#e8d0c0", "e": "#205080", "B": "#4a7ad8", "W": "#c0e8ff", "F": "#2a8aa8"});
SPN.c23=spr(["......kkkkkkk.......", ".....kRRRRRRRk......", ".....kRkYYYkRk......", ".....kRRRRRRRk......", "...kkkkkkkkkkkkk....", "..kRRkMMMMMMMkRRk...", ".kRRkMMOMMMOMMkRRk..", ".kRRkMMMMMMMMMkRRk..", ".kMMkMMkkkkkMMkMMk..", ".kMMkMMkYYYkMMkMMk..", ".kkkkMMkkkkkMMkkkk..", "..kMk.kMMMMMMk.kMk..", "..kkk.kMMkMMMk.kkk..", "......kMMkkMMk......", ".....kRRMk.kMRRk....", ".....kkkkk.kkkkk...."],{"k": "#140c08", "R": "#9a5a2a", "M": "#7a6a5a", "Y": "#ffb040", "O": "#ff4020"});
SPN.c24=spr(["......kkkkkk......", "....kkWWWWWWkk....", "...kWWBBBBBBWWk...", "..kWWBSSSSSSBWWk..", "..kWBSSeSSeSSBWk..", "..kWBSSSSSSSSBWk..", "..kWBBSSkkSSBBWk..", "...kWBBSSSSBBWk...", "..kWWWBBBBBBWWWk..", ".kWWLLWWWWWWLLWWk.", ".kWLLLLWWWWLLLLWk.", "kWWLLLLLLLLLLLLWWk", "kWLLLLLLLLLLLLLLWk", "kWLLLLLLLLLLLLLLWk", ".kWWLLLLLLLLLLWWk.", "..kkkkkkkkkkkkkk.."],{"k": "#0a1424", "W": "#f0f8ff", "B": "#203050", "S": "#e8f0f8", "e": "#60c0ff", "L": "#a8d8f0"});
SPN.c25=spr(["..kk.....kk.....kk..", ".kGGk...kGGk...kGGk.", ".kGGGkkkGGGGkkkGGGk.", "..kGGGGGGGGGGGGGGk..", "...kGGGkGGGGGkGGGk..", "....kBBBBBBBBBBBk...", "....kBBBBBBBBBBBk...", "....kBYYBBBBBYYBk...", "....kBBBBBBBBBBBk...", "....kBBBkkkkkBBBk...", "..kkkBBBBBBBBBBBkkk.", ".kBBkBBBBBBBBBBBkBBk", "kBBk.kBBBBBBBBBk.kBk", "kk...kBBBkkkBBBk..kk", ".....kBBk...kBBk....", "....kBBBk...kBBBk...", "....kkkkk...kkkkk..."],{"k": "#120c06", "G": "#4a8a2a", "B": "#6a4a2a", "Y": "#e0f060"});
SPN.c26=spr([".......kkkk.......", "......kYYYYk......", ".....kYYYYYYk.....", ".....kYYYYYYk.....", "....kYYYYYYYYk....", ".....kkkkkkkk.....", "....kGGGGGGGGk....", "...kGGkGGGGkGGk...", "...kGGrGGGGrGGk...", "...kGGGGGGGGGGk...", "..kGGGGkkkkGGGGk..", "..kGGGGGGGGGGGGk..", ".kGGGGGGGGGGGGGGk.", ".kGGGGGGGGGGGGGGk.", ".kGGkGGGkkGGGkGGk.", "..kk.kGk..kGk.kk..", "......k....k......"],{"k": "#101820", "Y": "#c8a040", "G": "#8ab8a8", "r": "#ff4040"});
SPN.c27=spr(["................kk..", "...............kSk..", "..............kSSk..", ".....kkkkk...kSSk...", "....kSSSSSk..kSk....", "...kSSeSeSSkkSSk....", "kk.kSSSSSSSSSSk.....", "kSkkSSSSSSSSSSk.....", "kSSkSSSSSSSSSk......", ".kkSSSSSSSSSSSkk....", ".kSkSkSSkSSkSkSk....", "kSk.kk.kk.kk.kk.kS..", "kk...............kk."],{"k": "#1a1006", "S": "#d0a050", "e": "#ff3030"});
SPN.c28=spr(["....YY...........", "...YYk...........", "..YYk...kkkkk....", "..YYk..kPPPPPk...", "..YYk.kPPPPPPPk..", "...YYkkPSSSSSPk..", "....YYkPSeSeSPk..", "......kPSSSSSPk..", "......kkPSSSPkk..", ".....kPPPPPPPPPk.", "....kPPPWPPPPPPPk", "....kPPWWWPPPPPPk", "....kPPPWPPPPPPPk", "....kPPPPPPPPPPPk", ".....kPPPPPPPPPk.", ".....kkkkkkkkkkk."],{"k": "#0c0818", "Y": "#f0e890", "P": "#4a3a90", "S": "#e8d8f0", "e": "#a060ff", "W": "#c0b0ff"});
SPN.c29=spr(["..kk..........kk....", ".kRRk........kRRk...", ".kRRRkkkkkkkkRRRk...", "..kRRRRRRRRRRRRk....", "..kRYYRRRRRRYYRk....", "..kRYkRRRRRRkYRk....", "..kRRRRRRRRRRRRk....", "..kRRRkWkkWkRRRk....", "...kRRRRRRRRRRk.kk..", "..kOOkkkkkkkkOOkOOk.", ".kOOOOOOOOOOOOOOOk..", ".kOOROOOOOOOOROOk...", ".kOOOOOOOOOOOOOOk...", "..kOOk.kOOk.kOOk....", "..kkk..kkk..kkk....."],{"k": "#200804", "R": "#c8401a", "Y": "#ffe040", "O": "#e87020", "W": "#ffffff"});
Object.assign(BOSSX,{21:{img:'c21',sc:4,moves:['slam','rain','sig','slam','wave'],col:'#7ad050',eff:'poison',summon:'leech'},
 22:{img:'c22',sc:4,moves:['ring','fan','wave','sig','ring'],col:'#6ac8ff',eff:'slow',summon:'frog'},
 23:{img:'c23',sc:4,moves:['dash','fan','slam','dash','sig'],col:'#ffb040',eff:null,summon:'gemscarab'},
 24:{img:'c24',sc:4,moves:['blink','ring','rain','sig','fan'],col:'#a8e0ff',eff:'slow',summon:'icebat'},
 25:{img:'c25',sc:4,moves:['rain','slam','sig','wave','rain'],col:'#9ad050',eff:'poison',summon:'plant'},
 26:{img:'c26',sc:4,moves:['blink','wave','ring','sig','blink'],col:'#c8a040',eff:null,summon:'wraith'},
 27:{img:'c27',sc:4,moves:['dash','fan','slam','sig','dash'],col:'#d0a050',eff:'poison',summon:'beetle'},
 28:{img:'c28',sc:4,moves:['blink','ring','fan','rain','sig'],col:'#a080ff',eff:null,summon:'shade'},
 29:{img:'c29',sc:4,moves:['dash','rain','fan','wave','sig','dash'],col:'#ff7a30',eff:'burn',summon:'firebat'}});
for(let b=21;b<=29;b++){const B=BOSSX[b],im=big(SPN[B.img],B.sc);MOBIMG['bx'+b]=im;MOBIMG['bx'+b+'W']=whiten(im);MOBIMG['bx'+b+'R']=tint(im,'rgba(255,40,40,.3)')}
/* ===== 第三章：時之裂隙 ===== */
const cleared3={};CHN[3]='第三章';CHT[3]='時之裂隙';const CH3_OPEN=10;
const CH3F={1:['琥珀樹窟','琥珀螳螂 安柏'],2:['潮汐珊瑚宮','珊瑚海妖 寇菈'],3:['雷鳴高塔','雷鳴獅鷲 托爾'],4:['沙暴古墓','沙暴法老 塞特'],5:['櫻花幻廊','幻櫻狐姬 千夜'],6:['傀儡劇場','傀儡師 皮耶羅'],7:['毒霧沼城','沼澤九頭蛇 海卓'],8:['鏡之迷宮','鏡像魔女 伊芙'],9:['雷炎龍穴','雙頭龍 雷炎'],10:['時之王座','第三章魔王 阿智']};
SPN.ambermoth=spr(["k..........k..", "kAk..kk...kAk.", "kAAkkOOk.kAAAk", "kAYAkOeOkAYAk.", ".kAAkOOOkAAk..", "..kkkOOOkkk...", "....kOOk......", ".....kk......."],{"k": "#2a1606", "A": "#ffb030", "Y": "#fff0a0", "O": "#a86018", "e": "#ffffff"});
SPN.barkling=spr(["...kk.kk....", "..kGGkGGk...", "...kkGkk....", "..kBBBBBk...", ".kBeBBeBBk..", ".kBBBBBBBk..", "kBkBBBBBkBk.", "kBkBDBDBkBk.", "..kBBBBBk...", "..kBk.kBk...", "..kk..kkk..."],{"k": "#1a0e06", "G": "#6ac040", "B": "#8a5a30", "D": "#5a3818", "e": "#ffe040"});
SPN.crab=spr(["kk........kk..", "kRk......kRk..", "kRRk.ee.kRRk..", ".kRRkkkkRRk...", "..kRRRRRRRRk..", ".kRRRRRRRRRRk.", "kRkLRRRRRRLkRk", "k.kk.kk.kk.k.k"],{"k": "#2a0a0a", "R": "#ff6a50", "L": "#ffc0a0", "e": "#101010"});
SPN.jelly=spr(["...kkkkk...", "..kPPPPPk..", ".kPLPPPPPk.", "kPLPPPPPPPk", "kPPeePPeePk", "kPPPPPPPPPk", ".kkkkkkkkk.", ".kPkPkPkPk.", ".kP.kP.kP..", "..k..k..k.."],{"k": "#1a0a30", "P": "#c080ff", "L": "#f0e0ff", "e": "#ffffff"});
SPN.sparkimp=spr(["....Y.......", "...kYk..Y...", "..kYYYkkYk..", ".kYYYYYYYk..", ".kYeYYeYYk..", ".kYYYYYYYk..", "..kYYYYYk...", "...kYkYk....", "..kY.kY.....", "..k...k....."],{"k": "#2a2a08", "Y": "#fff060", "e": "#4060ff"});
SPN.stormhawk=spr(["......kk.......", "....kkWWk......", "..kkBBBWkk.....", "kkBBBBBBBBk....", "..kBBeWBBBBkk..", "..kOkBBBBBBBBk.", ".....kBBBBkkk..", "....kBkkBk.....", "....kk..kk....."],{"k": "#0a1a2a", "B": "#4a7ab8", "W": "#e0f0ff", "O": "#ffc040", "e": "#ffff40"});
SPN.mummy=spr(["...kkkkk...", "..kWWWWWk..", "..kWkWkWk..", "..kWrWrWk..", "..kWWWWWk..", ".kWWkWWkWk.", "kWkWWWWWkWk", "kWkWWkWWkWk", "..kWWWWWk..", "..kWWkWWk..", "..kWk.kWk..", "..kkk.kkk.."],{"k": "#2a2418", "W": "#e8dcb0", "r": "#ff4020"});
SPN.sandworm=spr(["..kkkkkk......", ".kSSSSSSk.....", "kSkkSSSSSk....", "kSwkSSSSSSk...", "kSkkSSkSSSSk..", ".kSSSkSSkSSSk.", "..kkkSSSkSSSSk", "....kkkkkkkkk."],{"k": "#2a1a08", "S": "#d8b060", "w": "#ffffff"});
SPN.kitsune=spr(["k.k.........", "kWkk........", "kWWWk....kOk", ".kWeWk..kOOk", ".kWWWWkkWOk.", "..kWWWWWWk..", "..kWkWWkWk..", "..kk.kk.kk.."],{"k": "#2a0a10", "W": "#f8f0f0", "O": "#ff6a30", "e": "#c02040"});
SPN.petalsprite=spr(["...kPk.kPk..", "..kPPPkPPPk.", "...kPkYkPk..", "..kkPYYYPkk.", ".kPPkeYekPPk", "..kkPYYYPkk.", "...kPkYkPk..", "..kPPPkPPPk.", "...kPk.kPk.."],{"k": "#40101a", "P": "#ffb0d0", "Y": "#ffe0a0", "e": "#802040"});
SPN.puppet=spr(["k...k...k...", "k...k...k...", "k..kkk..k...", "k.kSSSk.k...", "k.kSeSk.k...", "kkkSSSkkk...", "..kRRRk.....", ".kRkRkRk....", ".kRRRRRk....", "..kRkRk.....", "..kSkSk.....", "..kk.kk....."],{"k": "#2a1a10", "S": "#f0d8b0", "R": "#c03040", "e": "#101010"});
SPN.maskghost=spr(["...kkkkk...", "..kWWWWWk..", ".kWkWWWkWk.", ".kWRWWWRWk.", ".kWWWkWWWk.", ".kWWkkkWWk.", "..kWWWWWk..", ".kGGGGGGGk.", "kGGGGGGGGGk", "kGkGGkGGkGk", ".k..k..k..."],{"k": "#100a18", "W": "#f8f4ec", "R": "#d02040", "G": "#6a5a8a"});
SPN.bogslime=spr(["....kkkk....", "..kkGGGGkk..", ".kGBGGGGGGk.", ".kGGGGBGGGk.", "kGGeGGGGeGGk", "kGGkGGGGkGGk", "kGGGGBGGGGGk", ".kGGGGGGGBk.", "..kkkkkkkk.."],{"k": "#0a1a08", "G": "#7a8a2a", "B": "#c0d040", "e": "#ffff80"});
SPN.toadman=spr(["..kkkk.kkkk...", ".kGeGkkGeGk...", ".kGGGGGGGGk...", "kGGGGGGGGGGk..", "kGkkkkkkkGGk..", ".kGGGGGGGGk...", "kYkGGGGGGkYk..", "kYkGYYYYGkYk..", "..kGGkkGGk....", ".kGGk..kGGk...", ".kkk....kkk..."],{"k": "#0a1a0a", "G": "#4a8a4a", "Y": "#d8d080", "e": "#ff8020"});
SPN.mirrorknight=spr(["...kkkkk.....", "..kSSSSSk....", "..kSkkkSk....", "..kSkCkSk....", "..kSSSSSk.k..", ".kSSSSSSSkCk.", "kSkSSCSSkkCk.", "kSkSCCCSk.Ck.", "kSkSSCSSk.k..", "..kSSSSSk....", "..kSk.kSk....", ".kkk...kkk..."],{"k": "#101420", "S": "#b8c8e0", "C": "#80f0ff"});
SPN.shardeye=spr(["....k.k.....", "...kCkCk....", "..kCCCCCk...", ".kCWWWWWCk..", "kCWWRRRWWCk.", "kCWRRkRRWCk.", "kCWWRRRWWCk.", ".kCWWWWWCk..", "..kCCCCCk...", "...kCkCk....", "....k.k....."],{"k": "#0a1020", "C": "#80e0ff", "W": "#f0f8ff", "R": "#5050e0"});
SPN.drakeling=spr(["..kk..........", ".kRRk.....k...", "kRYRRkk..kRk..", "kRRRRRRkkRRk..", ".kkRRRRRRRRk..", "..kRORRRRRk.kk", "..kRkRRkRRRRRk", "..kk.kk..kkkk."],{"k": "#2a0808", "R": "#d83a2a", "O": "#ffb040", "Y": "#ffff60"});
SPN.thunderwyrm=spr(["..kkk...........", ".kBBBk..........", "kBYBBBk...kkk...", "kBBBBBBkkkBBBk..", ".kkBBBBBBBBkBBk.", "...kkkkkkkkk.kBk", "..............kY"],{"k": "#0a0a2a", "B": "#4a60e0", "Y": "#ffff60"});
SPN.c41=spr(["...........kk.......", "..........kGGk......", "....kk...kGGGk......", "...kGGk.kGeGGk......", "..kGGGkkGGGGGk......", "..kGGkkGGGGGk.......", "...kk.kGGGGk..kkk...", ".....kAAAAAAkkAAAk..", "....kAAYAAYAAAAAAAk.", "...kAAAAAAAAAAAAAk..", "..kAAAAAAAAAAAAk....", "..kkGk.kGk.kGk......", ".kGGk.kGk..kGk......", ".kk...kk...kk......."],{"k": "#2a1606", "G": "#7ac040", "A": "#ffa020", "Y": "#fff080", "e": "#ff2020"});
SPN.c42=spr(["......kkkkkk........", ".....kRRRRRRk.......", "....kRkRRRkRRk......", "....kRRRRRRRRk......", "....kSeSSSSeSk......", "....kSSSSSSSSk......", ".....kSSkkSSk.......", "..kkkkSSSSSSkkkk....", ".kTTTkSSSSSSkTTTk...", "kTTk.kSSSSSSk.kTTk..", ".kk..kPPPPPPk..kk...", "....kPPPPPPPPk......", "...kPPPkPPkPPPk.....", "..kPPk.kPPk.kPPk....", "..kk...kkk...kk....."],{"k": "#100a20", "R": "#ff6a80", "S": "#e0c8f0", "e": "#40c0ff", "T": "#ff9aa0", "P": "#40a0c0"});
SPN.c43=spr(["..kkkk..........kk..", ".kYYYYk........kWk..", "..kkkYYk......kWWk..", "....kYYk..kkkkWWWk..", "...kYYk..kBBBBBWk...", "..kYk...kBBBBBBBk...", "........kBeBBBBk....", ".......kOOkBBBBBkk..", "......kOk.kBBBBBBBk.", "..........kBBBBBBBk.", "..........kBkBkkBk..", ".........kBk.kBk....", ".........kk...kk...."],{"k": "#0a1a2a", "Y": "#fff040", "B": "#d8b060", "W": "#e0f0ff", "O": "#ffb020", "e": "#2060ff"});
SPN.c44=spr([".....kkkkkkkk.......", "....kYBYBYBYBk......", "....kBYBYBYBYk......", "....kkkkkkkkkk......", "....kGeGGGGeGk......", "....kGGGGGGGGk......", "....kGGGkkGGGk......", ".....kGGGGGGk.......", "..kkkkWWWWWWkkkk....", ".kYkWWWWYWWWWWkYk...", ".kYkWWWYYYWWWWkYk...", "..k.kWWWYWWWWWk.k...", "....kWWWWWWWWWk.....", "....kWWWkWWWWWk.....", "....kkkk.kkkkkk....."],{"k": "#1a1408", "Y": "#ffd040", "B": "#3060c0", "G": "#c09060", "e": "#40ffff", "W": "#f0e8c8"});
SPN.c45=spr(["..k......k..........", ".kOk....kOk.........", ".kWOk..kOWk.........", "..kWWkkWWk..........", "..kWWWWWWk..........", "..kWeWWeWk...kkk....", "...kWWWWk...kOOOk...", "..kPPPPPPk.kOWWOk...", ".kPPWPPPPPkkWWWk....", "kPPWWWPPPPPkWWk.....", "kPPPWPPPPPPPkk......", ".kPPPPPPPPPk........", "..kPPkPPkPPk........", "..kk..kk..kk........"],{"k": "#2a0a14", "O": "#ff6a30", "W": "#fff4f4", "e": "#d02060", "P": "#ff90c0"});
SPN.c46=spr(["k......k......k.....", "k......k......k.....", "k....kkkkk....k.....", "k...kWWWWWk...k.....", "k...kWkWkWk...k.....", "kk..kWWWWWk..kk.....", ".k..kWRRRWk..k......", ".kkkkkkkkkkkkk......", "....kPPPPPPPk.......", "...kPPPYPPPPPk......", "..kPPPYYYPPPPPk.....", "..kPPPPYPPPPPPk.....", "...kPPPPPPPPPk......", "....kBkk.kkBk.......", "....kk.....kk......."],{"k": "#140a18", "W": "#f8f0e8", "R": "#e02040", "P": "#7a3aa0", "Y": "#ffd040", "B": "#302030"});
SPN.c47=spr(["..kk.....kk.....kk..", ".kGGk...kGGk...kGGk.", ".kGeGk..kGeGk..kGeGk", ".kGGGk..kGGGk..kGGGk", "..kGGk...kGGk..kGGk.", "...kGGk..kGGk.kGGk..", "....kGGk.kGGkkGGk...", ".....kGGkkGGkGGk....", "....kkGGGGGGGGGkk...", "...kGGGGYYYGGGGGGk..", "..kGGGGYYYYYGGGGGGk.", "..kGGGGGYYYGGGGGGGk.", "...kGGGGGGGGGGGGGk..", "....kkGGk.kkGGkkk...", "......kk....kk......"],{"k": "#0a1a08", "G": "#5a8a2a", "Y": "#c8d060", "e": "#ff4020"});
SPN.c48=spr(["......kkkkkk........", ".....kPPPPPPk.......", "....kPPkkkkPPk......", "....kPkSSSSkPk......", "....kPkSeeSkPk......", "....kPkSSSSkPk......", ".....kkSSSSkk.......", "...kCkPPPPPPkCk.....", "..kCCkPPCPPPkCCk....", "..kCkPPCCCPPPkCk....", "...k.kPPCPPPPk.k....", "....kPPPPPPPPPk.....", "...kPPPPPPPPPPPk....", "...kkkkkkkkkkkkk...."],{"k": "#0a0a20", "P": "#5040a0", "S": "#e8e0f8", "e": "#80f0ff", "C": "#a0f0ff"});
SPN.c49=spr(["kk...........kk.....", "kRRk.......kBBk.....", ".kRYRk...kBYBk......", ".kRRRRk.kBBBBk......", "..kkRRRkBBBkk.......", "....kRRRBBk.........", "....kRRRBBBkk.......", "...kRRRRBBBBBkk.....", "..kRORRRRBBBBBBk.kk.", ".kRRORRRRRBBBBBBkBk.", ".kRRRORRRRRBBBBBBBk.", "..kRRRRRRRRRBBBBkk..", "...kRRk.kRk.kBBk....", "...kkk..kk..kkk....."],{"k": "#1a0808", "R": "#e04020", "B": "#4060e0", "O": "#ffb040", "Y": "#ffff60"});
{const st=(f,m)=>({hp:Math.round((50+(f+3)*28)*m),dmg:Math.round(10+(f+3)*4),exp:Math.round(8+(f+3)*9)});
 const A={ambermoth:[1,.7,{ai:'chase',sp:105,touch:14,fly:12}],barkling:[1,1.2,{ai:'charge',sp:40,touch:18}],
  crab:[2,1.3,{ai:'charge',sp:45,touch:18}],jelly:[2,.8,{ai:'shoot',keep:[110,180],sp:34,cd:2.4,fly:10,proj:{col:'#c080ff',eff:'slow',n:3,spread:.3,psp:160}}],
  sparkimp:[3,.8,{ai:'blink',sp:55,touch:15}],stormhawk:[3,.7,{ai:'chase',sp:135,touch:14,fly:14}],
  mummy:[4,1.5,{ai:'chase',sp:48,touch:18,eff:'slow'}],sandworm:[4,1.2,{ai:'hop',touch:26,eff:'poison'}],
  kitsune:[5,1,{ai:'shoot',keep:[120,190],sp:60,cd:2,proj:{col:'#ff6a30',eff:'burn',n:3,spread:.25,psp:200}}],petalsprite:[5,.8,{ai:'blink',sp:55,touch:15,alpha:.85,fly:8}],
  puppet:[6,1.2,{ai:'charge',sp:50,touch:18}],maskghost:[6,.9,{ai:'shoot',keep:[130,200],sp:40,cd:2.2,fly:10,alpha:.85,proj:{col:'#f0e0ff',n:5,spread:.35,psp:170}}],
  bogslime:[7,1.2,{ai:'hop',touch:26,eff:'poison'}],toadman:[7,1.4,{ai:'slam',sp:34,cd:2.8,r:50,eff:'poison',col:'#a0c040'}],
  mirrorknight:[8,1.5,{ai:'charge',sp:45,touch:20}],shardeye:[8,.9,{ai:'shoot',keep:[130,210],sp:34,cd:2.2,fly:12,proj:{col:'#80e0ff',n:5,spread:.4,psp:180}}],
  drakeling:[9,1.1,{ai:'shoot',keep:[110,180],sp:60,cd:2,proj:{col:'#ff7a30',eff:'burn',n:3,spread:.22,psp:210}}],thunderwyrm:[9,1,{ai:'chase',sp:140,touch:16,eff:'slow'}]};
 for(const[k,[f,m,d]]of Object.entries(A)){const S=st(f,m);AIDEF[k]=Object.assign({f},S,d);MOBDEF[k]=S;NATIVE[k]=f;const im=up2c(SPN[k]);MOBIMG[k]=im;MOBW[k]=whiten(im);if(d.ai==='charge')MOBIMG[k+'R']=tint(im,'rgba(255,60,40,.45)')}}
const MATDEF3={ambermoth:['琥珀鱗粉','#ffb030'],barkling:['古樹皮','#a06a38'],crab:['珊瑚蟹鉗','#ff6a50'],jelly:['水母凝膠','#c080ff'],sparkimp:['雷精之核','#fff060'],stormhawk:['風暴羽','#6a9ad8'],
 mummy:['古老繃帶','#e8dcb0'],sandworm:['沙蟲牙','#d8b060'],kitsune:['狐火尾毛','#ff6a30'],petalsprite:['幻櫻花瓣','#ffb0d0'],puppet:['斷裂絲線','#e04050'],maskghost:['白瓷面具','#f8f4ec'],
 bogslime:['沼毒泥塊','#9aaa3a'],toadman:['蟾蜍毒囊','#6aaa5a'],mirrorknight:['鏡甲碎片','#b8c8e0'],shardeye:['碎鏡晶','#80e0ff'],drakeling:['幼龍鱗','#e84a3a'],thunderwyrm:['雷蛇皮','#6a80ff']};
const BOSSMAT3={1:'琥珀鐮刃',2:'海妖珊瑚冠',3:'獅鷲雷羽',4:'法老權杖',5:'狐姬的櫻扇',6:'傀儡師的提線',7:'九頭蛇毒牙',8:'魔鏡碎片',9:'雙頭龍心',10:'阿智的聖典'};
const T3SET=new Set([...Object.values(MATDEF3).map(v=>v[0]),...Object.values(BOSSMAT3)]);for(const v of Object.values(BOSSMAT3))BOSSSET.add(v);
const FL3={};{const P=(fl,wf,wt,line,moss,top,tint,ex)=>Object.assign({fl,wf,wt,line,moss,top,tint},ex||{});
 const PAL={1:P([[96,76,48],[106,84,54],[86,68,42]],[[78,60,36],[88,68,42],[70,52,30]],[[30,20,10],[22,14,8]],'#1e1408',[120,180,60],'#a08050','rgba(255,170,40,.16)'),
  2:P([[60,96,110],[68,106,120],[54,88,100]],[[50,80,96],[58,90,106],[44,72,86]],[[10,26,36],[6,18,26]],'#0c2028',[255,120,130],'#6aa8b8','rgba(80,200,255,.16)',{puddle:1}),
  3:P([[84,86,100],[94,96,112],[76,78,92]],[[68,70,86],[78,80,96],[60,62,78]],[[20,20,30],[14,14,22]],'#141420',[255,240,100],'#9a9cb8','rgba(255,240,80,.14)'),
  4:P([[150,124,84],[162,134,92],[140,114,76]],[[120,98,64],[132,108,72],[110,88,58]],[[44,32,18],[32,22,12]],'#3a2a14',[200,160,80],'#c8a870','rgba(255,200,80,.14)'),
  5:P([[110,84,100],[120,92,110],[100,76,92]],[[90,66,84],[100,74,94],[82,60,76]],[[34,18,30],[24,12,22]],'#24101e',[255,170,200],'#c890b0','rgba(255,140,200,.16)'),
  6:P([[90,50,54],[100,56,60],[80,44,48]],[[70,36,44],[80,42,50],[62,30,38]],[[26,10,14],[18,6,10]],'#1e0a0e',[220,180,80],'#a06070','rgba(255,60,80,.14)'),
  7:P([[70,84,56],[78,94,62],[62,76,50]],[[56,70,44],[64,80,50],[50,62,38]],[[16,24,10],[10,16,6]],'#121a0a',[180,220,60],'#7a9a5a','rgba(160,220,40,.16)',{puddle:1}),
  8:P([[120,130,150],[132,142,162],[110,120,140]],[[96,106,128],[106,116,138],[88,98,118]],[[26,30,44],[18,22,34]],'#1a1e2c',[160,240,255],'#c0d0f0','rgba(160,220,255,.16)'),
  9:P([[90,52,46],[100,58,52],[80,46,40]],[[74,42,40],[84,48,46],[66,36,34]],[[32,12,10],[22,8,6]],'#220c0a',[100,140,255],'#9a5a50','rgba(255,90,40,.18)',{lava:1}),
  10:P([[96,86,110],[106,96,122],[88,78,100]],[[80,70,96],[90,80,106],[72,62,86]],[[26,20,36],[18,14,26]],'#1a1424',[255,210,100],'#b0a0d0','rgba(255,220,120,.16)')};
 const POOL={1:['ambermoth','ambermoth','barkling','barkling','ambermoth'],2:['crab','crab','jelly','jelly','crab'],3:['sparkimp','stormhawk','stormhawk','sparkimp','stormhawk'],4:['mummy','mummy','sandworm','sandworm','mummy'],5:['kitsune','petalsprite','petalsprite','kitsune','petalsprite'],
  6:['puppet','puppet','maskghost','maskghost','puppet'],7:['bogslime','bogslime','toadman','toadman','bogslime'],8:['mirrorknight','shardeye','shardeye','mirrorknight','shardeye'],9:['drakeling','thunderwyrm','thunderwyrm','drakeling','thunderwyrm'],10:['mirrorknight','drakeling','puppet','thunderwyrm','maskghost']};
 const PF=['琥珀','潮汐','雷鳴','沙暴','幻櫻','傀儡','毒沼','鏡影','雷炎','時空'];
 for(let f=1;f<=10;f++){const F=f+12,t=PF[f-1],bn=CH3F[f][1];
  ITEMS['h'+f]={slot:f%2?'armor':'acc',name:t+(f%2?'戰甲':'護符'),...(f%2?{def:5+F,vit:Math.floor(F/2)}:{int:2+F,mp:5+F*2}),desc:'第三章 '+CH3F[f][0]+'找到的'+(f%2?'防具':'飾品')+'。'};
  ITEMS['hw'+f]={slot:'weapon',name:t+(f%2?'魔杖':'聖劍'),...(f%2?{atk:6+F,int:3+F}:{atk:10+F*2,str:Math.floor(F/2)}),desc:bn+'守護的武器。'};
  ITEMS['hc'+f]={slot:'acc',name:t+'之冠',str:Math.floor(F/2),int:Math.floor(F/2),vit:Math.floor(F/2),desc:'打倒'+bn+'後得到的王冠。'};
  FL3[f]={name:CH3F[f][0],mx:0,my:0,pal:PAL[f],pool:POOL[f],boss:f===10?{bk:50,hp:90000,dmg:170,exp:25000,name:bn}:{bk:40+f,hp:15000+f*6000,dmg:90+f*8,exp:4000+f*1500,name:bn},chest:'h'+f,reward:['hw'+f,'hc'+f]}}}
Object.assign(BOSSX,{41:{img:'c41',sc:4,moves:['dash','fan','slam','dash','sig'],col:'#ffb030',eff:null,summon:'ambermoth'},
 42:{img:'c42',sc:4,moves:['wave','ring','rain','sig','wave'],col:'#80d0ff',eff:'slow',summon:'jelly'},
 43:{img:'c43',sc:4,moves:['dash','rain','fan','dash','sig'],col:'#fff060',eff:'slow',summon:'stormhawk'},
 44:{img:'c44',sc:4,moves:['blink','rain','ring','sig','fan'],col:'#ffd040',eff:'poison',summon:'mummy'},
 45:{img:'c45',sc:4,moves:['blink','fan','ring','blink','sig'],col:'#ff80c0',eff:'burn',summon:'kitsune'},
 46:{img:'c46',sc:4,moves:['sig','blink','fan','wave','spell'],col:'#e02040',eff:null,summon:'puppet'},
 47:{img:'c47',sc:4,moves:['rain','fan','ring','slam','sig'],col:'#a0d040',eff:'poison',summon:'bogslime'},
 48:{img:'c48',sc:4,moves:['blink','ring','fan','aoe','sig'],col:'#a0f0ff',eff:'slow',summon:'shardeye'},
 49:{img:'c49',sc:4,moves:['dash','rain','fan','sig','wave','slam','dash'],col:'#ff6a30',eff:'burn',summon:'drakeling'}});
for(let b=41;b<=49;b++){const B=BOSSX[b],im=big(SPN[B.img],B.sc);MOBIMG['bx'+b]=im;MOBIMG['bx'+b+'W']=whiten(im);MOBIMG['bx'+b+'R']=tint(im,'rgba(255,40,40,.3)')}
/* ===== 第四章（最終章）：終焉神域 ===== */
const cleared4={};CHN[4]='第四章';CHT[4]='終焉神域';const CH4_OPEN=10;
const CH4F={1:['黃昏城門','黃昏騎士 加拉德'],2:['天空浮島','暴風天使 瑟菲拉'],3:['黑曜監獄','獄卒巨人 格雷姆'],4:['幻夢圖書館','書頁魔女 莉布拉'],5:['冥河渡口','冥河擺渡人 卡戎'],6:['星辰天文台','星象師 歐利恩'],7:['天秤神殿','審判天秤 阿斯翠'],8:['世界樹頂','世界樹之蛇 尼德'],9:['虛無邊境','虛無吞噬者 諾克斯'],10:['終焉王座','最終魔王 阿偉']};
SPN.duskguard=spr(["...kkkk.....", "..kOOOOk....", "..kSkkSk....", "..kSSSSk..k.", ".kAAAAAAk.kW", ".kAOAAOAAkkW", "kAkAAAAAkAkW", "kAkAAAAAkAk.", "..kAAAAAk...", "..kAk.kAk...", ".kkk..kkk..."],{"k": "#1a1018", "O": "#ffb040", "S": "#f0d0a8", "A": "#8a5a8a", "W": "#e0e0f0"});
SPN.duskhound=spr([".kk.........", "kRRk.....k..", "kReRkkkk.kk.", ".kRRRRRRRRk.", "..kRRRRRRRRk", "..kRDRRRRDk.", "..kk.kk.kk..", "..k..k..k..."],{"k": "#1a0a10", "R": "#b0506a", "D": "#702a40", "e": "#ffe040"});
SPN.harpy=spr(["k.........k.", "kWk..kk..kWk", "kWWkkHHkkWWk", ".kWWkFFkWWk.", "..kkkFFkkk..", "....kFFk....", "....kHHk....", "...kO..Ok...", "..k......k.."],{"k": "#1a1020", "W": "#d8c0a0", "H": "#6a3a2a", "F": "#f0c8a0", "O": "#ffb040"});
SPN.cloudsprite=spr(["...kkkkk...", "..kWWWWWk..", ".kWWWLWWWk.", "kWWeWWWeWWk", "kWWWWWWWWWk", ".kWWwwwWWk.", "..kkWWWkk..", "....kYk....", ".....k....."],{"k": "#5a6a8a", "W": "#f0f4ff", "L": "#ffffff", "w": "#c8d4f0", "e": "#405080", "Y": "#fff080"});
SPN.jailer=spr(["...kkkkk....", "..kIIIIIk...", "..kIkkkIk...", "..kIrIrIk...", ".kIIIIIIIk..", "kBkBBBBBkBk.", "kBkBBCBBkBkk", "kBkBBBBBkkCk", "..kBBBBBk.Ck", "..kBk.kBk...", ".kkk...kkk.."],{"k": "#100a10", "I": "#6a6a78", "r": "#ff3030", "B": "#3a3040", "C": "#a0a0b0"});
SPN.chainwraith=spr(["...kkkkk....", "..kGGGGGk...", ".kGeGGGeGk..", ".kGGGGGGGk..", "..kGGkGGk...", "C.kGGGGGk.C.", "Ck.kGGGk.kC.", "C..kGkGk..C.", "....k.k....."],{"k": "#0a1a14", "G": "#70c0a0", "e": "#ffffff", "C": "#909098"});
SPN.bookmimic=spr(["..kkkkkkkk..", ".kBBBBBBBBk.", "kBWWWWWWWWBk", "kWkWkWkWkWWk", "kWWWWWWWWWWk", "kRRRRRRRRRRk", "kWkWkWkWkWWk", "kBWWWWWWWWBk", ".kBBBBBBBBk.", "..kk....kk.."],{"k": "#1a0a0a", "B": "#7a3a2a", "W": "#f0e8d0", "R": "#c02030"});
SPN.inkblob=spr(["....kkk.....", "...kIIIk....", "..kIIIIIk...", ".kIeIIIeIk..", ".kIIIIIIIk..", "kIIIkkkIIIk.", "kIIIIIIIIIk.", "kIkIIkIIkIk.", "k.k..k..k.k."],{"k": "#05050a", "I": "#2a2a50", "e": "#ffffff"});
SPN.riversoul=spr(["...kkkkk...", "..kTTTTTk..", ".kTLTTTTTk.", ".kTkTTTkTk.", ".kTTTTTTTk.", "..kTTkTTk..", ".kTTTTTTTk.", "kTkTkTkTkTk", "k..k..k..k."],{"k": "#0a1418", "T": "#4ab0b0", "L": "#c0f0f0"});
SPN.boneoar=spr(["...kkkk.....", "..kWWWWk...k", "..kWkkWk..kW", "..kWWWWk.kWk", ".kWkWWkWkWk.", "kWk.WW.kWk..", "...kWWkWk...", "..kWkkWk....", "..kWk.kWk...", ".kkk...kkk.."],{"k": "#1a1a1a", "W": "#e8e0c8"});
SPN.starling=spr(["....kYk.....", "....kYk.....", "kkkkYYYkkkk.", "kYYYYwYYYYk.", ".kkYYYYYkk..", "..kYYeYYk...", ".kYYk.kYYk..", ".kYk...kYk..", "..k.....k..."],{"k": "#2a2008", "Y": "#ffe060", "w": "#ffffff", "e": "#4040a0"});
SPN.astrogolem=spr(["...kkkkkk...", "..kGGGGGGk..", ".kGkCCCCkGk.", ".kGCCYCCCGk.", ".kGCYYYCCGk.", ".kGCCYCCCGk.", ".kGkCCCCkGk.", "..kGGGGGGk..", "..kGk..kGk..", ".kkkk..kkkk."],{"k": "#101020", "G": "#6a6a90", "C": "#2a2a5a", "Y": "#ffe060"});
SPN.judge=spr(["....kkk.....", "...kWWWk....", "..kWYYYWk...", "..kSeSeSk...", "..kSSSSSk...", ".kWWWWWWWk..", "kWkWYYYWkWk.", "kWkWWYWWkWk.", "..kWWWWWk...", "..kWk.kWk...", "..kk...kk..."],{"k": "#1a1408", "W": "#f0ece0", "Y": "#ffc040", "S": "#f0d0a8", "e": "#202020"});
SPN.angelkid=spr(["...kYYYk...", "...k...k...", "k..kSSSk..k", "kWkSeSeSkWk", "kWWkSSSkWWk", ".kWkWWWkWk.", "..kkWWWkk..", "...kWWWk...", "...kS.Sk...", "...k...k..."],{"k": "#2a2018", "Y": "#ffe060", "S": "#f8dcc0", "e": "#202020", "W": "#ffffff"});
SPN.thornvine=spr(["....kGk.....", "...kGGGk....", "..kGkGRGk...", "...kGGGk....", "..kGGkGGk...", ".kRGk.kGRk..", ".kGGk.kGGk..", "..kGGkGGk...", "...kGGGk....", "..kkBBBkk...", ".kBBBBBBBk.."],{"k": "#0a1a08", "G": "#3a8a3a", "R": "#e04060", "B": "#6a4a2a"});
SPN.treant=spr(["..kkGGGkk...", ".kGGGGGGGk..", "kGGkGGGkGGk.", ".kkkBBBkkk..", "...kBeBeBk..", "...kBBBBBk..", "..kBkBBBkBk.", ".kBk.BBB.kBk", "....kBkBk...", "...kBk.kBk..", "...kk...kk.."],{"k": "#140a04", "G": "#4a9a3a", "B": "#7a5030", "e": "#ffe040"});
SPN.voidling=spr(["..k.....k...", ".kVk...kVk..", ".kVVkkkVVk..", "..kVVVVVk...", ".kVeVVVeVk..", ".kVVVVVVVk..", "..kVkkkVk...", "..kVVVVVk...", ".kVk...kVk..", ".kk.....kk.."],{"k": "#000000", "V": "#4a1a6a", "e": "#ff40ff"});
SPN.nullorb=spr(["....kkkk....", "..kkVVVVkk..", ".kVVVVVVVVk.", "kVVkkkkkkVVk", "kVkPPPPPPkVk", "kVkPPwPPPkVk", "kVkPPPPPPkVk", "kVVkkkkkkVVk", ".kVVVVVVVVk.", "..kkVVVVkk..", "....kkkk...."],{"k": "#000000", "V": "#3a1a5a", "P": "#c040ff", "w": "#ffffff"});
SPN.c61=spr(["......kkkkkk........", ".....kOOOOOOk.......", "....kOkkkkkkOk......", "....kOkeOOekOk...kk.", "....kOOOOOOOOk..kWWk", "...kAkAAAAAAkAkkWWk.", "..kAAkAAOAAAkAAkWk..", "..kAAkAOOOAAkAAkk...", "..kAAkAAOAAAkAAk....", "...kk.kAAAAAk.kk....", "......kAAAAAk.......", "......kAAkAAk.......", ".....kAAk.kAAk......", ".....kkk...kkk......"],{"k": "#1a1018", "O": "#ffb040", "A": "#8a5a8a", "e": "#ff4040", "W": "#e8e8f8"});
SPN.c62=spr(["..kk...........kk...", ".kWWk..kkkk...kWWk..", "kWWWWkkYYYYk.kWWWWk.", "kWWWWWkkkkkkkWWWWWk.", ".kWWWWkSeSeSkWWWWk..", "..kkWWkSSSSSkWWkk...", "....kkkWWWWWkkk.....", ".....kWWBWBWWk......", "....kWWWBBBWWWk.....", "....kWWWWBWWWWk.....", ".....kWWWWWWWk......", "......kWWkWWk.......", "......kkk.kkk......."],{"k": "#202030", "W": "#f8f8ff", "Y": "#ffe060", "S": "#f8dcc0", "e": "#4060ff", "B": "#80c0ff"});
SPN.c63=spr(["......kkkkkkk.......", ".....kIIIIIIIk......", "....kIkkIIIkkIk.....", "....kIrkIIIkrIk.....", "....kIIIIIIIIIk.....", "..kkkIIkkkkkIIkkk...", ".kBBBkIIIIIIIkBBBk..", "kBBBBBkkkkkkkBBBBBk.", "kBBkBBBBBBBBBBBkBBk.", "kCkkBBBBBBBBBBBkkCk.", "kCk.kBBBBBBBBBk.kCk.", "kCk.kBBBkkBBBBk.kCk.", "....kBBBk.kBBBk.....", "...kkkkk...kkkkk...."],{"k": "#100a10", "I": "#6a6a78", "r": "#ff3030", "B": "#3a3040", "C": "#a0a0b0"});
SPN.c64=spr(["........kk..........", ".......kPPk.........", "......kPPPPk........", ".....kPPPPPPk.......", "....kkkkkkkkkk......", ".....kSSSSSSk.......", ".....kSeSSeSk.......", ".....kSSSSSSk.......", "...kkkPPPPPPkkk.kk..", "..kBkPPPYPPPPkBkWk..", "..kBkPPYYYPPPkBkWk..", "...kkPPPYPPPPkkkk...", "....kPPPPPPPPPk.....", "...kPPPPPPPPPPPk....", "...kkkkkkkkkkkkk...."],{"k": "#120a1a", "P": "#6a3aa0", "S": "#f0d8c0", "e": "#ff40a0", "Y": "#ffe060", "B": "#c0a080", "W": "#f0e8d0"});
SPN.c65=spr(["......kkkkkk........", ".....kGGGGGGk.......", "....kGkkkkkkGk......", "....kGkeGGekGk......", "....kGGkkkkGGk..k...", "....kGGGGGGGGk.kOk..", "...kkTTTTTTTTkkkOk..", "..kTTTTTTTTTTTTkk...", "..kTTkTTTTTTkTTk....", "..kTTkTTTTTTkTTk....", "..kkkkkkkkkkkkkkkk..", ".kBBBBBBBBBBBBBBBBk.", "..kBBBBBBBBBBBBBBk..", "...kkkkkkkkkkkkkk..."],{"k": "#0a1418", "G": "#d0d8c8", "e": "#40e0e0", "T": "#2a5a6a", "O": "#ffb040", "B": "#5a3a20"});
SPN.c66=spr(["...Y.....kkkk...Y...", "........kPPPPk......", "..Y....kPYPPPPk..Y..", ".......kkkkkkkk.....", ".......kSSSSSSk.....", ".......kSeSSeSk.....", "...kk..kSSSSSSk.....", "..kYYk.kPPPPPPk.....", "..kYYkkPPPPYPPPk....", "...kk.kPPPYYYPPPk...", "......kPPPPYPPPPk...", ".....kPPPPPPPPPPPk..", ".....kPPPPPPPPPPPk..", ".....kkkkkkkkkkkkk.."],{"k": "#0a0a20", "P": "#2a3a8a", "Y": "#ffe060", "S": "#f0d8c0", "e": "#4060ff"});
SPN.c67=spr(["........kYk.........", "........kYk.........", "..kkkkkkkYkkkkkkkk..", "..kYYYYYYYYYYYYYYk..", "..kYk...kYk....kYk..", ".kYYYk..kYk...kYYYk.", "kYYYYYk.kYk..kYYYYYk", "kkkkkkk.kYk..kkkkkkk", ".......kYYYk........", "......kYYWYYk.......", ".....kYYYYYYYk......", "....kkkkkkkkkkk....."],{"k": "#2a2008", "Y": "#ffc040", "W": "#ffffff"});
SPN.c68=spr(["........kkkk........", ".......kGGGGk.......", "......kGeGGeGk......", "......kGGGGGGk......", "......kkGRRGkk......", ".......kGGGGk.......", "....kkkkGGGGk.......", "...kGGGGGGGk........", "..kGGkkkkkk...kkk...", "..kGGGGGGGGGkkGGGk..", "...kkkkkkkkGGGGkGk..", "....kkkGGGGGGGkkGk..", "...kGGGGGGGGGkkGGk..", "...kkkkkkkkkkkkkk..."],{"k": "#0a1a08", "G": "#3a8a3a", "e": "#ffe040", "R": "#e04060"});
SPN.c69=spr(["..k..............k..", ".kVk....kkkk....kVk.", ".kVVk..kVVVVk..kVVk.", "..kVVkkVVVVVVkkVVk..", "...kVVVVVVVVVVVVk...", "...kVVPPVVVVPPVVk...", "...kVVPwVVVVPwVVk...", "...kVVVVVVVVVVVVk...", "....kVVkkkkkkVVk....", "....kVkPkPkPkkVk....", "...kVVVVVVVVVVVVk...", "..kVVkVVVVVVVVkVVk..", "..kVk.kVVk.kVVk.kVk.", "..kk..kkk...kkk..kk."],{"k": "#000000", "V": "#3a1a5a", "P": "#c040ff", "w": "#ffffff"});
{const st=(f,m)=>({hp:Math.round((50+(f+6)*28)*m),dmg:Math.round(10+(f+6)*4),exp:Math.round(8+(f+6)*9)});
 const A={duskguard:[1,1.3,{ai:'charge',sp:48,touch:20}],duskhound:[1,.8,{ai:'chase',sp:140,touch:15}],
  harpy:[2,.8,{ai:'chase',sp:130,touch:15,fly:14}],cloudsprite:[2,.9,{ai:'shoot',keep:[120,200],sp:36,cd:2.2,fly:12,proj:{col:'#e0f0ff',eff:'slow',n:4,spread:.3,psp:170}}],
  jailer:[3,1.6,{ai:'slam',sp:34,cd:2.6,r:54,col:'#a0a0b0'}],chainwraith:[3,.9,{ai:'blink',sp:55,touch:16,alpha:.85}],
  bookmimic:[4,1.2,{ai:'hop',touch:26}],inkblob:[4,1,{ai:'shoot',keep:[110,180],sp:40,cd:2,proj:{col:'#5050c0',eff:'poison',n:3,spread:.3,psp:180}}],
  riversoul:[5,.9,{ai:'chase',sp:110,touch:16,fly:10,alpha:.8,eff:'slow'}],boneoar:[5,1.3,{ai:'charge',sp:50,touch:20}],
  starling:[6,.8,{ai:'blink',sp:60,touch:16,fly:10}],astrogolem:[6,1.5,{ai:'shoot',keep:[130,210],sp:28,cd:2.4,proj:{col:'#ffe060',n:6,spread:.35,psp:170}}],
  judge:[7,1.5,{ai:'slam',sp:38,cd:2.6,r:56,col:'#ffc040'}],angelkid:[7,.8,{ai:'shoot',keep:[120,200],sp:60,cd:1.8,fly:14,proj:{col:'#ffffff',n:3,spread:.22,psp:220}}],
  thornvine:[8,1.3,{ai:'shoot',keep:[0,999],sp:0,cd:2,proj:{col:'#60c060',eff:'poison',n:5,spread:.4,psp:170}}],treant:[8,1.8,{ai:'charge',sp:40,touch:24}],
  voidling:[9,1,{ai:'blink',sp:65,touch:18}],nullorb:[9,1.2,{ai:'shoot',keep:[130,210],sp:30,cd:2.4,fly:12,proj:{col:'#c040ff',eff:'slow',n:7,spread:.5,psp:180}}]};
 for(const[k,[f,m,d]]of Object.entries(A)){const S=st(f,m);AIDEF[k]=Object.assign({f},S,d);MOBDEF[k]=S;NATIVE[k]=f;const im=up2c(SPN[k]);MOBIMG[k]=im;MOBW[k]=whiten(im);if(d.ai==='charge')MOBIMG[k+'R']=tint(im,'rgba(255,60,40,.45)')}}
const MATDEF4={duskguard:['黃昏鎧片','#c07ac0'],duskhound:['獵犬利牙','#f0e0d0'],harpy:['鷹身羽','#d8c0a0'],cloudsprite:['雲之結晶','#e0f0ff'],jailer:['獄卒鐵盔','#8a8a98'],chainwraith:['鎖鏈殘魂','#70c0a0'],
 bookmimic:['魔書書頁','#f0e8d0'],inkblob:['墨水凝膠','#4a4a90'],riversoul:['冥河之魂','#4ab0b0'],boneoar:['骨槳碎片','#e8e0c8'],starling:['星屑','#ffe060'],astrogolem:['星盤核心','#6a6ac0'],
 judge:['審判之羽','#fff0c0'],angelkid:['天使光環','#ffe060'],thornvine:['荊棘種子','#3a8a3a'],treant:['世界樹皮','#7a5030'],voidling:['虛無之角','#7a3aaa'],nullorb:['虛無之瞳','#c040ff']};
const BOSSMAT4={1:'黃昏聖劍',2:'天使之翼',3:'巨人鐐銬',4:'魔女的書籤',5:'冥河船燈',6:'星象儀',7:'審判天秤',8:'世界樹之心',9:'虛無核心',10:'阿偉的聖十字'};
const T4SET=new Set([...Object.values(MATDEF4).map(v=>v[0]),...Object.values(BOSSMAT4)]);for(const v of Object.values(BOSSMAT4))BOSSSET.add(v);
const FL4={};{const P=(fl,wf,wt,line,moss,top,tint,ex)=>Object.assign({fl,wf,wt,line,moss,top,tint},ex||{});
 const PAL={1:P([[120,90,80],[130,98,86],[110,82,72]],[[96,70,64],[106,78,70],[88,62,56]],[[36,20,18],[26,14,12]],'#241210',[255,160,80],'#c09080','rgba(255,140,60,.16)'),
  2:P([[150,160,180],[160,170,190],[140,150,170]],[[120,130,152],[130,140,162],[110,120,142]],[[40,48,70],[30,36,56]],'#202838',[200,230,255],'#d0dcf0','rgba(200,230,255,.16)'),
  3:P([[60,56,68],[68,64,76],[54,50,62]],[[46,42,54],[54,50,62],[40,36,48]],[[12,10,16],[8,6,10]],'#0c0a12',[255,60,60],'#6a6478','rgba(255,40,40,.14)'),
  4:P([[96,70,60],[106,78,66],[88,62,54]],[[110,60,90],[120,68,100],[100,52,82]],[[34,14,28],[24,8,20]],'#1e0c18',[255,220,140],'#c080b0','rgba(220,140,255,.16)'),
  5:P([[56,72,80],[62,80,88],[50,64,72]],[[44,58,66],[50,66,74],[38,50,58]],[[10,18,22],[6,12,16]],'#081014',[80,220,200],'#6a8a94','rgba(60,200,200,.16)',{puddle:1}),
  6:P([[56,62,104],[64,70,116],[50,56,94]],[[44,48,86],[50,54,96],[38,42,76]],[[12,14,30],[8,10,22]],'#0c0e20',[255,230,120],'#6a74b8','rgba(255,230,120,.14)'),
  7:P([[170,156,120],[180,166,128],[160,146,112]],[[140,126,96],[150,136,104],[130,116,88]],[[50,40,24],[38,30,16]],'#3a2c14',[255,210,90],'#e0d0a0','rgba(255,220,120,.16)'),
  8:P([[90,110,60],[98,120,66],[82,100,54]],[[100,74,44],[110,82,50],[90,66,38]],[[30,22,10],[22,14,6]],'#1a1208',[140,230,100],'#a0c070','rgba(150,255,100,.14)'),
  9:P([[54,38,72],[62,44,82],[48,32,64]],[[40,26,56],[46,30,64],[34,22,48]],[[8,4,14],[4,2,8]],'#06020a',[200,80,255],'#5a4078','rgba(180,60,255,.18)'),
  10:P([[70,60,80],[78,66,90],[62,54,72]],[[56,48,66],[64,54,74],[50,42,58]],[[16,12,20],[10,8,14]],'#100c14',[255,200,120],'#8a7aa0','rgba(255,200,120,.16)')};
 const POOL={1:['duskguard','duskhound','duskhound','duskguard','duskhound'],2:['harpy','cloudsprite','harpy','cloudsprite','harpy'],3:['jailer','chainwraith','chainwraith','jailer','chainwraith'],4:['bookmimic','inkblob','bookmimic','inkblob','inkblob'],5:['riversoul','boneoar','riversoul','boneoar','riversoul'],
  6:['starling','astrogolem','starling','starling','astrogolem'],7:['judge','angelkid','angelkid','judge','angelkid'],8:['thornvine','treant','thornvine','treant','thornvine'],9:['voidling','nullorb','voidling','nullorb','voidling'],10:['voidling','judge','treant','nullorb','astrogolem']};
 const PF=['黃昏','天空','黑曜','幻夢','冥河','星辰','天秤','世界樹','虛無','終焉'];
 for(let f=1;f<=10;f++){const F=f+24,t=PF[f-1],bn=CH4F[f][1];
  ITEMS['x4a'+f]={slot:f%2?'armor':'acc',name:t+(f%2?'神鎧':'聖印'),...(f%2?{def:5+F,vit:Math.floor(F/2)}:{int:2+F,mp:5+F*2}),desc:'第四章 '+CH4F[f][0]+'找到的'+(f%2?'防具':'飾品')+'。'};
  ITEMS['x4w'+f]={slot:'weapon',name:t+(f%2?'神杖':'神劍'),...(f%2?{atk:6+F,int:3+F}:{atk:10+F*2,str:Math.floor(F/2)}),desc:bn+'守護的武器。'};
  ITEMS['x4c'+f]={slot:'acc',name:t+'神冠',str:Math.floor(F/2),int:Math.floor(F/2),vit:Math.floor(F/2),desc:'打倒'+bn+'後得到的神冠。'};
  FL4[f]={name:CH4F[f][0],mx:0,my:0,pal:PAL[f],pool:POOL[f],boss:f===10?{bk:70,hp:256000,dmg:260,exp:120000,name:bn}:{bk:60+f,hp:Math.round((80000+f*20000)*.8),dmg:180+f*10,exp:30000+f*5000,name:bn},chest:'x4a'+f,reward:['x4w'+f,'x4c'+f]}}}
Object.assign(BOSSX,{61:{img:'c61',sc:4,moves:['dash','slam','fan','dash','sig'],col:'#ffb040',eff:null,summon:'duskguard'},
 62:{img:'c62',sc:4,moves:['blink','ring','rain','fan','sig'],col:'#e0f0ff',eff:'slow',summon:'harpy'},
 63:{img:'c63',sc:4,moves:['slam','wave','slam','dash','sig'],col:'#a0a0b0',eff:null,summon:'jailer'},
 64:{img:'c64',sc:4,moves:['spell','aoe','ring','blink','sig'],col:'#c080ff',eff:'poison',summon:'bookmimic'},
 65:{img:'c65',sc:4,moves:['wave','rain','ring','blink','sig'],col:'#60e0d0',eff:'slow',summon:'riversoul'},
 66:{img:'c66',sc:4,moves:['rain','ring','spell','fan','sig'],col:'#ffe060',eff:null,summon:'starling'},
 67:{img:'c67',sc:4,moves:['slam','ring','aoe','wave','sig'],col:'#ffc040',eff:null,summon:'judge'},
 68:{img:'c68',sc:4,moves:['dash','fan','rain','wave','sig'],col:'#80e060',eff:'poison',summon:'thornvine'},
 69:{img:'c69',sc:4,moves:['blink','ring','aoe','dash','spell','sig'],col:'#c040ff',eff:'slow',summon:'voidling'}});
for(let b=61;b<=69;b++){const B=BOSSX[b],im=big(SPN[B.img],B.sc);MOBIMG['bx'+b]=im;MOBIMG['bx'+b+'W']=whiten(im);MOBIMG['bx'+b+'R']=tint(im,'rgba(255,40,40,.3)')}
const fadeEl=document.getElementById('fade');let fading=false;
function fade(cb){if(fading)return;fading=true;fadeEl.style.opacity=1;setTimeout(()=>{cb();setTimeout(()=>{fadeEl.style.opacity=0;fading=false},120)},420)}
function freeSpot(x,y,avoidBoss){const ok=(X,Y)=>!blocked(X,Y,10,6)&&!(scene==='dungeon'&&DG&&DG.solidAt&&(DG.solidAt(X,Y-10)||DG.solidAt(X,Y+6)))&&!(avoidBoss&&scene==='dungeon'&&typeof inBossRoom==='function'&&inBossRoom(X,Y));if(ok(x,y))return[x,y];for(let r=4;r<=140;r+=4){const n=Math.max(8,Math.round(r/3));for(let k=0;k<n;k++){const a=k/n*PI*2,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(ok(X,Y))return[X,Y]}}return[x,y]}
function placeParty(){trail.length=0;const b=BASE[pl.dir];allies.forEach((a,i)=>{const[X,Y]=freeSpot(pl.x-Math.cos(b)*(26+i*16),pl.y-Math.sin(b)*(26+i*16));a.x=X;a.y=Y;a.combat=0;a.target=null})}
function bark(id,t){const a=allies.find(q=>q.id===id);if(a)pops.push({x:a.x,y:a.y-62,t,c:'#fff4d0',life:2.2})}
function enterDungeon(f,ch){STA.dgIn=(STA.dgIn||0)+1;f=f||1;ch=ch||1;fade(()=>{curCh=ch;if(scene==='village')VSTATE={ground,objs:objs.slice(),lights:lights.slice(),MW,MH,slimes:slimes.slice()};curFloor=f;const RF=MOD&&MOD.kind==='rift',dk=(RF?'R':'')+ch+'-'+f;if(!DGS[dk]||RF)DGS[dk]=buildDungeon(f,ch);DG=DGS[dk];/* 每層地城背景是一張很大的圖：只保留最近 3 層，避免越打越吃記憶體 */{const i=DGS_ORD.indexOf(dk);if(i>=0)DGS_ORD.splice(i,1)}DGS_ORD.push(dk);while(DGS_ORD.length>3){const old=DGS_ORD.shift();delete DGS[old]}/* 無盡裂隙每層都重新建立：不共用一般樓層的地圖，也不會一進來就有樓梯 */scene='dungeon';DG.door=false;hazards.length=0;waves.length=0;bossBar(false);document.getElementById('shafts').style.opacity=0;
  ground=DG.ground;objs.length=0;objs.push(...DG.objs);lights.length=0;lights.push(...DG.lights);/* 重刷同一層：王房的寶箱和樓梯回到沒打過的樣子，打倒魔王才會再出現 */{const bc=DG.chests&&DG.chests[1];if(bc){bc.hidden=true;bc.open=false}DG.exitB.hidden=true;DG.exitB.obj=null}MW=DG.W;MH=DG.H;spawnDungeonMobs();pl.x=DG.start.x;pl.y=DG.start.y;pl.dir='right';pl.slow=0;pl.burnP=0;placeParty();
  say(CHN[ch]+'・地下 '+f+' 層・'+flName(f,ch)+(clr()[f]?'（已通關）':''));const B=[['ayu','好暗……大家跟緊！'],['hui','受傷了要跟我說喔。'],['aya','我先瞄準一下。'],['yun','老公～小心腳下喔。'],['yang','喂～立偉，你走前面啦。'],['song','我先開個 YT，邊上班邊打。'],['shui','水啦！準備好了！'],['tian','等我抽完這根……']];let k=0;for(const[id,t]of B)if(pl.party.includes(id))setTimeout(()=>bark(id,t),900+(k++)*1300)})}
function exitDungeon(dead){MOD=null;fade(()=>{scene='village';document.getElementById('shafts').style.opacity='';ground=VSTATE.ground;objs.length=0;objs.push(...VSTATE.objs);lights.length=0;lights.push(...VSTATE.lights);MW=VSTATE.MW;MH=VSTATE.MH;slimes.length=0;slimes.push(...VSTATE.slimes.filter(s=>s.hp>0&&s.kind!=='wboss'));/* 世界王不從進地城前的快照還原（v15.8）：期間世界王可能已結束或換了一隻，舊的會變成打不到的假王 */if(typeof WBE!=='undefined'&&WBE)slimes.push(WBE);while(slimes.length<7)spawnSlime();
  boss=null;hazards.length=0;waves.length=0;bossBar(false);pl.slow=0;pl.burnP=0;pl.poison=0;pl.x=RX(GX)*F;pl.y=340*F;pl.dir='down';if(dead){pl.hp=pl.ghost=pl.max;pl.mp=pl.maxMp;for(const a of allies){a.hp=a.max;a.mp=a.maxMp;a.ko=0}}placeParty();say(dead?'全員撤退，回到村子……':'回到灰燼村')})}
const bbEl=document.getElementById('bossbar');function bossBar(on){bbEl.hidden=!on;if(on&&boss)bbEl.querySelector('i').style.width=(Math.max(0,boss.hp)/boss.max*100)+'%'}
let TAUNT=null;function hurtPlayer(s,dmg){dmg*=1-petP('def');if(TAUNT&&TAUNT.ko<=0){const T=TAUNT;TAUNT=null;hurtAlly(T,dmg,s);TAUNT=T;return}if(s&&s===boss&&isBig())dmg*=.6;if(AF('dodge')&&!(pl.inv>0)&&Math.random()<.1*AF('dodge')){pop(pl.x,pl.y-54,'閃避','#9ae0ff');pl.inv=.25;return}if(AF('tough'))dmg*=1-.1*AF('tough');if(s&&s.blindE>0&&Math.random()<.5&&!(pl.inv>0)){pop(pl.x,pl.y-54,'MISS','#c8a0ff');pl.inv=.35;return}dmg*=dmM(pl);if(pl.hp-Math.max(3,dmg-pl.defP)<=0&&pl.hp>0&&!(pl.inv>0))STA.deaths++;if(pl.inv>0)return;if(s&&s.dumb>0)dmg*=.7;engage(s);const dm=Math.round(Math.max(3,dmg-pl.defP));pl.hp=Math.max(0,pl.hp-dm);pop(pl.x,pl.y-54,dm,'#ff9a8a');sfx('hurt');pl.calm=0;pl.inv=1.1;const a=Math.atan2(pl.y-s.y,pl.x-s.x);pl.kx=Math.cos(a)*160;pl.ky=Math.sin(a)*160;if(SET.shake)shake=.2;burst(pl.x,pl.y-14,['#ff8080','#ffffff'],6,50);
  if(pl.hp<=0){if(scene==='dungeon'){if(!deathOn)showDeath()}else{pl.hp=pl.ghost=pl.max;pl.x=SPX;pl.y=SPY;pl.kx=pl.ky=0;placeParty();say('倒下了……醒來時回到村子廣場')}}}
function hurtAlly(a,dmg,s){dmg*=1-petP('def');if(ALLY_DEF[a.id]&&ALLY_DEF[a.id].tank)dmg*=.75;if(s&&s===boss&&isBig())dmg*=.6;if(s&&s.blindE>0&&Math.random()<.5&&!(a.inv>0)){pop(a.x,a.y-50,'MISS','#c8a0ff');a.inv=.35;return}dmg*=dmM(a);if(a.ko>0||a.inv>0)return;if(s&&s.dumb>0)dmg*=.7;const dm=Math.round(Math.max(2,dmg-a.def));a.hp=Math.max(0,a.hp-dm);a.inv=1;pop(a.x,a.y-50,dm,'#ff9a8a');sfx('hurt');engage(s);if(a.hp<=0){a.ko=12;a.combat=0;a.target=null;say(a.name+'倒下了……12 秒後會重新站起來')}}
const near2=(s,o,r)=>Math.hypot(s.x-o.x,s.y-o.y)<r;
function dumbWander(s,dt){s.t=(s.t||0)+dt;s.hurt=Math.max(0,(s.hurt||0)-dt);if(s.stun>0){s.stun-=dt;return}s.z=s.kind==='bat'?12:s.kind==='ghost'?8:0;if(Math.random()<dt*.8)s.wa=Math.random()*7;const sp=s.kind==='mush'?0:18,mx=Math.cos(s.wa)*sp*dt,my=Math.sin(s.wa)*sp*dt;const kx=(s.kx||0)*dt,ky=(s.ky||0)*dt;s.kx=(s.kx||0)*Math.pow(.002,dt);s.ky=(s.ky||0)*Math.pow(.002,dt);if(!blocked(s.x+mx+kx,s.y,6,3))s.x+=mx+kx;else s.wa+=PI;if(!blocked(s.x,s.y+my+ky,6,3))s.y+=my+ky;else s.wa+=PI;if(mx)s.face=mx<0?-1:1}
function updateMob(s,dt){if(s.kind==='wboss')return;if(s.siege&&siegeMarch(s,dt))return;const T=s.tauntT>0&&s.taunter&&s.taunter.ko<=0&&allies.includes(s.taunter)?s.taunter:null;if(!T){s.tauntT=0;return updateMob0(s,dt)}s.tauntT-=dt;const ox=pl.x,oy=pl.y;pl.x=T.x;pl.y=T.y;TAUNT=T;try{updateMob0(s,dt)}finally{pl.x=ox;pl.y=oy;TAUNT=null}}
function tauntMob(s,a,t){if(!s||s.hp<=0)return;const tt=s.kind==='boss'?Math.min(t,2.5):t;if(!(s.tauntT>0)||s.taunter!==a)pop(s.x,s.y-(s.kind==='boss'?120:40),'挑釁！','#ff9a60');s.taunter=a;s.tauntT=Math.max(s.tauntT||0,tt);s.aggro=true}
function inCombatZone(){return scene==='dungeon'||(scene==='village'&&(!!WBE||siegeLive()))}
function tankTick(dt){if(!inCombatZone())return;for(const a of allies){if(!ALLY_DEF[a.id].tank||a.ko>0)continue;a.tauntCd=(a.tauntCd??1)-dt;if(a.tauntCd>0)continue;a.tauntCd=3;for(const s of slimes)if(s.hp>0&&s.kind!=='boss'&&s.kind&&s.kind!=='slime'&&s.kind!=='gslime'&&Math.hypot(s.x-a.x,s.y-a.y)<120)tauntMob(s,a,3.2)}}
function updateMob0(s,dt){s.t+=dt;s.hurt=Math.max(0,s.hurt-dt);s.atkCd-=dt;const d=Math.hypot(pl.x-s.x,pl.y-s.y);if(!s.aggro&&d<250)s.aggro=true;if(s.stun>0){s.stun-=dt;return}
  const kx=s.kx*dt,ky=s.ky*dt;if(!blocked(s.x+kx,s.y,6,3))s.x+=kx;if(!blocked(s.x,s.y+ky,6,3))s.y+=ky;s.kx*=Math.pow(.002,dt);s.ky*=Math.pow(.002,dt);if(!s.aggro)return;
  const go=(sp,ghost)=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x),mx=Math.cos(a)*sp*dt,my=Math.sin(a)*sp*dt;if(ghost){s.x+=mx;s.y+=my;return}if(!blocked(s.x+mx,s.y,6,3))s.x+=mx;if(!blocked(s.x,s.y+my,6,3))s.y+=my;s.face=Math.cos(a)<0?-1:1};
  if(s.kind==='bat'){const a=Math.atan2(pl.y-s.y,pl.x-s.x)+Math.sin(s.t*3)*1.2,sp=78;const mx=Math.cos(a)*sp*dt,my=Math.sin(a)*sp*dt;if(!blocked(s.x+mx,s.y,4,2))s.x+=mx;if(!blocked(s.x,s.y+my,4,2))s.y+=my;s.z=12+Math.sin(s.t*6)*3;s.face=mx<0?-1:1;
    if(d<16)hurtPlayer(s,s.dmg);for(const al of allies)if(al.ko<=0&&near2(s,al,16))hurtAlly(al,s.dmg,s)}
  else if(s.kind==='skel'){if(s.wind>0){s.wind-=dt;if(s.wind<=0){const a=Math.atan2(pl.y-s.y,pl.x-s.x);s.kx=Math.cos(a)*260;s.ky=Math.sin(a)*260;sfx('swing');if(d<46)hurtPlayer(s,s.dmg);for(const al of allies)if(al.ko<=0&&near2(s,al,40))hurtAlly(al,s.dmg,s);s.atkCd=1.5}}
    else if(d<38&&s.atkCd<=0){s.wind=.45}else if(d>24)go(40)}
  else if(s.kind==='mush'){if(s.atkCd<=0&&d<200){s.atkCd=3.6;hazards.push({type:'spore',x:s.x,y:s.y-6,t:0,life:2.2,r:50,hitP:false,hitA:new Set()});sfx('splat')}}
  else if(s.kind==='ghost'){go(42,true);s.z=8+Math.sin(s.t*2)*4;if(d<18)hurtPlayer(s,s.dmg);for(const al of allies)if(al.ko<=0&&near2(s,al,18))hurtAlly(al,s.dmg,s)}
  else if(s.kind==='boss')updateBoss(s,dt,d);else updateMob2(s,dt,d)}
function inBossRoom(x,y){const[bx,by,bw,bh]=DG.R.boss;return x>bx*TS&&x<(bx+bw)*TS&&y>by*TS&&y<(by+bh)*TS-8}
function updateBoss(s,dt,d){if(DG.door)for(const a of allies)if(!inBossRoom(a.x,a.y)){burst(a.x,a.y-20,['#c8d8ff','#ffffff'],8,40);const k=allies.indexOf(a);a.x=pl.x+(k-1)*22;a.y=pl.y+18;if(DG.solidAt(a.x,a.y)){a.x=pl.x;a.y=pl.y}burst(a.x,a.y-20,['#c8d8ff','#ffffff'],10,50);a.target=null}if(!s.active){const[bx,by,bw,bh]=DG.R.boss;if(pl.x>(bx+2)*TS&&pl.x<(bx+bw-2)*TS&&pl.y>(by+2)*TS&&pl.y<(by+bh-2)*TS){s.active=true;s.aggro=true;DG.door=true;bbEl.querySelector('b').textContent=bossNm(curFloor,curCh);bossBar(true);sfx('level');{const bc=curCh,bf=curFloor,bi=()=>bossIntro(bossNm(bf,bc),bc,bf);if(cutOk()&&!cutSeen(bc,'pre'))cutPlay(bc,'pre',bi);else bi()}setTimeout(()=>bark('ayu','好大一隻！'),600);setTimeout(()=>bark('aya','來一發！'),1500)}else return}
  if(!BIGB[s.bk]&&(s.state==='idle'||s.state==='rest'))s.st+=dt*.18;/* 1～9 層魔王：出招間隔拉長約 20% */
  bossBar(true);if(s.bk===30)return bossJie(s,dt,d);if(s.bk===50)return bossZhi(s,dt,d);if(s.bk===70)return bossWei(s,dt,d);if(s.bk>=4)return bossX(s,dt,d);if(s.bk===2)return bossSpider(s,dt,d);if(s.bk===3)return bossGolem(s,dt,d);const rage=s.hp<s.max*.3;s.st-=dt;
  if(s.state==='idle'||s.state==='rest'){s.z=0;if(s.st<=0){s.n++;if(s.n%4===0){s.state='summon';s.st=1.2;sfx('dig')}else if(rage&&s.n%3===0){s.state='spit';s.st=.9}else{s.state='hop';s.st=rage?.85:1.1;s.dur=s.st;s.fx=s.x;s.fy=s.y;s.tx=pl.x+(Math.random()-.5)*30;s.ty=pl.y+(Math.random()-.5)*20;
      if(DG.solidAt(s.tx,s.ty))s.tx=s.x,s.ty=s.y}}}
  else if(s.state==='hop'){const p=1-s.st/s.dur;s.x=s.fx+(s.tx-s.fx)*p;s.y=s.fy+(s.ty-s.fy)*p;s.z=Math.sin(PI*p)*70;if(s.st<=0){s.z=0;s.state='rest';s.st=rage?.7:1.1;waves.push({x:s.x,y:s.y,t:0,max:96,hit:new Set()});if(SET.shake)shake=.35;sfx('splat');sfx('hurt');burst(s.x,s.y-6,['#7a3ab0','#d0a0ff','#4a1e78'],24,120)}}
  else if(s.state==='summon'){if(s.st<=0){for(let i=0;i<3;i++){const a=i*2.1+Math.random(),m=mob('gslime',0,0);m.x=s.x+Math.cos(a)*60;m.y=s.y+Math.sin(a)*40;m.aggro=true;m.summon=1;if(!DG.solidAt(m.x,m.y))slimes.push(m)}burst(s.x,s.y-30,['#4aa84a','#b8f0a0'],20,90);say('黏液之王召喚了小史萊姆！');s.state='rest';s.st=.8}}
  else if(s.state==='spit'){if(s.st<=0){const a0=Math.atan2(pl.y-s.y,pl.x-s.x);for(let i=-2;i<=2;i++){const a=a0+i*.28;hazards.push({type:'blob',x:s.x,y:s.y-30,vx:Math.cos(a)*170,vy:Math.sin(a)*170,t:0,life:1.6})}sfx('throw');s.state='rest';s.st=.9}}
  if(s.z<12){if(d<s.rad)hurtPlayer(s,s.dmg);for(const al of allies)if(al.ko<=0&&near2(s,al,s.rad))hurtAlly(al,s.dmg,s)}}
function applyEff(e){if(e==='poison'){pl.poison=4;pop(pl.x,pl.y-62,'中毒','#c890f0')}else if(e==='slow'){pl.slow=2.2;pop(pl.x,pl.y-62,'被纏住','#e8e8f0')}else if(e==='burn'){pl.burnP=3;pop(pl.x,pl.y-62,'燃燒','#ff9a40')}}
function updateHazards(dt){updSig(dt);for(let i=waves.length-1;i>=0;i--){const w=waves[i];w.t+=dt;const r=w.max*Math.min(1,w.t/.35);for(const o of[pl,...allies]){if(w.hit.has(o)||(o!==pl&&o.ko>0))continue;const dd=Math.hypot((o.x-w.x),(o.y-w.y)*1.6);if(dd<r&&dd>r-26){w.hit.add(o);o===pl?hurtPlayer(boss||{x:w.x,y:w.y},Math.round(26*(boss&&boss.dmgMul||1))):hurtAlly(o,Math.round(26*(boss&&boss.dmgMul||1)),boss)}}if(w.t>.5)waves.splice(i,1)}
  for(let i=hazards.length-1;i>=0;i--){const h=hazards[i];h.t+=dt;if(h.t>h.life){hazards.splice(i,1);continue}
    if(h.type==='spore'){if(Math.random()<dt*20)parts.push({x:h.x+(Math.random()-.5)*h.r*1.6,y:h.y+(Math.random()-.5)*h.r*.8,vx:(Math.random()-.5)*10,vy:-8,life:.7,col:Math.random()<.5?'#b070d0':'#d8a8f0'});
      if(!h.hitP&&Math.hypot(pl.x-h.x,(pl.y-h.y)*1.4)<h.r){h.hitP=true;pl.poison=4;pop(pl.x,pl.y-60,'中毒','#c890f0');hurtPlayer({x:h.x,y:h.y},10)}}
    if(h.type==='banana'){updateBanana(h,dt);continue}
    if(h.type==='blob'){h.x+=h.vx*dt;h.y+=h.vy*dt;if(scene==='dungeon'&&DG&&DG.solidAt(h.x,h.y+20)){hazards.splice(i,1);burst(h.x,h.y,['#7a3ab0','#d0a0ff'],6,40);continue}
      if(bodyD(pl,h.x,h.y)<9){hazards.splice(i,1);applyEff(h.eff===undefined?'poison':h.eff);hurtPlayer(h.src||{x:h.x,y:h.y},h.dmg||14);continue}for(const al of allies)if(al.ko<=0&&bodyD(al,h.x,h.y)<9){hazards.splice(i,1);hurtAlly(al,h.dmg||14,h.src||boss);break}}
    if(h.type==='tele'&&!h.done&&h.t>=h.delay){h.done=true;const hit=o=>Math.hypot(o.x-h.x,(o.y-h.y)*1.5)<h.r;if(hit(pl)){applyEff(h.eff);hurtPlayer({x:h.x,y:h.y},h.dmg)}for(const al of allies)if(al.ko<=0&&hit(al))hurtAlly(al,h.dmg,boss);burst(h.x,h.y-6,h.eff==='burn'?['#ff4a10','#ff9a30','#ffe060']:['#ff6080','#ffffff'],Math.round(h.r/2),h.r*2);if(SET.shake)shake=.18;sfx('splat')}}
  if(pl.slow>0)pl.slow-=dt;if(pl.burnP>0){pl.burnP-=dt;pl.bacc=(pl.bacc||0)+dt;if(Math.random()<dt*10)parts.push({x:pl.x+(Math.random()-.5)*12,y:pl.y-10-Math.random()*20,vx:0,vy:-40,life:.4,col:'#ff8a30'});if(pl.bacc>=1){pl.bacc=0;pl.hp=Math.max(1,pl.hp-4);pop(pl.x,pl.y-54,4,'#ff9a40')}}
  if(pl.poison>0){pl.poison-=dt;pl.pacc=(pl.pacc||0)+dt;if(pl.pacc>=1){pl.pacc=0;pl.hp=Math.max(1,pl.hp-3);pop(pl.x,pl.y-54,3,'#c890f0')}}}
function drawMob(s){if(s.kind==='wboss'){drawWB(s);return}const X=Math.round(s.x)-camX,Y=Math.round(s.y-s.z)-camY;let img;if(drawBoss2(s,X,Y))return;
  if(s.kind==='boss'){const sq=s.state==='rest'&&s.st>.6?1.12:1;img=s.hurt>0?MOBIMG.bossW:s.hp<s.max*.3?MOBIMG.bossR:MOBIMG.boss;const w=img.width*sq,h=img.height/sq;
    if(s.state==='hop'){const p=1-s.st/s.dur,r=20+p*40;ctx.globalAlpha=.25+p*.3;ctx.fillStyle='#ff4060';ctx.beginPath();ctx.ellipse(Math.round(s.tx)-camX,Math.round(s.ty)-camY,r,r*.4,0,0,7);ctx.fill();ctx.globalAlpha=1}
    ctx.drawImage(img,Math.round(X-w/2),Math.round(Y-h+2),Math.round(w),Math.round(h));ctx.drawImage(MOBIMG.crown,X-22,Math.round(Y-h-14));return}
  if(s.kind==='bat'){img=(s.hurt>0?MOBW.bat:MOBIMG.bat)[Math.floor(s.t*10)%2]}else if(s.kind==='skel')img=s.hurt>0?MOBW.skel:s.wind>0?MOBIMG.skelR:MOBIMG.skel;else if(s.kind==='beetle')img=s.hurt>0?MOBW.beetle:s.wind>0?MOBIMG.beetleR:MOBIMG.beetle;else if(s.kind==='golem')img=s.hurt>0?MOBW.golem:s.wind>0?MOBIMG.golemR:MOBIMG.golem;else img=s.hurt>0?MOBW[s.kind]:MOBIMG[s.kind];if(Array.isArray(img))img=img[Math.floor(s.t*8)%2];
  if(AIDEF[s.kind]){if(AIDEF[s.kind].alpha)ctx.globalAlpha=AIDEF[s.kind].alpha;if(AIDEF[s.kind].ai==='charge'&&s.wind>0&&MOBIMG[s.kind+'R'])img=MOBIMG[s.kind+'R']}const bob=s.kind==='skel'&&s.aggro?Math.floor(s.t*6)%2:s.kind==='mush'?Math.floor(s.t*2)%2:0;if(s.kind==='ghost')ctx.globalAlpha=.55+Math.sin(s.t*3)*.2;
  if(s.face>0&&s.kind!=='mush'&&s.kind!=='plant'){ctx.save();ctx.translate(X+(img.width>>1),Y-img.height+2-bob);ctx.scale(-1,1);ctx.drawImage(img,0,0);ctx.restore()}else ctx.drawImage(img,X-(img.width>>1),Y-img.height+2-bob);ctx.globalAlpha=1}
function drawHazards(){drawSig();if(scene==='dungeon'&&DG.door){for(const[i,j]of DG.doorTiles){const X=i*TS-camX,Y=j*TS-camY;ctx.fillStyle='#14101a';ctx.fillRect(X,Y+TS-6,TS,4);for(let k=3;k<TS;k+=7){ctx.fillStyle='#2a2430';ctx.fillRect(X+k,Y-28,4,TS+22);ctx.fillStyle='#7a7088';ctx.fillRect(X+k,Y-28,1,TS+22)}ctx.fillStyle='#4a4254';ctx.fillRect(X,Y-20,TS,3);ctx.fillRect(X,Y+6,TS,3)}}for(const w of waves){const r=w.max*Math.min(1,w.t/.35),X=Math.round(w.x)-camX,Y=Math.round(w.y)-camY;ctx.globalAlpha=1-w.t/.5;ctx.fillStyle='#e0a0ff';for(let a=0;a<PI*2;a+=.05){ctx.fillRect(Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.62),2,1)}ctx.globalAlpha=1}
  for(const h of hazards){if(h.type==='banana'){drawBanana(h);continue}if(h.type==='tele'){const X=Math.round(h.x)-camX,Y=Math.round(h.y)-camY;if(!h.done){const k=Math.min(1,h.t/h.delay);ctx.globalAlpha=.18+k*.25;ctx.fillStyle=h.col;ctx.beginPath();ctx.ellipse(X,Y,h.r*k,h.r*k/1.5,0,0,7);ctx.fill();ctx.globalAlpha=.7;for(let an=0;an<PI*2;an+=.06)ctx.fillRect(Math.round(X+Math.cos(an)*h.r),Math.round(Y+Math.sin(an)*h.r/1.5),2,1)}else{ctx.globalAlpha=Math.max(0,1-(h.t-h.delay)/.35);ctx.fillStyle='#ffe0a0';ctx.beginPath();ctx.ellipse(X,Y,h.r,h.r/1.5,0,0,7);ctx.fill()}ctx.globalAlpha=1;continue}if(h.type==='spore'){const X=Math.round(h.x)-camX,Y=Math.round(h.y)-camY;ctx.globalAlpha=.18*(1-h.t/h.life);ctx.fillStyle='#b070d0';ctx.beginPath();ctx.ellipse(X,Y,h.r,h.r*.55,0,0,7);ctx.fill();ctx.globalAlpha=1}
    if(h.type==='blob'){const X=Math.round(h.x)-camX,Y=Math.round(h.y)-camY;ctx.fillStyle='#1a1020';ctx.fillRect(X-3,Y-3,6,6);ctx.fillStyle=h.col||'#a060e0';ctx.fillRect(X-2,Y-2,4,4);ctx.fillStyle='#e8c8ff';ctx.fillRect(X-1,Y-2,1,1)}}}
const DROP_P=[.6,.35];
function onBossDead(s){try{modBossDead()}catch(e){console.error(e)}const wasC=!!clr()[curFloor];clr()[curFloor]=true;bossBar(false);DG.door=false;for(let i=0;i<4;i++)setTimeout(()=>{burst(s.x+(Math.random()-.5)*60,s.y-20-Math.random()*40,['#7a3ab0','#d0a0ff','#ffe070','#ffffff'],30,140);sfx('kill')},i*220);
  for(const m of slimes)if(m.summon)m.hp=0;const ch=DG.chests[1];if(!ch.pool)ch.pool=[ch.item,ch.extra];ch.item=ch.pool[0]&&Math.random()<DROP_P[0]?ch.pool[0]:null;ch.extra=ch.pool[1]&&Math.random()<DROP_P[1]?ch.pool[1]:null;ch.open=false;ch.hidden=false;if(!objs.includes(ch.obj))objs.push(ch.obj);if(!wasC||!DG.exitB.obj){DG.exitB.hidden=false;DG.exitB.obj={stairs:true,x:DG.exitB.x,y:DG.exitB.y,box:null,r:4};objs.push(DG.exitB.obj);lights.push({x:DG.exitB.x,y:DG.exitB.y-20,r:100,col:'#8ab8ff',f:0})}
  if(wasC){sfx('level');say(bossNm(curFloor,curCh)+' 再次被擊倒！打開寶箱看看運氣吧');return}
  sfx('level');say(CHN[curCh]+'・地下 '+curFloor+' 層通關！'+(curCh===1?(curFloor<MAXF?'第 '+(curFloor+1)+' 層已解鎖。':'第一章完結！第二章已開放。'):(curCh===2?(curFloor<CH2_OPEN?'下一層已解鎖。':'第二章完結！第三章已開放。'):curCh===3?(curFloor<CH3_OPEN?'下一層已解鎖。':'第三章完結！最終章已開放。'):(curFloor<CH4_OPEN?'下一層已解鎖。':'恭喜通關最終章！')))+'打開寶箱，再從藍光樓梯回村');setTimeout(()=>bark('hui','大家辛苦了～'),1200);setTimeout(()=>bark('ayu','瑜祥拳果然最強！'),2400)}
function openChest(ch){if(ch.open)return;ch.open=true;STA.chests++;sfx('level');const got=[ch.item,ch.extra].filter(Boolean);if(ch.pool&&!got.length){const g=Math.max(50,Math.round(itemVal(ch.pool[0])*.25));pl.gold+=g;STA.goldTotal+=g;0;pops.push({x:pl.x,y:pl.y-70,t:'沒有裝備 +'+g+' G',c:'#ffd870',life:1.6})}for(const id of got){if(!pl.bag.includes(id)){pl.bag.push(id);logLoot(`獲得 <b class="it">${itemIco(id)}${ITEMS[id].name}</b>`)}else{const nid=newCopy(id);pl.bag.push(nid);logLoot(`獲得 <b class="it">${itemIco(id)}${ITEMS[id].name}</b>（又一件！可以給隊友穿，或到鐵匠鋪拿來升星）`)}}got.forEach((id,k)=>pops.push({x:pl.x,y:pl.y-70-k*12,t:ITEMS[id].name,c:'#8ac8ff',life:1.6}));burst(ch.x,ch.y-16,['#ffe070','#ffffff','#f0a030'],24,90)}
function drawChest(o){const ch=o.chest,c2=up2c(ch.open?CHEST_O:CHEST);ctx.drawImage(SH.rock,o.x-camX-16,o.y-camY-8);ctx.drawImage(c2,o.x-camX-(c2.width>>1),o.y-camY-c2.height+2);if(!ch.open&&Math.sin(time*4)>.5){ctx.fillStyle='#fff4c0';ctx.fillRect(o.x-camX+8,o.y-camY-22,1,3);ctx.fillRect(o.x-camX+7,o.y-camY-21,3,1)}}
function drawStairsObj(o){const X=o.x-camX,Y=o.y-camY;for(let k=0;k<4;k++){ctx.fillStyle=k%2?'#5a5464':'#7a7488';ctx.fillRect(X-26+k*3,Y-34+k*9,52-k*6,8)}ctx.globalAlpha=.4+Math.sin(time*3)*.2;ctx.fillStyle='#8ab8ff';ctx.fillRect(X-22,Y-36,44,3);ctx.globalAlpha=1}
let nearAct=null;
function sceneInteract(){nearAct=null;if(scene==='village'){if(ONLINE&&typeof OPS!=='undefined'&&!wbNoTrade()){let bo=null,bd=30;for(const o of OPS.values()){const d=Math.hypot(o.x-pl.x,o.y-pl.y);if(d<bd){bd=d;bo=o}}if(bo)nearAct={k:'trade',l:'易',t:'按 J 邀請 '+bo.n+' 交易',o:bo}}if(Math.hypot(pl.x-RX(42)*F,pl.y-262*F)<56)nearAct={k:'altar',l:'祭',t:'按 J 使用英雄祭壇'};if(Math.hypot(pl.x-RX(378)*F,pl.y-300*F)<50)nearAct={k:'rank',l:'榜',t:'按 J 查看排行榜'};if(Math.hypot(pl.x-RX(BLESS.x)*F,pl.y-(BLESS.y+8)*F)<52)nearAct={k:'bless',l:'祝',t:'按 J 使用英雄祝福'};if(Math.hypot(pl.x-RX(ARP.x)*F,pl.y-(ARP.y+8)*F)<60)nearAct={k:'arena',l:'鬥',t:'按 J 進入影子競技場'};{const rr=nearRester();if(rr)nearAct={k:'rest',l:'談',t:'按 J 和'+rr.name+'聊天',r:rr}}{const cn=nearCN();if(cn)nearAct={k:'cn',l:'談',t:'按 J 和'+cn.name+'說話',n:cn}}if(Math.hypot(pl.x-RX(MBX)*F,pl.y-(MBY+6)*F)<46)nearAct={k:'mail',l:'信',t:'按 J 打開信箱'+(mailUnread()?'（有 '+mailUnread()+' 封新信件）':'')};if(Math.hypot(pl.x-RX(GX)*F,pl.y-306*F)<60)nearAct={k:'enter',l:'進',t:'按 J 選擇地城樓層'}}
  else{if(Math.hypot(pl.x-DG.exitA.x,pl.y-DG.exitA.y)<48)nearAct={k:'exit',l:'出',t:'按 J 回到村莊'};if(!DG.exitB.hidden&&Math.hypot(pl.x-DG.exitB.x,pl.y-DG.exitB.y)<48)nearAct=MOD&&MOD.kind==='rift'?{k:'riftup',l:'上',t:`按 J 爬上樓梯，前往無盡裂隙第 ${MOD.n+1} 層`}:{k:'exit',l:'出',t:'按 J 回到村莊'};
    for(const ch of DG.chests)if(!ch.hidden&&!ch.open&&Math.hypot(pl.x-ch.x,pl.y-ch.y)<44)nearAct={k:'chest',l:'開',t:'按 J 打開寶箱',ch}}
  if(nearAct&&time-archMsg>3.5){archMsg=time;say(nearAct.t)}}
function doInteract(){if(!nearAct)return false;if(nearAct.k==='arena')arOpen();else if(nearAct.k==='enter')openMenu('floor');else if(nearAct.k==='altar')openMenu('altar');else if(nearAct.k==='rank')openRank();else if(nearAct.k==='bless'){blessMsg='';liMsg='';openMenu('bless')}else if(nearAct.k==='cn'){openCN(nearAct.n)}else if(nearAct.k==='trade'){tradeInvite(nearAct.o)}else if(nearAct.k==='rest'){restSel=nearAct.r.id;restLine=Math.random()*9|0;MENUS.rest.title=ALLY_DEF[restSel].name+'（休息中）';openMenu('rest')}else if(nearAct.k==='riftup'){sfx('ui');riftAsk(MOD.n)}else if(nearAct.k==='mail')openMail();else if(nearAct.k==='exit')exitDungeon(false);else if(nearAct.k==='chest')openChest(nearAct.ch);return true}

const EXTRA_LINES={
 elder:{more:[['[思考]那扇石門是三百年前封住的。','[擔心]傳說底下住著一隻會吞掉燈火的大史萊姆……','[通常]阿祥，進去之前記得先跟隊友準備好。'],['[開心]阿瑜、阿惠、阿雅都是村裡最可靠的孩子。','[通常]有她們跟著你，我就放心多了。']],after:['[驚訝]你們……真的打倒了黏液之王？','[開心]哈哈哈！灰燼村有救了！','[思考]不過第二層的封印還在，休息夠了再出發吧。']},
 merchant:{more:[['[思考]聽說地城裡會掉出奇怪的寶物。','[開心]找到什麼好東西，記得拿來給我看看！']],after:['[驚訝]黏液王冠？！讓我摸一下……好黏！','[開心]阿祥，你現在是村裡的英雄了！']},
 smith:{more:[['阿祥，劍要常磨，不然會跟史萊姆一樣黏刀。','骷髏兵的骨頭很硬，打的時候小心反震。']],after:['那把黏液王劍……我打了三十年鐵也沒見過這種東西。','借我研究一下？不行就算了。']},
 guard:{more:[['地城裡的蝙蝠動作很快，別被牠們纏住。','看到紫色的菇就離遠一點，它會噴毒粉。']],after:['石門那邊安靜多了。','阿祥，辛苦了。第二層就交給你們了。']},
 healer:{more:[['毒菇的孢子會讓人中毒，中毒時血會一直掉。','讓阿惠跟在身邊吧，她的治療很有一套。']],after:['你們身上都是黏液……先來洗一洗吧。']},
 traveler:{more:[['地城最深處有一扇特別大的門。','我在門外就聽到「咕嚕咕嚕」的聲音……']],after:['你們打倒了那隻大史萊姆？我果然沒看錯人。']},
 bard:{more:[['[通常]我正在寫一首歌，叫〈阿祥與鼻屎之歌〉。','[通常]……放心，歌詞很優雅。']],after:['[通常]新的一段：「黏液之王倒下時，灰燼村的燈又亮了」。','[通常]怎麼樣，很有氣勢吧？']},
 chef:{more:[['[通常]地城回來肚子一定很餓。','[通常]今天的燉菜加了蘑菇……放心，不是那種紫色的。']],after:['[通常]慶功宴！今晚全村吃燉菜！']},
 girl:{more:[['[通常]阿瑜姐姐好帥，她一拳就把史萊姆打飛了！','[通常]我長大也要學瑜祥拳！']],after:['[通常]阿祥哥哥好厲害！可以把王冠給我戴一下嗎？']},
 man:{more:[['[思考]我在想要不要在村口多點幾盞燈。','[開心]阿祥，從地城回來的時候比較好找路！']],after:['[開心]東邊的怪聲不見了！昨晚終於睡得好好的。']},
 woman:{more:[['[微笑]阿惠以前常來幫我照顧花。','[閉眼]她說植物跟人一樣，要多關心。']],after:['[開心]村子好像真的變亮了一點呢！']},
 granny:{more:[['[通常]阿雅那孩子射箭很準，小時候就會射樹上的果子。','[通常]你們幾個要互相照顧啊。']],after:['[通常]平安回來就好，平安回來就好。']},
 grandpa:{more:[['[通常]第一層的大傢伙會跳起來壓人。','[通常]看到地上有紅色的影子，趕快閃開！']],after:['[通常]哼，比我當年強多了。']},
 boy:{more:[['[通常]阿祥哥哥，彈鼻屎是什麼招式？','[通常]……好噁心！可是好強！']],after:['[通常]我也要去地城！下一層帶我去好不好？']}};
for(const n of NPCS)Object.assign(n,EXTRA_LINES[n.id]||{}),n.ti2=0;

/* ===== 角色圖切格：把 4×4 角色圖切成各方向的走路動畫（buildCustom／drawCustom） ===== */
const ORD={dlru:['down','left','right','up'],dulr:['down','up','left','right'],drlu:['down','right','left','up'],udlr:['up','down','left','right']};
function buildCustom(img,cfg){const fw=Math.floor(img.width/cfg.cols),fh=Math.floor(img.height/cfg.rows);if(fw<4||fh<4)throw new Error('格子太小，請確認欄數與列數');
  const ord=ORD[cfg.order],dirs={};for(let r=0;r<Math.min(cfg.rows,4);r++){const fr=[];for(let c=0;c<cfg.cols;c++){const w=Math.max(1,Math.round(fw*cfg.scale)),h=Math.max(1,Math.round(fh*cfg.scale)),cc=cv(w,h),g=cc.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,c*fw,r*fh,fw,fh,0,0,w,h);fr.push(cc)}dirs[ord[r]]=fr}
  for(const d of['down','left','right','up'])if(!dirs[d])dirs[d]=dirs.down||Object.values(dirs)[0];
  const h=Math.round(fh*cfg.scale);return{dirs,w:Math.round(fw*cfg.scale),h,foot:Math.round(cfg.foot*cfg.scale),idle:cfg.cols===3?1:0,cycle:cfg.cols===3?[0,1,2,1]:Array.from({length:cfg.cols},(_,i)=>i)}}
const HERO_SRC=ASSET.i1c4ecfd3b1,HERO_ATK_SRC=ASSET.i2f91f03222,HERO_FACE_SRC=ASSET.i83d8ada4d8;
let DEFAULT_HERO=null;const HERO_FACE_IMG=new Image();
const loadImg=src=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=src});
const NPC_SRC={"merchant": ASSET.i6ab42632d3, "elder": ASSET.i5af13a9f97, "smith": ASSET.ia1bde3e2e6, "guard": ASSET.i06556b113c, "healer": ASSET.if0e88af09d, "traveler": ASSET.i98eb641768, "bard": ASSET.i0dcdc232cd, "chef": ASSET.ib358c8f3e1, "girl": ASSET.i8d726d89e5, "man": ASSET.ib907d242ef, "woman": ASSET.ic308948448, "granny": ASSET.i41d66db9d6, "grandpa": ASSET.if0d46d0467, "boy": ASSET.i4337165047},ANI_SRC={"dog": ASSET.id308cbe59e, "cat": ASSET.i7b5171bb90, "rabbit": ASSET.iaf4162ea5b, "squirrel": ASSET.i12d13a08c8, "deera": ASSET.ia8a83c448a, "deerb": ASSET.i85fb01e748, "foxa": ASSET.i56c3bf84a8, "foxb": ASSET.iafcf4f5572, "boara": ASSET.ief720a7d23, "boarb": ASSET.i9e2e61bb6b, "sheepa": ASSET.iaf112ed026, "sheepb": ASSET.ifd14cd7d61, "chickena": ASSET.ic384c7f9e8, "chickenb": ASSET.i4f0b7f7408, "ducka": ASSET.i21482a0d53, "duckb": ASSET.i859aed2678, "birda": ASSET.i8e7ee190f8, "birdb": ASSET.i8d666cc620};
const BLINK_SRC={"elder": ASSET.i49e274a0f5, "smith": ASSET.i5c7eaa8387, "guard": ASSET.if79292233a, "healer": ASSET.i798e79ec36, "traveler": ASSET.i93fda4a949, "bard": ASSET.i499345aeb3, "chef": ASSET.i4c664ce8e2, "girl": ASSET.ia4f9d31d98, "merchant": ASSET.idd1a731729, "man": ASSET.i2fb31f1267, "woman": ASSET.i2ca1badfd3, "granny": ASSET.i209d078770, "grandpa": ASSET.i7e4bb67ef6, "boy": ASSET.i8d4aa34735},BLINK_IMG={};
const extraReady=Promise.all([...Object.entries(BLINK_SRC).map(([k,v])=>loadImg(v).then(im=>{if(im)BLINK_IMG[k]=toCanvas(im);return[k,null,'b']})),...Object.entries(NPC_SRC).map(([k,v])=>loadImg(v).then(im=>[k,im,'n'])),...Object.entries(ANI_SRC).map(([k,v])=>loadImg(v).then(im=>[k,im,'a']))]).then(list=>{for(const[k,im,t]of list){if(!im||t==='b')continue;
  if(t==='a'){ANI[k]=['dog','cat','rabbit','squirrel'].includes(k)?aniSheet(im):toCanvas(im);continue}
  const n=NPCS.find(q=>q.id===k);if(!n)continue;let C;if(['merchant','elder','man','woman','guard','chef','traveler'].includes(k))C=buildCustom(im,{cols:4,rows:4,order:'dlru',scale:1,foot:1});
  else if(['granny','grandpa','boy','girl'].includes(k)){C=buildCustom(im,{cols:4,rows:1,order:'dlru',scale:1,foot:1});C.front=1;if(k==='granny')C.cycle=[0,1,2,1]}
  else{const c=toCanvas(im);C={dirs:{down:[c],left:[c],right:[c],up:[c]},w:c.width,h:c.height,foot:1,idle:0,cycle:[0],still:1}}
  if(BLINK_IMG[k])C.blink=BLINK_IMG[k];
  DEFAULT_NPC[k]=C;if(!n.custom)n.custom=C}});
const AYU_SRC=ASSET.i49e52b4358,AYU_BL=ASSET.i60ed111d3a,AYU_FACE={"通常": ASSET.i2719af1175, "微笑": ASSET.i7f1341b98f, "驚訝": ASSET.i8b8a3c8c69, "開心": ASSET.i59552195e7, "思考": ASSET.i124e44fb44, "驚訝2": ASSET.i3bf4f3f866, "擔心": ASSET.ic609be6884, "閉眼": ASSET.i4918e4087c, "俏皮": ASSET.i3d4b6364b0};
const HUI_SRC=ASSET.i183c67162e,HUI_BL=ASSET.i6a22289649,HUI_FACE={"通常": ASSET.i668cbc392c, "微笑": ASSET.i39b43132ff, "開心": ASSET.ibf3ca11739, "驚訝": ASSET.ie514ab70b4, "興奮": ASSET.iaa82119dfd, "大笑": ASSET.i9249cd208f, "思考": ASSET.id6f03f79ae, "困惑": ASSET.icc4d33aa4f, "擔心": ASSET.i283e560484, "沮喪": ASSET.ie866dc59dd, "閉眼": ASSET.i762a338dad, "俏皮": ASSET.i9598c6f79e};
const AYA_SRC=ASSET.i6bb9cec3ab,AYA_BL=ASSET.iea7c3c47e4,AYA_FACE={"通常": ASSET.i57055924b9, "微笑": ASSET.i2acd22680c, "開心": ASSET.i85263deb57, "驚訝": ASSET.i6feed48f23, "興奮": ASSET.ide11eac7d9, "大笑": ASSET.ib35fffa7d8, "滿足": ASSET.icc30466d79, "思考": ASSET.ida42440bfe, "困惑": ASSET.i03f2bcc24e, "擔心": ASSET.i9d12afe7cc, "難過": ASSET.i97e69f0a18, "閉眼": ASSET.i3bd343b698, "安心": ASSET.i591d37ff61, "俏皮": ASSET.i21b5407c33};
const YUN_SRC=ASSET.i0d856e8b7c,YUN_BL=ASSET.ie898e2cd2a,YUN_FACE={"通常": ASSET.i542237fcfb, "開心": ASSET.i10fbc4b930, "大笑": ASSET.i1c0334e501, "驚訝": ASSET.i102f0a5efc, "興奮": ASSET.i61e58dc376, "安心": ASSET.i0c423fdbce, "思考": ASSET.i9e54a1e545, "困惑": ASSET.i0fa897ee75, "難過": ASSET.i187611b323, "擔心": ASSET.i54c37fa39d, "閉眼": ASSET.i2618275f01, "微笑": ASSET.i97fbdf911c, "俏皮": ASSET.i207113ef4e};
const YANG_SRC=ASSET.ibc41900b0a,YANG_BL=ASSET.i8ac72e23e6,YANG_FACE={"通常": ASSET.i1f75269cb4, "微笑": ASSET.i06aa960657, "開心": ASSET.iec3033693e, "大笑": ASSET.i95a0d75075, "驚訝": ASSET.id9f0297a45, "興奮": ASSET.i4a99702348, "滿足": ASSET.i6ee7463d90, "思考": ASSET.id726b7cffe, "困惑": ASSET.i54dc958e5c, "驚慌": ASSET.i5b9cac2b4c, "難過": ASSET.i38e00c0eae, "擔心": ASSET.i153e155d1e, "閉眼": ASSET.id628f5cda0, "俏皮": ASSET.i538e902380};
const SONG_SRC=ASSET.i9dcc347400,SONG_BL=ASSET.ib8092da8f9,SONG_FACE={"通常": ASSET.i63362b8f46, "微笑": ASSET.i40fcda736b, "大笑": ASSET.i05402bb5e2, "驚訝": ASSET.ia05b578a66, "興奮": ASSET.id6d91dff3a, "俏皮": ASSET.i39aa342a66, "滿足": ASSET.idf89dd10fc, "思考": ASSET.i1b97d9a3b4, "困惑": ASSET.i296a42d7f7, "難過": ASSET.i4465645664, "擔心": ASSET.icb8df99e03, "閉眼": ASSET.ia82b64cb2f, "安心": ASSET.i7150d0aced, "開心": ASSET.i5570ba1b53};
const SHUI_SRC=ASSET.i8d71d5ff13,SHUI_BL=ASSET.ia296261a90,SHUI_FACE={"通常": ASSET.i5b57da3b3a, "微笑": ASSET.i39a749fed4, "大笑": ASSET.i4c29bb7b70, "驚訝": ASSET.id2ef5e2444, "興奮": ASSET.ic1d12284cb, "滿足": ASSET.i8e732bf6fb, "俏皮": ASSET.i9c77571519, "思考": ASSET.i526ba9c3f3, "困惑": ASSET.id17ee013c2, "難過": ASSET.iaf741a744c, "擔心": ASSET.iae5de052a1, "閉眼": ASSET.idecfc2aa08, "安心": ASSET.ie2966c20f7, "開心": ASSET.i2f65d97c12};
const TIAN_SRC=ASSET.i25c25efa89,TIAN_BL=ASSET.i2167966897,TIAN_FACE={"通常": ASSET.i73872c0057, "俏皮": ASSET.idc1ac3565e, "大笑": ASSET.id0d0b92a7e, "驚訝": ASSET.i31a0355faf, "興奮": ASSET.ia7123f825f, "微笑": ASSET.ic40618e3bf, "滿足": ASSET.i38999e3318, "思考": ASSET.i7c37f15d21, "困惑": ASSET.i0d1539c4ff, "難過": ASSET.i1b53174854, "擔心": ASSET.ie8fd8ec917, "閉眼": ASSET.ib649327d59, "安心": ASSET.i3dc2788d27, "開心": ASSET.if22bcfe62d};
const ALLY_SRC={tian:[TIAN_SRC,TIAN_BL,TIAN_FACE['通常']],shui:[SHUI_SRC,SHUI_BL,SHUI_FACE['通常']],song:[SONG_SRC,SONG_BL,SONG_FACE['通常']],yang:[YANG_SRC,YANG_BL,YANG_FACE['通常']],yun:[YUN_SRC,YUN_BL,YUN_FACE['通常']],aya:[AYA_SRC,AYA_BL,AYA_FACE['通常']],ayu:[AYU_SRC,AYU_BL,AYU_FACE['通常']],hui:[HUI_SRC,HUI_BL,HUI_FACE['通常']]};
const allyReady=Promise.all(Object.entries(ALLY_SRC).map(([id,[sh,bl,fc]])=>Promise.all([loadImg(sh),loadImg(bl),loadImg(fc)]).then(([im,b2,f])=>{if(!im)return;const C=buildCustom(im,{cols:4,rows:4,order:'dlru',scale:1,foot:1});if(b2)C.blink=toCanvas(b2);C.face=f;ALLY_C[id]=C}))).then(()=>syncParty());
const heroReady=Promise.all([loadImg(HERO_SRC),loadImg(HERO_ATK_SRC),loadImg(HERO_FACE_SRC)]).then(([h,a,f])=>{if(h){DEFAULT_HERO=buildCustom(h,{cols:4,rows:4,order:'dlru',scale:1,foot:1});if(a){const c=cv(a.width,a.height);c.getContext('2d').drawImage(a,0,0);DEFAULT_HERO.atk=c;DEFAULT_HERO.atkX=22}if(!pl.custom)pl.custom=DEFAULT_HERO}if(f){HERO_FACE_IMG.src=f.src}return f});
heroReady.then(f=>{if(f&&(!pl.custom||pl.custom===DEFAULT_HERO))setFace(f,0,0,f.width,f.height)});
Promise.all([heroReady,extraReady,allyReady]).then(()=>setTimeout(()=>{try{if(GATE.hidden)wrap.focus({preventScroll:true})}catch(_){}setTimeout(showFocusHint,300);buildRoads();buildGround();placeAll();placeCritters();for(let i=0;i<7;i++)spawnSlime();allies.forEach((a,i)=>{a.x=pl.x-24-i*16;a.y=pl.y+14+i*10});setTimeout(()=>{if(!pl.owned.length)say('村莊最西邊的「英雄祭壇」可以花 500 金幣召喚第一位隊友！')},3200);fit();say(matchMedia('(pointer:coarse)').matches?'在畫面任意處拖曳即可移動，右下按鈕攻擊或交談':'走近村民按 J 交談，往東的石門可進入地城');logLoot('<span style="color:#b8ae98">裝備、素材與玩家聊天會顯示在這裡</span>');requestAnimationFrame(loop)},30));

/* ===================== 線上功能（以下都依賴 net.js 的 NET 物件） ===================== */
function netBlk(){const ae=document.activeElement,tu=document.getElementById('tut');return !!(GATE&&!GATE.hidden)||!!(tu&&!tu.hidden)||!!(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))}
var PNAME='阿祥',ONLINE=false,loginAt=0,myBub=null;
const GATE=document.getElementById('gate'),chatI=document.getElementById('chatI'),chatRow=document.getElementById('chatRow'),OPS=new Map();
const escH=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function setPName(n){PNAME=n||'阿祥';const e=document.getElementById('pnm');if(e)e.textContent=PNAME;const L=LBL.get('me');if(L)L.textContent=PNAME}
/* --- 排行榜告示牌 --- */
const RANKB=(()=>{const c=cv(28,30),g=c.getContext('2d'),R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R('#0c0806',2,8,4,22);R('#0c0806',22,8,4,22);R('#4a3020',3,9,2,20);R('#2e1e14',23,9,2,20);R('#6a4a30',3,9,1,20);
  R('#0c0806',0,2,28,6);R('#5a2a1c',1,3,26,4);R('#8a3e26',1,3,26,1);R('#3a1a10',1,6,26,1);R('#0c0806',4,1,20,1);
  R('#0c0806',1,8,26,15);R('#6a4a30',2,9,24,13);R('#4a3020',3,10,22,11);
  const paper=(x,y,w,h,pin)=>{R('#1a120c',x+1,y+1,w,h);R('#e8d8b0',x,y,w,h);R('#c8b488',x,y+h-1,w,1);for(let i=2;i<h-1;i+=2)R('#9a8460',x+1,y+i,w-2,1);R(pin,x+(w>>1),y,1,1)};
  paper(4,11,6,8,'#c83a3a');paper(11,10,6,10,'#ffd040');paper(18,11,6,7,'#4a8ad8');
  R('#ffd040',12,11,4,1);R('#ffe890',13,12,2,1);
  return c})();
function rankProg(){const cs=[cleared,cleared2,cleared3,cleared4];let pr='尚未通關';for(let c=0;c<4;c++){const f=Object.keys(cs[c]).filter(k=>cs[c][k]).map(Number);if(f.length)pr=`第${'一二三四'[c]}章 ${c+1}-${Math.max(...f)}`}const H=Object.keys(STA.hard||{}).map(k=>k.split('-').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).pop();if(H)pr+=` ・困難 ${H[0]}-${H[1]}`;return pr}
const rankProgN=()=>totalCleared()+Object.keys(STA.hard||{}).length;
function boardEntry(){return{ap:STA.arena&&STA.arena.pts||0,aw:STA.arena&&STA.arena.w||0,pt:petTag(),ptn:petCur()?petName(petCur()):'',rw:(STA.rift&&STA.rift.w)||'',rf:riftBest().wb,o:myOutfit(),g:fullClear()?1:0,n:PNAME,lv:pl.lv,exp:pl.exp,prog:rankProgN(),pr:rankProg(),gold:STA.goldTotal||0,kills:STA.kills||0,boss:STA.boss||0,wbk:(STA.wbKill||0)+(STA.mwbKill||0),wbj:STA.wbJoin||0,at:Date.now()}}
let RANK=null,rankErr='';
/* 多久沒上線：在線中→綠字；否則依排行資料最後存檔時間（在線時每 30 秒更新一次） */
function rkSeen(e){if(e.k===NET.me||ONL.has(e.k))return '<small class="rkon">● 在線中</small>';if(!e.at)return '<small class="rkoff">很久沒上線</small>';const m=Math.max(0,(Date.now()-e.at)/6e4);
  const t=m<5?'剛剛上線過':m<60?Math.floor(m)+' 分鐘前上線':m<1440?Math.floor(m/60)+' 小時前上線':m<43200?Math.floor(m/1440)+' 天前上線':Math.floor(m/43200)+' 個月前上線';return `<small class="rkoff${m>=10080?' old':''}">${t}</small>`}
const RKS=[['lv','等級',e=>`<b>Lv ${e.lv||1}</b>${rkSeen(e)}`,(a,b)=>(b.lv||0)-(a.lv||0)||(b.exp||0)-(a.exp||0)],['prog','冒險進度',e=>`<b>${escH(e.pr||'尚未通關')}</b><small>Lv ${e.lv||1}</small>`,(a,b)=>(b.prog||0)-(a.prog||0)||(b.lv||0)-(a.lv||0)],
  ['gold','累積金幣',e=>`<b>${(e.gold||0).toLocaleString()} G</b>`,(a,b)=>(b.gold||0)-(a.gold||0)],
  ['kills','擊殺魔物',e=>`<b>${(e.kills||0).toLocaleString()} 隻</b>`,(a,b)=>(b.kills||0)-(a.kills||0)],
  ['boss','擊殺魔王',e=>`<b>${(e.boss||0).toLocaleString()} 次</b>`,(a,b)=>(b.boss||0)-(a.boss||0)],
  ['wbk','世界王討伐',e=>`<b>${(e.wbk||0).toLocaleString()} 次</b><small>參加 ${e.wbj||0} 次</small>`,(a,b)=>(b.wbk||0)-(a.wbk||0)||(b.wbj||0)-(a.wbj||0)],
  ['arena','競技場',e=>`<b>${e.ap||0} 分</b><small>${e.aw||0} 勝・Lv ${e.lv||1}</small>`,(a,b)=>(b.ap||0)-(a.ap||0)||(b.aw||0)-(a.aw||0)],
  ['rift','裂隙週排行',e=>`<b>第 ${e.rf||0} 層</b><small>Lv ${e.lv||1}</small>`,(a,b)=>(b.rf||0)-(a.rf||0)||(b.lv||0)-(a.lv||0)]];
const RKAV=new Map();function rankAv(o){o=/^-?\d+\.-?\d+\.-?\d+$/.test(o||'')?o:'-1.-1.-1';if(RKAV.has(o))return RKAV.get(o);const im=outfitFrame(o,'down');if(!im)return '';const D=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let y0=0;outer:for(;y0<im.height;y0++)for(let x=0;x<im.width;x++)if(D[(y0*im.width+x)*4+3]>20)break outer;y0=Math.max(0,y0-1);const h=im.height-y0,c=cv(im.width*3,h*3),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,y0,im.width,h,0,0,c.width,c.height);const u=c.toDataURL();RKAV.set(o,u);return u}
function rRankT(i){const[,t,fmt,cmp]=RKS[i];if(!RANK)return `<p class="lead">${rankErr||'讀取排行榜中……'}</p>`;
  const SRC=RKS[i][0]==='arena'?RANK.filter(e=>(e.ap||0)>0&&((e.aw||0)>0||e.ap!==1000)):RKS[i][0]==='rift'?RANK.filter(e=>e.rw===twWeek()&&e.rf>0):RANK,L=SRC.slice().sort(cmp).slice(0,50),mi=SRC.slice().sort(cmp).findIndex(e=>e.k===NET.me);
  return `<p class="lead">依「${t}」排名，前 50 名。${mi>=0?`你目前是第 <b style="color:#ffd870">${mi+1}</b> 名。`:''}</p><div class="rk">`+(L.length?L.map((e,j)=>`<div class="rr${e.k===NET.me?' me':''}"><span class="no n${j<3?j+1:0}">${j+1}</span><span class="nm">${i===0?`<img class="rkav${e.g?' gl':''}" src="${rankAv(e.o)}" alt="">${e.pt&&petIcon(e.pt)?`<span class="rkpw"><img class="rkpet" src="${petIcon(e.pt)}" alt="">${e.ptn?`<small>${escH(String(e.ptn).slice(0,8))}</small>`:''}</span>`:''}`:''}${escH(e.n||'無名')}</span><span class="v">${fmt(e)}</span></div>`).join(''):'<p class="hint2">還沒有任何紀錄</p>')+`</div>`}
MENUS.rank={title:'灰燼村排行榜',tabs:RKS.map(r=>r[1]),r:RKS.map((r,i)=>()=>rRankT(i))};
async function openRank(tab){RANK=null;rankErr='';openMenu('rank',tab);try{await cloudSave();RANK=await NET.board()}catch(e){rankErr='❌ 排行榜讀取失敗：'+e.message}if(menuOpen==='rank')renderMenu()}
/* --- 雲端存檔 --- */
let lastCloud=0,cloudMsg='';
async function cloudSave(){if(!ONLINE||SESS.kicked||SESS.hold)return;/* 被別台登入或剛切回前景時不存 */const S=snap();try{await NET.save(S,boardEntry());lastCloud=Date.now();bkMaybe(S)}catch(e){
  /* 資料庫拒絕＝雲端已經有更新的進度（別台裝置存過）→ 這台停止存檔，避免舊進度蓋回去 */if(/PERMISSION_DENIED|permission/i.test(e.message||'')){sessKick('雲端已經有比這台更新的進度（可能在別台裝置玩過）。');return}cloudMsg='❌ 雲端存檔失敗：'+e.message}}
/* 雲端備份（v15.3）：每小時存一格，共 5 格，保留最近 5 小時；可在「帳號與存檔 → 雲端備份」還原 */
let bkLast=0;function bkMaybe(S){const h=Math.floor(Date.now()/36e5);if(h===bkLast)return;bkLast=h;NET.backup(h%5,{d:JSON.stringify(S),at:Date.now(),lv:S.lv||0,rev:NET.rev||0,n:PNAME}).catch(()=>{})}
let BKL=null,bkMsg='',bkAsk=-1;function rBackup(){if(BKL===null){NET.backups().then(v=>{BKL=Object.values(v||{}).filter(Boolean).sort((a,b)=>b.at-a.at);if(menuOpen==='save')renderMenu()}).catch(e=>{BKL=[];bkMsg='讀取失敗：'+e.message});return '<p class="lead">讀取雲端備份中……</p>'}
  const f=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
  return `<p class="lead">遊戲每小時會自動把進度備份到雲端（保留最近 5 份）。如果進度出了問題，可以選一份還原；還原後會立刻存回雲端。</p>${bkMsg?`<p class="lead" style="color:#9cf0a0">${bkMsg}</p>`:''}<div class="bkl">${BKL.length?BKL.map((b,i)=>`<div class="bki"><b>${f(b.at)}</b><span>Lv ${b.lv}</span><small>${escH(b.n||'')}</small><button data-act="bkres" data-i="${i}" class="${bkAsk===i?'pri':''}">${bkAsk===i?`確定還原到 Lv ${b.lv}？`:'還原'}</button></div>`).join(''):'<p class="lead">目前還沒有備份（玩滿一段時間後會自動產生）。</p>'}</div>`}
setInterval(()=>{if(ONLINE&&pl.hp>0)cloudSave()},30000);
addEventListener('visibilitychange',()=>{if(document.hidden&&!SESS.hold)cloudSave()});addEventListener('pagehide',()=>{cloudSave()});
MENUS.save.title='帳號與存檔';MENUS.save.r=[()=>{const m=Math.floor(time/60),t=lastCloud?new Date(lastCloud):null;
  return `<div class="cur"><small>帳號 ${escH(NET.acc||'')}</small><b>${escH(PNAME)}　Lv ${pl.lv}　金幣 ${pl.gold} G</b><span>${rankProg()}・遊玩 ${m} 分</span></div>`+
  `<p class="lead">進度會自動存到雲端（每 30 秒，以及離開遊戲時）。${t?`上次儲存：${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}:${String(t.getSeconds()).padStart(2,'0')}`:''}${NET.mode==='local'?'<br><b style="color:#ffb070">目前是本機測試模式：資料只存在這個瀏覽器。</b>':''}</p>`+
  (cloudMsg?`<p class="lead" style="color:#9cf0a0">${cloudMsg}</p>`:'')+`<div class="svrow"><button data-act="cloudsave">立即存檔</button><button data-act="logout">儲存並登出</button></div>`}];
mB.addEventListener('click',async e=>{const b=e.target.closest('button[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='cloudsave'){cloudMsg='儲存中……';renderMenu();await cloudSave();if(!cloudMsg.startsWith('❌'))cloudMsg='✔ 已存到雲端';sfx('level');if(menuOpen==='save')renderMenu()}
  else if(a==='logout'){await cloudSave();NET.presence(null);location.reload()}
  else if(a==='bkres'){const B=BKL&&BKL[+b.dataset.i];if(!B)return;if(bkAsk!==+b.dataset.i){bkAsk=+b.dataset.i;renderMenu();return}bkAsk=-1;try{applySnap(JSON.parse(B.d));recalc(false);await cloudSave();bkMsg=`✔ 已還原到 ${new Date(B.at).toLocaleString()} 的進度（Lv ${B.lv}）`;sfx('level')}catch(err){bkMsg='❌ 還原失敗：'+err.message}renderMenu()}});
MENUS.save.tabs=['儲存紀錄','雲端備份'];MENUS.save.r.push(()=>rBackup());
/* --- 其他玩家 --- */
const ONL=new Map();function updOnl(){const now=Date.now();for(const[k,o]of ONL)if(now-o.t>15000)ONL.delete(k);const e=document.getElementById('onl');if(e){const n=(ONLINE?1:0)+ONL.size,t=`<i></i>在線 ${n} 人`;if(e.innerHTML!==t)e.innerHTML=t}
  const L=document.getElementById('onlL');if(L){const small=matchMedia('(pointer:coarse),(max-width:620px)').matches,show=ONLINE&&(scene==='village'||!small);L.hidden=!show;if(show){const dmOn=!document.getElementById('dmeter').hidden,mx=small?4:dmOn?5:8,arr=[{n:PNAME,lv:pl.lv,me:1}].concat([...ONL.values()].sort((a,b)=>a.dg-b.dg||b.lv-a.lv));let h=arr.slice(0,mx).map(o=>`<div class="${o.me?'me':''}${o.dg?' dg':''}"><b>${escH(o.n)}</b><span>${o.dg?'地城':'Lv'+o.lv}</span></div>`).join('');if(arr.length>mx)h+=`<div class="more">…還有 ${arr.length-mx} 人</div>`;if(L.innerHTML!==h)L.innerHTML=h}}}setInterval(updOnl,1000);
/* 已離線但伺服器還留著的舊在線資料（最後心跳超過 12 秒）直接忽略，登入時不會短暫看到不在線的人 */
NET.onPresence((k,d)=>{if(k===NET.me)return;if(!d||(d.t&&Date.now()-d.t>12000)){OPS.delete(k);ONL.delete(k);updOnl();return}ONL.set(k,{t:Date.now(),n:d.n||'旅人',lv:d.lv||1,dg:!!d.dg});if(d.dg){OPS.delete(k);return}let o=OPS.get(k);if(!o){o={k,x:d.x,y:d.y,walk:0,bub:null};OPS.set(k,o)}Object.assign(o,{tx:d.x,ty:d.y,dir:d.d||'down',mv:!!d.m,oc:d.o||'',gl:!!d.g,pt:d.pt||'',n:d.n||'旅人',lv:d.lv||1,rt:Date.now()})});
let opT=performance.now();
function stepOPS(){const now=performance.now(),dt=Math.min(.1,(now-opT)/1000);opT=now;for(const[k,o]of OPS){if(Date.now()-o.rt>15000){OPS.delete(k);continue}const dx=o.tx-o.x,dy=o.ty-o.y,dd=Math.hypot(dx,dy);if(dd>300){o.x=o.tx;o.y=o.ty}else{const f=Math.min(1,dt*10);o.x+=dx*f;o.y+=dy*f}o.moving=o.mv||dd>2;o.walk=o.moving?o.walk+dt:0}}
function drawOP(o){const X=Math.round(o.x)-camX,Y=Math.round(o.y)-camY;ctx.drawImage(SH.p,X-11,Y-4);pRing(X,Y,'#60d0ff');if(o.gl)goldAura(X,Y,0);if(DEFAULT_HERO)if(o._ock!==o.oc){o._ock=o.oc;o._C=outfitC(o.oc)}drawCustom(o._C||DEFAULT_HERO,X,Y,o.dir,o.moving,o.walk,0);if(o.gl)goldAura(X,Y,1)}
function opItems(items){const now=Date.now(),H=DEFAULT_HERO?DEFAULT_HERO.h-DEFAULT_HERO.foot:48;
  for(const[k,el]of LBL)if(((k.startsWith('op_')||k.startsWith('ob_'))&&(scene!=='village'||!OPS.has(k.slice(3))))||(k.startsWith('cn_')&&scene!=='village'))el.style.display='none';
  const bubs=[];if(scene==='village'){for(const o of OPS.values()){let le=LBL.get('op_'+o.k);if(!le){le=document.createElement('span');le.className='op';labelsEl.appendChild(le);LBL.set('op_'+o.k,le)}const nt=o.n+'　Lv'+o.lv;if(le.textContent!==nt)le.textContent=nt;items.push(['op_'+o.k,nt,o.x,o.y+5,true]);if(o.bub&&o.bub.until>now)bubs.push(['ob_'+o.k,o.bub.m,o.x,o.y-H-16]);else{const el=LBL.get('ob_'+o.k);if(el)el.style.display='none'}}}
  const mb=LBL.get('ob_me');if(myBub&&myBub.until>now)bubs.push(['ob_me',myBub.m,pl.x,pl.y-H-16]);else if(mb)mb.style.display='none';
  for(const[k,t,wx,wy]of bubs){let el=LBL.get(k);if(!el){el=document.createElement('span');el.className='bub';labelsEl.appendChild(el);LBL.set(k,el)}if(el.textContent!==t)el.textContent=t;const[sx,sy]=scrXY(wx,wy);el.style.display='';el.style.left=sx.toFixed(1)+'px';el.style.top=sy.toFixed(1)+'px'}}
let lastP=null,lastPT=0,presOn=false;
setInterval(()=>{if(!ONLINE)return;
  const d=scene!=='village'?{n:PNAME,lv:pl.lv,dg:1}:{n:PNAME,x:Math.round(pl.x),y:Math.round(pl.y),d:pl.dir,m:pl.moving?1:0,lv:pl.lv,o:myOutfit(),g:fullClear()?1:0,pt:petTag()},s=JSON.stringify(d),now=Date.now();
  if(s!==lastP||now-lastPT>4000){d.t=now;NET.presence(d);lastP=s;lastPT=now;presOn=true}},150);
/* --- 聊天 --- */
NET.onChat(m=>{if(!m||!m.m)return;const old=(m.t||0)<loginAt-2000;const own=m.k===NET.me;const el=document.createElement('div');el.className='cm'+(old?' old':'');const t=new Date(m.t||Date.now());
  el.innerHTML=`<span class="tm">${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}</span><b class="${own?'pme':'pn'}">${escH(m.n||'旅人')}</b>：${escH(m.m)}`;
  const atB=chatL.scrollHeight-chatL.scrollTop-chatL.clientHeight<30;chatTag(el,'chat');chatL.appendChild(el);chatTrim();if(atB||own)chatL.scrollTop=chatL.scrollHeight;
  if((m.t||0)>loginAt-3000){const b={m:m.m.length>24?m.m.slice(0,24)+'…':m.m,until:Date.now()+5000};if(own)myBub=b;else{const o=OPS.get(m.k);if(o)o.bub=b}}});
function chatOpen(on){chatRow.hidden=!on;if(!on){const ee=document.getElementById('chatEm');if(ee)ee.hidden=true}document.getElementById('chat').classList.toggle('typing',on);if(on){for(const d in K2)K2[d]=false;pad.x=pad.y=0;chatI.focus()}else{chatI.blur();try{wrap.focus({preventScroll:true})}catch(_){}}}
function chatSend(){const v=chatI.value.trim();if(v){NET.chat(v);STA.chat=(STA.chat||0)+1;chatI.value=''}chatOpen(false)}
{const EM='😀 😂 🤣 😊 😍 😎 🤔 😅 😭 😡 😱 🥳 😴 🤗 🙏 👍 👎 👏 💪 👋 ❤️ 💔 🔥 ⭐ ✨ 🎉 💰 ⚔️ 🛡️ 🏆 👑 💀 🐉 🍀 🌙 ☀️ 🍺 🍰 ❓ ❗'.split(' '),ee=document.getElementById('chatEm');ee.innerHTML=EM.map(e=>`<button type="button">${e}</button>`).join('');
  document.getElementById('chatE').addEventListener('click',e=>{e.stopPropagation();ee.hidden=!ee.hidden;chatI.focus()});
  ee.addEventListener('pointerdown',e=>e.preventDefault());ee.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const st=chatI.selectionStart??chatI.value.length,v=chatI.value;if((v+b.textContent).length>100)return;chatI.value=v.slice(0,st)+b.textContent+v.slice(st);const p=st+b.textContent.length;chatI.focus();try{chatI.setSelectionRange(p,p)}catch(_){}})}
document.getElementById('chatB').addEventListener('click',e=>{e.stopPropagation();chatOpen(chatRow.hidden)});
document.getElementById('chatS').addEventListener('click',e=>{e.stopPropagation();chatSend()});
chatI.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();chatSend()}else if(e.key==='Escape'){e.preventDefault();chatOpen(false)}});
addEventListener('keydown',e=>{if(!ONLINE||netBlk()||menuOpen||talk)return;const c=codeOf(e);if((c==='Enter'&&!e.repeat&&!e.isComposing)||c==='KeyT'||e.key==='/'){e.preventDefault();e.stopImmediatePropagation();chatOpen(true)}},true);

/* --- 背景音樂（WebAudio 即時合成） --- */
const BGM={on:false,trk:null,step:0,next:0,fade:0,bus:null};
const mf=m=>440*Math.pow(2,(m-69)/12);
function bgmCtx(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate*.5;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  if(!BGM.bus){const c=AC.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=3;c.connect(AC.destination);BGM.bus=AC.createGain();BGM.bus.gain.value=0;BGM.bus.connect(c);
    const dl=AC.createDelay(1.5),fb=AC.createGain(),wet=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;fb.gain.value=.38;wet.gain.value=.32;dl.connect(lp).connect(fb).connect(dl);lp.connect(wet).connect(BGM.bus);BGM.send=AC.createGain();BGM.send.connect(dl);BGM.dl=dl}
  if(AC.state==='suspended')AC.resume()}
const bvol=()=>SET.master/100*SET.music/100*.55;
function vOsc(type,f,t,d,vol,o2){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(o2&&o2.det)o.detune.value=o2.det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o2&&o2.a||.008));
  if(o2&&o2.hold){g.gain.setValueAtTime(vol,t+d-.05);g.gain.linearRampToValueAtTime(0,t+d+(o2.r||.25))}else g.gain.exponentialRampToValueAtTime(.0008,t+d);
  let out=g;if(o2&&o2.lp){const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o2.lp;g.connect(f2);out=f2}o.connect(g);out.connect(BGM.bus);if(o2&&o2.send){const s=AC.createGain();s.gain.value=o2.send;out.connect(s).connect(BGM.send)}o.start(t);o.stop(t+d+(o2&&o2.r||.3)+.05)}
const V={
  pluck:(m,t,d,v)=>{vOsc('triangle',mf(m),t,d*1.6,v*.9,{send:.55});vOsc('square',mf(m),t,Math.min(.35,d),v*.12,{lp:1800,send:.3})},
  lead:(m,t,d,v)=>{vOsc('triangle',mf(m),t,d+.25,v,{hold:1,a:.02,r:.35,send:.5});vOsc('sine',mf(m+12),t,d*.8,v*.18,{send:.4})},
  bass:(m,t,d,v)=>vOsc('triangle',mf(m),t,d,v,{hold:1,a:.02,r:.2}),
  sub:(m,t,d,v)=>{vOsc('sine',mf(m),t,d,v,{hold:1,a:.5,r:.8});vOsc('triangle',mf(m+12),t,d,v*.25,{hold:1,a:.8,r:.8,lp:400})},
  pad:(ms,t,d,v,lp)=>{for(const m of ms)for(const det of[-8,8])vOsc('sawtooth',mf(m),t,d,v/ms.length*.5,{hold:1,a:.7,r:.9,det,lp:lp||800,send:.2})},
  bell:(m,t,v)=>{vOsc('sine',mf(m),t,1.6,v,{send:.9});vOsc('sine',mf(m)*2.76,t,.5,v*.3,{send:.9})},
  tick:(t,v)=>{const s=AC.createBufferSource(),hp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;hp.type='highpass';hp.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);s.connect(hp).connect(g).connect(BGM.bus);s.start(t,Math.random()*.3);s.stop(t+.07)},
  kick:(t,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(BGM.bus);o.start(t);o.stop(t+.32)}};
/* 村莊：D 大調 3/4，溫暖懷舊的民謠 */
const VIL={bpm:100,per:6,chords:[[50,54,57],[45,49,52],[47,50,54],[42,45,49],[43,47,50],[50,54,57],[40,43,47],[45,49,52],[50,54,57],[45,49,52],[47,50,54],[42,45,49],[43,47,50],[45,49,52],[50,54,57],[50,54,57]],
  mel:[[[0,66,3],[3,64,1],[4,62,2]],[[0,61,2],[2,64,2],[4,69,2]],[[0,66,4],[4,64,1],[5,62,1]],[[0,61,6]],[[0,59,2],[2,62,2],[4,67,2]],[[0,66,3],[3,64,1],[4,62,1],[5,66,1]],[[0,67,2],[2,66,2],[4,64,2]],[[0,64,4],[4,61,2]],
    [[0,69,3],[3,66,1],[4,69,2]],[[0,64,2],[2,61,2],[4,64,2]],[[0,62,2],[2,66,2],[4,71,2]],[[0,69,3],[3,66,3]],[[0,67,2],[2,69,2],[4,71,2]],[[0,69,2],[2,67,2],[4,64,2]],[[0,66,3],[3,64,1],[4,62,2]],[[0,62,6]]],
  play(i,t,sd){const bar=Math.floor(i/6)%16,s=i%6,C=this.chords[bar],r=C[0];
    if(s===0){V.bass(r-12,t,sd*3.6,.32);V.pad(C.map(m=>m+12),t,sd*6,.11,900)}if(s===3)V.bass(r-5,t,sd*2.6,.22);
    const arp=[C[0]+12,C[1]+12,C[2]+12,C[0]+24,C[2]+12,C[1]+12];V.pluck(arp[s],t,sd*1.2,s===0?.13:.09);
    for(const[st,m,l]of this.mel[bar])if(st===s)V.lead(m,t,sd*l*.92,.2);
    if(s%2===1)V.tick(t,.025)}};
/* 地下城：D 小調，低沉的持續音與回聲琶音；魔王戰時加入鼓點 */
const DUN={bpm:72,per:8,chords:[[38,41,45],[38,41,45],[34,38,41],[33,37,40],[38,41,45],[31,34,38],[34,38,41],[33,37,40]],
  mot:{1:[[0,69,3],[3,70,1],[4,69,4]],3:[[0,73,2],[2,72,2],[4,69,4]],5:[[0,67,3],[3,69,1],[4,65,4]],7:[[0,64,2],[2,65,2],[4,61,4]]},
  play(i,t,sd){const bar=Math.floor(i/8)%8,s=i%8,C=this.chords[bar],r=C[0],fight=!!(boss&&boss.active&&boss.hp>0);
    if(s===0){V.sub(r-12,t,sd*8,.34);V.pad([C[0]+12,C[1]+12,C[2]+12],t,sd*8,.09,520);if(!fight)V.kick(t,.22)}
    if(s===0||s===3||s===6)V.pluck([C[0]+24,C[2]+24,C[1]+24][s/3],t,sd,.075);
    if(s===4&&bar%2===0&&Math.random()<.7)V.bell([62,65,69,72,74,77][Math.random()*6|0]+12,t,.05);
    const M=this.mot[bar];if(M)for(const[st,m,l]of M)if(st===s)V.lead(m-12,t,sd*l*.9,fight?.1:.13);
    if(fight){if(s%4===0)V.kick(t,.42);if(s%2===1)V.tick(t,.05);if(s===2||s===6)V.pluck(r+12,t,sd*.6,.09)}}};
function bgmTick(){if(!BGM.on||!AC||AC.state!=='running')return;const want=scene==='village'?VIL:DUN,now=AC.currentTime,g=BGM.bus.gain;
  if(BGM.trk!==want){if(!BGM.fade){BGM.fade=now+(BGM.trk?.9:.05);g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,BGM.fade)}
    if(now<BGM.fade)return;BGM.trk=want;BGM.step=0;BGM.next=now+.1;BGM.fade=0;g.cancelScheduledValues(now);g.setValueAtTime(0,now);g.linearRampToValueAtTime(bvol(),now+1.5);BGM.rampEnd=now+1.6;BGM.lv=bvol()}
  else if(!BGM.fade&&now>(BGM.rampEnd||0)&&BGM.lv!==bvol()){BGM.lv=bvol();g.cancelScheduledValues(now);g.setTargetAtTime(BGM.lv,now,.15)}
  const T=BGM.trk,sd=60/T.bpm/2;if(BGM.next<now-.5)BGM.next=now+.05;
  while(BGM.next<now+.35){if(bvol()>0)T.play(BGM.step,BGM.next,sd);BGM.step++;BGM.next+=sd}}
setInterval(bgmTick,90);
function bgmStart(){try{bgmCtx();BGM.on=true}catch(e){}}
addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
addEventListener('pointerdown',()=>{if(BGM.on&&AC&&AC.state==='suspended')AC.resume()},true);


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


/* --- 村長：重置數值點數 --- */
const RESET_COST=10000;let chiefMsg='';
function rChief(){const used=['str','vit','int','agi'].reduce((t,k)=>t+(pl.base[k]-5),0);
  return `<p class="lead">村長艾德溫：「年輕人，走錯路不要緊。只要 ${RESET_COST.toLocaleString()} 金幣，我能讓你的能力回到起點，重新分配。」</p>
  <div class="cur"><small>目前已分配</small><b>力量 ${pl.base.str}・體力 ${pl.base.vit}・智力 ${pl.base.int}・敏捷 ${pl.base.agi}</b><span>已投入 ${used} 點・未分配 ${pl.pts} 點（英雄祝福的加成不會被重置）</span></div>
  <div class="svrow"><button data-act="statreset" ${used>0&&pl.gold>=RESET_COST?'':'disabled'}>重置數值點數（${RESET_COST.toLocaleString()} G）</button></div>
  ${chiefMsg?`<p class="lead" style="color:#9cf0a0">${chiefMsg}</p>`:''}${used<=0?'<p class="hint2">目前沒有已分配的點數。</p>':pl.gold<RESET_COST?'<p class="hint2">金幣不足。</p>':''}`}
MENUS.chief={title:'村長家',tabs:['重置數值'],r:[rChief]};
/* --- 英雄祝福 --- */
pl.bless=pl.bless||{lv:0,exp:0};
const BLESS={x:272,y:600},BLESS_ORDER=['str','vit','int','agi'],BLESS_NM={str:'力量',vit:'體力',int:'智力',agi:'敏捷'};
const blessNeed=lv=>300+lv*150;
function blessStats(){const n=(pl.bless&&pl.bless.lv)||0,o={};['str','vit','int','agi'].forEach((k,i)=>o[k]=Math.max(0,Math.ceil((n-i)/4)));return o}
const blessExp=n=>matVal(n);
let blessMsg='';
function blessGive(list){let gain=0,cnt=0;for(const[n,c]of list){if(!(pl.mats[n]>0))continue;const k=Math.min(c,pl.mats[n]);pl.mats[n]-=k;if(!pl.mats[n])delete pl.mats[n];gain+=blessExp(n)*k;cnt+=k}STA.blessN=(STA.blessN||0)+cnt;if(!cnt)return;
  const B=pl.bless,lv0=B.lv;B.exp+=gain;const ups=[];while(B.exp>=blessNeed(B.lv)){B.exp-=blessNeed(B.lv);ups.push(BLESS_ORDER[B.lv%4]);B.lv++}
  recalc(false);blessMsg=`繳交 ${cnt} 個素材，獲得祝福經驗 ${gain.toLocaleString()}`+(ups.length?`，祝福等級 ${lv0} → ${B.lv}（${ups.map(k=>BLESS_NM[k]+'+1').join('、')}）`:'');
  if(ups.length){sfx('level');burst(pl.x,pl.y-20,['#ffe070','#ffffff','#ffb040'],30,100);fxPillar(pl.x,pl.y,'#ffd060',1.2);logLoot(`英雄祝福提升到 <b class="ac">Lv ${B.lv}</b>`)}else sfx('ui')}
function rBless(){const B=pl.bless,st=blessStats(),nx=BLESS_ORDER[B.lv%4],L=Object.entries(pl.mats).filter(([,c])=>c>0).sort((a,b)=>blessExp(b[0])-blessExp(a[0])),tot=L.reduce((s,[n,c])=>s+blessExp(n)*c,0),pc=Math.min(100,B.exp/blessNeed(B.lv)*100);
  return `<div class="cur"><small>英雄祝福</small><b>祝福等級 ${B.lv}　<span style="font-size:13px;opacity:.8">下一級：${BLESS_NM[nx]} +1</span></b><span>目前加成：力量 +${st.str}・體力 +${st.vit}・智力 +${st.int}・敏捷 +${st.agi}</span>
    <div style="margin-top:6px;height:8px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden"><i style="display:block;height:100%;width:${pc.toFixed(1)}%;background:linear-gradient(90deg,#ffb040,#ffe070)"></i></div><span>經驗 ${B.exp.toLocaleString()} / ${blessNeed(B.lv).toLocaleString()}</span></div>
  <p class="lead">把素材獻給祝福之泉，換取祝福經驗。章節越後面、魔王素材，經驗越多（經驗值與賣價相同）。每升一級，依序提升力量 → 體力 → 智力 → 敏捷 1 點，重置數值也不會消失。</p>
  ${blessMsg?`<p class="lead" style="color:#ffe08a">${blessMsg}</p>`:''}
  <div class="sellall"><span>全部素材共 <b>${tot.toLocaleString()} 經驗</b></span><button data-act="blessnb" ${L.some(([n])=>!isBossMat(n))?'':'disabled'}>繳交全部非王素材</button><button data-act="blessall" ${L.length?'':'disabled'}>全部繳交</button></div><div class="sell">`+
  (L.length?L.map(([n,c])=>`<div class="sr"><div class="i"><b class="mt g${matTier(n)}" style="color:${matCol(n)}">${micImg(n)}${matN(n)}</b><small>持有 ${c}・每個 ${blessExp(n).toLocaleString()} 經驗</small></div><button data-act="bless1" data-v="${n}">繳 1 個</button><button data-act="blessn" data-v="${n}">全繳 ${(blessExp(n)*c).toLocaleString()}</button></div>`).join(''):'<p class="hint2">沒有素材可以繳交</p>')+`</div>`}
MENUS.bless={title:'英雄祝福',tabs:['繳交素材','祝福卷軸'],r:[rBless,()=>{liMsg=liMsg||'';return rLiScroll().replace('<div class="libox">','<div class="libox blsc">')}]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='tutorial'){closeMenu();setTimeout(showTutorial,50);return}
  if(a==='bless1')blessGive([[v,1]]);else if(a==='blessn')blessGive([[v,pl.mats[v]||0]]);else if(a==='blessall')blessGive(Object.entries(pl.mats));else if(a==='blessnb')blessGive(Object.entries(pl.mats).filter(([n])=>!isBossMat(n)));
  else if(a==='statreset'){const used=['str','vit','int','agi'].reduce((t,k)=>t+(pl.base[k]-5),0);if(used>0&&pl.gold>=RESET_COST){pl.gold-=RESET_COST;for(const k of['str','vit','int','agi'])pl.base[k]=5;pl.pts+=used;recalc(false);chiefMsg=`已重置，退回 ${used} 點，請到「角色 → 數值」重新分配。`;sfx('level')}}
  else return;renderMenu()});
const BLESS_IMG=(()=>{const c=cv(44,46),g=c.getContext('2d'),R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R('#0c0806',2,38,40,8);R('#6a6470',3,39,38,6);R('#8a8494',3,39,38,2);
  for(const x of[5,35]){R('#0c0806',x,12,6,27);R('#d8d0c0',x+1,13,4,25);R('#f4ecdc',x+1,13,1,25)}
  R('#0c0806',1,6,42,7);R('#b8902a',2,7,40,5);R('#ffe070',2,7,40,2);R('#0c0806',8,1,28,6);R('#d8a830',9,2,26,4);R('#ffe890',9,2,26,1);
  R('#0c0806',14,26,16,13);R('#3a6a9a',15,27,14,11);R('#7ad0ff',16,28,12,3);R('#bfe8ff',18,29,6,1);
  R('#0c0806',19,14,6,12);R('#ffd060',20,15,4,10);R('#fff4c0',21,16,1,8);R('#ffd060',18,17,8,2);
  return c})();
/* --- 上線公告 --- */
const SEENP=new Set(),toastEl=document.getElementById('ontoast');let toastT=0;
NET.onPresence((k,d)=>{if(k===NET.me)return;if(!d){SEENP.delete(k);return}if(SEENP.has(k))return;SEENP.add(k);if(!ONLINE||Date.now()-loginAt<5000)return;
  const n=d.n||'旅人';toastEl.innerHTML=`<i></i><b>${escH(n)}</b> 上線了！<small>Lv ${d.lv||1}</small>`;toastEl.hidden=false;toastEl.classList.remove('show');void toastEl.offsetWidth;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.hidden=true,4500);
  const el=document.createElement('div');el.className='cm';el.innerHTML=`<span class="tm">${chatTime()}</span><b class="ann">📢 系統</b>：<b class="pn">${escH(n)}</b> 上線了（Lv ${d.lv||1}）`;chatTag(el,'sys');chatL.appendChild(el);chatTrim();chatL.scrollTop=chatL.scrollHeight;sfx('ui')});
/* --- 等級排行王冠 --- */
let RANKC={};
async function updCrowns(){if(!ONLINE)return;try{const L=await NET.board();L.sort((a,b)=>(b.lv||0)-(a.lv||0)||(b.exp||0)-(a.exp||0));RANKC={};L.slice(0,3).forEach((e,i)=>{if((e.lv||0)>0)RANKC[e.k]=i})}catch(e){}}
setInterval(updCrowns,60000);
const CROWN_IMG=[['#ffd040','#fff4a0','#a87010','#ff4a5a'],['#d8e0ea','#ffffff','#7a8494','#5ab0ff'],['#d8884a','#ffc898','#7a4018','#5ad070']].map(([m,h,d,g])=>up2c(spr(['h...h...h','m...m...m','mm.mmm.mm','mmmmmmmmm','mmgmmmgmm','mmmmmmmmm','ddddddddd'],{h,m,d,g})));
function drawCrownAt(rank,wx,wy){const img=CROWN_IMG[rank];if(!img)return;const X=Math.round(wx)-camX-(img.width>>1),Y=Math.round(wy+Math.sin(time*2.5+rank)*2)-camY-img.height;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.15*Math.sin(time*4);ctx.fillStyle=['#ffd040','#cfe0ff','#ffb070'][rank];ctx.beginPath();ctx.ellipse(X+(img.width>>1),Y+img.height/2,img.width*.8,img.height*.7,0,0,7);ctx.fill();ctx.restore();ctx.drawImage(img,X,Y);
  if(rank===0&&Math.random()<.15)parts.push({x:wx+(Math.random()-.5)*16,y:wy-6,vx:0,vy:-18,life:.5,col:'#fff4a0'})}
function drawCrowns(){if(!ONLINE)return;const H=DEFAULT_HERO?DEFAULT_HERO.h-DEFAULT_HERO.foot:48;if(RANKC[NET.me]!==undefined)drawCrownAt(RANKC[NET.me],pl.x,pl.y-H-3);if(scene==='village')for(const o of OPS.values())if(RANKC[o.k]!==undefined)drawCrownAt(RANKC[o.k],o.x,o.y-H-3)}


/* --- 小地圖地標 --- */
function miniPOI(vx,vy,sc,W,H){const P=[],pulse=1+.14*Math.sin(time*4);
  if(scene==='village'){P.push([42,252,'英雄祭壇','✦','#b060ff'],[GX,300,'地下城','⛩','#ff7a40'],[120,560,'英雄休憩所','♨','#5ab0ff'],[BLESS.x,BLESS.y-10,'英雄祝福','✚','#ffd040'],[(TF.x0+TF.x1)/2,(TF.y0+TF.y1)/2,'練功場','⚔','#ff9a60'],[ARP.x,ARP.y-10,'競技場','⚔','#c080ff'],[240,100,'村長家','⌂','#e0c090'],[378,284,'排行榜','♛','#ffd870'],[SMITHY.x,SMITHY.y-20,'鐵匠鋪','⚒','#ff8a40'],[TAILOR.x,TAILOR.y-20,'服飾店','👗','#ff7ab0'],[LIPOS.x,LIPOS.y,'阿瓈','★','#ffe060'],[330,402,'凱爾（成就）','✎','#a0d8ff']);if(['sched','live'].includes(wbPhase()))P.push([710,168,'龍之祭壇','🐉','#c070ff']);
    const mc=NPCS.find(n=>n.id==='merchant');if(mc&&mc.x!==undefined)P.push([IRX(mc.x/F),mc.y/F,'商人','$','#7ae080']);
    for(const o of OPS.values())P.push([IRX(o.x/F),o.y/F,o.n,'●','#60d0ff',1])}
  else if(DG){const seen=(x,y)=>DG.seen&&DG.seen[Math.floor(y/TS)*DG.tw+Math.floor(x/TS)];P.push([DG.exitA.x/F,DG.exitA.y/F,'出口','⇧','#9ad0ff']);if(!DG.exitB.hidden)P.push([DG.exitB.x/F,DG.exitB.y/F,'回村樓梯','⇧','#8ab8ff']);
    if(boss&&boss.hp>0&&seen(boss.x,boss.y))P.push([boss.x/F,boss.y/F,'魔王','☠','#ff4040']);for(const c of DG.chests)if(!c.open&&!c.hidden&&seen(c.x,c.y))P.push([c.x/F,c.y/F,'寶箱','▣','#ffd040'])}
  mctx.textAlign='center';mctx.textBaseline='middle';const items=[];
  for(const[lx,ly,name,ic,col,small]of P){const X=((scene==='village'?RX(lx):lx)*F-vx)*sc,Y=(ly*F-vy)*sc;if(X<-30||Y<-30||X>W+30||Y>H+30)continue;items.push({X,Y,name,ic,col,small,r:(small?7:11)*(small?1:pulse)})}
  items.sort((a,b)=>(a.small?1:0)-(b.small?1:0));
  for(const o of items){mctx.globalAlpha=.35;mctx.fillStyle=o.col;mctx.beginPath();mctx.arc(o.X,o.Y,o.r+4,0,7);mctx.fill();mctx.globalAlpha=1;mctx.fillStyle='rgba(10,12,20,.9)';mctx.beginPath();mctx.arc(o.X,o.Y,o.r,0,7);mctx.fill();mctx.strokeStyle=o.col;mctx.lineWidth=2.5;mctx.stroke();
    if(!o.small){mctx.fillStyle=o.col;mctx.font=`900 ${Math.round(o.r*1.25)}px sans-serif`;mctx.fillText(o.ic,o.X,o.Y+1)}}
  const boxes=items.map(o=>[o.X-o.r-2,o.Y-o.r-2,o.X+o.r+2,o.Y+o.r+2]),hit=b=>boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);
  for(const o of items){const fs=o.small?19:22;mctx.font=`800 ${fs}px 'Noto Sans TC',sans-serif`;const tw=mctx.measureText(o.name).width,th=fs+2;
    const cands=[[o.X,o.Y+o.r+th/2+2],[o.X,o.Y-o.r-th/2-2],[o.X+o.r+tw/2+4,o.Y],[o.X-o.r-tw/2-4,o.Y]];let placed=null;
    for(const[cx,cy]of cands){const x=Math.min(W-2-tw/2,Math.max(2+tw/2,cx)),y=Math.min(H-2-th/2,Math.max(2+th/2,cy)),b=[x-tw/2,y-th/2,x+tw/2,y+th/2];if(!hit(b)){placed=[x,y,b];break}}
    if(!placed)continue;boxes.push(placed[2]);mctx.lineWidth=5;mctx.strokeStyle='rgba(0,0,0,.85)';mctx.strokeText(o.name,placed[0],placed[1]);mctx.fillStyle=o.small?'#bfe8ff':'#fff4dc';mctx.fillText(o.name,placed[0],placed[1])}
  mctx.textAlign='start';mctx.textBaseline='alphabetic'}


/* --- 村莊中央噴水池 --- */
const FOUNT_IMG=(()=>{const W=64,H=46,c=cv(W,H),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const E=(cx,cy,rx,ry,col)=>{g.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y*y)/(ry*ry)));g.fillRect(cx-w,cy+y,w*2+1,1)}};
  const R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  E(32,35,31,11,'#1a1418');E(32,34,30,10,'#6a6474');E(32,33,30,9,'#8a8494');E(32,32,29,8,'#a8a2b2');
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2,x=Math.round(32+Math.cos(a)*27),y=Math.round(33+Math.sin(a)*8.5);R('#5a5464',x,y,1,2)}
  E(32,32,25,6,'#1a1418');E(32,32,24,5.5,'#1e4a72');E(32,32,22,4.5,'#2a6a9a');E(30,31,14,2.5,'#3a8ac0');
  R('#1a1418',27,11,10,22);R('#8a8494',28,12,8,21);R('#b0aab8',28,12,2,21);R('#6a6474',34,12,2,21);
  E(32,12,11,4,'#1a1418');E(32,11,10,3,'#a8a2b2');E(32,11,8,2,'#2a6a9a');E(31,10,5,1,'#5ab0e0');
  R('#1a1418',30,2,4,9);R('#c8c2d0',31,3,2,8);R('#1a1418',29,1,6,2);R('#d8a830',30,1,4,1);
  return c})();
function drawFount(o){const bx=o.x-camX+o.ox,by=o.y-camY+o.oy,S=3,T=time;ctx.drawImage(o.img,bx,by);if(SET.d25){/* v13 水面反光：池面隨機閃爍的白光 */const W=o.img.width;for(let k=0;k<7;k++){const ph=(time*1.3+k*1.618)%1,a=Math.sin(ph*Math.PI);if(a<.35)continue;const sx=bx+W*.22+((k*0.37+Math.floor(time*1.3+k*1.618)*.53)%1)*W*.56,sy=o.y-camY-8+((k*.61+Math.floor(time*1.3+k*1.618)*.29)%1)*14-7;ctx.fillStyle=`rgba(235,250,255,${(a*.85).toFixed(2)})`;ctx.fillRect(Math.round(sx),Math.round(sy),a>.8?3:2,1);if(a>.85){ctx.fillRect(Math.round(sx)+1,Math.round(sy)-1,1,3)}}}const cx=bx+32*S,ty=by+2*S;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let k=0;k<6;k++){const p=(T*2.2+k/6)%1;ctx.globalAlpha=.9-p*.5;ctx.fillStyle=k%2?'#dff4ff':'#9ad8ff';ctx.fillRect(Math.round(cx-2+Math.sin(T*9+k)),Math.round(ty-p*9*S),4,4)}
  for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2+T*.5,rx=Math.cos(a),sy=Math.sin(a);for(let k=0;k<9;k++){const p=((T*1.6+i*.17+k/9)%1),x=cx+rx*p*10*S,y=ty-9*S+(-Math.sin(p*Math.PI)*4+p*19)*S+sy*p*2*S;ctx.globalAlpha=(.95-p*.45)*(sy>-.2?1:.65);ctx.fillStyle=k%3?'#bfe8ff':'#ffffff';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}}
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2+T*.25,p=(T*1.1+i*.37)%1,x=cx+Math.cos(a)*(9+p*12)*S,y=by+12*S+Math.sin(a)*3*S+(-Math.sin(p*Math.PI)*3+p*19)*S;ctx.globalAlpha=.8-p*.5;ctx.fillStyle=p<.5?'#dff4ff':'#7ac8f0';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}
  ctx.strokeStyle='#cfeeff';ctx.lineWidth=1.5;for(let i=0;i<3;i++){const p=(T*.45+i/3)%1;ctx.globalAlpha=(1-p)*.6;ctx.beginPath();ctx.ellipse(cx,by+32*S,(9+p*14)*S,(2+p*3.3)*S,0,0,7);ctx.stroke()}
  ctx.globalAlpha=.45+.35*Math.sin(T*3);ctx.fillStyle='#ffffff';for(let i=0;i<5;i++){const x=bx+(14+i*9+Math.sin(T*1.3+i)*3)*S,y=by+(31+((i%2)?1.5:-1.5))*S;ctx.fillRect(Math.round(x),Math.round(y),S*3,2)}
  ctx.restore();if(Math.random()<.35)parts.push({x:o.x+(Math.random()-.5)*60,y:o.y-40,vx:(Math.random()-.5)*40,vy:-25-Math.random()*30,life:.5,col:'#dff4ff'})}


/* --- 各層時間調整：[魔物數量倍率, 魔物血量倍率, 魔王血量倍率]（目標：第一章約 5 分、第二章約 7 分、第三四章約 10 分／層） --- */
const FLT={"1-1":[1.4,1.0,1.2],"1-2":[1.4,1.0,1.2],"1-3":[1.4,1.0,1.2],"1-4":[1.4,1.0,1.2],"1-5":[1.14,1.0,1.2],"1-6":[1.4,1.0,1.2],"1-7":[1.4,1.0,1.2],"1-8":[1.3,1.0,1.2],"1-9":[1.26,1.0,1.2],"1-10":[1.07,1.0,1.14],"2-1":[1.4,1.0,1.2],"2-2":[1.4,1.0,1.2],"2-3":[1.4,1.0,1.2],"2-4":[1.4,1.0,1.2],"2-5":[1.4,1.0,1.2],"2-6":[1.17,1.0,1.2],"2-7":[1.4,1.0,1.2],"2-8":[1.36,1.0,1.2],"2-9":[1.35,1.0,1.2],"2-10":[1.07,1.0,1.14],"3-1":[1.49,0.734,1.8],"3-2":[1.52,0.792,1.8],"3-3":[1.76,0.793,1.8],"3-4":[1.06,0.638,1.8],"3-5":[1.63,0.935,1.8],"3-6":[1.45,0.787,1.8],"3-7":[1.19,0.626,1.41],"3-8":[1.21,0.716,1.46],"3-9":[1.08,0.778,1.16],"3-10":[1.1,0.82,1.2],"4-1":[1.01,0.718,1.8],"4-2":[1.41,0.726,1.8],"4-3":[1.25,0.735,1.52],"4-4":[1.18,0.776,1.36],"4-5":[1.14,0.758,1.29],"4-6":[1.0,0.693,1.01],"4-7":[1.0,0.729,1.0],"4-8":[1.0,0.551,1.0],"4-9":[1.0,0.737,1.0],"4-10":[1.0,0.631,1.0]};
/* 魔王強化倍率 [血量, 傷害]：n＝各章 1～9 層魔王，big＝各章第 10 層大魔王 */
/* 魔王整體倍率 [血量, 傷害]：n＝1～9 層、big＝第 10 層（v8.9 ×0.9、v9.7 再 ×0.9） */
const BOSS_UP={n:[1.69*.81,3.32*.81*.9],big:[1.875*.81,2.295*.81]};
function floorTune(){if(boss){const U=curFloor>=10?BOSS_UP.big:BOSS_UP.n;boss.hp=boss.max=boss.ghost=Math.round(boss.hp*U[0]);boss.dmg=Math.round(boss.dmg*U[1]);boss.dmgMul=U[1]}const T=FLT[curCh+'-'+curFloor];if(!T)return;const[c,h,b]=T,base=slimes.filter(m=>m.kind!=='boss');
  for(const m of base){m.hp=m.max=m.ghost=Math.max(1,Math.round(m.hp*h));m.exp=Math.max(1,Math.round(m.exp/c))}
  const extra=Math.round(base.length*(c-1));for(let i=0;i<extra;i++){const src=base[i%base.length];for(let tr=0;tr<6;tr++){const q=Object.assign({},src,{x:src.x+(Math.random()-.5)*56,y:src.y+(Math.random()-.5)*40,timer:Math.random()*1.5,t:Math.random()*5,aggro:false,hop:0,vx:0,vy:0});if(!DG.solidAt(q.x,q.y)){slimes.push(q);break}}}
  if(boss){boss.hp=boss.max=boss.ghost=Math.max(1,Math.round(boss.hp*b))}}


/* --- 裝備圖示 --- */
const ICO_CACHE={};let ITEM_RANK=null;
function itemTier(id){if(!ITEM_RANK){const L=Object.keys(ITEMS).sort((a,b)=>itemVal(a)-itemVal(b));ITEM_RANK={};L.forEach((k,i)=>ITEM_RANK[k]=Math.min(4,Math.floor(i/L.length*5)))}return ITEM_RANK[baseId(id)]||0}
const TIERC=[['#c8c8d0','#ffffff','#6a6a78'],['#6ae08a','#c8ffd8','#1e6a3a'],['#5ab0ff','#cfe8ff','#1a4a8a'],['#c070ff','#ecd0ff','#5a1a8a'],['#ffc840','#fff4b0','#8a5a10']];
function itemKind(it){const n=it.name;if(it.slot==='weapon')return /杖|錫|權/.test(n)?'staff':/弓|弩/.test(n)?'bow':/牙|爪|匕|短/.test(n)?'dagger':/斧|錘|鎚/.test(n)?'axe':/槍|矛|戟/.test(n)?'spear':'sword';
  if(it.slot==='armor')return /斗篷|披風|袍|衣/.test(n)?'cloak':'armor';return /戒|指環/.test(n)?'ring':/冠|頭/.test(n)?'crown':/珠|晶|石|寶/.test(n)?'gem':'amulet'}
function itemIcoURL(id){if(ICO_CACHE[id])return ICO_CACHE[id];const it=ITEMS[id];if(!it)return '';const c=cv(16,16),g=c.getContext('2d'),[m,h,d]=TIERC[itemTier(id)],K='#120c08';
  const ln=(pts,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='square';g.lineJoin='miter';g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()};
  const both=(pts,w,col)=>{ln(pts,w+2,K);ln(pts,w,col)};const R=(col,x,y,w,hh)=>{g.fillStyle=col;g.fillRect(x,y,w,hh)};const circ=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  switch(itemKind(it)){
    case'sword':both([4,12,13,3],2.2,m);ln([5,11,12,4],.8,h);both([3,8,8,13],1.6,'#d8a840');both([2,14,4,12],1.8,'#7a4a2a');break;
    case'dagger':both([5,11,12,4],2.4,m);ln([6,10,11,5],.8,h);both([4,8,8,12],1.6,'#d8a840');both([2,14,5,11],2,'#7a4a2a');break;
    case'staff':both([3,14,11,6],1.8,'#9a6a3a');circ(12,4,3.6,K);circ(12,4,2.6,m);circ(11,3,1,h);break;
    case'bow':g.strokeStyle=K;g.lineWidth=3.4;g.beginPath();g.arc(4,8,8,-1.1,1.1);g.stroke();g.strokeStyle='#9a6a3a';g.lineWidth=1.8;g.beginPath();g.arc(4,8,8,-1.1,1.1);g.stroke();ln([7.6,1.2,7.6,14.8],.8,h);both([3,8,14,8],1,m);break;
    case'axe':both([4,14,11,4],1.8,'#9a6a3a');g.fillStyle=K;g.beginPath();g.moveTo(8,2);g.lineTo(15,4);g.lineTo(13,10);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(9,3.2);g.lineTo(13.8,4.8);g.lineTo(12.4,8.6);g.closePath();g.fill();break;
    case'spear':both([3,14,12,5],1.6,'#9a6a3a');g.fillStyle=K;g.beginPath();g.moveTo(15,1);g.lineTo(9,4);g.lineTo(12,7);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(14,2);g.lineTo(10.2,4.2);g.lineTo(11.8,5.8);g.closePath();g.fill();break;
    case'cloak':g.fillStyle=K;g.beginPath();g.moveTo(5,1);g.lineTo(11,1);g.lineTo(15,15);g.lineTo(1,15);g.closePath();g.fill();g.fillStyle=d;g.beginPath();g.moveTo(5.6,2);g.lineTo(10.4,2);g.lineTo(13.8,14);g.lineTo(2.2,14);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(6,2);g.lineTo(8,2);g.lineTo(7,14);g.lineTo(3,14);g.closePath();g.fill();R('#d8a840',7,2,2,2);break;
    case'armor':R(K,2,2,12,13);R(d,3,3,10,11);R(m,4,3,8,10);R(h,5,4,2,7);R(K,6,1,4,3);R(d,7,2,2,1);R(K,1,3,3,5);R(K,12,3,3,5);R(m,2,4,1,3);R(m,13,4,1,3);break;
    case'ring':g.strokeStyle=K;g.lineWidth=4;g.beginPath();g.arc(8,10,4.2,0,7);g.stroke();g.strokeStyle='#e8c050';g.lineWidth=2;g.beginPath();g.arc(8,10,4.2,0,7);g.stroke();circ(8,5,3,K);circ(8,5,2.1,m);circ(7.4,4.4,.8,h);break;
    case'crown':R(K,2,5,12,9);g.fillStyle=K;g.beginPath();g.moveTo(2,6);g.lineTo(2,2);g.lineTo(5,5);g.lineTo(8,1);g.lineTo(11,5);g.lineTo(14,2);g.lineTo(14,6);g.fill();R('#e8c050',3,6,10,7);R(m,7,8,2,2);R('#fff0a0',3,6,10,1);break;
    case'gem':g.fillStyle=K;g.beginPath();g.moveTo(8,1);g.lineTo(15,6);g.lineTo(8,15);g.lineTo(1,6);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(8,2.5);g.lineTo(13.4,6.2);g.lineTo(8,13.2);g.lineTo(2.6,6.2);g.closePath();g.fill();g.fillStyle=h;g.beginPath();g.moveTo(8,2.5);g.lineTo(5,6);g.lineTo(8,7);g.closePath();g.fill();break;
    default:ln([4,2,8,7,12,2],1.4,K);ln([4,2,8,7,12,2],.8,'#e8c050');circ(8,10,4.4,K);circ(8,10,3.4,m);circ(7,9,1.2,h)}
  return ICO_CACHE[id]=c.toDataURL()}
const itemIco=id=>ITEMS[id]?`<img class="iic t${itemTier(id)}" src="${itemIcoURL(id)}" alt="">`:'';
/* --- 隊友必殺：自動／手動（切換在「技能」視窗；手動時隊友欄顯示必殺施放鈕） --- */
STA.um=STA.um||{};
const umOf=id=>(STA.um&&STA.um[id])==='manual'?'manual':'auto';
function allyUltKey(i){const a=allies[i];if(!a){say('這個位置沒有隊友');sfx('err');return}const U=ULT[a.id];if(!U)return;if((a.lv||1)<60){say(a.name+' 的必殺 Lv 60 解鎖');sfx('err');return}if(a.ko>0){say(a.name+' 倒下中');sfx('err');return}if(!inCombatZone()){say('必殺技只能在地下城或世界王戰使用');sfx('err');return}if(a.ult)return;
  if((a.sk3T||0)>0){say(U.n+' 冷卻中（'+Math.ceil(a.sk3T)+' 秒）');sfx('err');return}if(a.mp<U.mp){say(a.name+' 魔力不足');sfx('err');return}const before=a.sk3T||0;ally3(a,0,true);if((a.sk3T||0)<=before&&!a.ult){say(U.n+'：附近沒有目標');sfx('err')}}
addEventListener('keydown',e=>{if(!ONLINE||netBlk()||menuOpen||talk||e.repeat)return;const i={KeyI:0,KeyO:1,KeyP:2}[e.code];if(i!==undefined){e.preventDefault();e.stopImmediatePropagation();allyUltKey(i)}},true);
function decorAhud(){if(!ahudC)return;allies.forEach((a,i)=>{const r=ahudC.children[i];if(!r||r.dataset.id!==a.id)return;let b=r.querySelector('.umb');const show=(a.lv||1)>=60&&ULT[a.id]&&umOf(a.id)==='manual';
  if(!b){b=document.createElement('button');b.type='button';b.className='umb';b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();const id=b.dataset.id;allyUltKey(allies.findIndex(q=>q.id===id))});r.appendChild(b)}
  b.dataset.id=a.id;b.style.display=show?'':'none';if(!show)return;const m=umOf(a.id)==='manual',rdy=!(a.sk3T>0)&&a.mp>=ULT[a.id].mp&&!(a.ko>0),k=m+'|'+rdy+'|'+i;if(b._k===k)return;b._k=k;
  b.className='umb'+(m?' man':'')+(m&&rdy?' rdy':'');b.innerHTML=`<span class="uk">${'IOP'[i]}</span>必殺`})}
setInterval(decorAhud,150);
/* --- 新手說明 --- */
function showTutorial(){{const n=document.getElementById('wbNote');if(n&&!n.hidden){n.hidden=true;try{wbNoticeId=null}catch(_){}}}const mob=matchMedia('(pointer:coarse)').matches;const el=document.getElementById('tut');
  el.innerHTML=`<div class="tbox"><h3>歡迎來到灰燼村，${escH(PNAME)}！</h3>
  <div class="tcols"><section><h4>🎮 操作方式</h4>${mob?`<ul><li><b>移動</b>：在畫面上拖曳出搖桿</li><li><b>攻擊／交談</b>：右下「攻」</li><li><b>技能</b>：按住技能鍵蓄力，放開施放</li><li><b>必殺</b>：Lv60 後出現綠色「必殺」鍵</li><li><b>隊友必殺</b>：在「技能」視窗切換自動／手動，手動時點左側隊友欄的必殺鈕施放</li><li><b>聊天</b>：聊天框右上「💬 聊天」</li></ul>`:
  `<table class="keys2"><tr><td>移動</td><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td></tr><tr><td>一般攻擊／交談</td><td><kbd>J</kbd>（自動鎖定最近的敵人）</td></tr><tr><td>技能 1／技能 2</td><td>按住 <kbd>K</kbd>／<kbd>L</kbd> 蓄力，放開施放</td></tr><tr><td>必殺（Lv60）</td><td><kbd>U</kbd></td></tr><tr><td>隊友 1／2／3 必殺</td><td><kbd>I</kbd>／<kbd>O</kbd>／<kbd>P</kbd>（隊友設為手動時）</td></tr><tr><td>角色／背包／裝備／技能／隊伍／寵物</td><td><kbd>C</kbd>／<kbd>B</kbd>／<kbd>E</kbd>／<kbd>H</kbd>／<kbd>G</kbd>／<kbd>Y</kbd></td></tr><tr><td>聊天</td><td><kbd>Enter</kbd></td></tr><tr><td>設定</td><td><kbd>Esc</kbd></td></tr></table>`}</section>
  <section><h4>🧭 遊玩方向</h4><ol><li>到村莊<b>最西邊的英雄祭壇</b>，花 500 G 召喚第一位隊友（最多可帶 3 位）。</li><li>往<b>東邊的石門</b>進入地下城，一層一層往下打，擊倒魔王就能解鎖下一層。</li><li>共四章、40 層，每章第 10 層是大魔王。Lv5、30、60 會學會新技能。</li><li>打到的素材可以賣給<b>商人</b>換金幣，或拿到<b>英雄祝福</b>換永久能力。</li><li>廣場右側的<b>排行榜</b>可以和其他玩家比進度。主角倒下時可以選擇在魔王房門口重生繼續挑戰，或退出地下城。</li></ol></section></div>
  <div class="tact"><button type="button" id="tutOk">開始冒險！</button></div><p class="tnote">之後可以在「設定 → 其他 → 遊戲說明」再看一次</p></div>`;
  el.hidden=false;menuOpen='tut';document.getElementById('tutOk').onclick=()=>{el.hidden=true;menuOpen=false;STA.tutDone=1;cloudSave();try{wrap.focus({preventScroll:true})}catch(_){}}}


/* --- 四大魔王：走位機制 --- */
const BIGB={10:['禁咒・隕星雨','#ff7a40'],30:['影殺・千刃','#c070ff'],50:['天啟・審判之光','#ffe070'],70:['聖十字・終焉審判','#ffd8a0']};
const isBig=()=>!!(scene==='dungeon'&&boss&&boss.active&&boss.hp>0&&BIGB[boss.bk]);
const JUD={on:false,cd:null,t:0,zones:[]};
function updJud(dt){if(!isBig()||scene!=='dungeon'){JUD.on=false;JUD.cd=null;return}
  const rage=boss.hp<boss.max*.3;if(JUD.cd==null)JUD.cd=10;
  if(!JUD.on){JUD.cd-=dt;if(JUD.cd>0)return;const R=DG.R.boss,TSx=TS;JUD.on=true;sfx('judge');JUD.t=rage?2.1:2.6;JUD.dur=JUD.t;JUD.zones=[];
    for(let n=0,tries=0;n<(rage?2:3)&&tries<200;tries++){const x=(R[0]+2+Math.random()*(R[2]-4))*TSx,y=(R[1]+2+Math.random()*(R[3]-4))*TSx,d=Math.hypot(x-pl.x,y-pl.y);if(d<70||d>260||DG.solidAt(x,y))continue;if(JUD.zones.some(z=>Math.hypot(z.x-x,z.y-y)<110))continue;JUD.zones.push({x,y,r:44});n++}
    if(!JUD.zones.length)JUD.zones.push({x:pl.x+90,y:pl.y,r:44});
    const[nm,col]=BIGB[boss.bk];JUD.col=col;say(`${bossNm(curFloor,curCh)}：「${nm}」！快躲進綠色光圈！`);sfx('level');if(SET.shake)shake=.2;return}
  JUD.t-=dt;for(const a of allies){if(a.ko>0)continue;let best=null,bd=1e9;for(const z of JUD.zones){const d=Math.hypot(z.x-a.x,z.y-a.y);if(d<bd){bd=d;best=z}}if(best&&bd>best.r*.6){const k=Math.min(1,150*dt/bd);a.x+=(best.x-a.x)*k;a.y+=(best.y-a.y)*k;a.moving=true}}
  if(JUD.t>0)return;JUD.on=false;JUD.cd=rage?15:21;const safe=o=>JUD.zones.some(z=>Math.hypot(z.x-o.x,(z.y-o.y)*1.2)<z.r);
  fxFlash(JUD.col,.6);if(SET.shake)shake=.45;sfx('kill');for(const z of JUD.zones)fxRing(z.x,z.y,'#7aff9a',z.r,z.r+20,.5,3);
  if(pl.hp>0){if(safe(pl))pop(pl.x,pl.y-60,'安全！','#7aff9a');else{const dm=Math.round(pl.max*.55*dmM(pl));pl.hp=Math.max(0,pl.hp-dm);pop(pl.x,pl.y-54,dm,'#ff5a5a');burst(pl.x,pl.y-14,['#ff5a5a','#ffffff'],16,90);sfx('hurt')}}
  for(const a of allies){if(a.ko>0)continue;if(safe(a))continue;const dm=Math.round(a.max*.4*dmM(a));a.hp=Math.max(0,a.hp-dm);pop(a.x,a.y-50,dm,'#ff5a5a');if(a.hp<=0){a.ko=12;a.combat=0;a.target=null;say(a.name+'倒下了……12 秒後會重新站起來')}}}
function drawJud(){if(!JUD.on)return;const p=1-JUD.t/JUD.dur,pul=.5+.5*Math.sin(time*12);ctx.save();ctx.globalAlpha=.12+.18*p;ctx.fillStyle=JUD.col;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=.5+.4*pul;ctx.strokeStyle='#ff4040';ctx.lineWidth=4;ctx.strokeRect(2,2,VW-4,VH-4);
  for(const z of JUD.zones){const X=Math.round(z.x)-camX,Y=Math.round(z.y)-camY;ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.32;ctx.fillStyle='#2aff6a';ctx.beginPath();ctx.ellipse(X,Y,z.r,z.r/1.2,0,0,7);ctx.fill();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.85;ctx.strokeStyle='#9affb8';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(X,Y,z.r,z.r/1.2,0,0,7);ctx.stroke();
    ctx.globalAlpha=.9;ctx.beginPath();ctx.ellipse(X,Y,z.r*(1-p*.25),z.r/1.2*(1-p*.25),0,-PI/2,-PI/2+PI*2*(1-p));ctx.stroke();ctx.fillStyle='#dfffe8';ctx.font="bold 9px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.fillText('SAFE',X,Y+3)}
  ctx.restore()}


/* --- 魔王戰傷害排名 --- */
const DMG={on:false,b:null,t:{},hide:0};
function dmgRec(k,v){if(DMG.on&&v>0)DMG.t[k]=(DMG.t[k]||0)+v}
setInterval(()=>{const el=document.getElementById('dmeter');if(!el)return;const act=scene==='dungeon'&&boss&&boss.active;
  if(act&&DMG.b!==boss){DMG.b=boss;DMG.t={};DMG.on=true}
  if(DMG.on&&(!boss||boss.hp<=0||scene!=='dungeon')){DMG.on=false;DMG.hide=Date.now()+8000}
  const show=DMG.on||Date.now()<DMG.hide;el.hidden=!show;if(!show)return;
  const L=[['me',PNAME]].concat(allies.map(a=>[a.id,a.name])).map(([k,n])=>({k,n,v:Math.round(DMG.t[k]||0)})).sort((a,b)=>b.v-a.v),tot=L.reduce((t,o)=>t+o.v,0)||1,mx=L[0].v||1;
  const h=`<div class="dmh">⚔ 傷害輸出${DMG.on?'':'（戰鬥結束）'}</div>`+L.map((o,i)=>`<div class="dmr${o.k==='me'?' me':''}"><i style="width:${(o.v/mx*100).toFixed(1)}%"></i><span>${i+1}. ${escH(o.n)}</span><b>${o.v>=10000?(o.v/1000).toFixed(1)+'k':o.v.toLocaleString()} <small>${Math.round(o.v/tot*100)}%</small></b></div>`).join('');if(el.innerHTML!==h)el.innerHTML=h},300);


/* --- 英雄休憩所：與候補隊友對話 --- */
const RTALK={ayu:['瑜祥拳練好了，下次換我上場吧！','小陳又在那邊偷懶了……','休息夠了，手好癢。'],aya:['我的箭已經磨好了，隨時可以出發。','小陳快點啦！……啊，我是說你。','站遠一點比較安全喔。'],
  hui:['受傷了記得來找我，別逞強。','我最近在練新的刀法，要不要看看？','休息也是冒險的一部分喔。'],yun:['老公~ 今天也要平安回來喔。','我會一直在後面照顧大家的。','吃飽了嗎？別空著肚子下地城。'],
  yang:['喂~立偉，你走前面啦。','哈哈哈哈，地城那些怪也太好笑了吧。','我拖鞋都準備好了。'],shui:['水啦！今天也要水水的！','我剛剛去蹲了一下廁所，現在狀態超好。','屎彈……咳，我是說水球已經準備好了。'],
  song:['我先開個 YT，邊上班邊打。','又要加班了嗎……好吧。','如果真的打不過，我還有最後一招……'],tian:['等我抽完這根……','火的魔法最帥了，你不覺得嗎？','菸頭不要亂丟喔，這是我的專利。']};
let restSel=null,restLine=0;
function rRest(){const id=restSel,D=ALLY_DEF[id];if(!D)return '';const lv=ALLY_LV[id].lv,L=RTALK[id]||['……'],q=L[restLine%L.length];
  const c=(n,d,need,tag)=>`<div class="card${lv>=need?'':' off'}"><div class="ch"><b>${tag} ${n}</b><span>${lv>=need?'已習得':'Lv '+need+' 解鎖'}</span></div><p>${d}</p></div>`;
  return `<p class="trnInfo">⚔ 沒上場時會在<b>英雄練功場</b>打怪練功：每分鐘約 3% 升級經驗，落後主角越多練越快（離線減半、最多 12 小時），最高練到主角等級 Lv ${pl.lv}${lv>=pl.lv?'，<b>已經追上主角了</b>':''}。只給經驗，沒有掉落物。</p><div class="rtk"><img src="${ALLY_SRC[id][2]}" alt=""><div><b>${D.name}</b><small>${{atk:'近戰',heal:'治療',range:'遠程',mana:'補魔',magic:D.el==='fire'?'火魔法':'水魔法'}[D.role]}・Lv ${lv}</small><p>「${q}」</p></div></div>
  <div class="svrow"><button data-act="restnext">再聊一句</button></div>`+c(D.skill,D.desc,5,'技能一')+c(D.skill2,D.desc2,30,'技能二')+(D.skill3?c(D.skill3,D.desc3,60,'★ 必殺'):'')}
MENUS.rest={title:'英雄休憩所',tabs:['聊天'],r:[rRest]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act="restnext"]');if(!b)return;restLine++;sfx('talk');renderMenu()});
function nearRester(){if(scene!=='village')return null;let best=null,bd=34;for(const r of RESTERS){const d=Math.hypot(pl.x-r.x,pl.y-r.y);if(d<bd){bd=d;best=r}}return best}


/* --- 死亡視窗：繼續挑戰（魔王房門口重生）或退出地下城 --- */
var deathOn=false;
function showDeath(){deathOn=true;menuOpen='death';sfx('hurt');const el=document.getElementById('death');const bossFight=!!(boss&&boss.active&&boss.hp>0&&DG&&DG.R&&DG.R.boss&&(()=>{const[bx,by,bw,bh]=DG.R.boss,m=TS*1.5;return pl.x>bx*TS-m&&pl.x<(bx+bw)*TS+m&&pl.y>by*TS-m&&pl.y<(by+bh)*TS+m})());
  el.innerHTML=`<div class="dbox"><h3>你倒下了……</h3><p>${bossFight?`${bossNm(curFloor,curCh)} 還剩 <b>${Math.ceil(boss.hp/boss.max*100)}%</b> 血量。`:''}${bossFight?'要從魔王房門口重新出發，還是先撤退回村子？':'只有在魔王房倒下才能繼續挑戰，這次只能先撤退回村子了。'}</p><div class="dbt">${bossFight?'<button type="button" id="dCont" class="pri">⚔ 繼續挑戰</button>':''}<button type="button" id="dExit"${bossFight?'':' class="pri"'}>🏠 退出地下城</button></div>${bossFight?'<small>繼續挑戰：全隊血量魔力補滿，在魔王房門口重生，魔王血量會回滿</small>':''}</div>`;el.hidden=false;
  if(bossFight)document.getElementById('dCont').onclick=()=>{hideDeath();respawnAtDoor()};document.getElementById('dExit').onclick=()=>{hideDeath();exitDungeon(true)}}
function hideDeath(){deathOn=false;document.getElementById('death').hidden=true;if(menuOpen==='death')menuOpen=false}
function respawnAtDoor(){const D=DG,[bx,by,bw,bh]=D.R.boss,cx=(bx+bw/2)*TS,cy=(by+bh/2)*TS;let tx=0,ty=0;for(const[i,j]of D.doorTiles){tx+=i;ty+=j}tx=(tx/D.doorTiles.length+.5)*TS;ty=(ty/D.doorTiles.length+.5)*TS;
  const dx=tx-cx,dy=ty-cy,L=Math.hypot(dx,dy)||1;let px=tx+dx/L*TS*1.8,py=ty+dy/L*TS*1.8;for(let k=0;k<6&&D.solidAt(px,py);k++){px+=dx/L*TS*.5;py+=dy/L*TS*.5}
  {const[X,Y]=freeSpot(px,py,true);pl.x=X;pl.y=Y;const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'left':'right'):(dy>0?'up':'down');pl.dir=dir}pl.kx=pl.ky=0;pl.hp=pl.ghost=pl.max;pl.mp=pl.maxMp;pl.slow=0;pl.burnP=0;pl.poison=0;pl.stun=0;pl.inv=2;
  for(const a of allies){a.hp=a.max;a.mp=a.maxMp;a.ko=0;a.target=null;a.combat=0}placeParty();hazards.length=0;waves.length=0;SIGE.length=0;if(boss)boss.sigT=6;if(typeof JUD!=='undefined'){JUD.on=false;JUD.cd=null}
  if(boss&&boss.hp>0){boss.hp=boss.ghost=boss.max;boss.active=false;boss.aggro=false;boss.state='idle';boss.st=1;const[bx2,by2]=DG.bossPos;boss.x=bx2*TS+16;boss.y=by2*TS+24}
  slimes.forEach(m=>{if(m.summon)m.hp=0});DG.door=false;bossBar(false);burst(pl.x,pl.y-20,['#ffe070','#ffffff'],24,90);say('在魔王房門口重新站起來了！')}


/* --- 地下城中途存檔 --- */
function dgSnap(){if(scene!=='dungeon'||!DG||deathOn)return null;try{
  const mobs=slimes.filter(m=>m.hp>0&&m.kind!=='boss'&&!m.summon).map(m=>[m.kind,Math.round(m.x),Math.round(m.y),Math.round(m.hp),Math.round(m.max),m.exp||0,m.dmg||0]);
  const rooms=Object.entries(DG.R).filter(([k,r])=>Array.isArray(r)&&r.seen).map(([k])=>k);
  return{ch:curCh,f:curFloor,x:Math.round(pl.x),y:Math.round(pl.y),mobs,bh:boss?Math.max(0,Math.round(boss.hp)):-1,ch2:DG.chests.map(c=>[c.open?1:0,c.hidden?1:0,c.item||'',c.extra||'',c.pool?1:0]),rooms,t:Date.now()}}catch(e){return null}}
function resumeDungeon(d){if(!d||!d.f)return;enterDungeon(d.f,d.ch);let tries=0;const iv=setInterval(()=>{if(++tries>40){clearInterval(iv);return}if(scene!=='dungeon'||curFloor!==d.f||curCh!==d.ch||fading)return;clearInterval(iv);
  const B=slimes.find(m=>m.kind==='boss');slimes.length=0;for(const[k,x,y,hp,mx,ex,dm]of d.mobs){if(!MOBDEF[k])continue;const m=mob(k,0,0);m.x=x;m.y=y;m.max=mx;m.hp=m.ghost=hp;m.exp=ex;if(dm)m.dmg=dm;slimes.push(m)}
  if(B&&d.bh!==0){if(d.bh>0)B.hp=B.ghost=Math.min(B.max,d.bh);slimes.push(B)}else if(B&&d.bh===0){boss=null;DG.exitB.hidden=false;DG.exitB.obj={stairs:true,x:DG.exitB.x,y:DG.exitB.y,box:null,r:4};objs.push(DG.exitB.obj);lights.push({x:DG.exitB.x,y:DG.exitB.y-20,r:100,col:'#8ab8ff',f:0})}
  (d.ch2||[]).forEach((c,i)=>{const C=DG.chests[i];if(!C)return;C.open=!!c[0];C.hidden=!!c[1];if(c[4]){C.item=c[2]||null;C.extra=c[3]||null}if(!C.hidden&&!objs.includes(C.obj))objs.push(C.obj)});
  const px=pl.x,py=pl.y;for(const k of d.rooms||[]){const r=DG.R[k];if(!Array.isArray(r))continue;pl.x=(r[0]+r[2]/2)*TS;pl.y=(r[1]+r[3]/2)*TS;try{miniReveal(DG)}catch(e){}}
  pl.x=d.x||px;pl.y=d.y||py;placeParty();say('已回到上次離開的地下城位置（'+curCh+'-'+curFloor+'）')},100)}



/* --- 魔王防卡牆（v9.6）：魔王與召喚物可以被擊退，但擊退不會把牠們推到牆邊；萬一還是被逼到牆邊超過一下子，就瞬間回到魔王房中心 --- */
function mobGuard(dt){if(scene!=='dungeon')return;const B=boss&&boss.hp>0?boss:null;
  for(const s of slimes){if(s.hp<=0)continue;const isB=s.kind==='boss';if(!isB&&!s.summon)continue;
    if(isB&&s.homeX===undefined){s.homeX=s.x;s.homeY=s.y}
    {const m=isB?30:16;if(s.kx>0&&blocked(s.x+m,s.y,6,3)||s.kx<0&&blocked(s.x-m,s.y,6,3))s.kx=0;if(s.ky>0&&blocked(s.x,s.y+m*.75,6,3)||s.ky<0&&blocked(s.x,s.y-m*.75,6,3))s.ky=0}
    const hx=isB?s.homeX:(B&&B.homeX!==undefined?B.homeX:null),hy=isB?s.homeY:(B?B.homeY:null);if(hx==null)continue;
    const r=isB?22:12,inWall=blocked(s.x,s.y,6,3),near=inWall||blocked(s.x+r,s.y,6,3)||blocked(s.x-r,s.y,6,3)||blocked(s.x,s.y+r*.7,6,3)||blocked(s.x,s.y-r*.7,6,3);
    s.wallT=near?(s.wallT||0)+dt:0;
    if(inWall||s.wallT>(isB?.9:.6)){s.wallT=0;burst(s.x,s.y-10,['#d8c8ff','#ffffff'],12,80);
      let x=hx,y=hy;if(!isB){const a=Math.random()*Math.PI*2;x+=Math.cos(a)*40;y+=Math.sin(a)*26;if(blocked(x,y,6,3)){x=hx;y=hy}}
      s.x=x;s.y=y;s.kx=s.ky=0;s.vx=s.vy=0;s.hop=0;s._ox=x;s._oy=y;burst(x,y-10,['#d8c8ff','#ffffff'],14,90)}}}
/* --- 村莊新建築與 NPC（使用玩家提供的角色圖） --- */
const SMITHY={x:84,y:176},TAILOR={x:396,y:170},LIPOS={x:446,y:244};
const CN_SRC={li:ASSET.i5a191e842f,tailor:ASSET.i6c303d157c,smith:ASSET.if52881d8ed},CN_FACE={li:ASSET.i4c5408186b,tailor:ASSET.i948895160f,smith:ASSET.i40c5f13499};
const FORGE_IMG=(()=>{const c=cv(26,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#0c0806',1,6,24,18);Rr('#5a5464',2,7,22,16);Rr('#7a7484',2,7,22,3);Rr('#1a1010',6,11,14,9);Rr('#ff6a10',7,14,12,6);Rr('#ffd040',9,16,8,3);Rr('#fff4c0',11,17,4,1);Rr('#3a3438',0,4,26,3);Rr('#0c0806',10,0,6,5);Rr('#4a4450',11,1,4,4);return c})();
const SIGN_SMITH=(()=>{const c=cv(12,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#3a2414',5,6,2,18);Rr('#0c0806',0,0,12,10);Rr('#7a2a2a',1,1,10,8);Rr('#d8c8a0',3,3,6,1);Rr('#d8c8a0',5,2,2,6);Rr('#b8b8c0',2,4,3,2);return c})();
const SIGN_TAILOR=(()=>{const c=cv(12,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#3a2414',5,6,2,18);Rr('#0c0806',0,0,12,10);Rr('#8a2a4a',1,1,10,8);Rr('#f0e0c0',4,2,4,2);Rr('#f0e0c0',3,4,6,4);Rr('#ffd040',5,4,2,1);return c})();
const MANNEQ=(()=>{const c=cv(12,24),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#3a2414',5,16,2,7);Rr('#3a2414',3,22,6,2);Rr('#0c0806',3,1,6,4);Rr('#e8dcc0',4,2,4,2);Rr('#0c0806',2,5,8,12);Rr('#5a6ad0',3,6,6,10);Rr('#ffd040',3,10,6,1);Rr('#8a9af0',4,6,2,4);return c})();
const QBOARD=(()=>{const c=cv(20,26),g=c.getContext('2d'),Rr=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};Rr('#0c0806',2,4,3,22);Rr('#0c0806',15,4,3,22);Rr('#6a4a30',3,5,1,21);Rr('#6a4a30',16,5,1,21);Rr('#0c0806',0,1,20,15);Rr('#6a4a30',1,2,18,13);Rr('#8a2a3a',6,3,8,10);Rr('#ffd040',9,5,2,4);Rr('#ffd040',9,10,2,1);Rr('#e8d8b0',2,4,3,4);Rr('#e8d8b0',15,7,3,5);return c})();
const CNPCS=[{id:'li',name:'服務員 阿瓈',x:LIPOS.x,y:LIPOS.y,act:'li',line:'需要幫忙嗎？每日任務和登入獎勵都在我這裡喔！'},{id:'smith',name:'鐵匠 阿鋼',x:SMITHY.x+20,y:SMITHY.y+20,act:'smith',line:'要強化裝備還是打造詞條？交給我吧！'},{id:'tailor',name:'服飾店 阿繡',x:TAILOR.x+12,y:TAILOR.y+20,act:'tailor',line:'歡迎光臨～今天想換什麼樣的打扮呢？'}];
let CN_C={};const cnReady=Promise.all(Object.entries(CN_SRC).map(([k,src])=>loadImg(src).then(im=>{if(im)CN_C[k]=buildCustom(im,{cols:4,rows:4,order:'dlru',scale:1,foot:1})})));
cnReady.then(()=>{for(const n of CNPCS){if(n.x==null)continue;n.wx=RX(n.x)*F;n.wy=n.y*F;n.hx=n.wx;n.hy=n.wy;n.dir='down';n.walk=0;n.moving=false;n.t=2+Math.random()*3;n.obj={cnpc:n,x:n.wx,y:n.wy,box:null,r:10}}});
function updCN(dt){if(scene!=='village')return;for(const n of CNPCS){if(n.wx==null)continue;const dp=Math.hypot(pl.x-n.wx,pl.y-n.wy);if(dp<70){n.moving=false;const dx=pl.x-n.wx,dy=pl.y-n.wy;n.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');continue}
  if(n.still){n.moving=false;n.dir='down';continue}n.t-=dt;if(n.t<=0){if(n.tx==null){const a=Math.random()*7,r=8+Math.random()*22;n.tx=n.hx+Math.cos(a)*r;n.ty=n.hy+Math.sin(a)*r*.6}else{n.tx=null;n.dir='down'}n.t=n.tx==null?3+Math.random()*4:2}
  if(n.tx!=null){const dx=n.tx-n.wx,dy=n.ty-n.wy,d=Math.hypot(dx,dy);if(d<1.5){n.tx=null;n.moving=false;n.dir='down';n.t=3+Math.random()*3}else{const v=Math.min(d,28*dt);n.wx+=dx/d*v;n.wy+=dy/d*v;n.moving=true;n.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')}}else n.moving=false;
  n.walk=n.moving?n.walk+dt:0}}
function drawCN(n){const C=CN_C[n.id];if(!C)return;const X=Math.round(n.wx)-camX,Y=Math.round(n.wy)-camY;ctx.drawImage(SH.p,X-11,Y-4);drawCustom(C,X,Y,n.dir,n.moving,n.walk,0);drawExcl(n)}
function nearCN(){if(scene!=='village')return null;let best=null,bd=40;for(const n of CNPCS){if(n.wx==null)continue;const d=Math.hypot(pl.x-n.wx,pl.y-n.wy);if(d<bd){bd=d;best=n}}return best}

function openCN(n){if(n.id==='xmas'){openXmas();return}if(n.id==='li'){openLi();return}if(n.id==='smith'){openSmith();return}if(n.id==='tailor'){openTailor();return}}


/* --- 服務員 阿瓈：每日任務／7 天登入獎勵；祝福卷軸的資料與使用（卷軸在英雄祝福使用）；管理員另有大聲公分頁 --- */
STA.scr=STA.scr||{s:0,l:0};
const SCR={s:{n:'祝福卷軸（小）',exp:800},l:{n:'祝福卷軸（大）',exp:3000}};
function twDay(off=0){const d=new Date(Date.now()+8*3600e3+off*864e5);return d.toISOString().slice(0,10).replace(/-/g,'')}
const DTASK={kills:['擊殺魔物',l=>40+l*2,()=>STA.kills||0],boss:['擊倒魔王',l=>l<40?1:2,()=>STA.boss||0],hearts:['撿起愛心',()=>2,()=>STA.hearts||0],ults:['施放必殺技',()=>3,()=>STA.ults||0],
  bless:['繳交素材給英雄祝福',()=>5,()=>STA.blessN||0],chests:['打開寶箱',()=>2,()=>STA.chests||0],chat:['在聊天室和大家打招呼',()=>1,()=>STA.chat||0],gold:['賺取金幣',l=>3000+l*250,()=>STA.goldTotal||0],
  exp:['獲得經驗值',l=>Math.round(needBase(Math.min(l,MAX_LV-1))*.5),()=>STA.expGain||0],dg:['進入地城',()=>3,()=>STA.dgIn||0],mats:['撿起素材',()=>15,()=>STA.mats||0]};
const DT_N=10,DT_SCR=[2,5,8];/* 每天 10 項；第 3、6、9 項送小祝福卷軸，其餘送金幣（單項 = goldRw 的一半） */
function dailyInit(){const day=twDay();let D=STA.dly;if(D&&D.d===day){if(D.t.length<DT_N){const have=D.t.map(t=>t.k),pool=Object.keys(DTASK).filter(k=>!have.includes(k)&&(k!=='ults'||pl.lv>=60));while(D.t.length<DT_N&&pool.length){const k=pool.shift(),i=D.t.length;D.t.push({k,n:DTASK[k][1](pl.lv),b:DTASK[k][2](),done:0,rw:DT_SCR.includes(i)?'s':'g'})}}return D}let h=0;for(const ch of day)h=(h*31+ch.charCodeAt(0))%9973;
  const pool=Object.keys(DTASK).filter(k=>k!=='ults'||pl.lv>=60);const pick=[];while(pick.length<Math.min(DT_N,pool.length)){h=(h*1103+12345)%9973;const k=pool[h%pool.length];if(!pick.includes(k))pick.push(k)}
  const old=STA.dly||{};STA.dly={d:day,t:pick.map((k,i)=>({k,n:DTASK[k][1](pl.lv),b:DTASK[k][2](),done:0,rw:DT_SCR.includes(i)?'s':'g'})),all:0,streak:old.streak||0,last:old.last||'',got:old.last===day};return STA.dly}
function taskProg(t){return Math.min(t.n,DTASK[t.k][2]()-t.b)}
const goldRw=()=>Math.round((1000+pl.lv*150)/100)*100,taskGold=()=>Math.round(goldRw()/200)*100;
const LOGIN7=[['g',1000],['s',1],['g',3000],['s',2],['g',5000],['l',1],['g',10000,'l',1]];
function giveRw(type,n){STA.scr=STA.scr||{s:0,l:0};if(type==='g'){const g=n;pl.gold+=g;return `${g.toLocaleString()} G`}STA.scr[type]=(STA.scr[type]||0)+n;return `${SCR[type].n} ×${n}`}
let liMsg='';
function rLiDaily(){const D=dailyInit();const all=D.t.every(t=>t.done);
  return `<div class="libox"><div class="lihd"><img src="${CN_FACE.li}" alt=""><div><b>阿瓈</b><p>「今天的 ${D.t.length} 項任務在這裡！全部完成還有額外驚喜喔～」</p></div></div>`+
  '<div class="litkg">'+D.t.map((t,i)=>{const p=taskProg(t),ok=p>=t.n,rw=t.rw==='s'?'祝福卷軸（小）':taskGold().toLocaleString()+' G';return `<div class="litk${t.done?' got':ok?' ok':''}"><span class="lin">${['🌸','🍀','⭐','🍄','🔥','💎','🌙','🎯','🪙','🌈','🧭'][i]||'✨'}</span><div class="lit"><b>${DTASK[t.k][0]} ${t.n.toLocaleString()}</b><i><em style="width:${(p/t.n*100).toFixed(0)}%"></em></i><small>${p.toLocaleString()} / ${t.n.toLocaleString()}・${rw.replace('祝福卷軸（小）','小卷軸')}</small></div><button data-act="litask" data-v="${i}" ${ok&&!t.done?'':'disabled'}>${t.done?'已領取':ok?'領取':'進行中'}</button></div>`}).join('')+'</div>'+
  `<div class="litk bonus${D.all?' got':all?' ok':''}"><span class="lin">🎁</span><div class="lit"><b>全部完成獎勵</b><small>祝福卷軸（大）×1</small></div><button data-act="liall" ${all&&!D.all?'':'disabled'}>${D.all?'已領取':all?'領取':'未完成'}</button></div>${liMsg?`<p class="limsg">${liMsg}</p>`:''}</div>`}
function rLiLogin(){const D=dailyInit(),today=twDay(),canGet=D.last!==today,next=canGet?(D.last===twDay(-1)?D.streak%7+1:1):(D.streak-1)%7+1;
  return `<div class="libox"><p class="lih2">連續登入第 <b>${canGet?next:D.streak}</b> 天${canGet?'，今天的獎勵還沒領喔！':'，明天再來領下一份～'}</p><div class="lidays">`+
  LOGIN7.map((r,i)=>{const day=i+1,txt=r.length>2?`${Math.round(r[1]*(1+pl.lv/25)).toLocaleString()} G＋大卷軸`:r[0]==='g'?`${Math.round(r[1]*(1+pl.lv/25)).toLocaleString()} G`:`${SCR[r[0]].n.replace('祝福卷軸','卷軸')}×${r[1]}`;
    const st=canGet?(day<next?'got':day===next?'now':''):(day<=((D.streak-1)%7+1)?'got':'');return `<div class="lid ${st}"><b>第 ${day} 天</b><span>${r[0]==='g'?'💰':'📜'}</span><small>${txt}</small></div>`}).join('')+
  `</div><div class="svrow"><button data-act="lilogin" ${canGet?'':'disabled'}>${canGet?'領取今天的登入獎勵':'今天已領取'}</button></div>${liMsg?`<p class="limsg">${liMsg}</p>`:''}</div>`}
function rLiScroll(){STA.scr=STA.scr||{s:0,l:0};return `<div class="libox"><p class="lih2">祝福卷軸可以直接轉換成「英雄祝福」經驗，每升一級依序提升力量、體力、智力、敏捷。</p><div class="liscr">`+
  ['s','l'].map(k=>`<div class="lisc"><span>📜</span><b>${SCR[k].n}</b><small>祝福經驗 +${SCR[k].exp.toLocaleString()}</small><em>持有 ${STA.scr[k]||0}</em><button data-act="liuse" data-v="${k}" ${(STA.scr[k]||0)>0?'':'disabled'}>使用 1 張</button><button data-act="liuseall" data-v="${k}" ${(STA.scr[k]||0)>1?'':'disabled'}>全部使用</button></div>`).join('')+`</div>${liMsg?`<p class="limsg">${liMsg}</p>`:''}</div>`}
function useScroll(k,n){STA.scr=STA.scr||{s:0,l:0};n=Math.min(n,STA.scr[k]||0);if(n<=0)return;STA.scr[k]-=n;const B=pl.bless,lv0=B.lv;B.exp+=SCR[k].exp*n;const ups=[];while(B.exp>=blessNeed(B.lv)){B.exp-=blessNeed(B.lv);ups.push(BLESS_ORDER[B.lv%4]);B.lv++}recalc(false);
  liMsg=`使用 ${SCR[k].n} ×${n}，祝福經驗 +${(SCR[k].exp*n).toLocaleString()}`+(ups.length?`，祝福等級 ${lv0} → ${B.lv}`:'');sfx(ups.length?'level':'ui');if(ups.length)fxPillar(pl.x,pl.y,'#ffd060',1.2)}
function openLi(){if(!cleared[10]&&!isAdmin()){say('阿瓈：「等你打倒第一章的大魔王，我再來幫你安排每日任務和登入獎勵喔！」');return}liMsg='';const M=MENUS.li;M.tabs=isAdmin()?['每日任務','登入獎勵','大聲公','世界王']:['每日任務','登入獎勵'];M.r=isAdmin()?[rLiDaily,rLiLogin,rMega,rWbAdmin]:[rLiDaily,rLiLogin];const D=dailyInit();openMenu('li',D.last!==twDay()?1:0)}
MENUS.li={title:'服務員 阿瓈',tabs:['每日任務'],r:[rLiDaily]};
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||(menuOpen!=='li'&&!(menuOpen==='bless'&&/^liuse/.test(b.dataset.act))))return;const a=b.dataset.act,v=b.dataset.v,D=dailyInit();
  if(a==='litask'){const t=D.t[+v];if(t&&!t.done&&taskProg(t)>=t.n){t.done=1;liMsg='獲得 '+(t.rw==='s'?giveRw('s',1):giveRw('g',taskGold()));sfx('level')}}
  else if(a==='liall'){if(!D.all&&D.t.every(t=>t.done)){D.all=1;liMsg='獲得 '+giveRw('l',1);sfx('level')}}
  else if(a==='lilogin'){const today=twDay();if(D.last!==today){D.streak=D.last===twDay(-1)?D.streak+1:1;D.last=today;const r=LOGIN7[(D.streak-1)%7];let t=[giveRw(r[0],r[0]==='g'?Math.round(r[1]*(1+pl.lv/25)):r[1])];if(r.length>2)t.push(giveRw(r[2],r[3]));liMsg='第 '+D.streak+' 天登入獎勵：'+t.join('、');sfx('level');burst(pl.x,pl.y-20,['#ffd040','#ff8ab0','#7ad0ff'],24,90)}}
  else if(a==='liuse')useScroll(v,1);else if(a==='liuseall')useScroll(v,STA.scr[v]||0);else return;cloudSave();renderMenu()});


/* --- 鐵匠 阿鋼：裝備強化（+1～+5）與詞條 --- */
STA.enh=STA.enh||{};
function enhE(id){try{return STA.enh&&STA.enh[id]||null}catch(e){return null}}function enhLv(id){const e=enhE(id);return e&&e.lv||0}function enhAf(id){const e=enhE(id);return e&&e.af||null}function enhAf2(id){const e=enhE(id);return e&&e.af2&&isMax(id)?e.af2:null}/* 第二詞條：+5 且 5 星（MAX）才有 */
function isMax(id){return enhLv(id)>=5&&eqSt(id)>=5}
function afTxt(id,sep){const a=enhAf(id),b=enhAf2(id);return[a,b].filter(Boolean).map(k=>'✦ '+AFX[k]).join(sep||'　')}
/* 裝備星數：用重複取得的同件裝備升星（1/2/3/4/5 件），每星能力 +8% */
const EQ_STAR_NEED=[1,2,3,4,5];function eqSt(id){return STA.eqst&&STA.eqst[id]||0}
/* 重複取得的裝備是獨立的一件（編號「原本id#數字」），可以分別裝備、強化、升星；ITEMS 用不可列舉的別名指到同一筆資料 */
const baseId=id=>String(id).split('#')[0];
function itemAlias(id){if(!id||ITEMS[id])return;const b=baseId(id);if(b!==id&&ITEMS[b])Object.defineProperty(ITEMS,id,{value:ITEMS[b],enumerable:false,configurable:true})}
function newCopy(b){const own=new Set(allMyItems());let id;do{STA.eqn=(STA.eqn||1)+1;id=b+'#'+STA.eqn}while(own.has(id)||pl.bag.includes(id));itemAlias(id);return id}
function eqMigrate(){for(const e of aeqArr())for(const k in e)itemAlias(e[k]);const D=STA.eqdup||{};for(const b in D)for(let i=0;i<D[b];i++)if(ITEMS[b])pl.bag.push(newCopy(b));delete STA.eqdup}
const eqUsedBy=id=>Object.values(pl.eq).includes(id)?'主角':allyUsing(id)>=0?((ALLY_DEF[pl.party[allyUsing(id)]]||{}).name||'隊友'):'';
function itemStat(id,k){const it=ITEMS[id];if(!it||!it[k])return 0;return Math.round(it[k]*(1+.15*enhLv(id))*(1+.08*eqSt(id)))}
const AFX={gold:'金幣獲取量 +50%',dbl:'一般攻擊變成兩連發',chain:'一般攻擊附帶連鎖閃電，額外電擊 2 名敵人',dodge:'10% 機率閃避攻擊',exp:'經驗值獲取量 +30%',leech:'造成傷害時吸血 5%',crit:'暴擊率 +15%（暴擊傷害 ×2）',cdr:'技能與必殺冷卻 -20%',
  ultmp:'必殺技耗魔 -30%',spd:'移動速度 +12%',tough:'受到的傷害 -10%',killheal:'擊殺魔物回復 3% 生命',mat:'素材掉落率 +30%',mpreg:'魔力自然回復 ×2',team:'隊友造成的傷害 +15%',
  /* v15.2 新詞條 */aspd:'攻擊速度 +25%（一般攻擊更快）',split:'分裂攻擊：一般攻擊額外射出 2 發扇形子彈（各 50% 傷害）',pierce:'一般攻擊穿透：子彈可以再穿過 1 名敵人',bossdmg:'對魔王的傷害 +20%'};
function AF(k){let n=0;for(const id of Object.values(pl.eq))if(id){if(enhAf(id)===k)n++;if(enhAf2(id)===k)n++}return n}
const ENH_REQ=[null,{mats:Object.values(BOSSMAT).slice(0,9),g:1e4,nm:'第一章魔王素材（1～9 層）'},{mats:Object.values(BOSSMAT2).slice(0,9),g:2e4,nm:'第二章魔王素材（1～9 層）'},{mats:Object.values(BOSSMAT3).slice(0,9),g:3e4,nm:'第三章魔王素材（1～9 層）'},{mats:Object.values(BOSSMAT4).slice(0,9),g:4e4,nm:'第四章魔王素材（1～9 層）'},{mats:[BOSSMAT[10],BOSSMAT2[10],BOSSMAT3[10],BOSSMAT4[10]],g:5e4,nm:'四大魔王素材（任一章第 10 層）'}];
const AFX_COST=1e4,ENH_COL=['','#ffffff','#5cff7a','#4aa8ff','#c060ff','#ffc840'];
function reqMat(req){let best=null,bc=0;for(const m of req.mats){const c=pl.mats[m]||0;if(c>bc){bc=c;best=m}}return[best,bc]}
function itemTag(id,short){const it=ITEMS[id];if(!it)return '';const cp=String(id).includes('#')?`<small class="cpy">#${String(id).split('#')[1]}</small>`:'';const lv=enhLv(id);const st=eqSt(id);if(lv>=5&&st>=5)return `<span class="itg emax">${itemIco(id)}<b>${it.name} <em>MAX</em>${cp}</b></span>`;return `<span class="itg e${lv}">${itemIco(id)}<b>${it.name}${lv?` <em>+${lv}</em>`:''}${st?` <i class="eqs">${'★'.repeat(st)}</i>`:''}${cp}</b></span>`}
function allMyItems(){const S=new Set(pl.bag);for(const id of Object.values(pl.eq))if(id)S.add(id);if(typeof allyEqAll==='function')for(const id of allyEqAll())S.add(id);return[...S].filter(id=>ITEMS[id])}
let smSel=null,smMsg='';
let smMat=[];
function rSmith(){const L=allMyItems().sort((a,b)=>enhLv(b)-enhLv(a)||itemVal(b)-itemVal(a));if(!smSel||!L.includes(smSel))smSel=L[0]||null;
  const list=`<div class="smlist">`+(L.length?L.map(id=>`<button class="smi${id===smSel?' on':''}" data-act="smsel" data-v="${id}">${itemTag(id)}<span class="smtg">${enhAf(id)?'<i>詞</i>':''}${enhAf2(id)?'<i>詞</i>':''}${Object.values(pl.eq).includes(id)?'<u>裝備中</u>':allyUsing(id)>=0?`<u class="al">${ALLY_DEF[pl.party[allyUsing(id)]]?.name||'隊友'}</u>`:''}</span></button>`).join(''):'<p class="hint2">還沒有任何裝備</p>')+`</div>`;
  if(!smSel)return `<div class="smwrap">${list}<div class="smd"><p class="lead">把裝備交給我，我能讓它變得更強！</p></div></div>`;
  const it=ITEMS[smSel],lv=enhLv(smSel),nx=lv+1,req=ENH_REQ[nx],stats=['atk','def','str','vit','int','agi','mp'].filter(k=>it[k]).map(k=>{const cur=itemStat(smSel,k),nv=Math.round(it[k]*(1+.15*nx)*(1+.08*eqSt(smSel)));return `<span>${STN2[k]||k} ${cur}${nx<=5?` → <b>${nv}</b>`:''}</span>`}).join('');
  let enh='';if(nx>5)enh='<p class="smok">已強化到最高 +5！</p>';else{const[m,c]=reqMat(req),okM=c>0,okG=pl.gold>=req.g;enh=`<div class="smreq"><div class="${okM?'ok':'no'}">📦 ${req.nm}<small>${okM?`將使用：${matN(m)}（持有 ${c}）`:'持有 0'}</small></div><div class="${okG?'ok':'no'}">💰 ${req.g.toLocaleString()} G<small>持有 ${pl.gold.toLocaleString()} G</small></div></div><button class="smbtn" data-act="smenh" ${okM&&okG?'':'disabled'}>強化到 +${nx}</button>`}
  const af=enhAf(smSel);
  return `<div class="smwrap">${list}<div class="smd"><div class="smh">${itemTag(smSel)}<small>${{weapon:'武器',armor:'防具',acc:'飾品'}[it.slot]}</small></div><div class="smst">${stats}</div>${enh}
    ${(()=>{const st=eqSt(smSel),need=EQ_STAR_NEED[st],C=L.filter(x=>x!==smSel&&baseId(x)===baseId(smSel));smMat=smMat.filter(x=>C.includes(x));return `<div class="smaf smstar"><b>升星 <span class="eqs">${'★'.repeat(st)}${'☆'.repeat(5-st)}</span></b><p>${st>=5?'已經 5 星，能力 +40%！':`目前能力 +${st*8}%，升星後 +${(st+1)*8}%`}</p>${st<5?`<small>選 ${need} 件相同的裝備當材料（材料會消失，強化與星數不會轉移）：</small><div class="smmats">${C.length?C.map(x=>{const u=eqUsedBy(x),on=smMat.includes(x);return `<button class="smm${on?' on':''}" data-act="smmat" data-v="${x}" ${u?'disabled':''}>${itemTag(x)}${u?`<u>${u}使用中</u>`:on?'<em>✔ 材料</em>':''}</button>`}).join(''):'<small>還沒有第二件，打倒魔王再拿到同一件就能升星</small>'}</div><button class="smbtn sub" data-act="smstar" ${smMat.length===need?'':'disabled'}>升到 ${st+1} 星（已選 ${smMat.length} / ${need}）</button>`:''}</div>`})()}
    <div class="smaf"><b>詞條</b><p>${af?`✦ ${AFX[af]}`:'尚未打造詞條'}</p><small>重新打造會覆蓋原本的詞條。詞條只在主角裝備時生效。</small><button class="smbtn sub" data-act="smafx" ${pl.gold>=AFX_COST?'':'disabled'}>${af?'重新打造':'打造詞條'}（${AFX_COST.toLocaleString()} G）</button></div>
     ${(()=>{const mx=isMax(smSel),a2=enhAf2(smSel);return `<div class="smaf smaf2${mx?'':' off'}"><b>第二詞條 <span class="mxTag">MAX 限定</span></b><p>${!mx?'裝備強化到 +5 並升到 5 星（MAX）後解鎖':a2?`✦ ${AFX[a2]}`:'尚未打造第二詞條'}</p><small>${mx?'第二詞條不會和第一個詞條重複，兩個詞條同時生效。':'MAX 裝備可以多擁有一個詞條。'}</small>${mx?`<button class="smbtn sub" data-act="smafx2" ${pl.gold>=AFX_COST*2&&af?'':'disabled'}>${a2?'重新打造':'打造第二詞條'}（${(AFX_COST*2).toLocaleString()} G）</button>${af?'':'<small>要先打造第一個詞條</small>'}`:''}</div>`})()}
    ${smMsg?`<p class="smmsg">${smMsg}</p>`:''}</div></div>`}
const STN2={atk:'攻擊',def:'防禦',str:'力量',vit:'體力',int:'智力',agi:'敏捷',mp:'魔力'};
MENUS.smith={title:'鐵匠鋪',tabs:['強化與詞條'],r:[rSmith]};
function openSmith(){smMsg='';openMenu('smith')}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='smith')return;const a=b.dataset.act;
  if(a==='smsel'){smSel=b.dataset.v;smMsg='';smMat=[]}
  else if(a==='smmat'){const v=b.dataset.v;smMat.includes(v)?smMat.splice(smMat.indexOf(v),1):smMat.push(v);const need=EQ_STAR_NEED[eqSt(smSel)]||0;if(smMat.length>need)smMat.shift()}
  else if(a==='smstar'){const st=eqSt(smSel),need=EQ_STAR_NEED[st];if(st>=5||smMat.length!==need||smMat.some(x=>eqUsedBy(x)||baseId(x)!==baseId(smSel)||x===smSel))return;for(const x of smMat){const i=pl.bag.indexOf(x);if(i>=0)pl.bag.splice(i,1);if(STA.enh)delete STA.enh[x];if(STA.eqst)delete STA.eqst[x]}smMat=[];(STA.eqst=STA.eqst||{})[smSel]=st+1;recalc(false);if(typeof syncParty==='function')syncParty();smMsg=`★ ${ITEMS[smSel].name} 升到 ${st+1} 星！能力 +${(st+1)*8}%`;sfx('level');burst(pl.x,pl.y-20,['#ffd040','#ffffff'],30,110);fxPillar(pl.x,pl.y,'#ffd040',1.2)}
  else if(a==='smenh'){const lv=enhLv(smSel),nx=lv+1,req=ENH_REQ[nx];if(!req)return;const[m,c]=reqMat(req);if(c<=0||pl.gold<req.g)return;pl.gold-=req.g;pl.mats[m]--;if(!pl.mats[m])delete pl.mats[m];(STA.enh=STA.enh||{})[smSel]=Object.assign(STA.enh[smSel]||{},{lv:nx});STA.enhN=(STA.enhN||0)+1;recalc(false);if(typeof syncParty==='function')syncParty();smMsg=`✦ ${ITEMS[smSel].name} 強化成功！現在是 +${nx}`;sfx('level');burst(pl.x,pl.y-20,[ENH_COL[nx],'#ffffff'],30,110);fxPillar(pl.x,pl.y,ENH_COL[nx],1.2)}
  else if(a==='smafx'){if(pl.gold<AFX_COST)return;pl.gold-=AFX_COST;const cur=enhAf(smSel),keys=Object.keys(AFX).filter(k=>k!==cur&&k!==enhAf2(smSel)),k=keys[Math.random()*keys.length|0];(STA.enh=STA.enh||{})[smSel]=Object.assign(STA.enh[smSel]||{lv:0},{af:k});STA.afxN=(STA.afxN||0)+1;recalc(false);smMsg=`✦ 打造出詞條：${AFX[k]}`;sfx('level')}
  else if(a==='smafx2'){if(!smSel||!isMax(smSel)||!enhAf(smSel)||pl.gold<AFX_COST*2)return;pl.gold-=AFX_COST*2;const a1=enhAf(smSel),cur=enhAf2(smSel),keys=Object.keys(AFX).filter(k=>k!==a1&&k!==cur),k=keys[Math.random()*keys.length|0];STA.enh[smSel].af2=k;STA.afxN=(STA.afxN||0)+1;recalc(false);smMsg=`✦✦ 打造出第二詞條：${AFX[k]}`;sfx('level');burst(pl.x,pl.y-20,['#ff70d0','#70d0ff','#ffe070','#ffffff'],30,110)}
  else return;cloudSave();renderMenu()});
/* 連鎖閃電與雙擊 */
function chainLightning(src){let from=src;const hit=new Set([src]);for(let n=0;n<2;n++){let best=null,bd=110;for(const s of slimes){if(s.hp<=0||hit.has(s))continue;const d=Math.hypot(s.x-from.x,s.y-from.y);if(d<bd){bd=d;best=s}}if(!best)break;hit.add(best);
  FX.push({k:'bolt',x:from.x,y:from.y-14,x2:best.x,y2:best.y-14,dur:.28,t:0,col:'#9ad8ff'});hitSlime(best,.5,from.x,from.y,'#9ad8ff');from=best}}


/* --- 服飾店 阿繡：紙娃娃（帽子／上衣／褲子 各 30 種） --- */
const WPAL=[['紅','#4a0c18','#b02838','#f06a78'],['藍','#0c2452','#2a5ab0','#78b0f4'],['綠','#0e3a1a','#2a8a3a','#82dc82'],['黃','#5a3c06','#d0a020','#ffe680'],['紫','#341050','#7a3ab0','#cc98f4'],['黑','#101014','#2e2e36','#62626e'],
  ['白','#7a7a84','#cfd0d8','#ffffff'],['粉','#7a2848','#e070a0','#ffc4dc'],['橘','#5e2406','#d06020','#ffa868'],['青','#08403f','#20a0a0','#88f0e8'],['棕','#34200e','#7a5030','#bc9068'],['卡其','#4e4628','#a09060','#dccc9c']];
const W_ACC=['#ffffff','#ffe070','#1a1a22','#ff6a8a','#7ae0ff','#c8ff70'];
const WPAT=[['素色',()=>0],['橫條紋',(x,y)=>(y>>1)%2],['直條紋',(x,y)=>(x>>1)%2],['格紋',(x,y)=>((x>>1)+(y>>1))%2],['圓點',(x,y)=>(x%4===1&&y%4===1)||(x%4===3&&y%4===3)?1:0],
  ['星星',(x,y)=>{const a=x%7,b=y%7;return(a===3&&b>=2&&b<=4)||(b===3&&a>=2&&a<=4)?1:0}],['漸層',(x,y)=>-1],['雙色',(x,y,c)=>x<c?1:0],['迷彩',(x,y)=>{const h=Math.sin((x>>1)*12.99+(y>>1)*78.23)*43758.5;return h-Math.floor(h)>.62?1:0}],['菱格',(x,y)=>((x+y)%6===0||(x-y+60)%6===0)?1:0]];
const HATS=[['棒球帽'],['毛線帽'],['巫師帽'],['王冠'],['草帽'],['高禮帽'],['頭巾'],['貝雷帽'],['貓耳髮箍'],['廚師帽'],['兔耳髮箍'],['維京角盔'],['花冠'],['聖誕帽'],['天使光環']];
const HATPAL=[[0,1],[7,9],[4,5],[3,6],[11,3],[5,0],[0,1],[0,4],[5,7],[6,6],[6,7],[10,5],[7,3],[0,2],[3,6]];
const WDR={h:[],t:[],p:[]};
HATS.forEach(([n],i)=>HATPAL[i].forEach((pi,v)=>{let P=WPAL[pi];if(i===9&&v)P=WPAL[7];if(i===14&&v)P=['銀','#8a8a90','#d8dce8','#ffffff'];WDR.h.push({k:i,n:(i===14&&!v?'金':P[0])+'色'+n,P,a:W_ACC[(i+v*3)%W_ACC.length]})}));
for(let i=0;i<30;i++){const pt=Math.floor(i/3),P=WPAL[(i*5+pt)%12],a=W_ACC[(i*7+1)%W_ACC.length];WDR.t.push({k:pt,n:P[0]+'色'+WPAT[pt][0]+'上衣',P,a})}
for(let i=0;i<30;i++){const pt=Math.floor(i/3),P=WPAL[(i*7+pt*3+2)%12],a=W_ACC[(i*5+2)%W_ACC.length];WDR.p.push({k:pt,n:P[0]+'色'+WPAT[pt][0]+'褲',P,a})}
const WPRICE=5000,HPAD=18;
const wHx=h=>parseInt(h.slice(1),16),wRgb=h=>[wHx(h)>>16&255,wHx(h)>>8&255,wHx(h)&255];
function wLerp(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function wRecolor(g,w,h,oy,dir,top,pan){if(!top&&!pan)return;const D=g.getImageData(0,oy,w,h),d=D.data,cx=w/2;
  const mk=it=>it&&{d:wRgb(it.P[1]),m:wRgb(it.P[2]),l:wRgb(it.P[3]),a:wRgb(it.a),f:WPAT[it.k][1]};const T=mk(top),Pn=mk(pan);
  for(let y=17;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,r=d[i],gg=d[i+1],b=d[i+2];if(d[i+3]<100)continue;const L=r*.3+gg*.59+b*.11;let shirt=false;if(!(b>=r-3&&L>26&&L<160)){const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);if(dir==='down'&&T&&y>=20&&y<=31&&x>=8&&x<=20&&(mx-mn)/(mx+1)<.42&&L>60)shirt=true;else continue}
    const S=shirt?T:y<35?T:Pn;if(!S)continue;let t=shirt?Math.max(0,Math.min(1,(L-40)/150)):Math.max(0,Math.min(1,(L-34)/80)),c=t<.5?wLerp(S.d,S.m,t*2):wLerp(S.m,S.l,(t-.5)*2);const pv=S.f(x,y,cx);
    if(pv===-1)c=wLerp(c,wLerp(S.a,c,.4),Math.max(0,Math.min(1,(y-17)/(y<35?18:10)))*.75);else if(pv)c=wLerp(c,S.a,t<.25?.45:.8);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}
  g.putImageData(D,0,oy)}
function hatRects(k,c,T,f,dir){const R=[],r=(x,y,w,h,col)=>R.push([x,y,w,h,col]),tri=(x,y,hh,flip,col)=>{for(let j=0;j<hh;j++)r(flip?x-j:x,y+j,j+1,1,col)};let noOut=0;
  switch(k){
  case 0:r(c-9,T-1,18,3,'m');r(c-10,T+2,20,4,'m');r(c-6,T,6,1,'l');r(c-1,T-2,2,1,'a');if(dir==='down')r(c-10,T+6,20,2,'a');else if(dir!=='up')r(f>0?c+5:c-15,T+5,10,2,'a');break;
  case 1:r(c-8,T-3,16,3,'m');r(c-10,T,20,5,'m');r(c-11,T+5,22,3,'a');r(c-6,T,1,4,'l');r(c,T-2,1,6,'l');r(c+5,T,1,4,'l');r(c-2,T-7,4,4,'l');break;
  case 2:r(c-14,T+4,28,2,'m');r(c-8,T,16,4,'m');r(c-6,T-4,12,4,'m');r(c-4,T-8,8,4,'m');r(c-2,T-12,5,4,'m');r(c+(f||1),T-15,3,3,'m');r(c-8,T+2,16,2,'a');r(c-1,T-5,2,2,'a');r(c-5,T-3,1,5,'l');break;
  case 3:r(c-8,T,16,4,'m');r(c-8,T-3,3,3,'m');r(c-2,T-4,4,4,'m');r(c+5,T-3,3,3,'m');r(c-7,T,14,1,'l');r(c-1,T+1,2,2,'a');if(dir!=='up'){r(c-6,T+1,2,2,'a');r(c+4,T+1,2,2,'a')}break;
  case 4:r(c-16,T+4,32,3,'m');r(c-8,T-3,16,7,'m');r(c-8,T+2,16,2,'a');r(c-6,T-2,8,1,'l');r(c-16,T+6,32,1,'d');break;
  case 5:r(c-7,T-10,14,12,'m');r(c-7,T-1,14,3,'a');r(c-11,T+2,22,2,'m');r(c-5,T-9,2,8,'l');break;
  case 6:r(c-9,T-1,18,2,'m');r(c-11,T+1,22,5,'m');for(const[a,b]of[[-7,2],[-2,4],[4,2],[8,4],[-9,4],[1,1]])r(c+a,T+b,1,1,'l');if(dir==='up')r(c-2,T+6,4,4,'a');else if(dir!=='down')r(f>0?c-14:c+10,T+2,4,5,'a');break;
  case 7:r(c-10,T-2,20,3,'m');r(c-12+(f>0?1:0),T+1,23,3,'m');r(c-1,T-4,2,2,'d');r(c-8,T-1,8,1,'l');break;
  case 8:r(c-11,T+3,22,1,'d');tri(c-9,T-4,6,0,'m');tri(c+8,T-4,6,1,'m');tri(c-8,T-2,3,0,'a');tri(c+7,T-2,3,1,'a');break;
  case 9:r(c-9,T-3,18,6,'m');r(c-10,T-9,7,7,'m');r(c-4,T-11,8,8,'m');r(c+3,T-9,7,7,'m');r(c-7,T-8,3,2,'l');r(c-2,T-10,4,2,'l');r(c-9,T+2,18,1,'d');break;
  case 10:r(c-11,T+2,22,2,'m');r(c-7,T-12,4,14,'m');r(c+3,T-12,4,14,'m');r(c-6,T-10,2,10,'a');r(c+4,T-10,2,10,'a');break;
  case 11:r(c-10,T-2,20,8,'m');r(c-11,T+5,22,2,'a');r(c-7,T-1,5,1,'l');r(c-15,T-1,4,4,'l');r(c-16,T-5,2,4,'l');r(c+11,T-1,4,4,'l');r(c+14,T-5,2,4,'l');if(dir==='down')r(c-1,T+7,2,3,'a');break;
  case 12:r(c-11,T+3,22,2,'d');for(const k2 of[-9,-4,1,6])if(dir!=='up'||k2%2){r(c+k2,T+1,4,3,'m');r(c+k2+1,T+2,2,1,'a')}break;
  case 13:r(c-9,T-1,18,4,'m');r(c-7,T-4,14,3,'m');r(c-4,T-6,9,2,'m');r(c+1,T-8,7,2,'m');r(c+6,T-7,3,3,'m');r(c-11,T+3,22,3,'a');r(c+7,T-6,4,4,'a');break;
  case 14:noOut=1;r(c-7,T-7,14,1,'l');r(c-9,T-6,2,1,'l');r(c+7,T-6,2,1,'l');r(c-7,T-5,14,1,'m');break}
  return[R,noOut]}
function wDrawHat(g,it,c,T,f,dir){const[R,no]=hatRects(it.k,Math.round(c),T,f,dir);const P={d:it.P[1],m:it.P[2],l:it.P[3],a:it.a};
  if(!no){g.fillStyle='#1a1210';for(const[x,y,w,h]of R)g.fillRect(x-1,y-1,w+2,h+2)}else{g.save();g.shadowColor=P.l;g.shadowBlur=4}
  for(const[x,y,w,h,col]of R){g.fillStyle=P[col];g.fillRect(x,y,w,h)}if(no)g.restore()}
function wHead(cvs,oy){const g=cvs.getContext('2d'),w=cvs.width,D=g.getImageData(0,oy,w,Math.min(14,cvs.height-oy)).data;let top=null,mn=w,mx=0;
  for(let y=0;y<14;y++)for(let x=0;x<w;x++)if(D[(y*w+x)*4+3]>100){if(top===null)top=y;if(y>=top&&y<=top+8){mn=Math.min(mn,x);mx=Math.max(mx,x)}}return{top:top||0,c:(mn+mx)/2}}
const OUTC=new Map();
function myOutfit(){const W=STA.wd||{};return[W.h??-1,W.t??-1,W.p??-1].join('.')}
function wParts(code){const[hi,ti,pi]=String(code).split('.').map(Number);return[WDR.h[hi],WDR.t[ti],WDR.p[pi]]}
function wMk(src,dir,H,Tp,Pn){const c=cv(src.width,src.height+HPAD),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(src,0,HPAD);wRecolor(g,src.width,src.height,HPAD,dir,Tp,Pn);if(H){const hi2=wHead(c,HPAD);wDrawHat(g,H,hi2.c,HPAD+hi2.top,dir==='left'?-1:dir==='right'?1:0,dir)}return c}
const W_FR=new Map();
function outfitFrame(code,dir){const key=code+'|'+dir;if(W_FR.has(key))return W_FR.get(key);if(!DEFAULT_HERO)return null;const src=DEFAULT_HERO.dirs[dir][0];let c;if(!code||code==='-1.-1.-1'){c=cv(src.width,src.height+HPAD);c.getContext('2d').drawImage(src,0,HPAD)}else if(OUTC.has(code))c=OUTC.get(code).dirs[dir][0];else{const[H,Tp,Pn]=wParts(code);c=wMk(src,dir,H,Tp,Pn)}if(W_FR.size>600)W_FR.clear();W_FR.set(key,c);return c}
function outfitC(code){if(!DEFAULT_HERO||!code||code==='-1.-1.-1')return DEFAULT_HERO;if(OUTC.has(code))return OUTC.get(code);const[hi,ti,pi]=code.split('.').map(Number),H=WDR.h[hi],Tp=WDR.t[ti],Pn=WDR.p[pi];
  const B=DEFAULT_HERO,mk=(src,dir)=>wMk(src,dir,H,Tp,Pn);
  const dirs={};for(const d of['down','left','right','up'])dirs[d]=B.dirs[d].map(fr=>mk(fr,d));
  const C=Object.assign({},B,{dirs});if(B.atk){C.atk=mk(B.atk,'right')}if(OUTC.size>48)OUTC.delete(OUTC.keys().next().value);OUTC.set(code,C);return C}
function applyOutfit(){if(!DEFAULT_HERO)return;if(!pl.custom||pl.custom===DEFAULT_HERO||pl.custom.isOutfit){const C=outfitC(myOutfit());if(C!==DEFAULT_HERO)C.isOutfit=1;pl.custom=C}}
heroReady.then(()=>setTimeout(applyOutfit,50));
/* 商店 UI */
const W_PV=new Map();let wdTry=null,wdMsg='';const WK=['h','t','p'],WKN=['帽子','上衣','褲子'];
const W_THUMB=new Map();
function wThumb(k,i){const key=k+i;if(W_THUMB.has(key))return W_THUMB.get(key);const code=k==='h'?i+'.-1.-1':k==='t'?'-1.'+i+'.-1':'-1.-1.'+i,im=outfitFrame(code,k==='t'?'up':'down');if(!im)return '';[y0,y1]=k==='h'?[0,36]:k==='t'?[34,56]:[50,64],c=cv(im.width*2,(y1-y0)*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,y0,im.width,y1-y0,0,0,c.width,c.height);const u=c.toDataURL();W_THUMB.set(key,u);return u}
function codeWith(k,i){const a=myOutfit().split('.');a[WK.indexOf(k)]=i;return a.join('.')}
function wdPrev(btns){const tryC=wdTry||myOutfit();return `<div class="wdpv"><div class="wdfig">${['down','left','right','up'].map(d=>{const key=tryC+'|'+d;let u=W_PV.get(key);if(!u){const im=outfitFrame(tryC,d);if(!im)return '';const c=cv(im.width*2,im.height*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,c.width,c.height);u=c.toDataURL();if(W_PV.size>200)W_PV.clear();W_PV.set(key,u)}return `<img src="${u}" alt="">`}).join('')}</div>${wdMsg?`<p class="wdmsg">${wdMsg}</p>`:'<p class="wdmsg dim">點選衣服可以先試穿喔～</p>'}<div class="svrow">${btns}</div></div>`}
/* 衣櫃：買過的服飾（以及未來活動送的特殊服飾）都在這裡換穿 */
function wdGrant(id){STA.wd=STA.wd||{};STA.wd.own=STA.wd.own||[];if(!STA.wd.own.includes(id))STA.wd.own.push(id)}
function rWardrobe(){STA.wd=STA.wd||{};const own=STA.wd.own||[],tryC=wdTry||myOutfit();
  const sec=WK.map((k,ki)=>{const L=own.filter(id=>id[0]===k&&WDR[k]&&WDR[k][+id.slice(1)]).map(id=>+id.slice(1)).sort((a,b)=>a-b),cur=STA.wd[k]??-1;
    return `<div class="wdsec"><div class="wdsh"><b>${WKN[ki]}</b><small>${L.length} 件</small><button data-act="wdoff" data-v="${k}" ${cur>=0?'':'disabled'}>脫下</button></div>${L.length?`<div class="wdgrid">${L.map(i=>{const it=WDR[k][i],on=cur===i,tc=codeWith(k,i);return `<div class="wdi${on?' on':''}${tryC===tc?' try':''}"><button class="wdth" data-act="wdtry" data-v="${k}.${i}"><img src="${wThumb(k,i)}" alt=""></button><small>${it.ev?'<i class="wdev">活動</i>':''}${it.n}</small>${on?'<button disabled>穿著中</button>':`<button data-act="wdwear" data-v="${k}.${i}">穿上</button>`}</div>`}).join('')}</div>`:`<p class="hint2">還沒有${WKN[ki]}，可以到前面的分頁購買</p>`}</div>`}).join('');
  const evN=own.filter(id=>{const k=id[0],it=WDR[k]&&WDR[k][+id.slice(1)];return it&&it.ev}).length;
  return `<div class="wdwrap"><div class="wdrobe">${sec}<p class="wdnote">✨ ${evN?`已收藏 ${evN} 件活動服飾`:'未來活動的特殊服飾也會放進衣櫃'}</p></div>${wdPrev('<button data-act="wdreset">取消試穿</button>')}</div>`}
function rWdShop(k){return()=>{STA.wd=STA.wd||{};const own=STA.wd.own||[],cur=STA.wd[k]??-1,tryC=wdTry||myOutfit();
  const prev=`<div class="wdpv"><div class="wdfig">${['down','left','right','up'].map(d=>{const key=tryC+'|'+d;let u=W_PV.get(key);if(!u){const im=outfitFrame(tryC,d);if(!im)return '';const c=cv(im.width*2,im.height*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,c.width,c.height);u=c.toDataURL();if(W_PV.size>200)W_PV.clear();W_PV.set(key,u)}return `<img src="${u}" alt="">`}).join('')}</div>${wdMsg?`<p class="wdmsg">${wdMsg}</p>`:'<p class="wdmsg dim">點選衣服可以先試穿喔～</p>'}<div class="svrow"><button data-act="wdoff" data-v="${k}" ${cur>=0?'':'disabled'}>脫下${WKN[WK.indexOf(k)]}</button><button data-act="wdreset">取消試穿</button></div></div>`;
  const grid=`<div class="wdgrid">`+WDR[k].map((it,i)=>{if(it.ev)return '';const id=k+i,has=own.includes(id),on=cur===i,tc=codeWith(k,i);return `<div class="wdi${on?' on':''}${tryC===tc?' try':''}"><button class="wdth" data-act="wdtry" data-v="${k}.${i}"><img src="${wThumb(k,i)}" alt=""></button><small>${it.n}</small>${on?'<button disabled>穿著中</button>':has?`<button data-act="wdwear" data-v="${k}.${i}">穿上</button>`:`<button data-act="wdbuy" data-v="${k}.${i}" ${pl.gold>=WPRICE?'':'disabled'}>💰5,000</button>`}</div>`}).join('')+`</div>`;
  return `<div class="wdwrap">${grid}${prev}</div>`}}
MENUS.tailor={title:'服飾店',tabs:[...WKN,'衣櫃'],r:[...WK.map(rWdShop),rWardrobe]};
function openTailor(){wdTry=null;wdMsg='';openMenu('tailor')}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='tailor')return;const a=b.dataset.act;STA.wd=STA.wd||{};STA.wd.own=STA.wd.own||[];const[k,i]=(b.dataset.v||'').split('.');const n=+i;
  if(a==='wdtry'){wdTry=codeWith(k,n);wdMsg=`試穿：${WDR[k][n].n}`}
  else if(a==='wdbuy'){if(pl.gold<WPRICE)return;pl.gold-=WPRICE;STA.wd.own.push(k+n);STA.wd[k]=n;wdTry=null;applyOutfit();wdMsg=`買下並穿上「${WDR[k][n].n}」！`;sfx('level');cloudSave()}
  else if(a==='wdwear'){STA.wd[k]=n;wdTry=null;applyOutfit();wdMsg=`換上「${WDR[k][n].n}」`;sfx('ui');cloudSave()}
  else if(a==='wdoff'){STA.wd[k]=-1;wdTry=null;applyOutfit();wdMsg='已脫下';sfx('ui');cloudSave()}
  else if(a==='wdreset'){wdTry=null;wdMsg=''}else return;renderMenu()});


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


/* ===== 魔王招牌技（各章 1～9 層，每隻獨特）：SIG 表定義招式，SIGE 為場上的光束／毒池／追蹤球等物件 ===== */
const SIGE=[];let SIGBAN=null;
const sgD=k=>scene==='village'&&WBE?Math.round(pl.max*.22*k+(pl.defP||0)):Math.round(((boss&&boss.dmg)||30)*k),sgRand=(a,b)=>a+Math.random()*(b-a);
function sgRoom(){const[bx,by,bw,bh]=DG.R.boss;return{x0:bx*TS+TS,y0:by*TS+TS,x1:(bx+bw)*TS-TS,y1:(by+bh)*TS-TS,cx:(bx+bw/2)*TS,cy:(by+bh/2)*TS}}
const sgBeam=(x,y,ang,len,w,delay,dur,dmg,col,o)=>SIGE.push(Object.assign({k:'beam',x,y,ang,len,w,delay,dur,dmg,col,t:0,hit:new Set(),rot:0},o));
const sgPool=(x,y,r,dur,dmg,eff,col,o)=>SIGE.push(Object.assign({k:'pool',x,y,r,dur,dmg,eff,col,t:0,tk:0,delay:.45},o));
const sgOrb=(x,y,dmg,col,o)=>SIGE.push(Object.assign({k:'orb',x,y,ang:Math.atan2(pl.y-y,pl.x-x),sp:90,turn:2.4,life:5,r:12,dmg,col,t:0},o));
const sgRing=(x,y,max,dmg,col,o)=>SIGE.push(Object.assign({k:'ring',x,y,max,r0:10,dmg,col,t:0,dur:1.5,band:20,gapA:null,gapW:.95,hit:new Set(),delay:0},o));
const sgMine=(x,y,dmg,col,o)=>SIGE.push(Object.assign({k:'mine',x,y,r:40,arm:.8,dur:7,dmg,col,t:0},o));
const sgPull=(x,y,dur,str,col,o)=>SIGE.push(Object.assign({k:'pull',x,y,dur,str,col,t:0,tk:0,dmg:0},o));
const sgBoom=(s,ang,dmg,col,o)=>SIGE.push(Object.assign({k:'boom',s,ang,sp:230,out:.9,dmg,col,t:0,cd:0,x:s.x,y:s.y},o));
const sgLater=(delay,fn)=>SIGE.push({k:'later',t:0,delay,fn});
const sgFree=(x,y)=>scene==='village'?wbInArena(x,y,2.4):!DG.solidAt(x,y)&&inBossRoom(x,y);
function sgTele(x,y,r,delay,dmg,eff,col){if(sgFree(x,y))tele(x,y,r,delay,dmg,eff,col)}
function sgDash(s,n,gap,trail){for(let i=0;i<n;i++)sgLater(i*gap,()=>{if(boss!==s||s.hp<=0)return;s.state='dash';s.st=.55;s.da=Math.atan2(pl.y-s.y,pl.x-s.x);s.trail=trail;sfx('swing')})}
function sgBlobAt(x,y,vx,vy,dmg,col,eff,life){hazards.push({type:'blob',x,y,vx,vy,t:0,life:life||3,col,eff:eff||null,dmg,src:boss})}
const SIG={
 1:['黏液沼澤','#7ad050',s=>{const px=pl.x,py=pl.y;for(let i=0;i<6;i++){const a=i/6*PI*2;sgPool(px+Math.cos(a)*72,py+Math.sin(a)*48,34,6,sgD(.3),'slow','#7ad050')}sgLater(1,()=>sgTele(pl.x,pl.y,62,.8,sgD(1.1),null,'#7ad050'))}],
 2:['蛛網囚籠','#e8e8f0',s=>{const cage=off=>{const px=pl.x,py=pl.y;for(const a of[off,off+PI/2])sgBeam(px-Math.cos(a)*240,py-Math.sin(a)*240,a,480,18,1,.45,sgD(.9),'#e8e8f0',{eff:'slow'})};cage(PI/4);sgLater(1.6,()=>cage(0))}],
 3:['熔岩噴發','#ff6020',s=>{for(let i=0;i<7;i++)sgLater(i*.35,()=>{const x=pl.x,y=pl.y;sgTele(x,y,40,.7,sgD(.8),'burn','#ff6020');sgLater(.75,()=>sgFree(x,y)&&sgPool(x,y,30,4,sgD(.22),'burn','#ff6020',{delay:0}))})}],
 4:['冰晶迴旋','#a8e0ff',s=>{const g=Math.random()*PI*2;sgRing(s.x,s.y,320,sgD(1),'#a8e0ff',{gapA:g,eff:'slow',delay:.3});sgRing(s.x,s.y,320,sgD(1),'#a8e0ff',{gapA:g+PI,eff:'slow',delay:1.5})}],
 5:['毒霧蔓延','#b070d0',s=>{for(let i=0;i<3;i++)sgOrb(s.x+Math.cos(i*2.1)*30,s.y-20,sgD(.9),'#b070d0',{eff:'poison',sp:85+i*12,life:4.5,end:o=>sgFree(o.x,o.y)&&sgPool(o.x,o.y,40,5,sgD(.22),'poison','#b070d0',{delay:0})})}],
 6:['骨刺地裂','#e8e0d0',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x);for(const da of[-.38,0,.38])for(let j=1;j<=9;j++)sgLater(j*.1,()=>sgTele(s.x+Math.cos(a0+da)*j*36,s.y+Math.sin(a0+da)*j*36,24,.55,sgD(.85),null,'#e8e0d0'))}],
 7:['稜鏡雷射','#7af0ff',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x)+.6,dir=Math.random()<.5?1:-1;for(let k=0;k<3;k++)sgBeam(s.x,s.y-20,a0+k*PI*2/3,380,22,1,2.4,sgD(.75),'#7af0ff',{rot:.85*dir,src:s})}],
 8:['暗影拉扯','#9040e0',s=>{sgPull(s.x,s.y,2.6,62,'#9040e0',{dmg:sgD(.45),src:s});for(const dl of[.7,1.5,2.3])sgLater(dl,()=>{const n=12,o=Math.random();for(let i=0;i<n;i++)shoot(s,(i+o)/n*PI*2,{col:'#9040e0',eff:null,dmg:sgD(.5),sp:120,h:30})})}],
 9:['核心過熱','#ff8a30',s=>{tele(s.x,s.y,112,1.3,sgD(1.2),'burn','#ff8a30');sgRing(s.x,s.y,300,sgD(1.1),'#ff8a30',{r0:112,band:30,dur:1,delay:1.75,eff:'burn'})}],
 21:['苔蘚黏軌','#7ad050',s=>{sgDash(s,3,.95,'slow')}],
 22:['沉鐘共鳴','#6ac8ff',s=>{const g=Math.random()*PI*2;for(let i=0;i<3;i++)sgRing(s.x,s.y,330,sgD(.85),'#6ac8ff',{gapA:g+i*1.15,delay:.2+i*.85,eff:'slow'})}],
 23:['掃射模式','#ffb040',s=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);sgBeam(s.x,s.y-20,a-.9,400,20,.9,2.1,sgD(.85),'#ffb040',{rot:.8,src:s});sgBeam(s.x,s.y-20,a+.9,400,20,1.3,2.1,sgD(.85),'#ffd080',{rot:-.8,src:s})}],
 24:['暴風雪','#a8e0ff',s=>{for(let i=0;i<10;i++){let x,y,k=0;do{const a=Math.random()*PI*2,r=sgRand(50,170);x=pl.x+Math.cos(a)*r;y=pl.y+Math.sin(a)*r*.75}while(!sgFree(x,y)&&++k<12);if(k<12)sgMine(x,y,sgD(.8),'#a8e0ff',{eff:'slow',arm:.6+i*.05})}sgLater(.8,()=>sgTele(pl.x,pl.y,44,.7,sgD(.8),'slow','#a8e0ff'))}],
 25:['樹根穿刺','#9ad050',s=>{const cx=pl.x,cy=pl.y;for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const x=cx+i*48,y=cy+j*40;sgTele(x,y,28,(i+j)&1?1.8:.9,sgD(.85),'poison','#9ad050')}}],
 26:['喪鐘十二響','#c8a040',s=>{const cx=pl.x,cy=pl.y,o=Math.random()*PI*2;for(let k=0;k<12;k++)sgLater(k*.2,()=>sgTele(cx+Math.cos(o+k*PI/6)*84,cy+Math.sin(o+k*PI/6)*58,40,.5,sgD(.8),null,'#c8a040'));sgLater(2.5,()=>sgTele(cx,cy,64,.6,sgD(1.2),null,'#c8a040'))}],
 27:['毒尾連刺','#d0a050',s=>{for(let i=0;i<4;i++)sgLater(i*.42,()=>{sgTele(pl.x,pl.y,32,.45,sgD(.9),'poison','#d0a050');sfx('swing')})}],
 28:['月蝕','#a080ff',s=>{for(let i=0;i<2;i++)sgOrb(s.x+(i?40:-40),s.y-30,sgD(1.3),'#a080ff',{r:16,sp:68,turn:1.6,life:6});for(let i=0;i<18;i++)sgLater(i*.1,()=>{for(const arm of[0,PI])shoot(s,i*.62+arm,{col:'#a080ff',eff:null,dmg:sgD(.45),sp:130,h:30})})}],
 29:['烈焰衝鋒','#ff7a30',s=>{sgDash(s,3,.85,'burn')}],
 41:['鐮刃交叉','#ffb030',s=>{const cut=off=>{const px=pl.x,py=pl.y;for(const a of[off,off+PI/2])sgBeam(px-Math.cos(a)*260,py-Math.sin(a)*260,a,520,20,.85,.35,sgD(.95),'#ffb030')};cut(PI/4);sgLater(1.2,()=>cut(0));sgLater(2.4,()=>cut(PI/4))}],
 42:['深海漩渦','#80d0ff',s=>{sgPull(s.x,s.y,2.2,80,'#80d0ff',{src:s});sgLater(2.1,()=>tele(s.x,s.y,96,.55,sgD(1.3),'slow','#80d0ff'))}],
 43:['落雷陣','#fff060',s=>{const R=sgRoom();for(let w=0;w<3;w++)sgLater(w*.75,()=>{for(let i=0;i<10;i++){const x=i<2?pl.x+sgRand(-30,30):sgRand(R.x0,R.x1),y=i<2?pl.y+sgRand(-20,20):sgRand(R.y0,R.y1);sgTele(x,y,30,.55,sgD(.8),'slow','#fff060')}})}],
 44:['流沙陷阱','#ffd040',s=>{const x=pl.x,y=pl.y;sgPool(x,y,78,4,sgD(.25),'slow','#d8b060');sgPull(x,y,2.6,48,'#d8b060',{dmg:sgD(.5)});sgLater(.6,()=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);for(let i=-3;i<=3;i++)shoot(s,a+i*.16,{col:'#ffd040',eff:null,dmg:sgD(.55),sp:200,h:30})})}],
 45:['狐火環','#ff80c0',s=>{for(let i=0;i<24;i++)sgLater(i*.08,()=>{for(let arm=0;arm<3;arm++)shoot(s,i*.33+arm*PI*2/3,{col:'#ff80c0',eff:'burn',dmg:sgD(.45),sp:140,h:30,life:2.6})})}],
 46:['提線操控','#e02040',s=>{const pull=()=>{const R=sgRoom(),px=pl.x,py=pl.y;for(const[x,y]of[[R.x0,R.y0],[R.x1,R.y0],[R.x0,R.y1],[R.x1,R.y1]]){const a=Math.atan2(py-y,px-x),L=Math.hypot(px-x,py-y)+140;sgBeam(x,y,a,L,16,1,.4,sgD(.85),'#e02040')}};pull();sgLater(1.5,pull)}],
 47:['九頭吐息','#a0d040',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x),dir=Math.random()<.5?1:-1;for(let i=0;i<9;i++)sgLater(i*.17,()=>sgBeam(s.x,s.y-20,a0+dir*(-1.2+i*.3),350,18,.6,.3,sgD(.8),'#a0d040',{eff:'poison'}))}],
 48:['鏡像迴刃','#a0f0ff',s=>{const a0=Math.atan2(pl.y-s.y,pl.x-s.x);for(let i=0;i<5;i++)sgBoom(s,a0+(i-2)*.32,sgD(.7),'#a0f0ff',{out:.85+Math.abs(i-2)*.1});sgLater(1.9,()=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);for(let i=0;i<4;i++)sgBoom(s,a+i*PI/2+PI/4,sgD(.7),'#a0f0ff',{out:1})})}],
 49:['雷炎雙息','#ff6a30',s=>{const a=Math.atan2(pl.y-s.y,pl.x-s.x);sgBeam(s.x,s.y-20,a-1.35,400,22,.9,1.7,sgD(.85),'#ff6a30',{rot:.8,eff:'burn',src:s});sgBeam(s.x,s.y-20,a+1.35,400,22,.9,1.7,sgD(.85),'#6ab0ff',{rot:-.8,eff:'slow',src:s})}],
 61:['黃昏斬','#ffb040',s=>{const R=sgRoom(),rows=[];for(let y=R.y0+20;y<R.y1;y+=58)rows.push(y);const off=Math.random()<.5?0:1;rows.forEach((y,i)=>sgBeam(R.x0-20,y,0,R.x1-R.x0+40,24,(i+off)%2?2.1:1,.35,sgD(.9),'#ffb040'))}],
 62:['天使羽雨','#e0f0ff',s=>{const R=sgRoom(),wave=dl=>sgLater(dl,()=>{const n=Math.floor((R.x1-R.x0)/26),g=Math.floor(sgRand(1,n-4));for(let i=0;i<n;i++)if(i<g||i>g+2)sgBlobAt(R.x0+13+i*26,R.y0-10,0,150,sgD(.7),'#e0f0ff','slow',(R.y1-R.y0+40)/150)});wave(0);wave(1.3);wave(2.6)}],
 63:['鐵鍊牢籠','#a0a0b0',s=>{const cx=pl.x,cy=pl.y,g=Math.floor(Math.random()*16);for(let k=0;k<16;k++)if(k!==g&&k!==(g+1)%16)sgTele(cx+Math.cos(k*PI/8)*96,cy+Math.sin(k*PI/8)*66,26,1.25,sgD(.9),'slow','#a0a0b0');sgTele(cx,cy,72,1.55,sgD(1.3),null,'#a0a0b0')}],
 64:['魔法書頁','#c080ff',s=>{for(let i=0;i<7;i++)sgOrb(s.x+Math.cos(i*.9)*40,s.y-30+Math.sin(i*.9)*20,sgD(.55),'#c080ff',{r:9,sp:105+i*6,turn:3,life:4.2,ang:i*.9})}],
 65:['冥河潮汐','#60e0d0',s=>{const R=sgRoom(),side=Math.random()<.5,half=(left,dl)=>{for(let x=R.x0+30;x<R.x1;x+=62)for(let y=R.y0+26;y<R.y1;y+=52)if((x<R.cx)===left)sgTele(x,y,40,dl,sgD(.9),'slow','#60e0d0')};half(side,1.2);sgLater(1.6,()=>half(!side,1.1))}],
 66:['星座連線','#ffe060',s=>{const pts=[];for(let i=0;i<6;i++){let x,y,k=0;do{const a=Math.random()*PI*2,r=sgRand(30,160);x=pl.x+Math.cos(a)*r;y=pl.y+Math.sin(a)*r*.7}while(!sgFree(x,y)&&++k<12);pts.push([x,y]);sgTele(x,y,26,1.5,sgD(.7),null,'#ffe060')}for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]];sgBeam(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1]),14,1.3+i*.08,.35,sgD(.8),'#ffe060')}}],
 67:['審判印記','#ffc040',s=>{SIGE.push({k:'mark',t:0,delay:2.6,col:'#ffc040',dmg:sgD(1.5),r:74});for(const a of allies)if(a.ko<=0){SIGE.push({k:'mark',t:0,delay:2.6,col:'#ffc040',dmg:sgD(1),r:56,tg:a});break}}],
 68:['樹蛇纏繞','#80e060',s=>{const cx=pl.x,cy=pl.y,o=Math.random()*PI*2;for(let i=0;i<20;i++)sgLater(i*.11,()=>{const rr=180-i*8.5,th=o+i*.72;sgTele(cx+Math.cos(th)*rr,cy+Math.sin(th)*rr*.7,30,.6,sgD(.8),'poison','#80e060')})}],
 69:['虛無黑洞','#c040ff',s=>{sgPull(s.x,s.y,3,90,'#c040ff',{dmg:sgD(.6),src:s});const g=Math.random()*PI*2;sgRing(s.x,s.y,320,sgD(.9),'#c040ff',{gapA:g,delay:.6});sgRing(s.x,s.y,320,sgD(.9),'#c040ff',{gapA:g+PI*.7,delay:1.8})}]
};
function sigBanner(s){const S=SIG[s.bk];if(!S)return;SIGBAN={t:0,txt:S[0],col:S[1]};sfx('warnBig');pop(s.x,s.y-110,'「'+S[0]+'」',S[1])}
function doSig(s){const S=SIG[s.bk];if(!S||scene!=='dungeon'||boss!==s||s.hp<=0)return;try{S[2](s)}catch(e){console.error(e)}}
function sgSegD(px,py,x,y,ang,len){const dx=Math.cos(ang),dy=Math.sin(ang),t=Math.max(0,Math.min(len,(px-x)*dx+(py-y)*dy));return Math.hypot(px-(x+dx*t),py-(y+dy*t))}
function sgHurt(o,dmg,eff){const S=scene==='village'&&WBE?WBE:boss;if(o===pl){if(eff)applyEff(eff);hurtPlayer(S||{x:pl.x,y:pl.y},dmg)}else hurtAlly(o,dmg,S)}
function updSig(dt){const wbOn=scene==='village'&&!!WBE;if(!wbOn&&(scene!=='dungeon'||!boss||boss.hp<=0||!boss.active)){SIGE.length=0;SIGBAN=null;return}if(SIGBAN&&(SIGBAN.t+=dt)>2)SIGBAN=null;
  const tg=[pl,...allies.filter(a=>a.ko<=0)];const B=wbOn?{}:boss;
  if(!wbOn&&B.trail>0&&B.state==='dash'){B.trT=(B.trT||0)-dt;if(B.trT<=0){B.trT=.09;sgPool(B.x,B.y,26,4.5,sgD(.22),B.trail,B.trail==='burn'?'#ff7a30':'#7ad050',{delay:.15})}}else if(B.state!=='dash')B.trail=0;
  if(!wbOn&&curCh===1&&B.bk<=3&&SIG[B.bk]){B.sigT=(B.sigT??6)-dt;if(B.sigT<=0){B.sigT=B.hp<B.max*.3?7:9.5;sigBanner(B);sgLater(.9,()=>doSig(B))}}
  for(let i=SIGE.length-1;i>=0;i--){const e=SIGE[i];e.t+=dt;let dead=false;
    if(e.k==='later'){if(e.t>=e.delay){SIGE.splice(i,1);e.fn();}continue}
    if(e.k==='beam'){if(e.t>=e.delay){e.ang+=e.rot*dt;if(e.src&&e.rot){e.x=e.src.x;e.y=e.src.y-20}for(const o of tg)if(!e.hit.has(o)&&Math.min(sgSegD(o.x,o.y-8,e.x,e.y,e.ang,e.len),sgSegD(o.x,o.y-28,e.x,e.y,e.ang,e.len))<e.w/2+3){e.hit.add(o);sgHurt(o,e.dmg,e.eff)}}dead=e.t>e.delay+e.dur+.15}
    else if(e.k==='pool'){if(e.t>=e.delay){e.tk-=dt;if(e.tk<=0){e.tk=.5;for(const o of tg)if(Math.hypot(o.x-e.x,(o.y-e.y)*1.5)<e.r)sgHurt(o,e.dmg,e.eff)}}dead=e.t>e.delay+e.dur}
    else if(e.k==='orb'){const want=Math.atan2(pl.y-12-e.y,pl.x-e.x);let df=want-e.ang;df=Math.atan2(Math.sin(df),Math.cos(df));e.ang+=Math.max(-e.turn*dt,Math.min(e.turn*dt,df));e.x+=Math.cos(e.ang)*e.sp*dt;e.y+=Math.sin(e.ang)*e.sp*dt;
      const hitO=tg.find(o=>bodyD(o,e.x,e.y)<e.r+5);if(hitO||e.t>e.life||solid(e.x,e.y+12)){tele(e.x,e.y+12,e.r*2.6,.01,e.dmg,e.eff||null,e.col);if(e.end)e.end(e);dead=true}}
    else if(e.k==='ring'){if(e.t>=e.delay){const p=Math.min(1,(e.t-e.delay)/e.dur),r=e.r0+(e.max-e.r0)*p;for(const o of tg){if(e.hit.has(o))continue;const dx=o.x-e.x,dy=(o.y-e.y)*1.5,dd=Math.hypot(dx,dy);if(Math.abs(dd-r)<e.band){if(e.gapA!==null){let df=Math.atan2(dy,dx)-e.gapA;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)<e.gapW/2)continue}e.hit.add(o);sgHurt(o,e.dmg,e.eff)}}}dead=e.t>e.delay+e.dur+.05}
    else if(e.k==='mine'){if(e.t>=e.arm&&(tg.some(o=>Math.hypot(o.x-e.x,(o.y-e.y)*1.5)<22)||e.t>e.dur)){tele(e.x,e.y,e.r,.01,e.dmg,e.eff||null,e.col);dead=true}}
    else if(e.k==='pull'){if(e.src){e.x=e.src.x;e.y=e.src.y}const dx=e.x-pl.x,dy=e.y-pl.y,L=Math.hypot(dx,dy);if(L>12){const mx=dx/L*e.str*dt,my=dy/L*e.str*dt;if(!solid(pl.x+mx,pl.y))pl.x+=mx;if(!solid(pl.x,pl.y+my))pl.y+=my}
      if(e.dmg){e.tk-=dt;if(e.tk<=0&&L<46){e.tk=.6;sgHurt(pl,e.dmg)}}dead=e.t>e.dur}
    else if(e.k==='boom'){const s=e.s,ph=e.t<e.out?e.t:2*e.out-e.t,d=e.sp*Math.max(0,ph);e.x=s.x+Math.cos(e.ang)*d;e.y=s.y-20+Math.sin(e.ang)*d;e.cd-=dt;if(e.cd<=0)for(const o of tg)if(bodyD(o,e.x,e.y)<11){sgHurt(o,e.dmg);e.cd=.45;break}dead=e.t>e.out*2}
    else if(e.k==='fall'){dead=e.t>e.delay+.05;if(dead){const c=WBIMG.crater;SIGE.push({k:'crater',x:e.x,y:e.y,t:0,dur:2.2})}}
    else if(e.k==='crater'){dead=e.t>e.dur}
    else if(e.k==='mark'){const T=e.tg||pl;if(e.t>=e.delay){if(!e.tg||e.tg.ko<=0)tele(T.x,T.y,e.r,.01,e.dmg,null,e.col);dead=true}}
    if(dead)SIGE.splice(i,1)}}
function drawSig(){if(scene!=='dungeon'&&!WBE)return;ctx.save();for(const e of SIGE){if(e.k==='later')continue;const X=Math.round(e.x)-camX,Y=Math.round(e.y)-camY;
  if(e.k==='fall'){const im=WBIMG[e.img],k=Math.min(1,e.t/e.delay);if(im&&im.complete&&im.width){const w=70,h=w*im.height/im.width;ctx.globalAlpha=1;ctx.drawImage(im,X-w/2+(1-k)*120,Y-h-(1-k)*380,w,h)}continue}
  if(e.k==='crater'){const im=WBIMG.crater;if(im&&im.complete&&im.width){const w=110,h=w*im.height/im.width;ctx.globalAlpha=Math.min(1,(e.dur-e.t)/.6);ctx.drawImage(im,X-w/2,Y-h*.6,w,h)}continue}
  if(e.k==='beam'&&e.img&&e.t>=e.delay){const im=WBIMG[e.img];if(im&&im.complete&&im.width){ctx.save();ctx.translate(X,Y);ctx.rotate(e.ang);ctx.globalAlpha=Math.min(1,(e.delay+e.dur+.15-e.t)/.15);ctx.drawImage(im,0,-e.w*.9,e.len,e.w*1.8);ctx.restore();continue}}
  if(e.k==='beam'){const on=e.t>=e.delay,x2=X+Math.cos(e.ang)*e.len,y2=Y+Math.sin(e.ang)*e.len;ctx.lineCap='round';if(!on){const k=e.t/e.delay;ctx.globalAlpha=.25+.35*k*(.6+.4*Math.sin(time*25));ctx.strokeStyle=e.col;ctx.lineWidth=Math.max(2,e.w*k);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=.8;ctx.strokeStyle='#ff4060';ctx.lineWidth=1;ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([])}
    else{const f=Math.min(1,(e.delay+e.dur+.15-e.t)/.15);ctx.globalAlpha=.55*f;ctx.strokeStyle=e.col;ctx.lineWidth=e.w+8;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=.95*f;ctx.lineWidth=e.w*.55;ctx.strokeStyle='#ffffff';ctx.stroke()}}
  else if(e.k==='pool'){const on=e.t>=e.delay,a=on?.32+.08*Math.sin(time*6+e.x):.15;ctx.globalAlpha=a*Math.min(1,(e.delay+e.dur-e.t)/.5);ctx.fillStyle=e.col;ctx.beginPath();ctx.ellipse(X,Y,e.r,e.r/1.5,0,0,7);ctx.fill();if(on&&Math.random()<.3)parts.push({x:e.x+(Math.random()-.5)*e.r*1.6,y:e.y+(Math.random()-.5)*e.r,vx:0,vy:-14,life:.6,col:e.col})}
  else if(e.k==='orb'){const r=e.r+Math.sin(time*10)*2;ctx.globalAlpha=.35;ctx.fillStyle=e.col;ctx.beginPath();ctx.arc(X,Y,r*1.7,0,7);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(X,Y,r,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(X-r*.3,Y-r*.3,r*.35,0,7);ctx.fill()}
  else if(e.k==='ring'){if(e.t<e.delay){ctx.globalAlpha=.4+.3*Math.sin(time*20);ctx.strokeStyle=e.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X,Y,e.r0+14,(e.r0+14)/1.5,0,0,7);ctx.stroke();continue}const p=Math.min(1,(e.t-e.delay)/e.dur),r=e.r0+(e.max-e.r0)*p;ctx.globalAlpha=.75*(1-p*.5);ctx.strokeStyle=e.col;ctx.lineWidth=e.band;
    ctx.beginPath();if(e.gapA!==null){const g0=e.gapA+e.gapW/2,g1=e.gapA-e.gapW/2+PI*2;ctx.ellipse(X,Y,r,r/1.5,0,g0,g1)}else ctx.ellipse(X,Y,r,r/1.5,0,0,7);ctx.stroke();ctx.globalAlpha=.9;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke()}
  else if(e.k==='mine'){const armed=e.t>=e.arm,bl=armed&&Math.floor(time*6)%2;ctx.globalAlpha=.25;ctx.strokeStyle=e.col;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y,e.r,e.r/1.5,0,0,7);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle=bl?'#ffffff':e.col;ctx.beginPath();ctx.moveTo(X,Y-12);ctx.lineTo(X+7,Y-5);ctx.lineTo(X,Y+2);ctx.lineTo(X-7,Y-5);ctx.closePath();ctx.fill()}
  else if(e.k==='pull'&&e.img&&WBIMG[e.img]&&WBIMG[e.img].width){const im=WBIMG[e.img],w=260;ctx.save();ctx.translate(X,Y);ctx.scale(1,.62);ctx.rotate(-time*4);ctx.globalAlpha=.75;ctx.drawImage(im,-w/2,-w/2,w,w*im.height/im.width);ctx.restore()}
  else if(e.k==='pull'){ctx.strokeStyle=e.col;ctx.lineWidth=2;for(let j=0;j<4;j++){const rr=90-((time*80+j*24)%90);ctx.globalAlpha=.15+(1-rr/90)*.5;ctx.beginPath();ctx.ellipse(X,Y,rr+8,(rr+8)/1.5,time*3+j,0,PI*1.4);ctx.stroke()}ctx.globalAlpha=.5;ctx.fillStyle='#000000';ctx.beginPath();ctx.ellipse(X,Y,14,9,0,0,7);ctx.fill()}
  else if(e.k==='boom'){ctx.save();ctx.globalAlpha=1;ctx.translate(X,Y);ctx.rotate(time*18);ctx.fillStyle=e.col;ctx.fillRect(-10,-2,20,4);ctx.fillRect(-2,-10,4,20);ctx.fillStyle='#ffffff';ctx.fillRect(-3,-3,6,6);ctx.restore()}
  else if(e.k==='mark'){const T=e.tg||pl,MX=Math.round(T.x)-camX,MY=Math.round(T.y)-camY,k=e.t/e.delay;ctx.globalAlpha=.25+.35*k;ctx.fillStyle=e.col;ctx.beginPath();ctx.ellipse(MX,MY,e.r*k,e.r*k/1.5,0,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle=e.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(MX,MY,e.r,e.r/1.5,0,0,7);ctx.stroke();ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(Math.ceil(e.delay-e.t)+'',MX,MY-58)}}
  ctx.restore();ctx.globalAlpha=1}
function drawSigBanner(){if(!SIGBAN)return;const t=SIGBAN.t,a=t<.2?t/.2:t>1.6?Math.max(0,(2-t)/.4):1;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.font='900 26px "Noto Sans TC",sans-serif';ctx.lineWidth=5;ctx.strokeStyle='rgba(0,0,0,.8)';const y=VH*.26;ctx.strokeText('「'+SIGBAN.txt+'」',VW/2,y);ctx.fillStyle=SIGBAN.col;ctx.fillText('「'+SIGBAN.txt+'」',VW/2,y);ctx.restore()}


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
  const now=`<div class="aeNow"><small>目前${SLOTN[sk]}</small>${cur&&ITEMS[cur]?`<div>${itemTag(cur)}<span>${stl(cur)}${afTxt(cur)?'　'+afTxt(cur):''}</span></div><button data-act="goff">卸下</button>`:'<div><em>（未裝備）</em></div>'}</div>`;
  const L=pl.bag.filter(x=>ITEMS[x]&&ITEMS[x].slot===sk&&x!==cur).sort((x,y)=>itemVal(y)-itemVal(x));
  const list=`<div class="aeList">`+(L.length?L.map(x=>{const u=allyUsing(x),me=Object.values(pl.eq).includes(x),tag=me?PNAME+' 使用中':u>=0?(ALLY_DEF[pl.party[u]]?.name||'隊友')+' 使用中':'';
    return `<div class="aeI"><div class="aeIn">${itemTag(x)}${tag?`<u>${tag}</u>`:''}<small>${stl(x)}${afTxt(x)?'　'+afTxt(x):''}</small></div><div class="aqd">${si<0?heroDelta(sk,x):aeqDelta(si,sk,x)}</div><button data-act="gset" data-v="${x}">裝備</button></div>`}).join(''):`<p class="hint2">背包裡沒有其他${SLOTN[sk]}</p>`)+`</div>`;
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


/* ===== 世界王：深淵魔龍・尼德拉斯 =====
   管理員在阿瓈設定開始時間（伺服器 wboss 節點）→ 時間到，魔龍出現在村莊東北的「龍之祭壇」。
   所有在村莊的玩家一起攻擊：每個人的傷害每 1.2 秒以交易（transaction）扣伺服器血量，並累計到 wboss/dmg 排名。
   魔龍的招式在每個玩家自己的畫面上獨立運算（瞄準自己），傷害以「最大生命的百分比」計算，所有等級都能參加。 */
const WBA={cx:800,cy:168,rx:78,ry:62};                     // 祭壇（RX 後的邏輯座標）與半徑
const WBX=()=>WBA.cx*F,WBY=()=>WBA.cy*F;
const wbInArena=(x,y,k=1)=>((x-WBX())/(WBA.rx*F*k))**2+((y-WBY())/(WBA.ry*F*k))**2<1;
const WBIMG={};for(const k of['idle','move','roar','claw','breath','summon','hurt','death','bar','icon','beam','meteor','crater','spike','vortex','circle','art','banner'])(WBIMG[k]=new Image()).src='img/wb/'+k+'.webp';
const WB_FW=119,WB_FH=97,WB_SC=1.9;
const WB_ATK={claw:['暗晶爪擊',.85],breath:['暗炎吐息',1.6],summon:['召喚隕石',1.7],roar:['深淵咆哮',1.2],vortex:['深淵漩渦',1.2],spike:['晶刺爆裂',1.1]};
let WBS=null,WBE=null,wbUn=null,wbPend=0,wbFlushT=0,wbSeen='',wbEndShown='';
function wbPhase(){const S=WBS;if(!S||!S.start||S.st==='cancel')return 'none';if(S.st==='dead')return 'dead';const now=Date.now();if(now<S.start)return 'sched';if(now>S.start+(S.dur||9e5)||S.st==='fail')return 'fail';return 'live'}
function wbRanks(){const D=(WBS&&WBS.dmg)||{};return Object.entries(D).map(([k,v])=>({k,n:(v&&v.n)||'?',d:(v&&v.d)||0})).filter(e=>e.d>0).sort((a,b)=>b.d-a.d)}
const wbHpNow=()=>Math.max(0,((WBS&&WBS.hp)||0)-wbPend);
const wbFmtT=ms=>{const d=new Date(ms+8*3600e3);return `${d.getUTCMonth()+1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`};
const wbClock=s=>{s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
/* 生成／移除場上的魔龍（它是 slimes 裡 kind='wboss' 的特殊魔物，攻擊、鎖定、傷害數字都沿用原本系統） */
function wbSpawn(){WBZ.length=0;WBE={kind:'wboss',x:WBX(),y:WBY(),hp:wbHpNow()||1,max:WBS.max||1,ghost:1,dmg:40,rad:WBS.mk?52:70,z:0,kx:0,ky:0,st:'idle',at:0,cd:3,face:-1,fr:0,hurtT:0,active:true,aggro:true,name:wbNm(),mk:WBS.mk||null,wid:WBS.id};WBE.lastHp=WBE.hp;wbPurge();if(scene==='village'&&!slimes.includes(WBE))slimes.push(WBE)}
/* 場上只留一隻世界王：清掉不是目前 WBE 的殘留世界王（v15.8） */
function wbPurge(){for(let i=slimes.length-1;i>=0;i--)if(slimes[i].kind==='wboss'&&slimes[i]!==WBE)slimes.splice(i,1)}
function wbRemove(){if(WBE){const i=slimes.indexOf(WBE);if(i>=0)slimes.splice(i,1)}WBE=null;wbPurge();if(typeof VSTATE!=='undefined'&&VSTATE&&VSTATE.slimes)VSTATE.slimes=VSTATE.slimes.filter(s=>s.kind!=='wboss');SIGE.length=0;WBZ.length=0}
/* 伺服器同步：累積的傷害定時送出 */
function wbFlush(){if(wbPend<1||!NET.kvTx)return;const d=Math.round(wbPend);wbPend-=d;STA.wbDmg=(STA.wbDmg||0)+d;
  NET.kvTx('wboss/hp',v=>v===null||v===undefined?v:Math.max(0,v-d)).then(r=>{if(r&&r.committed&&r.v===0&&WBS&&WBS.st!=='dead')NET.kvUpd('wboss',{st:'dead',dead:Date.now(),killer:PNAME})}).catch(()=>{});
  NET.kvTx('wboss/dmg/'+NET.me,o=>({n:PNAME,d:((o&&o.d)||0)+d})).catch(()=>{})}
/* 每一格呼叫：狀態轉換、魔龍 AI、傷害統計 */
function wbTick(dt){if(!ONLINE||!NET.me)return;if(!wbUn&&NET.kvOn)wbUn=NET.kvOn('wboss',v=>{WBS=v});const ph=wbPhase(),id=WBS&&WBS.id;
  if(ph==='live'){if(wbSeen!==id){wbSeen=id;wbAnnounceLive()}
    if(scene==='village'){if(WBE&&WBE.wid!==id)wbRemove();if(!WBE)wbSpawn();else if(!slimes.includes(WBE))slimes.push(WBE)}else if(WBE)wbRemove()}
  else if(WBE&&ph!=='dead')wbRemove();
  if(WBE&&ph==='live')wbZoneTick(dt);
  /* 世界王倒下或活動結束：清掉還沒落下的招式範圍與特效，不會留在地上（只在村莊；地城魔王的招牌技也用 SIGE，不能清） */else if(scene==='village'){if(WBZ.length)WBZ.length=0;if(SIGE.length)SIGE.length=0;if(typeof MFX!=='undefined'&&MFX.length)MFX.length=0}
  if(WBE){const E=WBE;const delta=E.lastHp-E.hp;if(delta>0){wbPend+=delta;E.hurtT=.12}E.max=WBS.max||E.max;E.hp=Math.max(1,wbHpNow());E.lastHp=E.hp;E.x=WBX();E.y=WBY();E.kx=E.ky=0;E.stun=0;E.wet=0;
    if(ph==='dead'){if(E.st!=='death'){E.st='death';E.at=0;SIGE.length=0;sfx('boss')}E.at+=dt;if(E.at>3.2)wbRemove()}else wbAI(E,dt)}
  if((wbFlushT-=dt)<=0){wbFlushT=1.2;wbFlush()}
  if((ph==='dead'||ph==='fail')&&id&&wbEndShown!==id&&WBS){wbEndShown=id;wbClaim(ph)}
  wbNotice(ph);wbHud(ph)}
/* 魔龍 AI：固定在祭壇中央，輪流施放六種招式；血量低於 35% 進入狂暴，出招更快 */
function wbAI(E,dt){if(E.mk)return mwbAI(E,dt);E.hurtT=Math.max(0,E.hurtT-dt);E.face=pl.x<E.x?-1:1;const d=Math.hypot(pl.x-E.x,pl.y-E.y),stg=wbStage(E);if(E.stg===undefined)E.stg=stg;else if(stg>E.stg){E.stg=stg;wbRage(E,stg)}const rage=stg>=1;
  if(E.st!=='idle'){E.at+=dt;if(E.at>=WB_ATK[E.st][1]){E.st='idle';E.at=0}return}
  if(d>520)return;E.cd-=dt;if(E.cd>0)return;
  const pool=(d<170?['claw','claw','roar','spike','vortex']:['breath','summon','spike','vortex','roar','breath']).concat(stg>=1?['sweep','nova','donut']:[],stg>=2?['mark','sweep','mark']:[],stg>=3?['judge','nova','donut']:[]);
  const k=pool[Math.random()*pool.length|0];E.st=WB_ATK[k]?k:'roar';E.at=0;E.cd=[3,2.6,2.2,1.7][stg];wbCast(E,k,rage);
  if(stg>=3&&Math.random()<.45){const k2=['breath','summon','spike','claw'][Math.random()*4|0];sgLater(.8,()=>{if(WBE===E&&E.hp>0&&wbPhase()==='live')wbCast(E,k2,rage)})}}
function wbCast(E,k,rage){if(WBZ_ATK[k]){wbZoneCast(E,k);return}const nm=WB_ATK[k][0];SIGBAN={t:0,txt:nm,col:'#c070ff'};sfx(k==='roar'?'judge':'warnBig');const D=x=>sgD(x*[1,1.1,1.2,1.3][E.stg||0]),mx=E.x+E.face*70,my=E.y-50,aP=Math.atan2(pl.y-12-my,pl.x-mx);
  if(k==='claw'){for(let i=0;i<(rage?2:1);i++)sgLater(i*.45,()=>{const a=Math.atan2(pl.y-E.y,pl.x-E.x);tele(E.x+Math.cos(a)*95,E.y+Math.sin(a)*60,90,.65,D(1.1),null,'#b060ff')})}
  else if(k==='breath'){sgBeam(mx,my,aP,560,44,1,.55,D(1.2),'#b050ff',{eff:'burn',img:'beam'});if(rage)sgLater(.5,()=>sgBeam(mx,my,Math.atan2(pl.y-12-my,pl.x-mx),560,44,1,.55,D(1.2),'#b050ff',{eff:'burn',img:'beam'}))}
  else if(k==='summon'){const n=rage?10:7;for(let i=0;i<n;i++){const tgt=i<2;const a=Math.random()*PI*2,r=tgt?Math.random()*40:60+Math.random()*190,x=(tgt?pl.x:E.x)+Math.cos(a)*r,y=(tgt?pl.y:E.y+20)+Math.sin(a)*r*.7;
      sgLater(.3+i*.12,()=>{tele(x,y,52,1.25,D(.95),'burn','#ff70d0');SIGE.push({k:'fall',x,y,t:0,delay:1.25,img:'meteor'})})}}
  else if(k==='roar'){const g=Math.random()*PI*2;sgRing(E.x,E.y,520,D(.8),'#c070ff',{gapA:g,gapW:1.1,eff:'slow',delay:.35,dur:1.3,band:24});if(rage)sgRing(E.x,E.y,520,D(.8),'#c070ff',{gapA:g+PI,gapW:1.1,eff:'slow',delay:1.3,dur:1.3,band:24})}
  else if(k==='vortex'){sgPull(E.x,E.y,2.4,rage?105:85,'#a040ff',{dmg:D(.5),img:'vortex'});sgLater(2.2,()=>tele(E.x,E.y,120,.5,D(1.2),null,'#a040ff'))}
  else if(k==='spike'){const o=Math.random()*PI;for(let r=0;r<(rage?8:6);r++)for(let j=1;j<=6;j++){const a=o+r*PI*2/(rage?8:6);sgLater(j*.11,()=>tele(E.x+Math.cos(a)*j*52,E.y+Math.sin(a)*j*36,30,.6,D(.8),null,'#d090ff'))}}}
/* 繪製魔龍（面向玩家左右翻轉）與祭壇地面 */
function drawWB(s){if(s.mk)return drawMWB(s);const X=Math.round(s.x)-camX,Y=Math.round(s.y)-camY,key=s.st==='idle'?(s.hurtT>0?'hurt':'idle'):s.st==='spike'||s.st==='vortex'?'roar':s.st,im=WBIMG[key];if(!im||!im.complete||!im.width)return;
  const dur=s.st==='idle'?.9:s.st==='death'?3:WB_ATK[s.st][1],fr=s.st==='idle'?Math.floor(time*4.5)%4:Math.min(3,Math.floor(s.at/dur*4));const w=WB_FW*WB_SC,h=WB_FH*WB_SC;
  ctx.save();ctx.globalAlpha=s.st==='death'?Math.max(0,1-(s.at-2.2)):1;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X,Y,w*.36,22,0,0,7);ctx.fill();ctx.translate(X,Y);if(s.face<0)ctx.scale(-1,1);ctx.imageSmoothingEnabled=true;
  if(s.hurtT>0)ctx.filter='brightness(1.6)';ctx.drawImage(im,fr*WB_FW,0,WB_FW,WB_FH,-w/2,-h+8,w,h);ctx.restore();
  const st=s.st!=='death'&&wbStance();if(st){const c=st==='phys'?'#e0e8ff':'#c070ff',p=.5+.5*Math.sin(time*5);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.25*p;ctx.strokeStyle=c;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(X,Y-h*.42,w*.42,h*.5,0,0,7);ctx.stroke();ctx.globalAlpha=.12+.08*p;ctx.fillStyle=c;ctx.fill();ctx.restore();
    ctx.save();ctx.font="900 16px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.fillStyle=c;const t=st==='phys'?'🛡 物理無效':'🔮 魔法無效';ctx.strokeText(t,X,Y-h-6);ctx.fillText(t,X,Y-h-6);ctx.restore()}}
function drawWBArena(){if(scene!=='village')return;const X=WBX()-camX,Y=WBY()-camY;if(X<-400||X>VW+400||Y<-300||Y>VH+300)return;const live=!!WBE,im=WBIMG.circle;ctx.save();
  ctx.globalAlpha=live?.55+.15*Math.sin(time*3):.22;if(im&&im.complete&&im.width){const w=WBA.rx*F*2.1,h=w*im.height/im.width*.62;ctx.drawImage(im,X-w/2,Y-h/2,w,h)}else{ctx.strokeStyle='#a060ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(X,Y,WBA.rx*F,WBA.ry*F,0,0,7);ctx.stroke()}ctx.restore()}
/* 世界王 HUD：血條、倒數、你的傷害與排名 */
function wbHud(ph){const el=document.getElementById('wbHud');if(!el)return;let html='';const S=WBS;
  if(ph==='sched'&&S.start-Date.now()<=6e5)html=`<div class="wbn">🐉 <span class="wbsep">世界王 </span><b>${wbFmtT(S.start)}</b> 降臨<span class="wbsep">・倒數</span> <small>${wbCountdown(S.start-Date.now())}</small></div>`;
  else if(ph==='live'){if(scene!=='village')html=`<div class="wbn hot">🐉 世界王討伐中！回到村莊東北的龍之祭壇參戰</div>`;else{const R=wbRanks(),me=R.findIndex(e=>e.k===NET.me),hp=wbHpNow(),mx=S.max||1;
    html=`<div class="wbbar"><img class="wbi" src="${wbIco()}" alt=""><div class="wbm"><div class="wbt"><b>${wbNm()}</b><span>${Math.ceil(hp).toLocaleString()} / ${mx.toLocaleString()}</span><em>⏱ ${wbClock((S.start+(S.dur||9e5)-Date.now())/1000)}</em></div>${wbStanceChip()}<div class="wbg"><i style="width:${(hp/mx*100).toFixed(2)}%"></i></div>
      <div class="wbr">${R.slice(0,3).map((e,i)=>`<span>${['🥇','🥈','🥉'][i]} ${escH(e.n)} ${Math.round(e.d).toLocaleString()}</span>`).join('')}<span class="me">你：${me>=0?`第 ${me+1} 名・${Math.round(R[me].d).toLocaleString()}`:'尚未造成傷害'}</span></div></div></div>`}}
  if(menuOpen||!document.getElementById('wbRes').hidden)html='';if(el._h!==html){el._h=html;el.innerHTML=html;el.hidden=!html}}
function wbAnnounceLive(){const M=wbMini();logLoot(`${M?'👾 小':'🐉 '}世界王「${wbNm()}」降臨了！到村莊東北的龍之祭壇一起討伐！`);sfx('judge');if(scene==='village')SIGBAN={t:0,txt:(M?'小':'')+'世界王降臨',col:M?M.col:'#c070ff'}}
/* 結算獎勵（每個活動只領一次；依傷害排名） */
function wbClaim(ph){const S=WBS,R=wbRanks(),me=R.findIndex(e=>e.k===NET.me);STA.wbClaim=STA.wbClaim||{};if(!S||STA.wbClaim[S.id]||me<0)return;STA.wbClaim[S.id]=1;const rk=me+1,got=[];let g=0;STA.scr=STA.scr||{s:0,l:0};
  const RW=wbCurRw(),add=x=>{g+=x.g||0;if(x.s){STA.scr.s=(STA.scr.s||0)+x.s;got.push('祝福卷軸（小）×'+x.s)}if(x.l){STA.scr.l=(STA.scr.l||0)+x.l;got.push('祝福卷軸（大）×'+x.l)}for(let i=0;i<(x.mat||0);i++){const M=[BOSSMAT[10],BOSSMAT2[10],BOSSMAT3[10],BOSSMAT4[10]][Math.random()*4|0];pl.mats[M]=(pl.mats[M]||0)+1;got.push(matN(M)+' ×1')}if(x.egg){const c=1+Math.random()*4|0;PST().eggs[c]=(PST().eggs[c]||0)+x.egg;got.push('🥚 '+EGG_DEF[c].n+' ×'+x.egg)}};
  if(ph==='dead'){add(RW.join);if(rk<=10)add(RW.t10);if(rk<=3)add(RW.t3);if(rk===1){add(RW.t1);if(!S.mk)STA.wbMvp=(STA.wbMvp||0)+1}if(S.mk)STA.mwbKill=(STA.mwbKill||0)+1;else STA.wbKill=(STA.wbKill||0)+1}
  else add(RW.fail);
  STA.wbJoin=(STA.wbJoin||0)+1;pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;got.unshift(g.toLocaleString()+' G');cloudSave();wbShowResult(ph,R,rk,got)}
function wbShowResult(ph,R,rk,got){const el=document.getElementById('wbRes');el.innerHTML=`<div class="dbox wbbox">${wbMini()?`<img class="wbban mini" src="${wbIco()}" alt="">`:'<img class="wbban" src="img/wb/banner.webp" alt="">'}<h3>${ph==='dead'?'討伐成功！':wbNm()+' 離開了……'}</h3><p>${ph==='dead'?`${wbNm()} 被擊倒了${WBS.killer?`（最後一擊：${escH(WBS.killer)}）`:''}`:'時間內沒能擊倒，下次再一起挑戰！'}</p>
  <ol class="wbrk">${R.slice(0,8).map((e,i)=>`<li class="${e.k===NET.me?'me':''}"><b>${i+1}</b><span>${escH(e.n)}</span><em>${Math.round(e.d).toLocaleString()}</em></li>`).join('')}</ol><p class="wbgot">你是第 <b>${rk}</b> 名，獲得：${got.join('、')}</p><div class="dbt"><button type="button" class="pri" id="wbOk">太好了</button></div></div>`;el.hidden=false;sfx('level');document.getElementById('wbOk').onclick=()=>{el.hidden=true}}
/* 管理員：在阿瓈的「世界王」分頁設定開始時間（會發出公告） */
let wbDraft=null,wbAdmMsg='';
function rWbAdmin(){const S=WBS,ph=wbPhase();if(!wbDraft){const t=new Date(Date.now()+8*3600e3+30*60e3);wbDraft={dt:t.toISOString().slice(0,16),hp:3000000,dur:15}}
  const st={none:'目前沒有活動',sched:'已排定',live:'討伐進行中',dead:'已被擊倒',fail:'已結束（時間到）'}[ph];
  return `<div class="libox"><div class="lihd"><img src="img/wb/icon.webp" alt=""><div><b>世界王：深淵魔龍・尼德拉斯</b><p>狀態：${st}${S&&S.start&&ph!=='none'?`（${wbFmtT(S.start)} 開始，血量 ${(S.hp||0).toLocaleString()} / ${(S.max||0).toLocaleString()}）`:''}</p></div></div>
  <div class="wbadm"><label>開始時間（台灣時間）<input id="wbT" type="datetime-local" value="${wbDraft.dt}"></label><label>魔龍血量<input id="wbH" type="number" min="10000" step="100000" value="${wbDraft.hp}"></label><label>討伐時間（分鐘）<input id="wbD" type="number" min="3" max="120" value="${wbDraft.dur}"></label></div>
  <p class="hint2">血量參考：每位 Lv70 玩家（含隊友）每分鐘約可造成 10～30 萬傷害。設定後所有玩家會收到公告，時間一到魔龍就會出現在村莊東北的龍之祭壇。</p>
  <div class="svrow"><button data-act="wbset">設定並發出公告</button><button data-act="wbnow">立即開始</button><button data-act="wbcancel" ${ph==='none'?'disabled':''}>取消活動</button></div>${wbAdmMsg?`<p class="limsg">${wbAdmMsg}</p>`:''}<p class="hint2">這台裝置的管理員代碼：<b style="user-select:all;-webkit-user-select:all">${escH((typeof NET.uid==='function'&&NET.uid())||'（本機測試模式）')}</b><br>每台手機、電腦（甚至不同瀏覽器）的代碼都不一樣；要在這台裝置設定世界王或用大聲公，請把這串代碼加到 Firebase 的 admins。</p></div>`}
function wbTwToMs(v){const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v||'');if(!m)return NaN;return Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5])-8*3600e3}
mB.addEventListener('input',e=>{if(!wbDraft)return;const t=e.target;if(t.id==='wbT')wbDraft.dt=t.value;else if(t.id==='wbH')wbDraft.hp=+t.value;else if(t.id==='wbD')wbDraft.dur=+t.value});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='li'||!isAdmin())return;const a=b.dataset.act;if(!/^wb/.test(a))return;
  if(a==='wbcancel'){NET.kvUpd('wboss',{st:'cancel'});wbAdmMsg='已取消活動';NET.sendAnnounce('🐉 本次世界王討伐活動已取消').catch(()=>{});renderMenu();return}
  const hp=Math.max(10000,Math.round(wbDraft.hp||0)),dur=Math.min(120,Math.max(3,Math.round(wbDraft.dur||15)))*60e3,start=a==='wbnow'?Date.now()+3000:wbTwToMs(wbDraft.dt);
  if(!(start>Date.now()-60e3)){wbAdmMsg='❌ 開始時間要設定在未來';renderMenu();return}
  const id='wb'+Date.now();NET.kvSet('wboss',{id,start,dur,hp,max:hp,st:'sched',by:PNAME}).then(()=>{wbAdmMsg=`✔ 已設定：${wbFmtT(start)} 開始`;renderMenu()}).catch(err=>{wbAdmMsg=/permission/i.test(String(err&&(err.code||err.message)))?'❌ 這台裝置還沒有管理員權限：請把下方「管理員代碼」加到 Firebase 的 admins（電腦上設定過的那台不受影響）':'❌ 設定失敗：'+(err&&err.message||err);renderMenu()});
  NET.sendAnnounce(a==='wbnow'?'🐉 世界王「深淵魔龍・尼德拉斯」現在降臨灰燼村東北的龍之祭壇！快回村一起討伐！':`🐉 世界王「深淵魔龍・尼德拉斯」將於 ${wbFmtT(start)} 降臨灰燼村東北的龍之祭壇，準時回村一起討伐！`).catch(()=>{});sfx('level')});



/* --- 世界王預告：登入（或活動公布）時跳出預告視窗；開打前 10 分鐘、1 分鐘提醒 --- */
const wbCountdown=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),d=s/86400|0,h=s%86400/3600|0,m=s%3600/60|0,ss=s%60,p=n=>String(n).padStart(2,'0');return d?`${d} 天 ${h} 小時 ${p(m)} 分`:h?`${h}:${p(m)}:${p(ss)}`:`${p(m)}:${p(ss)}`};
let wbNoticeId=null,wbRemind={},wbDlgT=null;
function wbNotice(ph){const S=WBS;if(!S||(ph!=='sched'&&ph!=='live'))return;const left=S.start-Date.now();
  const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};if(wbNoticeId!==S.id+ph&&!menuOpen&&!talk&&!vis('gate')&&!vis('tut')&&!vis('evNote')&&!vis('xmNote')&&!vis('sgNote')&&evShown&&!vis('death')&&!vis('exitDlg')&&!vis('wbRes')){wbNoticeId=S.id+ph;wbShowNotice()}
  if(ph==='sched')for(const[k,t,msg]of[['10',6e5,'10 分鐘'],['1',6e4,'1 分鐘']])if(left<=t&&left>t-5e3&&!wbRemind[S.id+k]){wbRemind[S.id+k]=1;showAnn((wbMini()?'小':'')+'世界王即將降臨',`${wbNm()} 再 ${msg}就要出現在龍之祭壇！快到村莊東北集合`);logLoot(`${wbMini()?'👾 小':'🐉 '}世界王「${wbNm()}」再 ${msg}降臨！`);sfx('judge')}}
function wbShowNotice(){const S=WBS,el=document.getElementById('wbNote')||Object.assign(document.createElement('div'),{id:'wbNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const draw=()=>{const ph=wbPhase();if(ph!=='sched'&&ph!=='live'){close();return}const live=ph==='live';
    el.querySelector('.wbcd').innerHTML=live?`⚔ 討伐進行中・剩餘 <b>${wbCountdown(S.start+(S.dur||9e5)-Date.now())}</b>`:`距離降臨還有 <b>${wbCountdown(S.start-Date.now())}</b>`};
  const close=()=>{el.hidden=true;clearInterval(wbDlgT)};
  const live=wbPhase()==='live';
  el.innerHTML=`<div class="wbnb${wbMini()?' mini':''}"><img src="${wbMini()?wbIco(1):'img/wb/art.webp'}" alt=""><div class="wbnt"><small>${wbMini()?'MINI BOSS・小世界王':'WORLD BOSS・世界王'}${live?'討伐中':'預告'}</small><h3>${wbNm()}</h3>
    <p>${live?'已經降臨在村莊東北的「龍之祭壇」！':'將於 <b>'+wbFmtT(S.start)+'</b>（台灣時間）降臨在村莊東北的「龍之祭壇」'}<br>討伐時間 ${Math.round((S.dur||9e5)/6e4)} 分鐘，全服玩家一起攻擊、共用血量</p>
    <div class="wbcd"></div><p class="rw">🏆 參加 ${wbRwTxt(wbCurRw(),'join')}・前 10 名再加 ${wbRwTxt(wbCurRw(),'t10')}・前 3 名再加 ${wbRwTxt(wbCurRw(),'t3')}・第 1 名再加 ${wbRwTxt(wbCurRw(),'t1')}</p>
    <div class="dbt"><button type="button" class="pri" id="wbnOk">${live?'⚔ 前往龍之祭壇':'知道了'}</button></div></div></div>`;
  el.hidden=false;draw();clearInterval(wbDlgT);wbDlgT=setInterval(draw,1000);
  el.querySelector('#wbnOk').onclick=()=>{close();if(wbPhase()==='live'&&scene==='village')say('沿著小地圖前往東北的「龍之祭壇」！')};el.onclick=e=>{if(e.target===el)close()}}

/* ===== 世界王 v10.2：狂暴三階段、物理／魔法無效、走位機制 =====
   狂暴：血量 70%／50%／20% 各強化一次（出招更快、傷害提高、解鎖新招，並立刻施放「深淵審判」）。
   無效護盾：依活動開始後的時間切換（所有玩家同步）：每 24 秒有 8 秒「物理無效」或「魔法無效」輪流出現；最終狂暴時兩種輪流、不停切換。無效時只造成 10% 傷害。
   走位招式：龍尾橫掃（半場）、深淵新星（遠離）、內圈安全（靠近）、點名追擊（甩開）、深淵審判（躲進綠圈）。 */
const WBZ=[],WBZ_ATK={sweep:['龍尾橫掃','#ff5a5a'],nova:['深淵新星・遠離！','#c070ff'],donut:['虛空潮汐・靠近！','#7a60ff'],mark:['點名追擊','#ff8040'],judge:['深淵審判','#ff3a6a']};
const WBR=()=>({cx:WBX(),cy:WBY()});
function wbStage(E){const r=E.hp/(E.max||1);return r<.2?3:r<.5?2:r<.7?1:0}
function wbStance(){if(!WBS||!WBE||!WBS.start||WBS.mk)return null;const t=(Date.now()-WBS.start)/1000;if(t<0)return null;
  if((WBE.stg||0)>=3)return Math.floor(t/8)%2?'mag':'phys';const seg=t%24;return seg>=10&&seg<18?(Math.floor(t/24)%2?'mag':'phys'):null}
function wbStanceChip(){const st=wbStance(),g=WBE?WBE.stg||0:0;return `<div class="wbx">${g?`<span class="wbrg">🔥 狂暴 ${'ⅠⅡⅢ'[g-1]}</span>`:''}${st?`<span class="wbsh ${st}">${st==='phys'?'🛡 物理無效：改用技能、魔法隊友':'🔮 魔法無效：改用普通攻擊'}</span>`:''}</div>`}
let wbStLast=null;
function wbRage(E,g){const T=[,'狂暴 Ⅰ：龍尾與潮汐','狂暴 Ⅱ：點名追擊','狂暴 Ⅲ：最終狂怒'][g];SIGBAN={t:0,txt:T,col:'#ff4060'};sfx('boss');if(SET.shake)shake=.5;fxFlash&&fxFlash('#ff3050',.45);
  say(['','魔龍發出怒吼！出招變快，開始用尾巴橫掃半個祭壇！','魔龍雙眼發紅！會點名追擊玩家，傷害提高！','魔龍進入最終狂怒！護盾不停切換、連續出招！'][g]);logLoot(`🐉 深淵魔龍進入<b style="color:#ff6080">${T.split('：')[0]}</b>！`);
  sgLater(1.2,()=>{if(WBE===E&&E.hp>0)wbZoneCast(E,'judge')})}
function wbZoneCast(E,k){const[nm,col]=WBZ_ATK[k],R=WBR(),g=E.stg||0,pct=[.4,.45,.5,.6][g];SIGBAN={t:0,txt:nm,col};sfx('warnBig');E.st='roar';E.at=0;
  if(k==='sweep'){const side=pl.x>=R.cx?1:-1;WBZ.push({k,side,t:0,delay:1.7,pct,col})}
  else if(k==='nova')WBZ.push({k,t:0,delay:1.6,r:200,pct,col});
  else if(k==='donut')WBZ.push({k,t:0,delay:1.8,r:150,pct,col});
  else if(k==='mark')WBZ.push({k,t:0,follow:2.2,delay:3.1,r:70,x:pl.x,y:pl.y,pct:pct+.1,col});
  else if(k==='judge'){const zs=[];for(let tries=0;zs.length<(g>=3?2:3)&&tries<200;tries++){const a=Math.random()*PI*2,r=140+Math.random()*230,x=R.cx+Math.cos(a)*r,y=R.cy+Math.sin(a)*r*.62;if(!sgFree(x,y)||zs.some(z=>Math.hypot(z.x-x,z.y-y)<130))continue;zs.push({x,y,r:52})}
    WBZ.push({k,t:0,delay:3.6,zs,pct:g>=3?.7:.55,col});say('深淵審判！快躲進綠色光圈！')}}
function wbZoneHit(z,inside){const hitO=o=>Math.hypot(o.x-WBX(),o.y-WBY())<620&&inside(o);
  if(pl.hp>0&&hitO(pl)){if(pl.inv>0){}else{const dm=Math.round(pl.max*z.pct*dmM(pl)*(1-petP('def')));pl.hp=Math.max(0,pl.hp-dm);pop(pl.x,pl.y-54,dm,'#ff5a5a');burst(pl.x,pl.y-14,['#ff5a5a','#ffffff'],14,90);sfx('hurt');pl.inv=.3}}
  else if(pl.hp>0&&Math.hypot(pl.x-WBX(),pl.y-WBY())<620)pop(pl.x,pl.y-60,'閃過！','#7aff9a');
  for(const a of allies){if(a.ko>0||!hitO(a))continue;const dm=Math.round(a.max*z.pct*.8*dmM(a)*(1-petP('def')));a.hp=Math.max(0,a.hp-dm);pop(a.x,a.y-50,dm,'#ff5a5a');if(a.hp<=0){a.ko=12;a.combat=0;a.target=null;say(a.name+'倒下了……12 秒後會重新站起來')}}}
function wbZoneTick(dt){const R=WBR();for(let i=WBZ.length-1;i>=0;i--){const z=WBZ[i];z.t+=dt;
  if(z.k==='mark'&&z.t<z.follow){const k=Math.min(1,dt*5);z.x+=(pl.x-z.x)*k;z.y+=(pl.y-z.y)*k}
  if(z.k==='judge')for(const a of allies){if(a.ko>0)continue;let b=null,bd=1e9;for(const q of z.zs){const d=Math.hypot(q.x-a.x,q.y-a.y);if(d<bd){bd=d;b=q}}if(b&&bd>b.r*.5){const kk=Math.min(1,170*dt/bd);a.x+=(b.x-a.x)*kk;a.y+=(b.y-a.y)*kk;a.moving=true}}
  if(z.t<z.delay)continue;WBZ.splice(i,1);if(SET.shake)shake=.3;fxFlash&&fxFlash(z.col,.3);sfx('kill');
  if(z.k==='sweep'){wbZoneHit(z,o=>(o.x-R.cx)*z.side>-20);for(let j=0;j<8;j++)burst(R.cx+z.side*(60+j*55),R.cy+(Math.random()-.5)*160,[z.col,'#ffffff'],6,90)}
  else if(z.k==='nova'){wbZoneHit(z,o=>Math.hypot(o.x-R.cx,(o.y-R.cy)/.62)<z.r);fxRing&&fxRing(R.cx,R.cy,z.col,30,z.r,.5,6)}
  else if(z.k==='donut'){wbZoneHit(z,o=>Math.hypot(o.x-R.cx,(o.y-R.cy)/.62)>z.r);fxRing&&fxRing(R.cx,R.cy,z.col,z.r,520,.6,8)}
  else if(z.k==='mark'){wbZoneHit(z,o=>Math.hypot(o.x-z.x,(o.y-z.y)/.75)<z.r);burst(z.x,z.y-10,[z.col,'#ffffff'],30,130)}
  else if(z.k==='judge'){wbZoneHit(z,o=>!z.zs.some(q=>Math.hypot(q.x-o.x,(q.y-o.y)*1.2)<q.r));for(const q of z.zs)fxRing&&fxRing(q.x,q.y,'#7aff9a',q.r,q.r+20,.5,3)}}
  const st=wbStance();if(st!==wbStLast){wbStLast=st;if(st){SIGBAN={t:0,txt:st==='phys'?'鐵鱗：物理無效！':'魔障：魔法無效！',col:st==='phys'?'#e0e8ff':'#d090ff'};sfx('warnBig')}}}
function drawWBZones(){if(scene!=='village'||!WBZ.length)return;const R=WBR(),X=R.cx-camX,Y=R.cy-camY,pul=.5+.5*Math.sin(time*12);ctx.save();
  for(const z of WBZ){const p=Math.min(1,z.t/z.delay);ctx.globalAlpha=.18+.3*p;ctx.fillStyle=z.col;ctx.strokeStyle=z.col;ctx.lineWidth=3;
    if(z.k==='sweep'){ctx.beginPath();ctx.ellipse(X,Y,600,380,0,z.side>0?-PI/2:PI/2,z.side>0?PI/2:PI*1.5);ctx.closePath();ctx.fill();ctx.globalAlpha=.7;ctx.stroke();ctx.globalAlpha=.9;ctx.font="900 22px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('←　快到另一邊！　→'.slice(0,99),X-z.side*160,Y-120)}
    else if(z.k==='nova'){ctx.beginPath();ctx.ellipse(X,Y,z.r,z.r*.62,0,0,7);ctx.fill();ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(X,Y,z.r*p,z.r*.62*p,0,0,7);ctx.stroke()}
    else if(z.k==='donut'){ctx.beginPath();ctx.ellipse(X,Y,600,600*.62,0,0,7);ctx.ellipse(X,Y,z.r,z.r*.62,0,0,7,true);ctx.fill('evenodd');ctx.globalAlpha=.9;ctx.strokeStyle='#9affb8';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(X,Y,z.r,z.r*.62,0,0,7);ctx.stroke()}
    else if(z.k==='mark'){const mx=z.x-camX,my=z.y-camY,lock=z.t>=z.follow;ctx.globalAlpha=lock?.35+.3*pul:.25;ctx.beginPath();ctx.ellipse(mx,my,z.r,z.r*.75,0,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.stroke();ctx.font="900 15px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(lock?'快離開！':'點名中…',mx,my-z.r*.75-8)}
    else if(z.k==='judge'){for(const q of z.zs){const qx=q.x-camX,qy=q.y-camY;ctx.globalAlpha=.35;ctx.fillStyle='#2aff6a';ctx.beginPath();ctx.ellipse(qx,qy,q.r,q.r/1.2,0,0,7);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle='#9affb8';ctx.beginPath();ctx.ellipse(qx,qy,q.r,q.r/1.2,0,-PI/2,-PI/2+PI*2*(1-p));ctx.stroke();ctx.fillStyle='#dfffe8';ctx.font="bold 11px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.fillText('SAFE',qx,qy+4)}
      ctx.globalAlpha=.08+.12*p;ctx.fillStyle=z.col;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=.4+.4*pul;ctx.strokeStyle='#ff4060';ctx.lineWidth=5;ctx.strokeRect(3,3,VW-6,VH-6)}}
  ctx.restore()}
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
/* ===== 破關後內容：困難模式、今日挑戰、無盡裂隙 =====
   MOD 是這一趟地下城的難度／獎勵倍率；floorTune() 套用血量與傷害，dropGold／gainExp 套用金幣與經驗。 */
let MOD=null,hardOn=false;
const twWeek=()=>{const d=new Date(Date.now()+8*3600e3),day=(d.getUTCDay()+6)%7,mon=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-day));return mon.toISOString().slice(0,10)};
const chDone=c=>!!({1:cleared,2:cleared2,3:cleared3,4:cleared4}[c]||{})[10];
const fourMat=()=>[BOSSMAT[10],BOSSMAT2[10],BOSSMAT3[10],BOSSMAT4[10]][Math.random()*4|0];
function modApply(){if(!MOD)return;for(const m of slimes){if(m.hp<=0||m.kind==='wboss')continue;m.hp=m.max=m.ghost=Math.max(1,Math.round((MOD.kind==='rift'&&m.kind==='boss'?Math.max(m.hp,RIFT_BOSS_HP):m.hp)*MOD.hp));if(m.dmg)m.dmg=Math.round(m.dmg*MOD.dmg);if(m.kind==='boss')m.dmgMul=(m.dmgMul||1)*MOD.dmg}}
/* 今日挑戰：每天固定一隻魔王（依台灣日期），血量 ×1.6、傷害 ×1.4，每天第一次打倒有大獎 */
/* 今日挑戰：從玩家已經打過的樓層中挑一層（每天固定，當天之內不會變） */
function dailyPick(){const day=twDay();const K=STA.dailyPk;if(K&&K.day===day)return K;let h=7;for(const c of day+(NET.me||''))h=(h*131+c.charCodeAt(0))%100003;
  const L=[];for(const ch of[1,2,3,4]){const CL={1:cleared,2:cleared2,3:cleared3,4:cleared4}[ch];for(let f=1;f<=10;f++)if(CL[f])L.push([ch,f])}const p=L.length?L[h%L.length]:[1,1];STA.dailyPk={ch:p[0],f:p[1],day};return STA.dailyPk}
function floorUnlocked(ch,f){const CL={1:cleared,2:cleared2,3:cleared3,4:cleared4}[ch];return chOpen(ch)&&(f===1||CL[f-1]||CL[f])}
/* 無盡裂隙：全破後開放，一層比一層強（第四章地圖隨機），每週排名 */
const RIFT_BOSS_HP=583200*1.05;/* 4-10 阿偉的血量；裂隙第 1 層魔王約是它的 1.2 倍，之後每層再加 */
function riftEnter(n,run){const f=1+Math.random()*9|0;run=run||{b:{}};run.c=riftCurseRoll(n);MOD={kind:'rift',n,hp:1.15+.16*(n-1),dmg:1.1+.08*(n-1),gold:1+.12*n,exp:1+.1*n,run};
  if(run.c==='flesh')MOD.hp*=1.35;if(run.c==='claw')MOD.dmg*=1.25;if(run.c)MOD.gold*=1.5;closeMenu();enterDungeon(f,4);
  setTimeout(()=>{if(!MOD||MOD.kind!=='rift')return;say(`🌀 無盡裂隙 第 ${n} 層：打倒這層的魔王就能繼續深入（敵人血量 ×${MOD.hp.toFixed(2)}、傷害 ×${MOD.dmg.toFixed(2)}）`);if(run.c){const C=RCURSE[run.c];say(`☠ 這一層的詛咒：${C.ic} ${C.n}（${C.d}），金幣 +50%`)}},1400)}
function riftBest(){const R=STA.rift||{};return{best:R.best||0,wb:R.w===twWeek()?R.wb||0:0}}
function modBossDead(){if(!MOD)return;const M=MOD,key=curCh+'-'+curFloor;
  if(M.kind==='hard'){STA.hard=STA.hard||{};const first=!STA.hard[key];STA.hard[key]=1;const mt=fourMat();if(Math.random()<.5||first){pl.mats[mt]=(pl.mats[mt]||0)+1;logLoot('困難模式額外掉落：'+matN(mt))}say(`🔥 困難模式 ${key} ${first?'首次':''}通關！`)}
  else if(M.kind==='daily'){if(STA.dailyBoss!==M.day){STA.dailyBoss=M.day;STA.dailyN=(STA.dailyN||0)+1;const g=Math.round(30000*(1+pl.lv/25));pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;STA.scr=STA.scr||{s:0,l:0};STA.scr.l=(STA.scr.l||0)+2;const mt=fourMat();pl.mats[mt]=(pl.mats[mt]||0)+1;logLoot(`🏅 今日挑戰完成！獲得 ${g.toLocaleString()} G、祝福卷軸（大）×2、${matN(mt)}`);sfx('level')}else say('今天的挑戰獎勵已經領過了，明天再來！')}
  else if(M.kind==='rift'){const n=M.n,R=STA.rift=STA.rift||{};R.best=Math.max(R.best||0,n);if(R.w!==twWeek()){R.w=twWeek();R.wb=0}R.wb=Math.max(R.wb||0,n);const g=Math.round(4000*n*(1+pl.lv/50));pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;const got=[g.toLocaleString()+' G'];STA.scr=STA.scr||{s:0,l:0};
    if(n%5===0){STA.scr.l=(STA.scr.l||0)+1;got.push('祝福卷軸（大）×1')}else{STA.scr.s=(STA.scr.s||0)+1;got.push('祝福卷軸（小）×1')}if(n%10===0){const mt=fourMat();pl.mats[mt]=(pl.mats[mt]||0)+1;got.push(matN(mt))}logLoot(`🌀 裂隙第 ${n} 層突破！獲得 ${got.join('、')}`);cloudSave();setTimeout(()=>{if(MOD&&MOD.kind==='rift')say(`🌀 樓梯出現了！走上樓梯選一個祝福、前往第 ${n+1} 層，或按「退出」回村`)},1600)}}
function riftAsk(n){if(scene!=='dungeon'||!MOD||MOD.kind!=='rift')return;const R=MOD.run=MOD.run||{b:{}},el=document.getElementById('exitDlg');menuOpen='exitdlg';const off=riftOffer(n);
  el.innerHTML=`<div class="dbox rfBox"><h3>🌀 裂隙第 ${n} 層突破！</h3><p>本週最佳：第 ${riftBest().wb} 層・歷史最佳：第 ${riftBest().best} 層</p><p class="rfT">選一個祝福帶進第 ${n+1} 層（這趟冒險都有效，可以重複疊加）</p><div class="rfC">`+
    off.map(k=>{const B=RBOON[k],v=R.b[k]||0;return `<button type="button" class="rfCard" data-k="${k}"><i>${B.ic}</i><b>${B.n}${v?` <small>Lv ${v}→${v+1}</small>`:''}</b><span>${B.d}</span></button>`}).join('')+
    `</div><div class="rfHave"><small>目前的祝福</small>${riftBoonList(R)}</div><p class="hint2">第 2 層起每層會隨機附一個詛咒（那層金幣 +50%）。回村就結束這趟冒險，下次從第 1 層重新開始。</p><div class="dbt"><button type="button" id="rfBack">🏠 回村（結束冒險）</button></div></div>`;el.hidden=false;
  const close=()=>{el.hidden=true;if(menuOpen==='exitdlg')menuOpen=null};
  for(const b of el.querySelectorAll('.rfCard'))b.onclick=()=>{const k=b.dataset.k;R.b[k]=(R.b[k]||0)+1;delete R.off;close();sfx('level');logLoot(`🌀 獲得裂隙祝福：<b class="ac">${RBOON[k].ic} ${RBOON[k].n}</b>（${RBOON[k].d}）`);riftEnter(n+1,R)};
  document.getElementById('rfBack').onclick=()=>{close();exitDungeon(false)}}
/* 地城樓層選單上方的「挑戰」區 */
function rChallenge(){const D=dailyPick(),dOk=floorUnlocked(D.ch,D.f),dDone=STA.dailyBoss===D.day,rb=riftBest(),full=fullClear(),C=floorCh,hOk=chDone(C);
  return `<div class="chl">
  <button class="chl1" data-act="chdaily" ${dOk&&!dDone?'':'disabled'} title="今日挑戰：${D.ch}-${D.f} ${bossNm(D.f,D.ch)}（血量 ×1.6、傷害 ×1.4）。每天第一次打倒可得金幣、祝福卷軸（大）×2、四大魔王素材"><span>🏅</span><b>今日挑戰 ${D.ch}-${D.f}</b><small>${dDone?'✓ 今日已完成':dOk?bossNm(D.f,D.ch)+'・強化版':'🔒 尚未解鎖這一層'}</small></button>
  <button class="chl1 rift" data-act="chrift" ${full?'':'disabled'} title="無盡裂隙：一層比一層強，每層都有獎勵，每週排名"><span>🌀</span><b>無盡裂隙</b><small>${full?`本週 ${rb.wb} 層・最佳 ${rb.best} 層`:'🔒 四章全破後開放'}</small></button>
  <button class="chl1 hard${hardOn&&hOk?' on':''}" data-act="chhard" ${hOk?'':'disabled'} title="困難模式：血量 ×2.2、傷害 ×1.7；金幣 ×2、經驗 ×1.6，魔王有機會額外掉落四大魔王素材"><span>🔥</span><b>困難模式：${hardOn&&hOk?'開啟':'關閉'}</b><small>${hOk?(hardOn?'點下方樓層以困難模式進入':'敵人 ×2.2 血・獎勵加倍'):'🔒 打倒本章大魔王後開放'}</small></button></div>`}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='floor')return;const a=b.dataset.act;
  if(a==='chhard'){hardOn=!hardOn;sfx('ui');renderMenu();e.stopImmediatePropagation();return}
  if(a==='chdaily'){const D=dailyPick();MOD={kind:'daily',day:D.day,hp:1.6,dmg:1.4,gold:1.3,exp:1.3};closeMenu();enterDungeon(D.f,D.ch);e.stopImmediatePropagation();return}
  if(a==='chrift'){riftEnter(1);e.stopImmediatePropagation();return}
  if(a==='floor'){const[C,f]=b.dataset.v.split('-').map(Number);MOD=hardOn&&chDone(C)?{kind:'hard',hp:2.2,dmg:1.7,gold:2,exp:1.6}:null}},true);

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
/* --- 登入畫面 --- */
const CHANGELOG=[
 ['v15.8','2026/12/25',['🐉 修正世界王出現兩隻、其中一隻打不到而且世界王結束後還留在場上：進地城前的畫面快照不再把舊的世界王帶回來','場上只會保留目前這一隻世界王']],
 ['v15.7','2026/12/25',['🌀 修正無盡裂隙自動掛機有時停在樓梯附近不上樓','同一個目標連續卡住時，接下來 4 秒無視地上殘留範圍直接走過去；離樓梯很近時直接走上去','裂隙已經結束時自動停止掛機，不會原地打轉','修正掛機選單裡某些已通關的樓層按不下去（例如 4-9）：改成跟樓層選單一樣，這一層打過就能選']],
 ['v15.6','2026/12/25',['🤖 修正自動掛機在 4-6 等樓層卡在通道口左右抖動：小怪與寶箱兩個目標輪流把隊伍往反方向拉','選定目標後至少追 1.5 秒；追擊中的小怪距離門檻放寬，不再在門檻邊緣反覆切換','新增原地看門狗：5 秒內幾乎沒移動就自動繞路，並暫時略過那個目標 12 秒']],
 ['v15.5','2026/12/25',['🎨 樣式表大整理：移除 113 條被後面規則覆蓋、永遠不會生效的樣式，以及 11 段已經沒有元件在用的舊樣式（舊版每週日程等）','畫面外觀完全不變（逐一比對三種螢幕尺寸下所有元件的最終樣式）']],
 ['v15.4','2026/12/25',['🤖 自動掛機加入 40 隻魔王的專屬策略（參考外掛的策略清冊）：每隻魔王有自己的預警邊距、閃避方式與閃避後停攻時間','遇到「反射之盾」會完全停攻並拉開距離；「鐵壁」只停一般攻擊、改用技能；「聖光護盾」時不放技能','需要橫移閃避的魔王（光束、交叉預警）會把光束的安全距離加大；需要拉開距離的魔王會站得更遠']],
 ['v15.3','2026/12/24',['🛡 存檔安全：每次存檔都帶版本號，雲端只接受比較新的版本；舊裝置的舊進度會被資料庫直接拒絕，不會再蓋回去','☁ 雲端自動備份：每小時一份、保留最近 5 份，可以在「存檔 → 雲端備份」一鍵還原','資料庫規則收緊：帳號建立時間與名稱不能被改、存檔與排行資料格式會檢查、等級最高 300']],
 ['v15.2','2026/12/24',['聊天視窗分成「聊天」與「掉落」兩個分頁（像仙境傳說一樣），掉落紀錄不會再洗掉玩家聊天；沒看的分頁會顯示未讀數','新詞條：攻擊速度 +25%、分裂攻擊（多射 2 發扇形子彈）、一般攻擊穿透、對魔王傷害 +20%','素質分配的 ＋／－ 可以長按連續加點，越按越快','同一個帳號在第二台裝置登入時，第一台會自動登出並停止存檔，避免進度被舊裝置蓋回去','聖誕兌換：四樣都兌換完後，多的拐杖糖可以無限兌換祝福卷軸（小 50 根、大 200 根）','等級上限 300：299 升 300 的經驗需求大幅提高，300 等為滿等']],
 ['v15.1','2026/12/21',['修正：自動掛機有時會卡在原地不動（最常見是要開寶箱時卡在牆角），現在 3 秒沒有更接近目標就會自己換條路走','同一個寶箱連續卡住 3 次會先跳過，不會整趟停住；找路時也會避開柱子、木桶等擺設']],
 ['v15.0','2026/12/10',['🤖 新功能「自動掛機」（官方內掛）：上方選單的「🤖 掛機」或按 F8，所有玩家都能用，成績照常計算','六種模式：巡邏打怪、地城尋王、單層完整攻略（選普通／困難、章、關，重複 1～50 次）、困難連續突破、今日挑戰、無盡裂隙','自動找路、開寶箱、打王、走樓梯、選裂隙祝福；倒下時會在魔王房門口重來（最多 3 次）','自動閃避：預警圈、彈幕、光束、擴散環、地雷、隕石、審判綠圈都會躲；可勾選是否使用技能與必殺','掛機時按方向鍵或搖桿可以手動接手，放開 1.5 秒後繼續；畫面上方會顯示掛機狀態與「停止」按鈕']],
 ['v14.8','2026/12/09',['⏸ 必殺技停格：主角或隊友發動必殺技、立繪演出的約 1 秒內戰鬥會整個暫停（魔物、子彈、招式都定住），演完再繼續；一般技能不會停；世界王與小世界王戰鬥（多人同步）不會停格','可以在 設定 → 畫面 → 必殺技停格 關閉']],
 ['v14.7','2026/12/09',['修正：部分魔王招牌技（例如星座連線）的光束、範圍特效在地城裡消失的問題（世界王沒開時會把地城魔王的特效一起清掉）','必殺技改成「立繪」演出：斜切大橫幅＋放大的全身像素立繪＋表情頭像＋集中線與白閃','主角與隊友施放技能時腳下會出現光圈、光柱與火花，更有打擊感','技能名稱提示字往上移，不會再蓋住頭頂和名字','暴擊更強烈：大字放大彈跳的金色傷害數字、白色十字閃光、放射光線、火花與畫面震動']],
 ['v14.6','2026/12/08',['🏰 魔物攻城加入阿瓈的「每週日程」（一、三、五、日 16:00），攻城日登入時會跳出攻城公告與倒數','🏆 排行榜新增「競技場」分頁（積分、勝場）；影子競技場裡也有「排行」按鈕','✦✦ MAX 裝備（+5 且 5 星）可以在鐵匠鋪打造「第二詞條」，不會和第一個詞條重複，兩個詞條同時生效','登入畫面改版：標題逐字落下並閃著火光、背景緩慢推移、飄起火星與霧氣、登入框與按鈕的光效，登入後黑幕淡出進入遊戲']],
 ['v14.5','2026/12/08',['效能與發熱檢查：左上角狀態框拿掉背景模糊（它每一幀都要重新模糊後面的畫面，是手機發熱來源之一）','魔物攻城的紅光改成只變透明度的動畫，不再每幀重繪整個畫面；手機上攻城時的畫面更順（約 24 → 30 fps）','影子競技場在省電模式也維持 30fps，背景不再做模糊','HD-2D 每幀少做幾次重複計算','整理程式碼：移除沒用到的函式與樣式']],
 ['v14.4','2026/12/08',['🌦 天氣改成全服共用：每 20 分鐘依季節決定一次，所有玩家看到同一種天氣','天氣影響戰鬥（地城裡也有效）：晴＝火屬性 +20%、攻擊 +5%；陰＝經驗 +10%；雨＝水屬性 +20%、火屬性 -20%、移速 -5%；霧＝受到傷害 -10%','新天氣「雷雨」：每隔幾秒落雷劈中附近的敵人；「雪」（只有冬天）：敵人移動變慢 20%、火屬性 +10%','季節依台灣月份：春＝經驗 +10%；夏＝攻擊 +8%、受到傷害 +5%；秋＝金幣與素材 +15%；冬＝受到傷害 -8%','小地圖下方顯示天氣與季節圖示，滑鼠移上去可以看到目前的效果；天氣變化時也會提示']],
 ['v14.3','2026/12/08',['🎬 四大魔王劇情：每章第 10 層的大魔王（阿鴻、阿稭、阿智、阿偉）第一次登場與第一次被打倒時，都有一段過場劇情','過場時上下黑邊滑入、鏡頭推近魔王、對話逐字顯示；點畫面或按 J 下一句，可以隨時「跳過」','帶著的隊友會加入對話；第四章結束後是「灰燼村 第一部・完」','劇情只會自動播一次；無盡裂隙與今日挑戰不會播放']],
 ['v14.2','2026/12/08',['⚔ 新增「影子競技場」：在排行榜南邊的紫色石碑進入，挑戰其他玩家的影子（主角＋上場隊友），雙方都由 AI 戰鬥','開戰前畫面分上下：上半部是對手的影子陣型，下半部可以用滑鼠或手指拖曳擺放自己的隊伍','你擺的陣型也會變成你的防守陣型；可以在競技場單獨調整防守陣型','依積分配對對手，沒有其他玩家時會有練習影子；贏了加積分、得金幣，每天首勝送祝福卷軸（小）','每天 10 場；戰鬥最長 60 秒，時間到依剩餘血量判定勝負；可以按「加速」']],
 ['v14.1','2026/12/08',['🏰 新活動「魔物攻城」：每週一、三、五、日 16:00～16:15（台灣時間），魔物從東邊石門沿著大路攻向噴水池廣場','所有在村莊的玩家一起守城：魔物攻進廣場會扣全村共用的城門耐久，15 分鐘後耐久還在就算守住','開始前 10 分鐘會預告；畫面上方顯示城門耐久、剩餘時間、擊退數與前三名','守住且擊退 10 隻以上：金幣、祝福卷軸（大）×2、四大魔王素材；沒守住也有參加獎','攻城魔物只給經驗、不掉金幣和素材；偶爾會出現體型較大的精英魔物（算 3 隻）','站著發呆 1 分鐘以上不會再生出魔物，不會拖累大家']],
 ['v14.0','2026/12/08',['🎬 HD-2D 畫面：鏡頭往後傾斜，整個世界有遠近透視（上面遠、下面近），主角那一列保持原比例不變形','遠景與近景自動景深模糊、燈火與魔法有泛光，夜晚的光更明顯','人物、怪物仍是原本的像素圖，所有玩法、判定都不變；名牌與滑鼠瞄準會跟著鏡頭換算','改用 WebGL 處理景深與泛光，比舊版的景深效果更省電','設定 → 畫面 → HD-2D 畫面 可以切回經典 2D；裝置不支援時會自動用經典 2D']],
 ['v13.3','2026/12/08',['無盡裂隙升級成 Roguelike 冒險：每突破一層，走上樓梯可以「三選一」裂隙祝福，整趟冒險都有效、可以重複疊加','9 種祝福：狂戰之心（攻擊）、鐵壁誓約（減傷）、生命之泉（最大 HP）、時之沙（冷卻）、嗜血（擊殺回血）、疾風步伐（移速）、貪婪（金幣）、求知（經驗）、尋寶直覺（素材）','第 2 層起每層隨機一個詛咒（血肉之軀、鋒利爪牙、黑暗、脆弱、泥沼、遲鈍），詛咒層金幣 +50%','回村就結束這趟冒險，下次從第 1 層、沒有祝福重新開始；每週排行規則不變']],
 ['v13.2','2026/12/08',['新增「英雄練功場」：英雄祝福東邊的空地會不斷生出魔物，沒帶上場的隊友會自己過去打怪練功','練功場依時間給經驗：線上每分鐘約 3% 升級經驗，落後主角越多練得越快（每落後 10 級多 1 倍，最多 5 倍），離線減半、最多累積 12 小時，下次登入會跳出離線報告','隊友最高練到主角的等級；練功場只給經驗，不會掉金幣、素材、裝備或寵物蛋','練功場的魔物只給隊友打，不會攻擊主角','和休憩所隊友聊天時可以看到練功資訊']],
 ['v13.1','2026/12/08',['✨ 大改版第三階段：畫面升級','魔王登場演出：進到魔王房時，上下黑邊滑入、魔王名稱大字橫幅登場（不暫停戰鬥）','地城牆下的陰影更深更柔和，房間更有高度感','地城裡飄著火光塵埃，白天村莊有細小光點','噴水池水面會閃爍反光','光影效果可在 設定 → 畫面 → 2.5D 立體效果 一起關閉']],
 ['v13.0','2026/12/08',['🔥 大改版第二階段：全新介面「餘燼玻璃」','所有選單換成暖炭色半透明面板、細金邊與餘燼火光標題','分頁改成膠囊式切換列，選到的項目、按鈕統一用餘燼橘標示','主角／隊友狀態、右上按鈕、小地圖、聊天列、對話框、說明提示全部換上同一套風格','功能、位置與操作方式完全不變']],
 ['v12.4','2026/12/08',['⚙️ 大改版第一階段：引擎效能重寫（玩法完全不變）','光影改用一半解析度計算，耗時剩原本約 1/3，光暈邊緣也更柔和自然','畫面外的魔物、玩家、村民不再排進繪製清單；白天不計算螢火蟲光源','整體每幀繪圖時間約減少 40%，手機更涼、更省電']],
 ['v12.3','2026/12/08',['🏠 2.5D 立體效果上線（設定 → 畫面 可關閉）：白天房子、樹、路燈會依照自己的形狀投出影子，影子方向跟著遊戲時間從早到晚移動','鏡頭移動時，房子和樹的上半部會跟著微微透視，更有立體感','走到房子或樹後面時，會淡淡顯示主角和隊友，不會整個被擋住','人物、場景的畫風完全不變']],
 ['v12.2','2026/12/07',['聖誕拐杖糖兌換數量調整：聖誕老人帽 300、聖誕老人外套 400、聖誕老人褲 300、聖誕麋鹿 600','聖誕問答分頁加上諾艾兒的全身立繪','諾艾兒的視窗換上聖誕風格：紅綠配色、金邊、拐杖糖條紋、花圈與鈴鐺，還會飄雪','聖誕活動期間，登入時會跳出聖誕活動公告（跟今日活動、世界王公告一樣）','聖誕樹掛上黃、紅、綠三色燈串，會輪流閃爍；晚上更亮還有光暈，樹頂星星也會發光']],
 ['v12.1','2026/12/07',['🎄 聖誕活動開跑（12/1～12/31）！噴水池前來了聖誕少女「諾艾兒」','聖誕問答：10 題全部答對可以拿到 100 根拐杖糖（答錯可以重新挑戰，每年一次）','活動期間打倒魔物有 70% 機率掉拐杖糖，可以兌換聖誕老人帽（150）、聖誕老人外套（200）、聖誕老人褲（150）、聖誕麋鹿寵物（300）','兌換的聖誕服飾會放進服飾店的衣櫃','村莊下雪了，還有聖誕樹、禮物和拐杖糖裝飾']],
 ['v12.0','2026/12/07',['服飾店新增「衣櫃」分頁：買過的帽子、上衣、褲子都集中在這裡，可以試穿、換穿或脫下','未來活動的特殊服飾也會放進衣櫃','修正：手機聊天收成一行時，展開後顯示的不是最新訊息、還要自己往下滑']],
 ['v11.9','2026/12/07',['左上角的增益狀態（攻擊、雙防、敏捷、防禦）改成疊在頭像下緣的小標籤，不再把 HP／MP／EXP 往下擠；手機精簡畫面只顯示圖示與秒數']],
 ['v11.8','2026/12/07',['修正：世界王（含小世界王）倒下後，還沒落下的招式範圍（例如「快到另一邊！」）會一直留在地上']],
 ['v11.7','2026/12/07',['手機：裝備清單改成兩行，裝備名稱不再被擠成直排','手機：商人賣素材與英雄祝福的清單改成兩行，「全部繳交」等按鈕不再互相擠壓']],
 ['v11.6','2026/12/07',['手機：聊天收成一行時，攻擊與技能鍵往下移，貼齊聊天列','手機：小地圖與右側資訊縮小']],
 ['v11.5','2026/12/07',['手機發熱改善：打開選單或死亡畫面時，背景停止重畫（原本每秒重畫 60 次）','新增「流暢 60fps」設定：手機預設省電 30fps，比較不會發熱、也比較省電；想要更順可以到 設定 → 畫面 打開','地城背景只保留最近 3 層，連打很多層不會越來越吃記憶體','名牌只在位置有變化時才更新，減少手機負擔','精簡戰鬥畫面（手機預設開啟，設定 → 畫面 可關閉）：角色、技能、隊伍、寵物、存檔、設定收進右上「☰」；隊友只顯示頭像與血／魔條；聊天預設收成一行，點一下展開；直式時魔王血條不再壓到隊友']],
 ['v11.4','2026/12/07',['修正：貼在魔王身上時，身體碰撞的無敵時間會把魔王的招式擋掉，看起來像魔王不攻擊；現在貼身一樣會吃到魔王的招式']],
 ['v11.3','2026/12/06',['升星需求調降（裝備與寵物都一樣）：升 1 星要 1 件／隻，2 星 2、3 星 3、4 星 4、5 星 5，從 0 升到滿星總共 15（原本是 31）']],
 ['v11.2','2026/12/06',['角色面板的攻擊力、魔法攻擊、移動速度會算進寵物加成並標示 🐾，防禦力旁顯示寵物減傷']],
 ['v11.1','2026/12/06',['寵物詳情會標示「生效中」或「帶上場才有效果」：只有帶在身上的那一隻寵物，能力才會生效']],
 ['v11.0','2026/12/06',['修正：重刷打過的關卡時，王房的寶箱和樓梯沒有清掉；現在要再打倒魔王才會出現','強化 +5 又升到 5 星的裝備會變成彩色外框、彩色名字，名字後面顯示 MAX']],
 ['v10.9','2026/12/06',['手機打字時，聊天視窗會移到鍵盤上方，看得到自己打的字','世界王戰鬥期間不能交易：靠近玩家不會跳出交易，也不會收到交易邀請（按 J 就是攻擊）']],
 ['v10.8','2026/12/06',['修正：已排好的大世界王會卡住比它更早的小世界王，導致小世界王不出現','修正：儲存大世界王排程時會把小世界王排程洗掉']],
 ['v10.7','2026/12/06',['困難模式要先通過上一章的困難 10 層才會解鎖下一章（例如 1-10 破關才開 2-1）','困難模式的通關層數也算進冒險進度排行']],
 ['v10.6','2026/12/06',['重複取得的裝備變成獨立的一件，主角和隊友可以各穿一件同樣的裝備，強化、詞條、星數也各自分開','裝備升星改成自己選要消耗哪幾件相同的裝備（裝備中的不能當材料）','寵物可以改名字','等級排行榜會顯示寵物的名字']],
 ['v10.5','2026/12/05',['已經擁有的裝備還是會再掉落，重複的裝備可以在鐵匠鋪幫原裝備升星（需要 1／2／4／8／16 件，最高 5 星，每星能力 +8%）','信箱可以刪除已領取或已讀的信件，也能一次刪除全部已讀','無盡裂隙修正：遇到打過的關卡不會一進來就有樓梯，要打倒魔王才會出現，而且一樣算一層；小地圖下方改顯示「無盡裂隙 第 N 層」','修正登入時會短暫看到已經離線的玩家出現在線上名單和村莊裡']],
 ['v10.4','2026/12/05',['寵物可以孵出重複的寵物，每一隻都能分開帶著練等級','寵物升星改成用相同種類的寵物當材料（可自己選要用哪幾隻），不再消耗蛋','排行榜「世界王討伐」次數包含小世界王','阿瓈每週日程改版：每天一列，第一格是加倍活動，後面依時間排出世界王和小世界王，世界王格特別華麗','無盡裂隙改版：每層只有 2 個小房間和魔王房，打倒魔王後走上樓梯直接前往下一層；裂隙魔王強度從第 1 層起就高於 4-10','寵物蛋掉落機率提高：1～9 層魔王 4%→8%，第 10 層 10%→18%（困難模式、無盡裂隙一樣加倍）']],
 ['v10.3','2026/12/05',['新增 8 隻「小世界王」：炎龍、巨型史萊姆王、獸人戰將、暗影狼王、骷髏騎士團長、古樹精、幽魂鬼火、岩石巨像，各有專屬招式與特效，血量 50% 以下狂暴','小世界王一樣在龍之祭壇出現，時段與獎勵由管理員在阿瓈設定，每週日程與登入公告也會顯示']],
 ['v10.2','2026/12/05',['世界王大改版：血量 70%／50%／20% 各進入一次狂暴（出招更快、傷害提高、解鎖新招）','世界王會輪流張開「物理無效」「魔法無效」護盾，要切換攻擊方式（普攻是物理、技能和法師治療隊友是魔法）','新增走位招式：龍尾橫掃半場、深淵新星（遠離）、虛空潮汐（靠近）、點名追擊、深淵審判（躲進綠圈）','世界王可以一天開打多場，獎勵可由管理員設定','排行榜新增「屠龍次數」']],
 ['v10.1','2026/12/05',['寵物改成跟在玩家和第一位隊友之間','寵物有自己的按鈕（右上「寵物」，快捷鍵 Y）','強化、打造詞條、購買等操作後，清單會停在原本的位置，不再跳回最上面','孵化中的蛋不再顯示在畫面上','今日挑戰改成從你已經打過的樓層中挑一層']],
 ['v10.0','2026/12/05',['新增寵物系統：魔王會掉寵物蛋（困難模式、無盡裂隙機率加倍），帶著蛋打怪就會孵化；14 種寵物（含 2 種稀有），每隻隨機一種被動，可升到 Lv 10、升到 5 星，星數越高外觀越華麗；在「隊伍 → 寵物」管理，其他玩家與等級排行榜也看得到你的寵物','1～9 層魔王出招間隔變長一點、傷害再 ×0.9','魔王房裡隊友會自由走位攻擊，不再被強制拉回玩家身邊','四大魔王新增招式（十字光柱、包圍圈、旋轉彈幕、追蹤落雷等）；阿智的兩個小孩變強，打中會把玩家擊退','英雄祝福新增「繳交全部非王素材」按鈕']],
 ['v9.9','2026/12/04',['阿瓈各分頁重新排版，電腦與手機都盡量不用上下滑動（每日任務改成卡片、每週日程改成七欄）','畫面上方的世界王倒數改成開打前 10 分鐘才顯示']],
 ['v9.8','2026/12/04',['每日活動：週一、四經驗 ×1.5，週二、五金幣 ×1.5，週三、六素材掉落率 ×1.5，週日三種全部 ×1.5；登入時會跳出今日活動公告，畫面右上也會顯示','噴水池前方新增信箱：可以收到信件與獎勵（金幣、祝福卷軸），有新信時信箱上會出現「!」','阿瓈改版：每週日程（活動加倍日與世界王時段）、登入獎勵、每日任務（增加到 10 項）','世界王改為每週固定時段自動開打']],
 ['v9.7','2026/12/04',['等級排行榜顯示每位玩家多久沒上線（在線中、幾分鐘／小時／天前上線）','地城魔王血量與攻擊力再調降為 90%（四個章節 1～10 層，含困難模式與挑戰）']],
 ['v9.6','2026/12/04',['魔王與召喚物恢復可以被擊退，但擊退不會把牠們推到牆邊；萬一還是被逼到牆邊，會瞬間回到魔王房中心，不再卡牆']],
 ['v9.4','2026/12/04',['手機直式：世界王倒數改放到小地圖左邊，不再擋住左上狀態列與按鈕；討伐中的血條放在按鈕下方，隊友狀態自動往下讓位']],
 ['v9.3','2026/12/04',['世界王管理分頁顯示這台裝置的管理員代碼；權限不足時會說明要把代碼加到 Firebase']],
 ['v9.2','2026/12/04',['世界王預告：登入時（或活動剛公布時）會跳出預告視窗，顯示降臨時間與即時倒數；開打前 10 分鐘、1 分鐘再提醒一次；畫面上方的倒數不再限 24 小時內才顯示','手機打字時畫面不再放大或跑掉，聊天輸入列會貼在鍵盤上方，收起鍵盤自動歸位','手機上拖曳移動角色時，整個遊戲畫面不會再跟著上下滑動（視窗內的清單仍可正常捲動）']],
 ['v9.1','2026/12/04',['手機直式：畫面上方不再模糊；裝備視窗的隊員卡改兩欄，裝備圖示不再超出','服飾店價格按鈕文字不再被切掉','修正英雄祭壇低語出現亂碼','自動攻擊按鈕全平台縮小']],
 ['v9.0','2026/12/04',['手機直式版面優化：左上狀態列縮小不再被切到；右上按鈕排成兩列、文字不會超出按鈕（地城中「退出地城」縮成「退出」）；小地圖與隊友狀態縮小；角色視窗的人物縮小','自動攻擊按鈕改成圓形']],
 ['v8.9','2026/12/04',['所有地城魔王（四個章節、1～10 層，含困難模式與挑戰）血量與攻擊力都調降為原本的 90%，推進更輕鬆']],
 ['v8.8','2026/12/04',['魔王素材統一用金色字＋「王」標籤標示：背包、掉落紀錄、商人收購、英雄祝福、鐵匠鋪強化、交易、世界王與挑戰獎勵都一樣']],
 ['v8.7','2026/12/04',['困難模式改為一層一層解鎖：要先以困難模式通過前一層，才能挑戰下一層','世界王參加獎提高為 5 萬 G＋大祝福卷軸','村民對話大更新：會依劇情進度（第一～四章、全破）、世界王活動與深夜時段說不同的話，不再一直重複','旅人凱爾的冒險手札更新：新增 17 組成就（強化、詞條、服飾、交易、必殺技、今日挑戰、困難模式、無盡裂隙、世界王等），分成冒險／成長／收藏／挑戰分頁；凱爾會提醒還沒領的獎勵與快完成的成就','程式整理：原始碼拆成多個檔案（src/），並加入自動測試，之後改版更不容易出錯']],
 ['v8.6','2026/12/04',['世界王戰時，隊友也會施放第二技能與必殺技（手動必殺也能按 I／O／P），阿瑜也會挑釁']],
 ['v8.5','2026/12/04',['破關後的新挑戰（在地城選樓層的畫面最上方）：','🏅 今日挑戰：每天一隻強化魔王（血量 ×1.6、傷害 ×1.4），每天第一次打倒可得金幣、大祝福卷軸 ×2 與四大魔王素材','🌀 無盡裂隙：四章全破後開放，一層比一層強，每層都有獎勵，每 5 層大卷軸、每 10 層四大魔王素材；排行榜新增「裂隙週排行」（每週一重置）','🔥 困難模式：打倒該章大魔王後可開啟，敵人血量 ×2.2、傷害 ×1.7，金幣 ×2、經驗 ×1.6，魔王有機會額外掉落四大魔王素材，通關的樓層會標上 🔥']],
 ['v8.4','2026/12/04',['載入加速：圖片搬到獨立檔案並由瀏覽器快取，改版後只需要下載很小的程式檔','支援「加到主畫面」：手機可以像 App 一樣全螢幕開啟灰燼村']],
 ['v8.3','2026/12/04',['提醒紅點：有點數可分配（角色）、背包有新裝備（裝備）、學會新技能（技能）、有新隊友（隊伍）時按鈕會出現紅點','阿瓈有每日任務或登入獎勵可以領時，頭上會出現「!」','第一次使用鐵匠鋪、服飾店、交易、裝備、技能、隊伍時，會跳出簡短說明','上衣在正面也看得出顏色與花紋了（連襯衫一起換色）']],
 ['v8.2','2026/12/04',['新增世界王「深淵魔龍・尼德拉斯」！活動時間由管理員在服務員阿瓈設定並公告，時間一到魔龍會降臨村莊東北的「龍之祭壇」','所有在線玩家一起討伐，共用一條血量，畫面上方顯示血條、剩餘時間與傷害排名','魔龍有六種招式：暗晶爪擊、暗炎吐息、召喚隕石、深淵咆哮、深淵漩渦、晶刺爆裂（傷害依各自最大生命計算，任何等級都能參加）','討伐成功依傷害排名發獎：參加獎 3 萬 G＋大祝福卷軸；前 10 名再加 5 萬 G；前 3 名加大祝福卷軸 ×2 與四大魔王素材；第 1 名再加 10 萬 G']],
 ['v8.1','2026/12/03',['程式整理：移除已被新介面取代的舊程式與未使用的樣式，並為各區段加上說明註解（遊戲內容沒有改變）']],
 ['v8.0','2026/12/03',['自動攻擊速度調整為每秒 3 下']],
 ['v7.9','2026/12/03',['自動攻擊速度調整為每秒 2.5 下（每 0.4 秒一次）']],
 ['v7.8','2026/12/03',['自動攻擊速度放慢']],
 ['v7.7','2026/12/03',['新增「自動攻擊」按鈕（攻擊鈕上方，或按 R）：開啟後在地下城會自動對附近視線內的敵人一般攻擊，設定會記住']],
 ['v7.6','2026/12/03',['修正在魔王房邊緣（貼牆、門口）倒下時被誤判成不在魔王房，沒有出現「繼續挑戰」按鈕']],
 ['v7.5','2026/12/03',['聊天訊息太長時會自動換行，不會再被截斷']],
 ['v7.4','2026/12/03',['鐵匠費用調降為十分之一：強化 +1～+5 分別為 1 萬／2 萬／3 萬／4 萬／5 萬 G（素材需求不變），打造詞條 1 萬 G']],
 ['v7.3','2026/12/03',['修正魔王房門口重生時可能卡在牆裡（主角與隊友都會自動找最近的空地）','魔王發射物、光束、追蹤球的命中判定改成貼合角色身形，明明閃開卻被打到的情況會少很多']],
 ['v7.2','2026/12/03',['重新登入時會顯示最近 30 則玩家聊天紀錄（包含你離線時大家說的話），舊訊息顯示較淡','登入前的公告與掉落紀錄不會再出現']],
 ['v7.1','2026/12/03',['地下城右上角新增「退出地城」按鈕，打到一半不想打時可以直接回村（經驗、金幣、裝備、素材都會保留）']],
 ['v7.0','2026/12/03',['各章 1～9 層魔王傷害 ×0.8']],
 ['v6.9','2026/12/03',['打王時如果魔王或主角走到小地圖後面，小地圖會自動變透明，不會再擋住']],
 ['v6.8','2026/12/03',['技能與攻擊不能再隔牆打到其他房間的魔物（即使畫面上看得到），只會打到同一個房間與通道裡、視線沒被牆擋住的敵人','自動鎖定也只會選視線內的敵人']],
 ['v6.7','2026/12/03',['村莊的地下城入口往左移，不會再被右上角的小地圖擋住','電腦遊玩時，進入地下城也能看到線上玩家清單','各章 1～9 層魔王再強化：血量 ×1.3、傷害 ×2.5']],
 ['v6.6','2026/12/03',['新增「裝備」按鈕（E）：左邊四人由上到下，右邊直接比較數值並替主角或隊友換裝','新增「技能」按鈕（H）：一次看四個人的技能，隊友必殺的自動／手動改在這裡設定，主畫面不再顯示切換鈕','「隊伍」改為站位調整：左邊出戰隊伍（▲▼ 調整順序），右邊待機隊友，點選即可替換','「角色」視窗左側顯示角色外觀動畫，確認分配點數時角色頭上會冒出開心的表情','「背包」只保留素材']],
 ['v6.5','2026/12/03',['隊伍編成：12 格技能統一大小，替換／離隊按鈕統一對齊在底部','隊友裝備重新設計：左邊由上到下列出隊友，右邊選擇武器／防具／飾品並直接比較數值變化']],
 ['v6.4','2026/12/03',['角色的技能視窗改成三欄並排，不用再上下滑動','隊伍編成卡片會顯示每位隊友的三個技能與簡短介紹（游標停留可看完整說明）','修正手機橫向時視窗分頁不見的問題（例如角色→技能、隊伍→隊友裝備）']],
 ['v6.3','2026/12/03',['阿瑜改為坦克定位：生命 ×1.6、防禦大幅提高、受到傷害 -25%','阿瑜會挑釁敵人：每 3 秒自動挑釁身邊的小怪；「瑜祥拳」命中時挑釁目標與周圍敵人（魔王 2.5 秒），被挑釁的敵人會改打阿瑜','阿瑜攻擊力略降（×0.85）']],
 ['v6.2','2026/12/03',['修正打開服飾店會卡頓的問題：縮圖改成只產生需要的單張畫面，開啟速度約快 3 倍','修正開過服飾店後，村莊裡其他玩家的外觀被反覆重新產生造成持續卡頓']],
 ['v6.1','2026/12/03',['各章 1～9 層的 33 隻魔王都有專屬招牌技（例如蛛網囚籠、稜鏡雷射、喪鐘十二響、虛無黑洞），出招前畫面會顯示招式名稱','第一章 1～3 層魔王也會定時施放招牌技','一般魔王（1～9 層）傷害提高約 25%，站著不動會被打得很痛','只有在魔王房倒下才能選擇繼續挑戰，在一般房間倒下只能退出地下城','祝福卷軸改為在「英雄祝福」的「祝福卷軸」分頁使用','等級排行榜的玩家外觀放大成完整全身','英雄休憩所裡待機隊友的名字改到腳下']],
 ['v6.0','2026/12/03',['音效強化：魔王準備出招時會有預警音，大招與四大魔王的審判有專屬警報','主角與 8 位隊友的必殺技都有專屬音效']],
 ['v5.9','2026/12/03',['聊天室可以選擇表情符號','等級排行榜會顯示每位玩家的外觀（全破玩家帶金光）','鐵匠鋪清單標示裝備中的裝備；背包裝備清單會顯示詞條內容','隊友裝備選擇時會顯示攻擊、防禦、HP、MP 的數值變化','服務員阿瓈改為打倒第一章大魔王後開放']],
 ['v5.8','2026/12/03',['玩家交易！在村莊裡靠近其他玩家按 J 就能邀請交易','可以交易裝備（強化與詞條會一起過去）、素材和金幣，雙方都按下確認才會交換','透過交易得到的金幣不會計入金幣排行榜']],
 ['v5.7','2026/12/03',['隊友也能穿裝備了！在「隊伍」視窗的「隊友裝備」分頁設定','隊友裝備跟著隊伍欄位：替換隊友時裝備直接轉移給新隊友，隊友離隊時裝備自動卸下回到背包','隊友使用中的裝備不能販賣，主角穿上時會自動從隊友身上卸下']],
 ['v5.6','2026/12/03',['服飾店開張！帽子、上衣、褲子各 30 款，每件 5,000 G，可以先試穿再購買','紙娃娃系統：換上的服裝會顯示在角色身上，其他玩家在村莊也看得到你的打扮','打倒四個章節所有大魔王的玩家，身上會散發金色光芒（其他玩家也看得到）']],
 ['v5.5','2026/12/03',['鐵匠鋪開張！鐵匠阿鋼可以強化裝備 +1～+5（每級能力 +15%），需要各章魔王素材與金幣','鐵匠可以為裝備打造詞條（現為 1 萬 G）：金幣 +50%、一般攻擊兩連發、連鎖閃電、10% 閃避、暴擊、吸血、冷卻縮短…共 15 種','強化後的裝備名稱會發光：+1 白、+2 綠、+3 藍、+4 紫、+5 金']],
 ['v5.4','2026/12/03',['村莊擴建：建築與 NPC 更分散，前往地下城的野外道路縮短（魔物數量不變）','旅人凱爾（成就）搬進村莊，房屋窗戶的燈光會像路燈一樣閃爍','村莊入口新增服務員「阿瓈」：每日任務、7 天連續登入獎勵（獎勵含祝福卷軸）','村莊左上新增鐵匠鋪、右上新增服飾店（功能陸續開放）']],
 ['v5.3','2026/12/03',['主角倒下不再直接撤退：跳出視窗選擇「繼續挑戰」（在魔王房門口重生、全隊補滿）或「退出地下城」','地下城可以中途存檔：下次登入會回到同一層、同樣的位置，已打倒的魔物不會復活']],
 ['v5.2','2026/12/02',['伺服器自動廣播改為每天 8:00～22:00 每個整點一次：報時＋提醒休息、喝水等關心小語（早安、午餐、晚餐、晚安有專屬內容），22:00 為當天最後一次廣播']],
 ['v5.1','2026/12/02',['英雄休憩所：走近休息中的隊友按 J 可以聊天，並查看他的三個技能']],
 ['v5.0','2026/12/02',['自然回復加快：地城內生命 2／秒、魔力 0.2／秒（隊友同步），村莊休息區回復更快','第三、四章魔物血量下修約 20～45%，擊殺時間平順銜接第二章','魔王戰時小地圖下方顯示 4 人傷害輸出排名']],
 ['v4.9','2026/12/02',['四大魔王血量 ×1.5、攻擊 ×1.5（走位機制保留）']],
 ['v4.8','2026/12/02',['四大魔王改為走位取向：血量加成降低（×1.8 → ×1.25），近身碰撞傷害 -40%，有預警的範圍攻擊傷害 +60%（預警時間稍微延長）','四大魔王新增全場大招：定時發動，畫面變紅並出現綠色安全光圈，沒躲進光圈會受到最大生命 55% 的傷害（隊友會自動跑進光圈）','小地圖標籤自動避開重疊，放不下時只顯示圖示']],
 ['v4.7','2026/12/02',['隊友技能隨等級明顯成長：攻擊技能與必殺傷害每級 +1.2%（Lv60 約 ×1.7）','增益技能（小陳硬了、小陳快點、老公加油、蹲廁所）的效果與持續時間隨等級提升','補助型隊友（阿云、阿惠、阿松）攻擊成長提高，補魔量提高']],
 ['v4.6','2026/12/02',['裝備新增圖示（依稀有度顯示不同顏色外框）','所有必殺技強化：傷害 ×2、範圍變大、彈數增加，耗魔提高','生命與魔力自然回復再減慢','隊友必殺可在左側隊友欄切換「自動／手動」，手動時按 I／O／P 或點擊施放','按鍵調整：J 攻擊、K／L 技能、U 必殺、I／O／P 隊友必殺、隊伍改為 G','新玩家第一次進入遊戲會顯示操作與遊玩說明（設定 → 其他 可再看一次）','魔王傷害 ×0.85']],
 ['v4.5','2026/12/02',['魔王傷害調整為 v4.4 的 80%']],
 ['v4.4','2026/12/02',['所有魔王的攻擊傷害再提高 50%']],
 ['v4.3','2026/12/02',['各章 1～9 層共 36 隻魔王強化：血量、傷害各 +30%','四大魔王（各章第 10 層）大幅強化：血量 +80%、傷害 +50%']],
 ['v4.2','2026/12/02',['第一、二章魔物血量恢復原本數值（保留稍多的魔物數量），魔王血量加成降為最多 ×1.2']],
 ['v4.1','2026/12/02',['第一、二章降低強度：魔物數量最多 ×1.4、血量最多 ×1.8、魔王血量最多 ×1.4','第四章後段（4-7～4-10）魔物與魔王血量恢復原本數值']],
 ['v4.0','2026/12/02',['關卡節奏調整：第一章每層約 5 分鐘、第二章約 7 分鐘、第三四章約 10 分鐘。前期魔物數量最多 ×2、血量最多 ×3，魔王血量最多 ×1.8；第四章後段略為降低。等級進度不變']],
 ['v3.9','2026/12/02',['修正重新登入後所有成就會重新通知一次：每個成就只會通知一次']],
 ['v3.8','2026/12/02',['村莊中央廣場改建為噴水池：三層石砌水池、旋轉水柱、漣漪與水花，夜晚會發出淡藍色光芒']],
 ['v3.7','2026/12/02',['單體攻擊（J／攻擊鍵、彈鼻屎）直接鎖定射程內最近的敵人；非指定技（哈啾）依 WASD 決定方向。滑鼠操作時仍以滑鼠位置瞄準']],
 ['v3.6','2026/12/02',['施放技能時按住 WASD 可決定方向（可斜向）：哈啾朝按住的方向噴出，鼻屎會鎖定該方向前方的敵人，沒有敵人就直接朝該方向彈出','限制粒子與特效數量上限，多人同時放大招時更順暢']],
 ['v3.5','2026/12/02',['角色基礎移動速度提升約 8%']],
 ['v3.4','2026/12/02',['玩家與隊友名字改到腳下，排名王冠更貼近人物','小地圖圖示放大並標註建築名稱（英雄祭壇、地下城、英雄祝福……），圖示有縮放動畫','改版通知的兩個按鈕調整為同樣大小']],
 ['v3.3','2026/12/02',['村長可花 10,000 G 重置數值點數','英雄休憩所右邊新增「英雄祝福」：繳交素材換祝福經驗，每升一級依序提升力量、體力、智力、敏捷 1 點','有玩家上線時會發出上線通知','排行榜新增「等級」，等級前三名頭上有金、銀、銅王冠']],
 ['v3.2','2026/12/02',['魔王召喚物調弱：不再套用章節前幾層的強化，血量 ×0.75、傷害 ×0.8，場上最多同時 5 隻（2-1 召喚的水蛭血量約從 1,120 降到 340、傷害從 169 降到 78）']],
 ['v3.1','2026/12/02',['主角每招技能冷卻各自獨立，技能鍵顯示圓圈倒數動畫與秒數','左側隊友狀態列顯示三招技能的冷卻（實心圓倒數）','改版通知新增「稍後」按鈕，並提醒重新整理會離開地下城']],
 ['v3.0','2026/12/02',['英雄祭壇召喚改為遞增價格：500、1,000、2,000、3,000……最後一位 7,000 G','聊天視窗加大，重新登入時不再顯示舊訊息','每天 12:00、18:00（台灣時間）自動廣播用餐提醒']],
 ['v2.9','2026/12/02',['新增終極技能（Lv 60 習得）：主角「海草領域」（U 鍵／必殺鍵），8 位隊友各一招必殺技，施放時有特寫演出','新狀態「黑暗」：敵人攻擊有一半機率落空','配合終極技能，第三、四章魔物與魔王再強化']],
 ['v2.8','2026/12/02',['遊戲改版時會自動通知所有在線玩家重新整理']],
 ['v2.7','2026/12/02',['配合第二技能，強化第二～四章：魔物血量 +10%／+25%／+30%，第三、四章傷害 +10%／+15%','魔王血量 +10%／+20%／+25%，第三、四章傷害 +10%／+15%']],
 ['v2.6','2026/12/02',['技能特效全面強化：鼻屎變大顆、哈啾扇形水波與蓄力範圍預覽、隊友技能加入光柱與衝擊波','增益期間隊員腳下會出現對應顏色的光環','管理員大聲公：可在村莊直接打字廣播']],
 ['v2.5','2026/12/02',['新增伺服器公告：管理員發布的公告會即時顯示在所有玩家畫面上方']],
 ['v2.4','2026/12/02',['主角與 8 位隊友新增第二技能（Lv 30 習得）：哈啾、小陳硬了、小陳快點、倒鉤斬、老公加油、拖鞋聲、蹲廁所、加班 TWD、滿地菸頭','擊殺魔物有 5% 機率掉落愛心，撿到回復 20% 生命','生命與魔力自然回復速度略微降低','隊伍選單新增「隊友技能」說明']],
 ['v2.3','2026/12/02',['新增村莊與地下城背景音樂（設定 → 音效 可調整音量）','地下城魔王戰時音樂會加入鼓點']],
 ['v2.2','2026/12/02',['小地圖下方顯示在線玩家名單（村莊中）','登入畫面顯示更新資訊']],
 ['v2.1','2026/12/02',['玩家腳下加上光圈：自己金色、其他玩家藍色','小地圖顯示在線人數','電腦版按 Enter 即可開啟聊天']],
 ['v2.0','2026/12/02',['線上版開放！帳號免密碼註冊，替主角命名','村莊可看到其他玩家，地下城各自獨立','玩家聊天室與頭上對話泡泡','排行榜告示牌：進度、金幣、魔物、魔王','進度自動存到雲端']],
 ['v1.9','2026/12/02',['裝備與素材改為機率掉落，魔王可重刷','重刷魔王經驗減半','手機聊天視窗置底，按鍵上移']],
 ['v1.8','',['第一章魔王 阿鴻 換上法師新造型']],
 ['v1.7','',['最終章「終焉神域」與魔王 阿偉','英雄祭壇、英雄休憩所、村莊擴建']],
 ['v1.6','',['第三章「時之裂隙」與魔王 阿智','小地圖與地下城迷霧']],
 ['v1.5','',['第二章「星墟迷宮」與魔王 阿稭','存檔功能']]];
(()=>{const L=document.getElementById('gLogL'),V=document.getElementById('gVer'),D=document.getElementById('gLog');V.textContent=CHANGELOG[0][0];
  L.innerHTML=CHANGELOG.map(([v,d,a],i)=>`<section${i?'':' class="new"'}><h5>${v}${d?`<small>${d}</small>`:''}${i?'':'<b>NEW</b>'}</h5><ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul></section>`).join('');
  if(matchMedia('(min-aspect-ratio:1/1) and (min-height:560px)').matches)D.open=true})();

(()=>{const $=id=>document.getElementById(id),msgE=$('gMsg'),acc=$('gAcc'),hero=$('gHero'),busy=b=>GATE.classList.toggle('busy',b);
  const err=t=>{msgE.textContent=t;msgE.className='gm err'},info=t=>{msgE.textContent=t;msgE.className='gm'};
  acc.value=NET.lastAcc();$('gMode').textContent=NET.mode==='firebase'?'連線中…':'本機測試模式（尚未設定 Firebase）';
  let loaded=null;
  async function enter(){busy(true);info('進入灰燼村……');await Promise.all([heroReady,extraReady,allyReady]);await new Promise(r=>setTimeout(r,450));
    try{if(loaded)applySnap(loaded)}catch(e){console.warn(e)}const dgRes=loaded&&loaded.dg;setPName(NET.hero);ONLINE=true;sessClaim();setTimeout(cloudSave,1500)/* 登入後馬上存一次，搶下最新的存檔版本 */;bgmStart();setTimeout(autoAnn,3000);setTimeout(updCrowns,2500);if(!STA.tutDone)setTimeout(showTutorial,1200);if(dgRes)setTimeout(()=>resumeDungeon(dgRes),900);loginAt=Date.now();NET.start();GATE.hidden=true;busy(false);
    try{wrap.focus({preventScroll:true})}catch(_){}say(`歡迎，${PNAME}！按 💬${matchMedia('(pointer:coarse)').matches?'':'（或 Enter）'}可以和其他玩家聊天`);cloudSave()}
  async function go(reg){const a=acc.value.trim(),e=NET.validAcc(a);if(e)return err(e);busy(true);info(reg?'註冊中……':'登入中……');
    try{const r=reg?await NET.register(a):await NET.login(a);loaded=r.save;busy(false);
      if(!r.hero){$('gStep1').hidden=true;$('gStep2').hidden=false;info(reg?'註冊成功！替你的主角取個名字吧':'替你的主角取個名字吧');setTimeout(()=>hero.focus(),50)}else enter()}
    catch(x){busy(false);err(x.message||String(x))}}
  async function name(){const n=hero.value.trim(),e=NET.validHero(n);if(e)return err(e);busy(true);try{await NET.setHero(n);enter()}catch(x){busy(false);err(x.message||String(x))}}
  $('gLogin').onclick=()=>go(false);$('gReg').onclick=()=>go(true);$('gName').onclick=name;
  acc.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)go(false)});hero.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)name()});
  NET.init().then(()=>{$('gMode').textContent=NET.mode==='firebase'?'已連結':'本機測試模式（尚未設定 Firebase）'}).catch(x=>err('連線失敗：'+x.message))})();

/* ===== 每日活動加倍、世界王每週排程、信箱、阿瓈改版、登入活動公告（v9.8） =====
   每日活動（台灣時間）：週一、四 經驗 ×1.5｜週二、五 金幣 ×1.5｜週三、六 素材掉落率 ×1.5｜週日 三種全部 ×1.5
   世界王排程：管理員在阿瓈設定「每週哪幾天＋同一時間」，存在 wbsched；任何在線玩家的遊戲都會自動建立下一場（資料庫規則會檢查跟排程一致）。
   信箱：噴水池前方；管理員在阿瓈發信（全服或指定帳號），可附金幣與祝福卷軸，領取紀錄存在 STA.mailGot。 */
const EV_DEF={exp:{n:'經驗值',ic:'📘',col:'#7ad0ff'},gold:{n:'金幣',ic:'💰',col:'#ffd860'},mat:{n:'素材掉落率',ic:'💎',col:'#d0a0ff'}};
const EV_WEEK=[['exp','gold','mat'],['exp'],['gold'],['mat'],['exp'],['gold'],['mat']];/* 索引＝星期（0＝週日） */
const WDN=['日','一','二','三','四','五','六'];
function twDow(off=0){return new Date(Date.now()+8*3600e3+off*864e5).getUTCDay()}
function twMD(off=0){const d=new Date(Date.now()+8*3600e3+off*864e5);return (d.getUTCMonth()+1)+'/'+d.getUTCDate()}
const evToday=()=>EV_WEEK[twDow()];
function EVM(k){return evToday().includes(k)?1.5:1}
function evLabel(list){return list.length===3?'經驗・金幣・素材 全部 ×1.5':list.map(k=>EV_DEF[k].n+' ×1.5').join('、')}
function evChip(){const L=evToday();return `<span class="evc" title="今日活動">${L.length===3?'🎉 全部 ×1.5':EV_DEF[L[0]].ic+' '+EV_DEF[L[0]].n.replace('素材掉落率','素材')+' ×1.5'}</span>`}

/* --- 世界王每週排程 --- */
let wbsOpen=false,wbsRwOpen=false;document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('lidt')){if(e.target.dataset.k==='rw')wbsRwOpen=e.target.open;else wbsOpen=e.target.open}},true);
/* 世界王獎勵（存在 wbsched/rw）：參加／前10名追加／前3名追加／第1名追加／失敗 */
const WB_RW_DEF={join:{g:50000,s:0,l:1,mat:0,egg:0},t10:{g:50000,s:0,l:0,mat:0,egg:0},t3:{g:0,s:0,l:2,mat:1,egg:0},t1:{g:100000,s:0,l:0,mat:0,egg:0},fail:{g:5000,s:1,l:0,mat:0,egg:0}};
const WB_RW_N={join:'擊倒・參加',t10:'前 10 名再加',t3:'前 3 名再加',t1:'第 1 名再加',fail:'時間內沒打倒'},WB_RW_C=[['g','金幣'],['s','小卷軸'],['l','大卷軸'],['mat','魔王素材'],['egg','寵物蛋']];
function wbRwCfg(){const R=WBSCH&&WBSCH.rw,out={};for(const k in WB_RW_DEF){out[k]={};for(const[c]of WB_RW_C)out[k][c]=R&&R[k]&&R[k][c]!==undefined?+R[k][c]||0:WB_RW_DEF[k][c]}return out}
function wbRwClean(r){const o={};for(const k in WB_RW_DEF){o[k]={};for(const[c]of WB_RW_C)o[k][c]=Math.max(0,Math.min(c==='g'?1e8:99,Math.round(+((r&&r[k]&&r[k][c])||0))))}return o}
function wbRwTxt(r,k){r=r||wbRwCfg();const x=r[k];return [x.g?(x.g>=10000&&x.g%10000===0?x.g/10000+' 萬':x.g.toLocaleString())+' G':'',x.s?'小祝福卷軸 ×'+x.s:'',x.l?'大祝福卷軸 ×'+x.l:'',x.mat?'四大魔王素材 ×'+x.mat:'',x.egg?'寵物蛋 ×'+x.egg:''].filter(Boolean).join('＋')||'無'}
function rWbRw(r){return `<div class="wbrwt"><div class="h"><span></span>${WB_RW_C.map(c=>`<b>${c[1]}</b>`).join('')}</div>${Object.keys(WB_RW_DEF).map(k=>`<div><span>${WB_RW_N[k]}</span>${WB_RW_C.map(([c])=>`<input type="number" min="0" data-rw="${k}.${c}" value="${r[k][c]}">`).join('')}</div>`).join('')}</div><div class="svrow"><button class="pri" data-act="wsrw">儲存獎勵</button><button data-act="wsrwdef">恢復預設</button></div><p class="hint2">寵物蛋會依活動當天隨機一個章節。名次獎勵會疊加（第 1 名＝參加＋前10＋前3＋第1）。</p>`}
let WBSCH=null,wbsUn=null,wbsDraft=null,wbsMsg='',wbAutoT=0;
const wbTimes=C=>(C&&(C.times&&C.times.length?C.times:C.time?[C.time]:[])||[]).filter(t=>/^\d\d:\d\d$/.test(t)).sort();
function wbSlotList(n=15){return slotsFor(WBSCH,n)}
function slotsFor(C,n=15){const TT=wbTimes(C);if(!C||!C.on||!(C.days||[]).length||!TT.length)return[];const b=new Date(Date.now()+8*3600e3),out=[];
  for(let i=-1;i<n;i++)for(const tm of TT){const[hh,mm]=tm.split(':').map(Number),t=Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()+i,hh,mm)-8*3600e3;if(C.days.includes(new Date(t+8*3600e3).getUTCDay()))out.push(t)}return out.sort((a,b)=>a-b)}
function wbNextSlot(){const dur=(WBSCH&&WBSCH.dur||15)*60e3;return wbSlotList().find(t=>t+dur>Date.now())}
const wbSchedTxt=C=>C&&C.on&&(C.days||[]).length?'每週'+[1,2,3,4,5,6,0].filter(d=>C.days.includes(d)).map(d=>WDN[d]).join('、')+' '+wbTimes(C).join('、'):'未設定';
function wbAutoMake(st){const C=WBSCH,hp=Math.max(10000,Math.round(C.hp||3e6)),dur=Math.round(C.dur||15)*60e3;return{id:'S'+st,start:st,dur,hp,max:hp,st:'sched',by:'auto',auto:true}}
function wbAuto(){wbAutoT=Date.now()+5000;const C=WBSCH;if(!C||!C.on)return;const st=wbNextSlot();if(!st)return;const id='S'+st,S=WBS,busy=c=>wbBusy(c,st);
  if(S&&S.id===id||busy(S))return;
  NET.kvTx('wboss',cur=>{if(cur&&(cur.id===id||busy(cur)))return;return wbAutoMake(st)}).catch(()=>{})}
/* 世界王與小世界王誰比較早就先排誰（同一時間只會有一場）；還沒開始、而且比較晚的那場會先讓出來，打完再自動排回去 */
const wbBusy=(c,st)=>!!(c&&c.st!=='cancel'&&c.start&&c.start+(c.dur||9e5)+6e5>Date.now()&&!(c.start>Date.now()&&c.start>st&&!c.dmg&&!c.dead));
function wbAutoAll(){if(!ONLINE||!NET.me||Date.now()<wbAutoT)return;const a=WBSCH&&WBSCH.on?wbNextSlot():null,m=WBSCH&&WBSCH.mini&&WBSCH.mini.on?mwbNextSlot():null;if(!a&&!m)return;
  if(a&&(!m||a<=m))return wbAuto();wbAutoT=Date.now()+5000;const id='M'+m,S=WBS,busy=c=>wbBusy(c,m);if(S&&S.id===id||busy(S))return;
  NET.kvTx('wboss',cur=>{if(cur&&(cur.id===id||busy(cur)))return;return mwbMake(m)}).catch(()=>{})}
function rWbSched(){const C=WBSCH||{};if(!wbsDraft)wbsDraft={on:C.on!==false&&!!(C.days||[]).length,days:(C.days||[6]).slice(),times:wbTimes(C).length?wbTimes(C):['20:30'],hp:C.hp||3000000,dur:C.dur||15,rw:JSON.parse(JSON.stringify(wbRwCfg()))};const D=wbsDraft,nx=wbNextSlot();
  return `<div class="libox"><div class="lihd"><img src="img/wb/icon.webp" alt=""><div><b>世界王每週排程</b><p>勾選每週開打的日子，同一時間（台灣時間）自動開打。<br>目前：<b style="color:#ffd870">${wbSchedTxt(C)}</b>${nx&&C.on?`　下一場：${wbFmtT(nx)}`:''}</p></div></div>
  <div class="wsdays">${[1,2,3,4,5,6,0].map(d=>`<button data-act="wsday" data-v="${d}" class="${D.days.includes(d)?'on':''}">週${WDN[d]}</button>`).join('')}</div>
  <div class="wstimes"><span>每天開打時間</span>${D.times.map((t,i)=>`<label class="wst"><input type="time" data-ti="${i}" value="${t}">${D.times.length>1?`<button data-act="wstdel" data-v="${i}">✕</button>`:''}</label>`).join('')}${D.times.length<6?'<button data-act="wstadd">＋ 加一場</button>':''}</div>
  <div class="wbadm"><label>魔龍血量<input id="wsH" type="number" min="10000" step="100000" value="${D.hp}"></label><label>討伐時間（分鐘）<input id="wsD" type="number" min="3" max="120" value="${D.dur}"></label></div>
  <div class="svrow"><button data-act="wssave" class="pri">儲存排程並公告</button><button data-act="wsoff" ${C.on?'':'disabled'}>停用排程</button></div>${wbsMsg?`<p class="limsg">${wbsMsg}</p>`:''}
  <details class="lidt"${wbsRwOpen?' open':''} data-k="rw"><summary>世界王獎勵設定</summary>${rWbRw(D.rw)}</details>
  <details class="lidt"${wbsOpen?' open':''}><summary>單場活動（臨時加開／立即開始）</summary>${rWbAdmin().replace(/^<div class="libox">/,'<div class="libox sub">')}</details></div>`}
function wsSave(on){if(!isAdmin())return;const D=wbsDraft,TT=[...new Set(D.times.filter(t=>/^\d\d:\d\d$/.test(t)))].sort();if(on&&(!D.days.length||!TT.length)){wbsMsg='❌ 請至少勾選一天並設定一個時間';renderMenu();return}
  const mins=TT.map(t=>+t.slice(0,2)*60+ +t.slice(3));for(let i=1;i<mins.length;i++)if(mins[i]-mins[i-1]<(D.dur||15)+15){wbsMsg=`❌ 同一天的兩場要間隔至少 ${(D.dur||15)+15} 分鐘（討伐時間＋15 分鐘）`;renderMenu();return}
  const C={on:!!on,days:D.days.slice().sort(),time:TT[0],times:TT,rw:wbRwClean(D.rw),hp:Math.max(10000,Math.round(D.hp||0)),dur:Math.min(120,Math.max(3,Math.round(D.dur||15)))};if(WBSCH&&WBSCH.mini)C.mini=WBSCH.mini;
  NET.kvSet('wbsched',C).then(()=>{WBSCH=C;wbsMsg=on?'✔ 已儲存：'+wbSchedTxt(C):'✔ 已停用每週排程';
    if(WBS&&WBS.auto&&wbPhase()==='sched'){const st=on&&wbNextSlot();NET.kvSet('wboss',st?wbAutoMake(st):Object.assign({},WBS,{st:'cancel'})).catch(()=>{})}wbAutoT=0;renderMenu()})
  .catch(err=>{wbsMsg=admErr(err);renderMenu()});
  if(on)NET.sendAnnounce(`🐉 世界王固定討伐時段：${wbSchedTxt(C)}（台灣時間），準時到村莊東北的龍之祭壇集合！`).catch(()=>{})}
const admErr=err=>/permission/i.test(String(err&&(err.code||err.message)))?'❌ 這台裝置還沒有管理員權限：請把世界王排程頁最下方的「管理員代碼」加到 Firebase 的 admins':'❌ 失敗：'+(err&&err.message||err);

/* --- 信箱 --- */
let MAILS={},mailUn=null,mailMsg='',mailDraft=null,mailAdmMsg='';
const MBX=276,MBY=318;
const MAILB=(()=>{const c=cv(16,26),g=c.getContext('2d'),R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R('#3a2412',7,14,3,12);R('#6a4424',7,14,2,12);R('#2a1a0c',5,24,7,2);
  R('#5a0e12',2,5,12,10);R('#c8282e',3,4,10,10);R('#e04048',4,3,8,2);R('#e86a70',4,5,2,7);R('#8a161c',11,6,2,8);R('#5a0e12',3,14,10,1);
  R('#1a0a0a',5,8,6,1);R('#fff4d8',6,6,4,2);R('#d8c8a0',6,7,4,1);R('#3a2412',13,2,1,8);R('#ffd040',14,2,2,3);R('#c89a20',14,4,2,1);return c})();
function mailList(){const me=NET.me,now=Date.now(),del=STA.mailDel||{};return Object.values(MAILS||{}).filter(m=>m&&m.id&&!del[m.id]&&(!m.to||!m.to.length||m.to.includes(me))&&(!m.exp||m.exp>now)&&(!m.t||m.t<=now+6e4)).sort((a,b)=>(b.t||0)-(a.t||0))}
function mailUnread(){STA.mailGot=STA.mailGot||{};return mailList().filter(m=>!STA.mailGot[m.id]).length}
const mailRw=m=>[m.g?`💰 ${(+m.g).toLocaleString()} G`:'',m.s?`📜 小祝福卷軸 ×${m.s}`:'',m.l?`📜 大祝福卷軸 ×${m.l}`:'',m.eg&&m.en?`🥚 ${EGG_DEF[m.eg]?EGG_DEF[m.eg].n:'寵物蛋'} ×${m.en}`:''].filter(Boolean);
function mailClaim(m){STA.mailGot=STA.mailGot||{};if(!m||STA.mailGot[m.id])return[];STA.mailGot[m.id]=1;const got=[];if(m.g>0)got.push(giveRw('g',Math.round(m.g)));if(m.s>0)got.push(giveRw('s',+m.s));if(m.l>0)got.push(giveRw('l',+m.l));if(m.eg>=1&&m.eg<=4&&m.en>0){petEggGive(+m.eg,+m.en,'信件附上');got.push(EGG_DEF[m.eg].n+' ×'+m.en)}return got}
function rMail(){const L=mailList(),un=mailUnread();STA.mailGot=STA.mailGot||{};
  return `<div class="libox"><div class="lihd mbhd"><canvas class="mbic"></canvas><div><b>灰燼村信箱</b><p>${L.length?`共 ${L.length} 封信件，${un?`<b style="color:#ffd870">${un} 封還沒領取</b>`:'全部都領過了'}`:'目前沒有信件'}</p></div></div>
  <div class="acts" style="margin:0">${un>1?`<button class="pri" data-act="mlall">全部領取（${un} 封）</button>`:''}${L.some(m=>STA.mailGot[m.id])?'<button data-act="mldelall">🗑 刪除全部已領取／已讀</button>':''}</div>
  <div class="mll">${L.map(m=>{const got=!!STA.mailGot[m.id],rw=mailRw(m);return `<div class="mli${got?' got':''}"><span class="mlic">${got?'📭':'💌'}</span><div class="mlt"><b>${escH(m.title||'（無標題）')}</b><small>${m.by?escH(m.by)+'・':''}${m.t?wbFmtT(m.t):''}${m.exp?'・'+wbFmtT(m.exp)+' 前有效':''}</small><p>${escH(m.body||'').replace(/\n/g,'<br>')}</p>${rw.length?`<div class="mlrw">${rw.map(x=>`<span>${x}</span>`).join('')}</div>`:''}</div><div class="mlbt"><button data-act="mlget" data-v="${escH(m.id)}" ${got?'disabled':''}>${got?(rw.length?'已領取':'已讀'):(rw.length?'領取':'已讀')}</button>${got||!rw.length?`<button class="mldel" data-act="mldelme" data-v="${escH(m.id)}">🗑 刪除</button>`:''}</div></div>`}).join('')||'<p class="hint2">信箱空空的～有活動或補償時，信件會寄到這裡。</p>'}</div>${mailMsg?`<p class="limsg">${mailMsg}</p>`:''}</div>`}
MENUS.mail={title:'信箱',tabs:['信件'],r:[rMail]};
function openMail(){mailMsg='';openMenu('mail');const c=document.querySelector('#mB .mbic');if(c){c.width=32;c.height=52;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}}
function rMailAdmin(){if(!mailDraft)mailDraft={all:1,to:'',title:'',body:'',g:0,s:0,l:0,eg:0,en:0,days:7};const D=mailDraft,sent=Object.values(MAILS||{}).filter(m=>m&&m.id).sort((a,b)=>(b.t||0)-(a.t||0)).slice(0,8);
  return `<div class="libox"><p class="lih2 mlhint">寄信給玩家，可以附上金幣和祝福卷軸。玩家到噴水池前的信箱領取，每封信每個帳號只能領一次。</p>
  <div class="wsdays"><button data-act="mlto" data-v="1" class="${D.all?'on':''}">全服玩家</button><button data-act="mlto" data-v="0" class="${D.all?'':'on'}">指定帳號</button></div>
  <div class="mladm">${D.all?'':`<label class="w2">收件帳號（登入用的帳號，多個用逗號分開）<input id="mlTo" value="${escH(D.to)}" placeholder="例如：andy80104s, abc123"></label>`}
   <label class="w2t">標題<input id="mlTi" maxlength="40" value="${escH(D.title)}" placeholder="例如：維修補償"></label>
   <label class="w2">內容<textarea id="mlBo" maxlength="400" rows="2" placeholder="想對玩家說的話">${escH(D.body)}</textarea></label>
   <label>金幣<input id="mlG" type="number" min="0" step="1000" value="${D.g}"></label><label>小祝福卷軸<input id="mlS" type="number" min="0" max="99" value="${D.s}"></label><label>大祝福卷軸<input id="mlL" type="number" min="0" max="99" value="${D.l}"></label><label>寵物蛋<select id="mlE"><option value="0">不附蛋</option>${[1,2,3,4].map(c=>`<option value="${c}" ${D.eg==c?'selected':''}>${EGG_DEF[c].n}</option>`).join('')}</select></label><label>蛋數量<input id="mlEN" type="number" min="0" max="20" value="${D.en||0}"></label><label>有效天數<input id="mlD" type="number" min="1" max="60" value="${D.days}"></label></div>
  <div class="svrow"><button data-act="mlsend" class="pri">寄出信件</button></div>${mailAdmMsg?`<p class="limsg">${mailAdmMsg}</p>`:''}
  ${sent.length?`<details class="lidt"><summary>最近寄出的信件（${sent.length}）</summary><div class="mll">${sent.map(m=>`<div class="mli"><span class="mlic">✉️</span><div class="mlt"><b>${escH(m.title||'')}</b><small>${m.t?wbFmtT(m.t):''}・${m.to&&m.to.length?'給 '+escH((m.toN||[]).join('、')||'指定帳號'):'全服'}</small><div class="mlrw">${mailRw(m).map(x=>`<span>${x}</span>`).join('')}</div></div><button data-act="mldel" data-v="${escH(m.id)}">刪除</button></div>`).join('')}</div></details>`:''}</div>`}
function mailSend(){const D=mailDraft;if(!isAdmin())return;if(!D.title.trim()){mailAdmMsg='❌ 請輸入標題';renderMenu();return}
  const names=D.all?[]:D.to.split(/[,，、\s]+/).map(s=>s.trim()).filter(Boolean);if(!D.all&&!names.length){mailAdmMsg='❌ 請輸入收件帳號';renderMenu();return}
  const id='m'+Date.now(),m={id,t:Date.now(),title:D.title.trim().slice(0,40),body:D.body.trim().slice(0,400),g:Math.max(0,Math.round(D.g||0)),s:Math.max(0,Math.round(D.s||0)),l:Math.max(0,Math.round(D.l||0)),eg:D.eg||0,en:D.eg?Math.max(0,Math.min(20,Math.round(D.en||0))):0,exp:Date.now()+Math.max(1,Math.min(60,D.days||7))*864e5,by:PNAME};
  if(names.length){m.to=names.map(n=>NET.keyOf(n));m.toN=names}
  NET.kvSet('mail/'+id,m).then(()=>{MAILS[id]=m;mailAdmMsg=`✔ 已寄出「${m.title}」給${names.length?names.join('、'):'全服玩家'}`;mailDraft=null;renderMenu()}).catch(err=>{mailAdmMsg=admErr(err);renderMenu()});
  if(!names.length)NET.sendAnnounce(`📬 灰燼村寄來新信件「${m.title}」，請到噴水池前的信箱領取！`).catch(()=>{})}

/* --- 阿瓈改版：每週日程｜登入獎勵｜每日任務｜（管理員）世界王排程｜發信獎勵｜廣播系統 --- */
function rLiWeek(){const td=twDow(),mon=-((td+6)%7),S=WBS,ph=wbPhase(),now=Date.now(),b=new Date(now+8*3600e3);
  const at=(off,tm)=>{const[hh,mm]=tm.split(':').map(Number);return Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()+off,hh,mm)-8*3600e3},hm=t=>{const d=new Date(t+8*3600e3);return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')};
  const C=WBSCH||{},M=C.mini||{};
  const rows=[0,1,2,3,4,5,6].map(i=>{const off=mon+i,dw=twDow(off),L=EV_WEEK[dw],ev=[];
    if(C.on&&(C.days||[]).includes(dw))for(const tm of wbTimes(C))ev.push({t:at(off,tm),wb:1,dur:(C.dur||15)*6e4});
    if(M.on&&(M.days||[]).includes(dw))for(const tm of wbTimes(M)){const t=at(off,tm);ev.push({t,mk:mwbKindAt(t),dur:(M.dur||10)*6e4})}
    if(S&&!S.auto&&(ph==='sched'||ph==='live')){const d0=at(off,'00:00');if(S.start>=d0&&S.start<d0+864e5&&!ev.some(e=>Math.abs(e.t-S.start)<6e4))ev.push({t:S.start,wb:!S.mk,mk:S.mk,dur:S.dur||9e5,extra:1})}
    if(SG_DAYS.includes(dw)&&!(EVCFG&&EVCFG.siegeOff))ev.push({t:at(off,SG_H+':00'),sg:1,dur:SG_LEN});
    ev.sort((a,b)=>a.t-b.t);
    const cells=ev.map(e=>{const st=now>e.t+e.dur?' done':now>=e.t?' live':'';if(e.sg)return `<div class="wkc sgc${st}"><i>${hm(e.t)}</i><span class="sgi">🏰</span><b>魔物攻城</b>${st===' live'?'<em>守城中</em>':''}</div>`;if(e.wb)return `<div class="wkc wbc${st}"><i>${hm(e.t)}</i><img src="img/wb/icon.webp" alt=""><b>世界王${e.extra?'（加開）':''}</b><small>深淵魔龍</small>${st===' live'?'<em>討伐中</em>':''}</div>`;
      const m=MWB[e.mk];return `<div class="wkc mwc${st}"><i>${hm(e.t)}</i><img src="${MWBICO[e.mk]}" alt=""><b>${m.n.split('・')[0]}${e.extra?'（加開）':''}</b>${st===' live'?'<em>討伐中</em>':''}</div>`}).join('');
    return `<div class="wkr2${off===0?' today':''}${off<0?' past':''}"><div class="wkd"><b>週${WDN[dw]}</b><small>${twMD(off)}</small>${off===0?'<em class="wktd">今天</em>':''}</div><div class="wkcs"><div class="wkev ${L.length===3?'all':L[0]}"><span>${L.length===3?'🎉':EV_DEF[L[0]].ic}</span><b>${L.length===3?'全部 ×1.5':EV_DEF[L[0]].n.replace('素材掉落率','素材').replace('經驗值','經驗')+' ×1.5'}</b></div>${cells||'<div class="wknone">沒有討伐活動</div>'}</div></div>`});
  return `<div class="libox"><div class="wkhd"><img src="${CN_FACE.li}" alt=""><p>今天是週${WDN[td]}，<b>${evLabel(evToday())}</b>！每天第一格是加倍活動，後面依時間排出世界王、小世界王與魔物攻城</p></div><div class="wkl2">${rows.join('')}</div></div>`}
openLi=function(){if(!cleared[10]&&!isAdmin()){say('阿瓈：「等你打倒第一章的大魔王，我再來幫你安排每日任務和登入獎勵喔！」');return}liMsg='';wbsDraft=null;const M=MENUS.li,A=isAdmin();
  mwsDraft=null;M.tabs=['每週日程','登入獎勵','每日任務'].concat(A?['世界王排程','小世界王','發信獎勵','廣播系統','活動設定']:[]);M.r=[rLiWeek,rLiLogin,rLiDaily].concat(A?[rWbSched,rMwbAdmin,rMailAdmin,rMega,rXmAdmin]:[]);
  const D=dailyInit();openMenu('li',D.last!==twDay()?1:0)};
mB.addEventListener('input',e=>{const t=e.target,v=t.value;if(wbsDraft){if(t.dataset.ti!==undefined)wbsDraft.times[+t.dataset.ti]=v;else if(t.dataset.rw){const[a,b]=t.dataset.rw.split('.');wbsDraft.rw[a][b]=Math.max(0,+v||0)}else if(t.id==='wsH')wbsDraft.hp=+v;else if(t.id==='wsD')wbsDraft.dur=+v}
  if(mailDraft){const k={mlTo:'to',mlTi:'title',mlBo:'body',mlG:'g',mlS:'s',mlL:'l',mlD:'days',mlE:'eg',mlEN:'en'}[t.id];if(k)mailDraft[k]=/^(g|s|l|days|eg|en)$/.test(k)?+v:v}});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.v;
  if(menuOpen==='mail'){if(a==='mlget'){const m=mailList().find(x=>x.id===v),got=mailClaim(m);mailMsg=got.length?'獲得 '+got.join('、'):'已讀';if(got.length){sfx('level');burst(pl.x,pl.y-20,['#ffd040','#ff8ab0'],18,80)}else sfx('ui')}
    else if(a==='mldelme'){(STA.mailDel=STA.mailDel||{})[v]=1;mailMsg='已刪除信件';sfx('ui')}
    else if(a==='mldelall'){STA.mailDel=STA.mailDel||{};let n=0;for(const m of mailList())if(STA.mailGot[m.id]){STA.mailDel[m.id]=1;n++}mailMsg=`已刪除 ${n} 封信件`;sfx('ui')}
    else if(a==='mlall'){const got=[];for(const m of mailList())got.push(...mailClaim(m));mailMsg=got.length?'獲得 '+got.join('、'):'全部已讀';sfx('level')}else return;cloudSave();renderMenu();openMailIcon();return}
  if(menuOpen!=='li'||!isAdmin())return;
  if(a==='wstadd'){wbsDraft.times.push('21:30');renderMenu()}else if(a==='wstdel'){wbsDraft.times.splice(+v,1);renderMenu()}else if(a==='wsrw'){NET.kvSet('wbsched/rw',wbRwClean(wbsDraft.rw)).then(()=>{WBSCH=Object.assign({},WBSCH||{},{rw:wbRwClean(wbsDraft.rw)});wbsMsg='✔ 已儲存世界王獎勵';renderMenu()}).catch(err=>{wbsMsg=admErr(err);renderMenu()})}else if(a==='wsrwdef'){wbsDraft.rw=JSON.parse(JSON.stringify(WB_RW_DEF));renderMenu()}
  else if(a==='wsday'){const d=+v,L=wbsDraft.days;L.includes(d)?L.splice(L.indexOf(d),1):L.push(d);renderMenu()}else if(a==='wssave')wsSave(true);else if(a==='wsoff')wsSave(false);
  else if(a==='mlto'){mailDraft.all=v==='1';renderMenu()}else if(a==='mlsend')mailSend();
  else if(a==='mldel'){NET.kvSet('mail/'+v,null).then(()=>{delete MAILS[v];mailAdmMsg='已刪除信件';renderMenu()}).catch(err=>{mailAdmMsg=admErr(err);renderMenu()})}});
function openMailIcon(){const c=document.querySelector('#mB .mbic');if(c){c.width=32;c.height=52;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}}

/* --- 登入時的今日活動公告（圖文） --- */
let evShown=false,mailToast=false,evReadyAt=0;
function evShowNotice(){evShown=true;const td=twDow(),L=evToday(),mon=-((td+6)%7),nx=wbNextSlot(),S=WBS,ph=wbPhase(),un=mailUnread();
  const nm=mwbNextSlot(),wbT=(S&&(ph==='sched'||ph==='live'))?S.start:nx;const el=document.getElementById('evNote')||Object.assign(document.createElement('div'),{id:'evNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const talkTxt=L.length===3?'今天是週日超級加倍日！經驗、金幣、素材掉落全部 1.5 倍，衝呀～':`今天是「${EV_DEF[L[0]].n}加倍日」！${L[0]==='exp'?'打魔物和魔王拿到的經驗':L[0]==='gold'?'魔物和魔王掉的金幣':'魔物和魔王掉素材的機率'}都變成 1.5 倍喔～`;
  el.innerHTML=`<div class="evb0"><div class="evrib">今日活動・${twMD()}（週${WDN[td]}）</div>
   <div class="evtalk"><img src="${CN_FACE.li}" alt=""><p><b>阿瓈</b>${talkTxt}</p></div>
   <div class="evcards">${['exp','gold','mat'].map(k=>{const on=L.includes(k),D=EV_DEF[k];return `<div class="evcd ${k}${on?' on':''}"><span>${D.ic}</span><b>${D.n}</b><em>${on?'×1.5':'週'+[1,2,3,4,5,6,0].filter(d=>EV_WEEK[d].includes(k)&&d!==0).map(d=>WDN[d]).join('、')}</em></div>`}).join('')}</div>
   <div class="evwk">${[0,1,2,3,4,5,6].map(i=>{const dw=twDow(mon+i),LL=EV_WEEK[dw];return `<div class="${mon+i===0?'now':''}"><b>${WDN[dw]}</b><span>${LL.length===3?'🎉':EV_DEF[LL[0]].ic}</span></div>`}).join('')}</div>
   ${wbT?`<div class="evx"><img src="${S&&(ph==='sched'||ph==='live')?wbIco():'img/wb/icon.webp'}" alt=""><p><b>${S&&(ph==='sched'||ph==='live')&&S.mk?'小世界王：'+wbNm():'世界王討伐'}</b>${ph==='live'?'正在龍之祭壇進行中！':wbFmtT(wbT)+' 降臨龍之祭壇'}${WBSCH&&WBSCH.on?`<small>固定時段：${wbSchedTxt(WBSCH)}</small>`:''}</p></div>`:''}${nm&&!(S&&S.mk&&(ph==='sched'||ph==='live'))?`<div class="evx mwbx"><img src="${MWBICO[mwbKindAt(nm)]}" alt=""><p><b>下一隻小世界王：${MWB[mwbKindAt(nm)].n}</b>${wbFmtT(nm)} 出現在龍之祭壇<small>小世界王時段：${wbSchedTxt(WBSCH.mini)}</small></p></div>`:''}
   ${un?`<div class="evx"><canvas class="evmb" width="32" height="52"></canvas><p><b>你有 ${un} 封新信件</b>到噴水池前的信箱領取${mailList().some(m=>!STA.mailGot[m.id]&&mailRw(m).length)?'，裡面有獎勵喔！':''}</p></div>`:''}
   <div class="dbt"><button type="button" id="evOk">出發冒險！</button></div></div>`;
  const mc=el.querySelector('.evmb');if(mc){const g=mc.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(MAILB,0,0,32,52)}
  el.hidden=false;sfx('ui');el.querySelector('#evOk').onclick=()=>{el.hidden=true;sfx('ui')};el.onclick=e=>{if(e.target===el)el.hidden=true}}
setInterval(()=>{if(!ONLINE||!NET.me)return;
  if(!wbsUn&&NET.kvOn)wbsUn=NET.kvOn('wbsched',v=>{WBSCH=v});if(!mailUn&&NET.kvOn)mailUn=NET.kvOn('mail',v=>{MAILS=v||{};if(menuOpen==='mail')renderMenu()});
  wbAutoAll();if(!evReadyAt)evReadyAt=Date.now()+2500;
  const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};
  if(!evShown&&Date.now()>evReadyAt&&!menuOpen&&!talk&&!vis('gate')&&!vis('tut')&&!vis('death'))evShowNotice();
  if(evShown&&!mailToast&&!vis('evNote')){mailToast=true;const n=mailUnread();if(n)logLoot(`📬 你有 <b>${n}</b> 封新信件，到噴水池前的信箱領取！`)}},800);
/* ===== 魔王追加招式（v10.0）：四大魔王與部分魔王共用 =====
   bxCross 十字（或斜十字）光柱｜bxCage 包圍圈＋中心爆破（先站中間、再跑出去）｜bxSpiral 旋轉彈幕｜bxChase 追蹤落雷 */
function bxLine(x0,y0,an,n,step,delay,dmg,col,eff){for(let i=0;i<n;i++){const x=x0+Math.cos(an)*i*step,y=y0+Math.sin(an)*i*step;if(!DG.solidAt(x,y)&&inBossRoom(x,y))tele(x,y,24,delay+i*.035,dmg,eff||null,col)}}
function bxCross(s,diag,col,dmg,eff){const cx=pl.x,cy=pl.y;tele(cx,cy,28,.85,dmg,eff||null,col);for(const b of diag?[PI/4,3*PI/4]:[0,PI/2])for(const o of[0,PI])bxLine(cx+Math.cos(b+o)*30,cy+Math.sin(b+o)*30,b+o,7,30,.9,dmg,col,eff)}
function bxCage(s,col,dmg,eff){const cx=pl.x,cy=pl.y,n=10;for(let i=0;i<n;i++){const an=i/n*PI*2,x=cx+Math.cos(an)*92,y=cy+Math.sin(an)*64;if(!DG.solidAt(x,y))tele(x,y,34,1,dmg,eff||null,col)}
  setTimeout(()=>{if(s.hp>0&&boss===s&&scene==='dungeon')tele(cx,cy,52,.75,dmg,eff||null,col)},1000)}
function bxSpiral(s,col,dmg,n,arms){sfx('throw');for(let i=0;i<n;i++)setTimeout(()=>{if(s.hp<=0||boss!==s||scene!=='dungeon')return;for(let k=0;k<arms;k++)shoot(s,i*.33+k*PI*2/arms,{col,dmg,sp:160,h:34});if(i%3===0)sfx('throw')},i*95)}
function bxChase(s,col,dmg,n){for(let i=0;i<n;i++)setTimeout(()=>{if(s.hp<=0||boss!==s||scene!=='dungeon'||pl.hp<=0)return;tele(pl.x,pl.y,40,.8,dmg,null,col)},i*450)}
/* ===== 寵物系統（v10.0） =====
   取得：地城魔王低機率掉「寵物蛋」（依章節不同；困難模式、無盡裂隙機率加倍），管理員也能用信箱寄蛋。
   孵化：在「隊伍 → 寵物」把蛋帶在身上，打倒一定數量的魔物就孵化；4% 機率孵出稀有寵物。
   能力：每隻寵物孵化時隨機一個被動（稀有寵物才可能拿到全隊攻擊／防禦／移動速度）。
   成長：帶著打怪升級（最高 10 級，每級 +1%）；用相同的寵物升星（孵出重複的寵物可以分開培養，也可以拿來升星；最高 5 星，每星 +1%，需求 1/2/3/4/5 隻）。
   外觀：1 星起戴領巾、3 星戴小皇冠、4 星發出彩光、5 星背後金色眩光（跟四章全破的光一樣）。
   存檔：STA.pet = {eggs:{1..4}, ek:{章節:孵化進度}, list:[{u 編號,id 種類,lv,xp,st,pas}], carry:寵物編號 或 'e章節' } */
const PET_DEF={
 slime:{n:'小黏液',ch:1,ty:'blob',p:['#5ad06a','#2f8a3c','#c8ffb8']},mush:{n:'蘑菇仔',ch:1,ty:'mush',p:['#e04848','#fff0e0','#8a5a3a']},bat:{n:'小蝙蝠',ch:1,ty:'bat',p:['#7a5a9a','#3a2450','#ff6a8a']},
 icebat:{n:'冰蝙蝠',ch:2,ty:'bat',p:['#8ad8ff','#2a70a8','#ffffff']},spider:{n:'星蛛寶寶',ch:2,ty:'spider',p:['#5a5a80','#2a2a44','#ffe070']},wisp:{n:'星光精靈',ch:2,ty:'ghost',p:['#c0a8ff','#6a50c8','#fff4c0']},
 bone:{n:'骷髏犬',ch:3,ty:'dog',p:['#eeeae0','#9a9080','#ff5050']},owl:{n:'時之貓頭鷹',ch:3,ty:'bird',p:['#b08050','#5a3a20','#ffe070']},golem:{n:'小石像',ch:3,ty:'golem',p:['#a0a0b0','#5a5a6a','#6af0ff']},
 fox:{n:'焰尾狐',ch:4,ty:'fox',p:['#ff8a3c','#b84010','#fff0d0']},ghost:{n:'幽靈喵',ch:4,ty:'cat',p:['#e0d8f8','#8a80b8','#60d0ff']},angel:{n:'天使雛',ch:4,ty:'bird',p:['#fffaf0','#d8c8a0','#ffd040']},
 dragon:{n:'小魔龍',ch:0,ty:'dragon',rare:1,p:['#9a4ae0','#4a1a80','#ffd040']},phoenix:{n:'金焰鳳凰',ch:0,ty:'bird',rare:1,p:['#ffc030','#e05a10','#fff4a0']}};
const PET_IDS=Object.keys(PET_DEF);
const EGG_DEF={1:{n:'森林之蛋',c:['#c8f0a0','#5a9a3a']},2:{n:'星墟之蛋',c:['#c8d8ff','#5a6ad0']},3:{n:'時之蛋',c:['#ffe8a0','#c08a20']},4:{n:'終焉之蛋',c:['#f0c8ff','#8a3ad0']}};
const EGG_NEED={1:60,2:90,3:120,4:150};
const PAS={exp:'經驗',gold:'金幣',mat:'素材掉落',regen:'每 30 秒回復 HP／MP',atk:'全隊攻擊',def:'全隊防禦',spd:'全隊移動速度'};
const PAS_N=['exp','gold','mat','regen'],PAS_R=['exp','gold','mat','regen','atk','def','spd'];
const STAR_NEED=[1,2,3,4,5],PET_LVNEED=lv=>lv*15;
function PST(){const P=STA.pet=STA.pet||{};P.eggs=P.eggs||{};P.ek=P.ek||{};if(!P.list){P.list=[];for(const id in P.own||{}){const o=P.own[id];P.list.push({u:'p'+(P.n=(P.n||0)+1),id,lv:o.lv||1,xp:o.xp||0,st:o.st||0,pas:o.pas});if(P.carry===id)P.carry='p'+P.n}delete P.own}return P}
const petGet=u=>{const P=STA.pet;return P&&P.list?P.list.find(o=>o.u===u):null};
const petCur=()=>{const P=STA.pet;return P&&P.carry&&P.carry[0]!=='e'?petGet(P.carry):null};
const petVal=o=>o?(o.lv||1)+(o.st||0):0;
function petOwn(k){const o=petCur();return o&&o.pas===k?petVal(o)/100:0}/* 只有寵物本身（角色面板 🐾 用） */
function petP(k){return petOwn(k)+riftB(k)+wxB(k)/* 加上裂隙祝福、天氣季節 */}
function petTag(){const o=petCur();return o?o.id+'.'+(o.st||0):''}
const petName=o=>o&&(o.nm||PET_DEF[o.id].n)||'';
const pasTxt=o=>o.pas==='regen'?`每 30 秒回復 ${petVal(o)}% HP／MP`:`${PAS[o.pas]} +${petVal(o)}%`;

/* --- 像素圖：16×16，朝右；自動加深色外框；依星數加裝飾 --- */
const PETIMG=new Map();
/* 各體型的 [皇冠 x, y, 領巾 x, y] */
const PET_ANCH={blob:[6,2,9,10],mush:[6,0,6,7],bat:[6,2,6,10],spider:[9,4,6,10],ghost:[5,0,5,10],dog:[9,0,8,8],bird:[5,1,5,9],golem:[6,1,5,9],fox:[9,-1,7,8],cat:[9,0,7,8],dragon:[10,-1,7,8]};
function petDrawBase(g,ty,p,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},[c1,c2,c3]=p,K='#1a1420',b=f?1:0;
  if(ty==='blob'){R(c1,3,7+b,10,6-b);R(c1,4,5+b,8,2);R(c1,5,4+b,6,1);R(c2,3,12,10,1);R(c3,5,6+b,2,2);R(K,8,8+b,1,2);R(K,11,8+b,1,2)}
  else if(ty==='mush'){R(c1,3,3+b,10,4);R(c1,5,2+b,6,1);R('#ffffff',5,4+b,2,1);R('#ffffff',9,3+b,2,2);R(c2,5,7+b,6,5-b);R(K,7,9,1,1);R(K,10,9,1,1);R(c3,5,12,2,1);R(c3,9,12,2,1)}
  else if(ty==='bat'){R(c1,6,6,5,5);R(c1,6,4,1,2);R(c1,10,4,1,2);if(f){R(c2,1,4,5,2);R(c2,11,4,5,2);R(c2,2,6,3,1);R(c2,12,6,3,1)}else{R(c2,1,7,5,2);R(c2,11,7,5,2);R(c2,2,9,2,1);R(c2,13,9,2,1)}R(c3,8,7,1,1);R(c3,10,7,1,1);R(c2,7,11,1,1);R(c2,9,11,1,1)}
  else if(ty==='spider'){R(c1,4,6,7,5);R(c1,10,7,3,3);for(const x of[3,6,9])R(c2,x,11,1,2+(f&&x===6?0:1));R(c2,2,9,2,1);R(c2,12,11,1,2);R(c3,11,8,1,1);R(c3,12,8,1,1);R(c3,6,7,2,1)}
  else if(ty==='ghost'){R(c1,4,3+b,8,9);R(c1,5,2+b,6,1);R(c1,4,12+b,2,1);R(c1,7,12+b,2,1);R(c1,10,12+b,2,1);R(c2,4,11+b,8,1);R(K,7,6+b,1,2);R(K,10,6+b,1,2);R(c3,6,9+b,1,1);R(c3,11,9+b,1,1);R(c3,13,2,1,1);R(c3,2,6,1,1)}
  else if(ty==='dog'){R(c1,3,7,8,4);R(c1,9,3,5,5);R(c2,9,2,2,2);R(c2,13,7,1,1);R(c1,1,5,2,3);R(c2,5,8,1,2);R(c2,7,8,1,2);R(c2,4,11,2,2+(f?0:1));R(c2,9,11,2,2+(f?1:0));R(c3,12,5,1,1);R(K,13,6,1,1)}
  else if(ty==='bird'){R(c1,4,4+b,8,8);R(c1,5,3+b,6,1);R(c3,6,7+b,4,4);R(c2,3,6+b,2,4-(f?1:0));R(c2,11,6+b,2,4-(f?1:0));R('#ffa030',12,6+b,2,1);R(K,10,5+b,1,1);R('#ffa030',6,12,1,2);R('#ffa030',9,12,1,2);R(c2,6,2+b,1,1)}
  else if(ty==='golem'){R(c1,3,4+b,10,8);R(c1,5,3+b,6,1);R(c2,3,11,4,3);R(c2,9,11,4,3);R(c2,1,6+b,2,4);R(c2,13,6+b,2,4);R(c3,6,6+b,1,1);R(c3,9,6+b,1,1);R(c2,7,4+b,1,2);R(c2,5,9+b,5,1)}
  else if(ty==='fox'){R(c1,4,7,7,4);R(c1,9,3,5,5);R(c1,9,1,1,2);R(c1,12,1,1,2);R(c3,12,6,2,2);R(K,13,6,1,1);R(K,11,4,1,1);R(c1,0,4+b,4,3);R(c3,0,4+b,2,1);R(c3,5,9,4,2);R(c2,4,11,2,2+(f?0:1));R(c2,9,11,2,2+(f?1:0))}
  else if(ty==='cat'){R(c1,4,7,7,4);R(c1,9,3,5,5);R(c1,9,2,1,1);R(c1,13,2,1,1);R(c3,11,5,1,1);R(c3,13,5,1,1);R(c1,2,2+b,1,6);R(c1,3,2+b,1,1);R(c2,4,10,7,1);R(c2,4,11,2,2);R(c2,9,11,2,2);R('#ff9ac0',12,7,1,1)}
  else if(ty==='deer'){R(c1,3,7,8,4);R(c1,9,4,4,4);R(c1,12,6,2,2);R('#ff3030',14,6,1,1);R(c3,4,9,6,2);R(K,11,5,1,1);R(c2,10,0,1,4);R(c2,9,1,1,1);R(c2,11,1,1,1);R(c2,12,0,1,4);R(c2,13,1,1,1);R(c1,8,5,1,1);R(c2,4,11,2,2+(f?0:1));R(c2,9,11,2,2+(f?1:0));R(c3,2,7,1,2);R('#d02a30',9,8,3,1);R('#f0c040',10,9,1,1)}
  else if(ty==='dragon'){R(c1,4,7,8,5);R(c1,10,3,5,5);R(c3,11,1,1,2);R(c3,13,1,1,2);if(f){R(c2,3,2,5,4);R(c2,4,1,3,1)}else{R(c2,3,5,5,3);R(c2,2,7,2,1)}R(c1,1,9,3,2);R(c1,0,8,1,1);R(c3,6,9,4,2);R('#ff3030',13,5,1,1);R(c2,5,12,2,1);R(c2,9,12,2,1);R('#ffffff',14,7,1,1)}}
function petOutline(c){const g=c.getContext('2d'),W=c.width,H=c.height,D=g.getImageData(0,0,W,H),d=D.data,o=new Uint8ClampedArray(d);const A=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>40;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(A(x,y))continue;if(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)){const i=(y*W+x)*4;o[i]=26;o[i+1]=18;o[i+2]=30;o[i+3]=255}}g.putImageData(new ImageData(o,W,H),0,0)}
function petCanvas(id,st,f){const k=id+'|'+st+'|'+f;if(PETIMG.has(k))return PETIMG.get(k);const D=PET_DEF[id];if(!D)return null;const c=cv(20,20),g=c.getContext('2d');g.translate(2,3);petDrawBase(g,D.ty,D.p,f);
  const R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const A=PET_ANCH[D.ty]||[5,1,5,9];
  if(st>=1){const sc=st>=4?'#ff5a8a':'#e04848';R(sc,A[2],A[3],4,1);R(sc,A[2]+1,A[3]+1,1,2)}/* 領巾 */
  if(st>=3){const gc=st>=5?'#ffd040':'#d8d8e8',[x,y]=A;R(gc,x,y+1,5,1);R(gc,x,y,1,1);R(gc,x+2,y,1,1);R(gc,x+4,y,1,1);if(st>=5)R('#ff3060',x+2,y+1,1,1)}/* 小皇冠 */
  g.setTransform(1,0,0,1,0,0);petOutline(c);PETIMG.set(k,c);return c}
function eggCanvas(ch,f){const k='egg'+ch+'|'+f;if(PETIMG.has(k))return PETIMG.get(k);const c=cv(20,20),g=c.getContext('2d'),[a,b]=EGG_DEF[ch].c,R=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},t=f?1:0;
  R(a,6,4+t,8,12-t);R(a,7,3+t,6,1);R(a,5,7+t,10,7-t);R(b,7,7+t,2,2);R(b,11,10+t,2,2);R(b,8,13,3,1);R('#ffffff',8,5+t,2,1);petOutline(c);PETIMG.set(k,c);return c}
const PETURL=new Map();
function petIcon(tag,sc=3){const k=tag+'@'+sc;if(PETURL.has(k))return PETURL.get(k);let src=null;if(/^e[1-4]$/.test(tag))src=eggCanvas(+tag[1],0);else{const[id,st]=String(tag).split('.');src=petCanvas(id,+st||0,0)}if(!src)return '';
  const c=cv(src.width*sc,src.height*sc),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,0,0,c.width,c.height);const u=c.toDataURL();PETURL.set(k,u);return u}

/* --- 掉蛋、孵化、升級 --- */
function petEggGive(ch,n,why){const P=PST();P.eggs[ch]=(P.eggs[ch]||0)+n;logLoot(`🥚 ${why||'獲得'}「<b style="color:${EGG_DEF[ch].c[1]}">${EGG_DEF[ch].n}</b>」×${n}！到「隊伍 → 寵物」帶著牠孵化`)}
function petOnKill(s){const P=PST();
  if(s.kind==='boss'&&scene==='dungeon'){const ch=Math.min(4,Math.max(1,curCh||1));let r=curFloor>=10?.18:.08;/* v10.4 機率提高 */if(MOD&&(MOD.kind==='hard'||MOD.kind==='rift'))r*=2;else if(MOD&&MOD.kind==='daily')r*=1.5;
    if(Math.random()<r){petEggGive(ch,1,'魔王掉落了');pop(pl.x,pl.y-90,'寵物蛋！',EGG_DEF[ch].c[1]);sfx('level');burst(s.x,s.y-30,EGG_DEF[ch].c.concat('#ffffff'),26,100)}}
  if(!P.carry)return;
  if(P.carry[0]==='e'){const ch=+P.carry[1];if(!(P.eggs[ch]>0)){P.carry=null;return}P.ek[ch]=(P.ek[ch]||0)+1;if(P.ek[ch]>=EGG_NEED[ch])petHatch(ch);return}
  const o=petCur();if(!o||o.lv>=10)return;o.xp=(o.xp||0)+1;if(o.xp>=PET_LVNEED(o.lv)){o.xp=0;o.lv++;pop(pl.x,pl.y-96,PET_DEF[o.id].n+' 升到 Lv '+o.lv+'！','#ffd870');sfx('level');PETURL.clear()}}
function petHatch(ch){const P=PST();P.eggs[ch]--;P.ek[ch]=0;const rare=Math.random()<.04,pool=rare?['dragon','phoenix']:PET_IDS.filter(id=>PET_DEF[id].ch===ch),id=pool[Math.random()*pool.length|0],D=PET_DEF[id],L=D.rare?PAS_R:PAS_N;
  const dup=P.list.some(o=>o.id===id),o={u:'p'+(P.n=(P.n||0)+1),id,lv:1,xp:0,st:0,pas:L[Math.random()*L.length|0]};P.list.push(o);
  const msg=`孵出了${D.rare?'稀有寵物':''}「${D.n}」！被動：${pasTxt(o)}${dup?'（已經有同樣的寵物，可以分開培養或拿來升星）':''}`;
  if(P.carry==='e'+ch&&!(P.eggs[ch]>0))P.carry=o.u;
  say('🐣 '+msg);logLoot('🐣 '+msg);sfx('level');burst(pl.x,pl.y-30,D.rare?['#ffd040','#ffffff','#ff8ac0']:EGG_DEF[ch].c.concat('#ffffff'),40,120);fxPillar&&fxPillar(pl.x,pl.y,D.rare?'#ffd040':EGG_DEF[ch].c[1],1);petPos=null;cloudSave()}
const petStarCost=o=>o&&o.st<5?STAR_NEED[o.st]:0;
/* 升星：用相同種類的其他寵物當材料（同行中的不能當材料） */
function petStarUp(u,mats){const P=PST(),o=petGet(u),need=petStarCost(o);if(!o||!need||mats.length!==need)return false;const M=mats.map(petGet);if(M.some(m=>!m||m.id!==o.id||m.u===o.u||m.u===P.carry))return false;
  P.list=P.list.filter(m=>!mats.includes(m.u));o.st++;PETURL.clear();sfx('level');burst(pl.x,pl.y-30,['#ffd040','#ffffff'],30,110);return true}
let petPos=null,petRegenT=0;
function petTick(dt){const P=STA.pet;if(!P||!P.carry||P.carry[0]==='e'){petPos=null;return}/* 孵化中的蛋不顯示在畫面上 */const tr=trail[Math.max(0,trail.length-1-6)]||[pl.x,pl.y];let tx=tr[0]+(pl.dir==='up'||pl.dir==='down'?20:0),ty=tr[1]+2;/* 玩家和第一位隊友之間；上下走時偏到旁邊，不會擋在頭上 */
  if(Math.hypot(tx-pl.x,ty-pl.y)<20){tx=pl.x+(pl.dir==='right'?-24:24);ty=pl.y+4}/* 站著不動時待在主角身旁，不疊在身上 */
  if(!petPos||Math.hypot(petPos.x-pl.x,petPos.y-pl.y)>260)petPos={x:pl.x-18,y:pl.y+6,face:1,mv:0,t:0};const dx=tx-petPos.x,dy=ty-petPos.y,d=Math.hypot(dx,dy);
  if(d>6){const sp=Math.max(pl.spd*1.15,d>60?200:90)*dt,k=Math.min(1,sp/d);petPos.x+=dx*k;petPos.y+=dy*k;petPos.mv=1;if(Math.abs(dx)>1)petPos.face=dx>0?1:-1}else{petPos.mv=0;petPos.face=pl.x>petPos.x?1:-1}petPos.t+=dt;
  {const o=petCur();if(o&&o.pas==='regen'){petRegenT+=dt;if(petRegenT>=30){petRegenT=0;const v=petVal(o)/100;if(pl.hp>0&&(pl.hp<pl.max||pl.mp<pl.maxMp)){pl.hp=Math.min(pl.max,pl.hp+Math.round(pl.max*v));pl.mp=Math.min(pl.maxMp,pl.mp+Math.round(pl.maxMp*v));pop(petPos.x,petPos.y-40,'💚 回復','#9cf0a0')}}}}}
function petDrawAt(tag,x,y,face,t,mv){const X=Math.round(x)-camX,Y=Math.round(y)-camY;if(X<-60||X>VW+60||Y<-60||Y>VH+60)return;const isEgg=tag[0]==='e',[id,s]=tag.split('.'),st=+s||0,f=Math.floor(t*(mv?7:2.5))%2;
  const im=isEgg?eggCanvas(+tag[1],f):petCanvas(id,st,f);if(!im)return;const D=PET_DEF[id],fly=!isEgg&&/bat|ghost|bird|dragon/.test(D.ty),hov=fly?Math.round(6+Math.sin(t*4)*2):0;
  ctx.globalAlpha=.3;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(X,Y,9,3,0,0,7);ctx.fill();ctx.globalAlpha=1;
  if(st>=5)goldAura(X,Y-hov+12,0);
  if(st>=4){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.15*Math.sin(t*3);const gr=ctx.createRadialGradient(X,Y-14-hov,2,X,Y-14-hov,22);gr.addColorStop(0,D.p[2]);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(X,Y-14-hov,22,0,7);ctx.fill();ctx.restore()}
  const w=im.width*2,h=im.height*2;if(face<0){ctx.save();ctx.translate(X+w/2,Y-h+6-hov);ctx.scale(-1,1);ctx.drawImage(im,0,0,w,h);ctx.restore()}else ctx.drawImage(im,X-w/2,Y-h+6-hov,w,h);
  if(st>=2&&Math.random()<.06)parts.push({x:x+(Math.random()-.5)*20,y:y-14-hov-Math.random()*16,vx:0,vy:-18,life:.6,col:st>=5?'#ffe070':D.p[2]});
  if(st>=5)goldAura(X,Y-hov+12,1)}
function petDrawItems(list){petTick(RDT||.016);const P=STA.pet;if(petPos&&P&&P.carry){const tag=petTag();if(tag)list.push({y:petPos.y,f:()=>petDrawAt(tag,petPos.x,petPos.y,petPos.face,petPos.t,petPos.mv)})}
  if(scene==='village'&&typeof OPS!=='undefined')for(const o of OPS.values()){if(!o.pt||o.pt[0]==='e')continue;if(!o._pp)o._pp={x:o.x-18,y:o.y+6,t:0,face:1};const q=o._pp,tx=o.x+(o.dir==='left'?16:-16),ty=o.y+6,dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy);
    if(d>200){q.x=tx;q.y=ty}else if(d>5){const k=Math.min(1,(RDT||.016)*6);q.x+=dx*k;q.y+=dy*k;q.mv=1;if(Math.abs(dx)>1)q.face=dx>0?1:-1}else q.mv=0;q.t+=RDT||.016;list.push({y:q.y,f:()=>petDrawAt(o.pt,q.x,q.y,q.face,q.t,q.mv)})}}

/* --- 隊伍 → 寵物 分頁 --- */
let petMsg='',petSp=null,petSel=null,petMat=[];
const pasShort=o=>o.pas==='regen'?`回復 ${petVal(o)}%`:`${PAS[o.pas].replace('全隊移動速度','全隊移速').replace('素材掉落','素材')} +${petVal(o)}%`;
function rPet(){const P=PST(),C=P.carry,cur=petCur(),L=P.list,sp=[...new Set(L.map(o=>o.id))];if(petSel&&!petGet(petSel))petSel=null;if(!petSp)petSp=cur?cur.id:sp[0]||null;
  let curH;if(!C)curH=`<div class="pcur none"><p>目前沒有帶任何寵物或蛋。<br>寵物要帶上場，能力才會生效喔！</p></div>`;
  else if(C[0]==='e'){const ch=+C[1],k=P.ek[ch]||0;curH=`<div class="pcur"><img src="${petIcon('e'+ch,4)}" alt=""><div><b>${EGG_DEF[ch].n}（孵化中）</b><small>打倒魔物就能孵化，還差 ${EGG_NEED[ch]-k} 隻</small><i class="pbar"><em style="width:${k/EGG_NEED[ch]*100}%"></em></i><small>${k} / ${EGG_NEED[ch]}・4% 機率孵出稀有寵物</small></div></div>`}
  else if(cur){const D=PET_DEF[cur.id];curH=`<div class="pcur${cur.st>=5?' gold':''}"><img src="${petIcon(cur.id+'.'+cur.st,4)}" alt=""><div><b>${escH(petName(cur))}${D.rare?' <span class="prare">稀有</span>':''}</b><span class="pst">${'★'.repeat(cur.st)}${'☆'.repeat(5-cur.st)}</span><small>Lv ${cur.lv}${cur.lv<10?`・升級還差 ${PET_LVNEED(cur.lv)-(cur.xp||0)} 隻魔物`:'・已滿級'}</small>${cur.lv<10?`<i class="pbar"><em style="width:${(cur.xp||0)/PET_LVNEED(cur.lv)*100}%"></em></i>`:''}<p class="ppas">✨ ${pasTxt(cur)}</p></div></div>`}
  else curH=`<div class="pcur none"><p>同行的寵物不見了，請重新選一隻。</p></div>`;
  const eggs=[1,2,3,4].map(ch=>{const n=P.eggs[ch]||0,on=C==='e'+ch;return `<div class="pegg${n?'':' off'}"><img src="${petIcon('e'+ch,2)}" alt=""><b>${EGG_DEF[ch].n}</b><small>×${n}${P.ek[ch]?`・進度 ${P.ek[ch]}/${EGG_NEED[ch]}`:''}</small><button data-act="pegg" data-v="${ch}" ${n&&!on?'':'disabled'}>${on?'孵化中':'帶著孵化'}</button></div>`}).join('');
  const dex=PET_IDS.map(id=>{const n=L.filter(o=>o.id===id).length,D=PET_DEF[id];if(!n)return `<div class="pdx no" title="${D.ev?'聖誕活動：用拐杖糖兌換':D.rare?'稀有寵物：任何蛋都有機會孵出':EGG_DEF[D.ch].n+'孵化'}"><span>？</span><small>${D.ev?'活動':D.rare?'稀有':'第 '+D.ch+' 章'}</small></div>`;
    const best=L.filter(o=>o.id===id).reduce((a,o)=>o.st>a.st?o:a);return `<button class="pdx${id===petSp?' sel':''}${cur&&cur.id===id?' on':''}${best.st>=5?' gold':''}" data-act="psp" data-v="${id}"><img src="${petIcon(id+'.'+best.st,2)}" alt=""><b>${D.n}</b><small>×${n}</small></button>`}).join('');
  let ins='';if(petSp&&sp.includes(petSp)){const D=PET_DEF[petSp],G=L.filter(o=>o.id===petSp).sort((a,b)=>b.st-a.st||b.lv-a.lv),main=petSel&&petGet(petSel)&&petGet(petSel).id===petSp?petGet(petSel):null,need=petStarCost(main);petMat=petMat.filter(u=>G.some(o=>o.u===u)&&u!==(main&&main.u));
    ins=`<h4>${D.n}<span>共 ${G.length} 隻・點一隻來帶著或升星</span></h4><div class="pins">${G.map(o=>{const isM=main&&o.u===main.u,isMat=petMat.includes(o.u),canMat=main&&!isM&&need&&o.u!==C;return `<div class="pin${isM?' sel':''}${isMat?' mat':''}${o.u===C?' on':''}${o.st>=5?' gold':''}"><button class="pinb" data-act="pins" data-v="${o.u}"><img src="${petIcon(o.id+'.'+o.st,2)}" alt="">${o.nm?`<i class="pinm">${escH(o.nm)}</i>`:''}<b>Lv${o.lv} ${o.st?'★'.repeat(o.st):'☆'}</b><small>${pasShort(o)}</small>${o.u===C?'<em>同行中</em>':''}</button>${canMat?`<button class="pmat" data-act="pmat" data-v="${o.u}">${isMat?'✔ 當材料':'當材料'}</button>`:''}</div>`}).join('')}</div>`;
    if(main)ins+=`<div class="pdet"><b>${escH(petName(main))}</b><span class="pst">${'★'.repeat(main.st)}${'☆'.repeat(5-main.st)}</span><small>Lv ${main.lv}・✨ ${pasTxt(main)}${C===main.u?'<em class="pon">生效中</em>':'<em class="poff">帶上場才有效果</em>'}</small><div class="acts"><button data-act="pcarry" data-v="${main.u}" ${C===main.u?'disabled':''}>${C===main.u?'同行中':'帶著牠'}</button>${need?`<button class="pri" data-act="pstar" data-v="${main.u}" ${petMat.length===need?'':'disabled'}>升星（選 ${need} 隻相同寵物當材料：已選 ${petMat.length}）</button>`:'<button disabled>已滿 5 星</button>'}${C?`<button data-act="poff">讓寵物休息</button>`:''}</div><div class="pren"><input id="petNm" maxlength="8" placeholder="幫牠取名字（最多 8 字）" value="${escH(petNmDraft!=null&&petNmFor===main.u?petNmDraft:(main.nm||''))}" data-u="${main.u}"><button data-act="pren" data-v="${main.u}">改名</button></div>${need&&G.length-1<need?`<p class="hint2">還需要 ${need-(G.length-1)} 隻「${D.n}」才能升星（同行中的那隻可以先換下來再當材料）</p>`:''}</div>`}
  return `<div class="petw"><div class="petL">${curH}<h4>寵物蛋</h4><div class="peggs">${eggs}</div></div><div class="petR"><h4>寵物圖鑑 <span>${sp.length} / ${PET_IDS.length} 種・共 ${L.length} 隻</span></h4><div class="pdex">${dex}</div>${ins}${petMsg?`<p class="limsg">${petMsg}</p>`:''}</div></div>`}
MENUS.pet={title:'寵物',tabs:['寵物與圖鑑'],r:[rPet]};
document.getElementById('bPet').addEventListener('click',()=>menuOpen==='pet'?closeMenu():openMenu('pet'));
addEventListener('keydown',e=>{if(e.code!=='KeyY'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;if(talk||(menuOpen&&menuOpen!=='pet'))return;menuOpen==='pet'?closeMenu():openMenu('pet')});
let petNmDraft=null,petNmFor=null;mB.addEventListener('input',e=>{if(e.target.id==='petNm'){petNmDraft=e.target.value;petNmFor=e.target.dataset.u}});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='pet')return;const a=b.dataset.act,v=b.dataset.v,P=PST();
  if(a==='pegg'){P.carry='e'+v;petPos=null;petMsg=`帶著${EGG_DEF[v].n}，打倒魔物就會慢慢孵化～`}
  else if(a==='psp'){petSp=v;petSel=null;petMat=[];petMsg=''}
  else if(a==='pins'){petSel=petSel===v?null:v;petMat=[];petMsg=''}
  else if(a==='pmat'){petMat.includes(v)?petMat.splice(petMat.indexOf(v),1):petMat.push(v);const need=petStarCost(petGet(petSel));if(petMat.length>need)petMat.shift()}
  else if(a==='pcarry'){P.carry=v;petPos=null;petMat=petMat.filter(u=>u!==v);petMsg=`${petName(petGet(v))} 跟在你身邊了！`;sfx('ui')}
  else if(a==='poff'){P.carry=null;petMsg='寵物回去休息了'}
  else if(a==='pren'){const o=petGet(v),nm=(petNmDraft||'').replace(/[<>&"']/g,'').trim().slice(0,8);if(!o)return;if(petNmFor!==v)return;petNmDraft=null;if(nm)o.nm=nm;else delete o.nm;petMsg=nm?`${PET_DEF[o.id].n} 改名為「${nm}」！`:'已恢復原本的名字'}
  else if(a==='pstar'){const o=petGet(v);petMsg=petStarUp(v,petMat.slice())?`${PET_DEF[o.id].n} 升到 ${o.st} 星！被動變成 ${pasTxt(o)}`:'材料數量不對喔';petMat=[]}
  else return;cloudSave();renderMenu()});
ACH.push(['pet','寵物收藏家','收集不同種類的寵物',()=>new Set(((STA.pet&&STA.pet.list)||[]).map(o=>o.id)).size,[1,4,8,14],[3000,10000,30000,80000],' 種','col'],
 ['pet5','寵物大師','培養 5 星寵物',()=>((STA.pet&&STA.pet.list)||[]).filter(o=>o.st>=5).length,[1,3],[20000,60000],' 隻','grow'],
 ['petlv','寵物訓練師','寵物升到 Lv 10',()=>((STA.pet&&STA.pet.list)||[]).filter(o=>o.lv>=10).length,[1,5],[10000,40000],' 隻','grow']);
/* ===== 小世界王（v10.3） =====
   八隻小世界王，跟世界王共用「龍之祭壇」與同一套活動流程（wboss 節點，多一個欄位 mk＝哪一隻）。
   排程存在 wbsched/mini：{on, days, times, kind('rand' 或指定), hp, dur, rw}；任何在線玩家的遊戲會自動建立下一場。
   傷害比世界王低（約最大 HP 的 13～22%），沒有護盾，血量 50% 以下進入狂暴（出招更快、加上走位招式）。 */
const MWB={
 dragon:{n:'炎龍・伊格尼斯',col:'#ff6a30',fr:1,h:150,mv:['breath','fireball','firering']},
 slime:{n:'巨型史萊姆王',col:'#5ab8ff',fr:0,h:110,mv:['splash','wave','hop']},
 orc:{n:'獸人戰將・格羅姆',col:'#a8c860',fr:0,h:140,mv:['smash','quake','charge']},
 wolf:{n:'暗影狼王・芬里',col:'#9aa8e0',fr:1,h:120,mv:['claw','howl','pounce']},
 skel:{n:'骷髏騎士團長',col:'#e8e0d0',fr:0,h:130,mv:['slash','souls','raise']},
 treant:{n:'古樹精・艾爾德',col:'#7ac050',fr:0,h:150,mv:['whip','roots','leaf']},
 ghost:{n:'幽魂鬼火・夜燈',col:'#b080ff',fr:-1,h:120,mv:['souls','vortex','blink']},
 golem:{n:'岩石巨像・泰坦',col:'#a8b0c0',fr:0,h:140,mv:['rock','quake','beam']}};
const MWB_IDS=Object.keys(MWB),MWBIMG={},MWBICO={};
for(const k of MWB_IDS){(MWBIMG[k]=new Image()).src='img/mwb/'+k+'.webp';MWBICO[k]='img/mwb/'+k+'_i.webp'}
for(const k of['breath','boom','drop','splash','wave','dust','rock','tornado','beam','ice','leaf','vortex','soul','whip'])(WBIMG['m_'+k]=new Image()).src='img/mwb/'+k+'.webp';
const wbMini=()=>WBS&&WBS.mk&&MWB[WBS.mk]?MWB[WBS.mk]:null;
const wbNm=()=>{const M=wbMini();return M?M.n:'深淵魔龍・尼德拉斯'};
const wbIco=big=>WBS&&WBS.mk&&MWB[WBS.mk]?(big?'img/mwb/'+WBS.mk+'.webp':MWBICO[WBS.mk]):big?'img/wb/art.webp':'img/wb/icon.webp';
const MWB_RW_DEF={join:{g:20000,s:1,l:0,mat:0,egg:0},t10:{g:10000,s:0,l:0,mat:0,egg:0},t3:{g:0,s:0,l:1,mat:0,egg:0},t1:{g:0,s:0,l:0,mat:0,egg:1},fail:{g:2000,s:1,l:0,mat:0,egg:0}};
function mwbRwCfg(){const R=WBSCH&&WBSCH.mini&&WBSCH.mini.rw,out={};for(const k in MWB_RW_DEF){out[k]={};for(const[c]of WB_RW_C)out[k][c]=R&&R[k]&&R[k][c]!==undefined?+R[k][c]||0:MWB_RW_DEF[k][c]}return out}
const wbCurRw=()=>wbMini()?mwbRwCfg():wbRwCfg();
function mwbSlots(n=15){const C=WBSCH&&WBSCH.mini;return C?slotsFor(C,n):[]}
function mwbNextSlot(){const C=WBSCH&&WBSCH.mini,dur=(C&&C.dur||10)*60e3;return mwbSlots().find(t=>t+dur>Date.now())}
function mwbKindAt(st){const C=WBSCH&&WBSCH.mini;if(C&&MWB[C.kind])return C.kind;let h=7;for(const c of String(st))h=(h*131+c.charCodeAt(0))%100003;return MWB_IDS[h%MWB_IDS.length]}
function mwbMake(st){const C=WBSCH.mini,hp=Math.max(10000,Math.round(C.hp||1e6)),dur=Math.round(C.dur||10)*60e3;return{id:'M'+st,start:st,dur,hp,max:hp,st:'sched',by:'auto',auto:true,mk:mwbKindAt(st)}}

/* --- 招式 --- */
const MFX=[];
function mfx(img,x,y,w,delay,dur){MFX.push({img:'m_'+img,x,y,w,t:-(delay||0),dur:dur||.7})}
function drawMFX(){if(scene!=='village'||!MFX.length)return;for(let i=MFX.length-1;i>=0;i--){const f=MFX[i];f.t+=RDT||.016;if(f.t>f.dur){MFX.splice(i,1);continue}if(f.t<0)continue;const im=WBIMG[f.img];if(!im||!im.complete||!im.width)continue;
  const p=f.t/f.dur,w=f.w*(.8+.35*Math.min(1,p*3)),h=w*im.height/im.width;ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*2.2);ctx.drawImage(im,Math.round(f.x-camX-w/2),Math.round(f.y-camY-h*.82),w,h);ctx.restore()}}
function mwbCast(E,k,rage){const M=MWB[E.mk],col=M.col,D=x=>sgD(x*(rage?1.12:1)),P={x:pl.x,y:pl.y},ang=Math.atan2(pl.y-12-(E.y-40),pl.x-E.x),near=(r,dl,k2,img,eff,fw)=>{tele(P.x,P.y,r,dl,D(k2),eff||null,col);if(img)mfx(img,P.x,P.y+6,fw||r*2.4,dl)};
  const NM={breath:'烈焰吐息',fireball:'火球雨',firering:'熔岩環',splash:'黏液噴濺',wave:'巨浪衝擊',hop:'重壓跳躍',smash:'碎地重擊',quake:'大地震盪',charge:'蠻牛衝鋒',claw:'影爪連擊',howl:'狼嚎',pounce:'飛撲',slash:'斷罪斬',souls:'怨靈墜落',raise:'亡者之環',whip:'藤鞭橫掃',roots:'樹根穿刺',leaf:'毒葉風暴',vortex:'冥界漩渦',blink:'鬼火包圍',rock:'落石',beam:'巨像光束'};
  SIGBAN={t:0,txt:NM[k]||k,col};sfx('warnBig');E.st='atk';E.at=0;
  const beam=(img,k2,eff,w)=>sgBeam(E.x+(pl.x<E.x?-50:50),E.y-40,ang,520,w||40,.9,.5,D(k2),col,{eff,img:'m_'+img});
  const fall=(img,n,k2,eff)=>{for(let i=0;i<n;i++){const tg=i<2,a=Math.random()*PI*2,r=tg?Math.random()*30:50+Math.random()*170,x=(tg?pl.x:E.x)+Math.cos(a)*r,y=(tg?pl.y:E.y+20)+Math.sin(a)*r*.7;
    sgLater(.2+i*.14,()=>{if(!sgFree(x,y))return;tele(x,y,44,1.1,D(k2),eff||null,col);SIGE.push({k:'fall',x,y,t:0,delay:1.1,img:'m_'+img});mfx(img==='soul'?'soul':img==='rock'?'rock':'boom',x,y+4,110,1.1)})}};
  const ring=(eff,k2)=>{const g=Math.random()*PI*2;sgRing(E.x,E.y,420,D(k2),col,{gapA:g,gapW:1.2,eff,delay:.3,dur:1.2,band:22});if(rage)sgRing(E.x,E.y,420,D(k2),col,{gapA:g+PI,gapW:1.2,eff,delay:1.2,dur:1.2,band:22})};
  const line=(k2,img,eff)=>{const a=Math.atan2(pl.y-E.y,pl.x-E.x);for(let j=1;j<=8;j++){const x=E.x+Math.cos(a)*j*46,y=E.y+Math.sin(a)*j*32;sgLater(j*.06,()=>{if(sgFree(x,y)){tele(x,y,30,.7,D(k2),eff||null,col);if(img&&j%2)mfx(img,x,y+4,80,.7)}})}};
  const around=(n,r,k2,img,eff)=>{const o=Math.random()*PI*2;for(let i=0;i<n;i++){const x=P.x+Math.cos(o+i*PI*2/n)*r,y=P.y+Math.sin(o+i*PI*2/n)*r*.7;sgLater(i*.08,()=>{if(sgFree(x,y)){tele(x,y,34,.9,D(k2),eff||null,col);if(img)mfx(img,x,y+4,80,.9)}})}sgLater(1,()=>near(46,.6,k2,img,eff,100))};
  if(k==='breath')beam('breath',1,'burn',46);else if(k==='fireball')fall('boom',rage?8:6,.8,'burn');else if(k==='firering')ring('burn',.75);
  else if(k==='splash'){near(70,.8,.85,'splash','slow');if(rage)sgLater(.6,()=>near(70,.8,.85,'splash','slow'))}else if(k==='wave')beam('wave',.9,'slow',54);else if(k==='hop'){near(92,1.1,1,'splash','slow');E.hop=1.1}
  else if(k==='smash'){const x=E.x+(pl.x<E.x?-80:80),y=E.y+30;tele(x,y,100,.8,D(1),null,col);mfx('dust',x,y,220,.8)}else if(k==='quake')ring(null,.8);else if(k==='charge')line(.9,'dust');
  else if(k==='claw'){for(let i=0;i<(rage?4:3);i++)sgLater(i*.38,()=>{tele(pl.x,pl.y,42,.5,D(.6),null,col)})}else if(k==='howl')ring('slow',.7);else if(k==='pounce')near(80,.9,1,'ice',null,140);
  else if(k==='slash')line(.9,'soul');else if(k==='souls')fall('soul',rage?7:5,.8);else if(k==='raise')around(rage?8:6,90,.7,'soul');
  else if(k==='whip')beam('whip',.9,'poison',44);else if(k==='roots'){const cx=pl.x,cy=pl.y;for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const x=cx+i*56,y=cy+j*46;if(sgFree(x,y)){const dl=(i+j)&1?1.5:.85;tele(x,y,30,dl,D(.7),'poison',col);mfx('leaf',x,y+4,70,dl)}}}else if(k==='leaf'){for(let i=0;i<3;i++)sgLater(i*.4,()=>near(50,.6,.6,'leaf','poison',110))}
  else if(k==='vortex'){sgPull(E.x,E.y,2.2,rage?90:75,col,{dmg:D(.4),img:'m_vortex'});sgLater(2,()=>{tele(E.x,E.y,110,.5,D(1),null,col);mfx('vortex',E.x,E.y,240,.5)})}else if(k==='blink')around(rage?8:6,80,.7,'soul');
  else if(k==='rock')fall('rock',rage?8:6,.8);else if(k==='beam')beam('beam',1,null,50)}
function mwbAI(E,dt){E.hurtT=Math.max(0,E.hurtT-dt);E.face=pl.x<E.x?-1:1;if(E.hop>0)E.hop-=dt;const d=Math.hypot(pl.x-E.x,pl.y-E.y),rage=E.hp<E.max*.5;
  if(rage&&!E.rg){E.rg=1;SIGBAN={t:0,txt:'狂暴！',col:'#ff4060'};sfx('boss');if(SET.shake)shake=.4;say(wbNm()+' 進入狂暴！出招變快了！');logLoot(`👾 小世界王「${wbNm()}」進入狂暴！`)}
  if(E.st!=='idle'){E.at+=dt;if(E.at>=.9){E.st='idle';E.at=0}return}if(d>520)return;E.cd-=dt;if(E.cd>0)return;
  const pool=MWB[E.mk].mv.concat(rage?['sweep','nova']:[]);const k=pool[Math.random()*pool.length|0];E.cd=rage?1.9:2.6;if(WBZ_ATK[k]){wbZoneCast(E,k);E.st='atk'}else mwbCast(E,k,rage)}
function drawMWB(s){const M=MWB[s.mk],im=MWBIMG[s.mk];if(!M||!im||!im.complete||!im.width)return;const X=Math.round(s.x)-camX,Y=Math.round(s.y)-camY,h=M.h,w=h*im.width/im.height;
  const dead=s.st==='death',bob=dead?0:Math.sin(time*2.6)*3,atk=s.st==='atk'?Math.sin(Math.min(1,s.at/.9)*PI):0,hop=s.hop>0?Math.sin((1.1-s.hop)/1.1*PI)*60:0,sx=1+atk*.08,sy=1-atk*.06;
  ctx.save();ctx.globalAlpha=dead?Math.max(0,1-(s.at-1.4)/1.6):1;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X,Y,w*.38,16,0,0,7);ctx.fill();
  if(s.rg&&!dead){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25+.15*Math.sin(time*8);const g=ctx.createRadialGradient(X,Y-h/2,10,X,Y-h/2,w*.7);g.addColorStop(0,'#ff4040');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y-h/2,w*.7,0,7);ctx.fill();ctx.restore()}
  ctx.translate(X,Y-hop+(dead?(s.at*12):0));const flip=M.fr&&s.face!==M.fr;ctx.scale((flip?-1:1)*sx,sy);if(s.hurtT>0)ctx.filter='brightness(1.7)';ctx.imageSmoothingEnabled=true;ctx.drawImage(im,-w/2,-h+bob,w,h);ctx.restore();
  ctx.save();ctx.font="900 15px 'Noto Sans TC',sans-serif";ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.fillStyle=M.col;ctx.strokeText(M.n,X,Y-h-14);ctx.fillText(M.n,X,Y-h-14);ctx.restore()}

/* --- 管理員：小世界王分頁（排程、獎勵、立即開始） --- */
let mwsDraft=null,mwsMsg='',mwsRwOpen=false;document.addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.k==='mrw')mwsRwOpen=e.target.open},true);
function rMwbAdmin(){const C=(WBSCH&&WBSCH.mini)||{};if(!mwsDraft)mwsDraft={days:(C.days||[0,1,2,3,4,5,6]).slice(),times:wbTimes(C).length?wbTimes(C):['12:30','18:30'],kind:C.kind||'rand',hp:C.hp||1000000,dur:C.dur||10,nk:'rand',rw:JSON.parse(JSON.stringify(mwbRwCfg()))};const D=mwsDraft,nx=mwbNextSlot();
  const sel=(id,v)=>`<select id="${id}"><option value="rand" ${v==='rand'?'selected':''}>🎲 每場隨機</option>${MWB_IDS.map(k=>`<option value="${k}" ${v===k?'selected':''}>${MWB[k].n}</option>`).join('')}</select>`;
  return `<div class="libox"><div class="mwrow">${MWB_IDS.map(k=>`<img src="${MWBICO[k]}" title="${MWB[k].n}" alt="">`).join('')}</div>
  <p class="lih2" style="margin:0">目前：<b style="color:#ffd870">${C.on?wbSchedTxt(C):'未設定'}</b>${C.on&&nx?`　下一場：${wbFmtT(nx)}（${MWB[mwbKindAt(nx)].n}）`:''}</p>
  <div class="wsdays">${[1,2,3,4,5,6,0].map(d=>`<button data-act="mwsday" data-v="${d}" class="${D.days.includes(d)?'on':''}">週${WDN[d]}</button>`).join('')}</div>
  <div class="wstimes"><span>每天開打時間</span>${D.times.map((t,i)=>`<label class="wst"><input type="time" data-mti="${i}" value="${t}">${D.times.length>1?`<button data-act="mwstdel" data-v="${i}">✕</button>`:''}</label>`).join('')}${D.times.length<8?'<button data-act="mwstadd">＋ 加一場</button>':''}</div>
  <div class="wbadm"><label>出現的小世界王${sel('mwK',D.kind)}</label><label>血量<input id="mwH" type="number" min="10000" step="100000" value="${D.hp}"></label><label>討伐時間（分鐘）<input id="mwD" type="number" min="3" max="60" value="${D.dur}"></label></div>
  <div class="svrow"><button data-act="mwssave" class="pri">儲存排程並公告</button><button data-act="mwsoff" ${C.on?'':'disabled'}>停用排程</button></div>
  <details class="lidt"${mwsRwOpen?' open':''} data-k="mrw"><summary>小世界王獎勵設定</summary>${rRwTable(D.rw,'mrw','mwsrw','mwsrwdef')}</details>
  <details class="lidt"><summary>立即開始一場</summary><div class="wbadm"><label>小世界王${sel('mwNK',D.nk)}</label></div><div class="svrow"><button data-act="mwnow" class="pri">立即開始（用上面的血量與時間）</button></div></details>
  ${mwsMsg?`<p class="limsg">${mwsMsg}</p>`:''}</div>`}
function rRwTable(r,attr,save,def){return `<div class="wbrwt"><div class="h"><span></span>${WB_RW_C.map(c=>`<b>${c[1]}</b>`).join('')}</div>${Object.keys(WB_RW_DEF).map(k=>`<div><span>${WB_RW_N[k]}</span>${WB_RW_C.map(([c])=>`<input type="number" min="0" data-${attr}="${k}.${c}" value="${r[k][c]}">`).join('')}</div>`).join('')}</div><div class="svrow"><button class="pri" data-act="${save}">儲存獎勵</button><button data-act="${def}">恢復預設</button></div>`}
mB.addEventListener('input',e=>{if(!mwsDraft||menuOpen!=='li')return;const t=e.target,v=t.value;if(t.dataset.mti!==undefined)mwsDraft.times[+t.dataset.mti]=v;else if(t.dataset.mrw){const[a,b]=t.dataset.mrw.split('.');mwsDraft.rw[a][b]=Math.max(0,+v||0)}
  else if(t.id==='mwK')mwsDraft.kind=v;else if(t.id==='mwNK')mwsDraft.nk=v;else if(t.id==='mwH')mwsDraft.hp=+v;else if(t.id==='mwD')mwsDraft.dur=+v});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='li'||!isAdmin()||!mwsDraft)return;const a=b.dataset.act,v=b.dataset.v,D=mwsDraft;if(!/^mw/.test(a))return;
  const err=x=>{mwsMsg=admErr(x);renderMenu()};
  if(a==='mwsday'){const d=+v;D.days.includes(d)?D.days.splice(D.days.indexOf(d),1):D.days.push(d);renderMenu()}
  else if(a==='mwstadd'){D.times.push('20:00');renderMenu()}else if(a==='mwstdel'){D.times.splice(+v,1);renderMenu()}
  else if(a==='mwsrw'){const rw=wbRwClean(D.rw);NET.kvSet('wbsched/mini/rw',rw).then(()=>{WBSCH=WBSCH||{};WBSCH.mini=Object.assign({},WBSCH.mini||{},{rw});mwsMsg='✔ 已儲存小世界王獎勵';renderMenu()}).catch(err)}
  else if(a==='mwsrwdef'){D.rw=JSON.parse(JSON.stringify(MWB_RW_DEF));renderMenu()}
  else if(a==='mwssave'||a==='mwsoff'){const on=a==='mwssave',TT=[...new Set(D.times.filter(t=>/^\d\d:\d\d$/.test(t)))].sort(),dur=Math.min(60,Math.max(3,Math.round(D.dur||10)));
    if(on&&(!D.days.length||!TT.length)){mwsMsg='❌ 請至少勾選一天並設定一個時間';renderMenu();return}
    const mins=TT.map(t=>+t.slice(0,2)*60+ +t.slice(3));for(let i=1;i<mins.length;i++)if(mins[i]-mins[i-1]<dur+15){mwsMsg=`❌ 同一天的兩場要間隔至少 ${dur+15} 分鐘`;renderMenu();return}
    const C={on,days:D.days.slice().sort(),times:TT,time:TT[0],kind:D.kind,hp:Math.max(10000,Math.round(D.hp||0)),dur,rw:wbRwClean(D.rw)};
    NET.kvSet('wbsched/mini',C).then(()=>{WBSCH=WBSCH||{};WBSCH.mini=C;mwsMsg=on?'✔ 已儲存：'+wbSchedTxt(C):'✔ 已停用小世界王排程';if(WBS&&WBS.auto&&WBS.mk&&wbPhase()==='sched'){const st=on&&mwbNextSlot();NET.kvSet('wboss',st?mwbMake(st):Object.assign({},WBS,{st:'cancel'})).catch(()=>{})}wbAutoT=0;renderMenu()}).catch(err);
    if(on)NET.sendAnnounce(`👾 小世界王固定出沒時段：${wbSchedTxt(C)}（台灣時間），到村莊東北的龍之祭壇一起討伐！`).catch(()=>{})}
  else if(a==='mwnow'){if(wbPhase()==='live'&&!confirm('現在有世界王活動正在進行，確定要直接換成小世界王嗎？'))return;const mk=MWB[D.nk]?D.nk:MWB_IDS[Math.random()*MWB_IDS.length|0],hp=Math.max(10000,Math.round(D.hp||0)),dur=Math.min(60,Math.max(3,Math.round(D.dur||10)))*60e3;
    NET.kvSet('wboss',{id:'M'+Date.now(),start:Date.now()+3000,dur,hp,max:hp,st:'sched',by:PNAME,mk}).then(()=>{mwsMsg=`✔ ${MWB[mk].n} 即將出現！`;renderMenu()}).catch(err);
    NET.sendAnnounce(`👾 小世界王「${MWB[mk].n}」現在出現在村莊東北的龍之祭壇！快回村一起討伐！`).catch(()=>{});sfx('level')}});
/* 聖誕活動圖片（由使用者提供的美術圖裁切縮小） */
const XM_IMG={npc:"data:image/png;base64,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",face:"data:image/png;base64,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",cane:"data:image/png;base64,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",wreath:"data:image/png;base64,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",bell:"data:image/png;base64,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"};
/* ===== 聖誕活動（每年 12/1 ～ 12/31，台灣時間） =====
   聖誕少女 諾艾兒：站在噴水池前。分頁一「聖誕問答」10 題，全對一次可領 100 根拐杖糖（答錯可以重來）；
   分頁二「拐杖糖兌換」：聖誕老人帽／外套／褲子（放進服飾店的衣櫃）、聖誕麋鹿寵物，每樣一次。
   活動期間打倒任何魔物 70% 掉 1 根拐杖糖。
   村莊裝飾（下雪、聖誕樹、禮物、拐杖糖）：活動期間自動出現；管理員可在阿瓈「活動設定」關掉（存在 evcfg/xmasDeco）。
   存檔：STA.xm={y:年份,candy,quiz:完成,got:{h,t,p,deer}}，跨年自動歸零。
   注意：聖誕服飾是接在 WDR 最後面的「活動服飾」，之後新增商店服飾要加在它們後面以外的地方會改到編號，請不要插在前面。 */
let XM_FORCE=null,EVCFG={};
const twNow=()=>new Date(Date.now()+8*3600e3);
const xmActive=()=>XM_FORCE!==null?XM_FORCE:twNow().getUTCMonth()===11;
const xmDecoOn=()=>xmActive()&&EVCFG.xmasDeco!==false;
function XST(){const y=twNow().getUTCFullYear();let X=STA.xm;if(!X||X.y!==y)X=STA.xm={y,candy:0,quiz:0,got:{}};X.got=X.got||{};return X}

/* --- 聖誕服飾（活動限定：不在商店賣，只放衣櫃）與麋鹿寵物 --- */
WPAT.push(['聖誕',(x,y,cx)=>(Math.abs(x-cx)<=1&&y>=21)||y>=32?1:0]);const XM_PAT=WPAT.length-1;
WPAT.push(['聖誕褲',(x,y)=>y>=42?1:0]);const XM_PATP=WPAT.length-1;
const XM_RED=['紅','#6a0c10','#d0262a','#ff7070'];
const XM_OUT={h:'h'+WDR.h.length,t:'t'+WDR.t.length,p:'p'+WDR.p.length};
WDR.h.push({k:13,n:'聖誕老人帽',P:XM_RED,a:'#ffffff',ev:1});
WDR.t.push({k:XM_PAT,n:'聖誕老人外套',P:XM_RED,a:'#fff6ec',ev:1});
WDR.p.push({k:XM_PATP,n:'聖誕老人褲',P:XM_RED,a:'#fff6ec',ev:1});
PET_DEF.deer={n:'聖誕麋鹿',ch:'ev',ty:'deer',ev:1,p:['#a0683a','#5a3518','#fff0d8']};PET_IDS.push('deer');PET_ANCH.deer=[9,-1,7,8];
const XM_SHOP=[{id:'h',n:'聖誕老人帽',c:300},{id:'t',n:'聖誕老人外套',c:400},{id:'p',n:'聖誕老人褲',c:300},{id:'deer',n:'聖誕麋鹿（寵物）',c:600}];
const XM_QUIZ_REWARD=100;
/* v15.2：四樣都兌換完後，多的拐杖糖可以無限換祝福卷軸 */const XM_SCR=[{k:'s',n:'祝福卷軸（小）',c:50},{k:'l',n:'祝福卷軸（大）',c:200}];const xmAllGot=X=>XM_SHOP.every(it=>X.got[it.id]);

/* --- 問答（10 題，選項每次重新洗牌） --- */
const XM_Q=[
 ['聖誕節是每年的哪一天？','12 月 25 日',['12 月 24 日','1 月 1 日','12 月 31 日']],
 ['平安夜是哪一天？','12 月 24 日',['12 月 25 日','12 月 26 日','11 月 30 日']],
 ['聖誕老人送禮物時搭乘什麼？','麋鹿拉的雪橇',['熱氣球','南瓜馬車','魔法掃帚']],
 ['傳說中聖誕老人住在哪裡？','北極',['南極','月球','沙漠']],
 ['麋鹿魯道夫最有名的特徵是什麼？','發光的紅鼻子',['金色的角','會說話','藍色的毛']],
 ['聖誕老人通常從哪裡進到屋子裡送禮物？','煙囪',['窗戶','地下室','屋頂天窗']],
 ['孩子們會把什麼掛起來，等聖誕老人放禮物？','聖誕襪',['帽子','手套','雨傘']],
 ['拐杖糖最經典的條紋是什麼顏色？','紅白相間',['藍白相間','黃綠相間','黑白相間']],
 ['「Merry Christmas」的意思是？','聖誕快樂',['新年快樂','生日快樂','晚安好夢']],
 ['聖誕老人的形象，最早來自哪一位歷史人物？','聖尼古拉',['亞瑟王','哥倫布','拿破崙']]];
let XQ=null,xmMsg='';
function xqStart(){const ord=XM_Q.map((_,i)=>i).sort(()=>Math.random()-.5);XQ={ord,i:0,opts:null,wrong:null};xqOpts()}
function xqOpts(){const q=XM_Q[XQ.ord[XQ.i]];XQ.opts=[q[1],...q[2]].sort(()=>Math.random()-.5)}

/* --- NPC：聖誕少女 諾艾兒 --- */
CN_FACE.xmas=XM_IMG.face;{const r=document.documentElement.style;r.setProperty('--xmcane',`url(${XM_IMG.cane})`);r.setProperty('--xmwreath',`url(${XM_IMG.wreath})`);r.setProperty('--xmbell',`url(${XM_IMG.bell})`)}
const XM_NPC={id:'xmas',name:'聖誕少女 諾艾兒',act:'xmas',still:1,line:'聖誕快樂～答對聖誕問答、收集拐杖糖，就能換限定的聖誕服飾和麋鹿喔！'};CNPCS.push(XM_NPC);
let XM_POS=null;
loadImg(XM_IMG.npc).then(im=>{if(im)CN_C.xmas=buildCustom(im,{cols:4,rows:4,order:'dlru',scale:1,foot:1})});
function xmPlace(){if(!XM_POS){const fo=(VSTATE&&scene!=='village'?VSTATE.objs:objs).find(o=>o.fount);if(!fo)return;XM_POS={x:fo.x,y:fo.y+52,fx:fo.x,fy:fo.y}}
  const on=xmActive();if(on&&XM_NPC.wx==null){Object.assign(XM_NPC,{wx:XM_POS.x,wy:XM_POS.y,hx:XM_POS.x,hy:XM_POS.y,dir:'down',walk:0,moving:false,t:9})}
  else if(!on&&XM_NPC.wx!=null){XM_NPC.wx=null;const el=typeof LBL!=='undefined'&&LBL.get&&LBL.get('cn_xmas');if(el){el.style.display='none';el._d='none'}}}
setInterval(()=>{xmPlace();if(ONLINE&&NET.me&&NET.kvOn&&!xmPlace.sub){xmPlace.sub=1;NET.kvOn('evcfg',v=>{EVCFG=v||{}})}},1000);

/* --- 拐杖糖掉落 --- */
let xmPend=0,xmLogT=0;
function xmOnKill(s){if(!xmActive()||Math.random()>=.7)return;XST().candy++;xmPend++;if(s&&s.x!=null)pop(s.x,s.y-40,'+1 🍬','#ff8a9a');
  const now=Date.now();if(now-xmLogT>8000){xmLogT=now;const n=xmPend;xmPend=0;logLoot(`獲得 <b class="it" style="color:#ff8a9a">🍬 拐杖糖</b> ×${n}（共 ${XST().candy}）`)}}

/* --- 村莊裝飾：聖誕樹、禮物、拐杖糖、下雪 --- */
const XM_DECO=[];
function xmPix(w,h,fn){const c=cv(w,h),g=c.getContext('2d');fn((col,x,y,ww,hh)=>{g.fillStyle=col;g.fillRect(x,y,ww||1,hh||1)},g);return c}
function xmTreeImg(ph){return xmPix(64,100,(R)=>{
  const tri=(cy,hw,h,c1,c2)=>{for(let j=0;j<h;j++){const w=Math.round(hw*(j+2)/(h+1));R(c1,32-w,cy+j,w*2,1);R(c2,32-w,cy+j,Math.max(1,Math.round(w*.45)),1)}};
  R('#2a1608',29,80,6,8);R('#4a2a14',30,80,3,8);R('#7a3a1c',22,86,20,10);R('#a0522a',22,86,20,3);R('#4a2010',22,95,20,2);
  tri(56,26,26,'#1e4a26','#2f6a34');tri(36,21,24,'#22522a','#347a3c');tri(18,15,22,'#265a2e','#3c8a44');tri(6,8,14,'#2a6232','#44964a');
  for(let j=0;j<80;j+=1){/* 金色彩帶 */const y=14+j*.9,x=32+Math.sin(j*.32)*(6+j*.28);if(j%2===0)R('#f0c040',Math.round(x),Math.round(y))}
  const orn=[[26,30,'#e03040'],[38,26,'#3a7aff'],[22,48,'#f0c040'],[42,44,'#e03040'],[31,40,'#ffffff'],[18,66,'#3a7aff'],[46,64,'#f0c040'],[30,60,'#e03040'],[38,72,'#ffffff'],[24,74,'#e03040'],[33,18,'#e03040']];
  orn.forEach(([x,y,c],i)=>{const lit=(i+ph)%2===0;R(c,x,y,3,3);R(lit?'#ffffff':'rgba(255,255,255,.35)',x,y,1,1)});
  for(let i=0;i<26;i++){const y=12+i*2.6,x=32+Math.sin(i*1.7)*(4+i*.85);R(((i+ph)%3===0)?'#fff6a0':'#ff9a40',Math.round(x),Math.round(y),2,2)}
  R('#f8d040',29,0,7,7);R('#fff4a0',31,2,3,3);R('#f8d040',27,3,11,2);R('#f8d040',31,-1,3,10)})}
function xmCaneImg(){return xmPix(12,34,R=>{for(let y=8;y<34;y++){R(((y>>2)%2)?'#ffffff':'#d8202a',4,y,4,1)}for(let x=0;x<8;x++){R((x>>1)%2?'#ffffff':'#d8202a',x+1,3,1,4)}R('#d8202a',0,6,3,4);R('#ffffff',1,7,1,2);R('#1e6a2a',4,10,6,2);R('#2a8a3a',8,11,3,2);R('#1e6a2a',2,11,3,2)})}
function xmGiftImg(c1,c2){return xmPix(18,16,R=>{R('#1a1010',0,3,18,13);R(c1,1,4,16,11);R(xmShade(c1,-.25),1,12,16,3);R(c2,8,4,2,11);R(c2,1,8,16,2);R(c2,5,0,3,4);R(c2,10,0,3,4);R(xmShade(c2,.3),8,2,2,2)})}
function xmShade(h,k){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
let XM_TREE=null,XM_TREE2=null,XM_CANE=null,XM_GIFTS=null;
function xmBuildDeco(){if(XM_DECO.length||!XM_POS)return;XM_TREE=xmTreeImg(0);XM_TREE2=xmTreeImg(1);XM_CANE=xmCaneImg();XM_GIFTS=[xmGiftImg('#d02a30','#f0d050'),xmGiftImg('#2a8a3a','#f04050'),xmGiftImg('#3a6ad8','#f8f0e0'),xmGiftImg('#f0c040','#d02a30')];
  const{fx,fy}=XM_POS,big=(img,x,y,s)=>XM_DECO.push({x,y,tree:1,xd:o=>{const im=time%1<.5?XM_TREE:XM_TREE2,w=im.width*s,h=im.height*s;ctx.drawImage(SH.p,o.x-camX-22,o.y-camY-6,44,12);ctx.drawImage(im,Math.round(o.x-camX-w/2),Math.round(o.y-camY-h+4),w,h)}});
  big(XM_TREE,fx-215,fy+18,1.6);big(XM_TREE,fx+215,fy+18,1.6);
  const gifts=[[-245,30,0],[-190,34,1],[-226,40,2],[188,32,3],[240,36,0],[205,42,2],[-28,72,3],[30,74,1]];
  for(const[dx,dy,k]of gifts)XM_DECO.push({x:fx+dx,y:fy+dy,xd:o=>{const im=XM_GIFTS[k];ctx.drawImage(im,Math.round(o.x-camX-9),Math.round(o.y-camY-15))}});
  for(const[dx,dy]of[[-120,70],[120,70],[-120,-70],[120,-70],[-60,150],[60,150]])XM_DECO.push({x:fx+dx,y:fy+dy,xd:o=>{ctx.drawImage(XM_CANE,Math.round(o.x-camX-6),Math.round(o.y-camY-33))}})}
function xmDecoObjs(){if(scene!=='village'||!xmDecoOn())return null;xmBuildDeco();return XM_DECO.length?XM_DECO:null}
const SNOW=[];
/* 聖誕樹燈串：黃、紅、綠三色輪流閃爍；晚上更亮、還會有光暈（畫在光影之後，才不會被夜色蓋掉） */
const XM_BULBS=Array.from({length:30},(_,i)=>[32+Math.sin(i*1.7)*(4+i*.8),10+i*2.5,i]);
const XM_BCOL=[[255,214,90],[255,60,70],[70,230,110]];
function xmTreeLights(){const nf=typeof nightF==='function'?nightF():0,s=1.6;ctx.save();
  for(const o of XM_DECO){if(!o.tree)continue;const ox=o.x-camX-64*s/2,oy=o.y-camY-100*s+4;if(ox<-120||ox>VW+20||oy<-200||oy>VH+20)continue;
    /* 站在樹前面的角色會擋住燈泡 */const occ=[pl,...allies].filter(c=>c&&c.y>o.y).map(c=>[c.x-camX-14,c.y-camY-52,c.x-camX+14,c.y-camY+2]);
    if(nf>.15){ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(ox+32*s,oy+55*s,4,ox+32*s,oy+55*s,90);gr.addColorStop(0,`rgba(255,200,120,${.18*nf})`);gr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=gr;ctx.fillRect(ox-60,oy-40,32*s*2+120,100*s+80)}
    for(const[bx,by,i]of XM_BULBS){const ph=Math.floor(time*2.2+i*.37)%3,c=XM_BCOL[(i+ph)%3],tw=.55+.45*Math.sin(time*6+i*2.1);if(tw<.25)continue;const X=ox+bx*s,Y=oy+by*s;if(occ.some(r=>X>r[0]&&X<r[2]&&Y>r[1]&&Y<r[3]))continue;
      if(nf>.1){ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(X,Y,0,X,Y,7+5*nf);g.addColorStop(0,`rgba(${c[0]},${c[1]},${c[2]},${(.35+.55*nf)*tw})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(X-13,Y-13,26,26)}
      ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${.75+.25*tw})`;ctx.fillRect(Math.round(X)-1,Math.round(Y)-1,2,2);ctx.fillStyle=`rgba(255,255,255,${.6*tw})`;ctx.fillRect(Math.round(X)-1,Math.round(Y)-1,1,1)}
    /* 樹頂星星 */const sx=ox+32*s,sy=oy+3*s,sp=.6+.4*Math.sin(time*3);ctx.globalCompositeOperation='lighter';const g2=ctx.createRadialGradient(sx,sy,0,sx,sy,10+12*nf);g2.addColorStop(0,`rgba(255,230,120,${.35+.5*nf*sp})`);g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(sx-24,sy-24,48,48)}
  ctx.restore()}
function xmSnow(){if(scene!=='village'||!xmDecoOn())return;xmTreeLights();if(!SNOW.length)for(let i=0;i<90;i++)SNOW.push({x:Math.random(),y:Math.random(),s:.4+Math.random()*.9,w:Math.random()*6.28,r:Math.random()<.25?2:1});
  const dt=RDT||0;ctx.save();ctx.fillStyle='rgba(200,220,255,.05)';ctx.fillRect(0,0,VW,VH);
  for(const f of SNOW){f.y+=dt*.09*f.s;f.w+=dt*1.6;if(f.y>1.02){f.y=-.02;f.x=Math.random()}const X=((f.x+Math.sin(f.w)*.01)*VW+(-camX*.15*f.s)%VW+VW)%VW,Y=f.y*VH;ctx.fillStyle=f.r>1?'rgba(255,255,255,.95)':'rgba(240,246,255,.8)';ctx.fillRect(Math.round(X),Math.round(Y),f.r,f.r)}
  ctx.restore()}

/* --- NPC 選單 --- */
function xmCandyBar(){return `<div class="xmbar"><img src="${XM_IMG.cane}" alt=""><span>拐杖糖</span><b>${XST().candy.toLocaleString()}</b><small>活動期間打倒魔物 70% 會掉 1 根</small></div>`}
function rXmQuiz(){return `<div class="xmwrap"><img class="xmfull" src="img/xmas/noel.webp" alt="聖誕少女 諾艾兒"><div class="xmside">${rXmQuizIn()}</div></div>`}
function rXmQuizIn(){const X=XST();let h=`<div class="xmtop"><div><b>諾艾兒</b><p>${X.quiz?'「謝謝你陪我玩問答～聖誕快樂！」':'「來挑戰聖誕問答吧！10 題全部答對，就送你 '+XM_QUIZ_REWARD+' 根拐杖糖！答錯也沒關係，可以重新挑戰喔～」'}</p></div></div>`;
  if(X.quiz)return h+`<div class="xmdone">🎉 今年的聖誕問答已經全部答對！<br>已領取 ${XM_QUIZ_REWARD} 根拐杖糖</div>`+xmCandyBar();
  if(!XQ)return h+`<div class="xmq"><p class="xmql">共 10 題，每題四選一，要全部答對才算過關。</p><button class="xmgo" data-act="xqstart">開始挑戰</button></div>`;
  if(XQ.wrong){const q=XM_Q[XQ.wrong.q];return h+`<div class="xmq bad"><p class="xmn">第 ${XQ.i+1} / 10 題　答錯了！</p><p class="xmqt">${q[0]}</p><p class="xmans">你選的是「${escH(XQ.wrong.a)}」，正確答案是「${q[1]}」</p><button class="xmgo" data-act="xqstart">重新挑戰</button></div>`}
  const q=XM_Q[XQ.ord[XQ.i]];return h+`<div class="xmq"><div class="xmprog"><i style="width:${XQ.i*10}%"></i></div><p class="xmn">第 ${XQ.i+1} / 10 題</p><p class="xmqt">${q[0]}</p><div class="xmopts">${XQ.opts.map((o,k)=>`<button data-act="xqans" data-v="${k}">${'ABCD'[k]}. ${o}</button>`).join('')}</div>${xmMsg?`<p class="xmmsg">${xmMsg}</p>`:''}</div>`}
function rXmShop(){const X=XST();const thumb=it=>it.id==='deer'?`<img class="xmpet" src="${petIcon('deer.0',4)}" alt="">`:(()=>{const k=it.id,i=+XM_OUT[k].slice(1);return `<img src="${wThumb(k,i)}" alt="">`})();
  return xmCandyBar()+`<div class="xmshop">${XM_SHOP.map(it=>{const got=X.got[it.id];return `<div class="xmi${got?' got':''}"><div class="xmth">${thumb(it)}</div><b>${it.n}</b><small>${it.id==='deer'?'活動限定寵物・隨機稀有被動':'活動服飾・兌換後放進服飾店的衣櫃'}</small>${got?'<button disabled>已兌換</button>':`<button data-act="xmbuy" data-v="${it.id}" ${X.candy>=it.c?'':'disabled'}>🍬 ${it.c} 兌換</button>`}</div>`}).join('')}</div>${(()=>{const all=xmAllGot(X);return `<div class="xmscr${all?'':' off'}"><h4>🎁 拐杖糖無限兌換 ${all?'':'<small>（四樣都兌換完後開放）</small>'}</h4><div class="xmsr">${XM_SCR.map(r=>`<div><b>📜 ${r.n}</b><span>🍬 ${r.c} / 張</span><button data-act="xmscr" data-v="${r.k}" data-n="1" ${all&&X.candy>=r.c?'':'disabled'}>換 1 張</button><button data-act="xmscr" data-v="${r.k}" data-n="10" ${all&&X.candy>=r.c*10?'':'disabled'}>換 10 張</button></div>`).join('')}</div></div>`})()}${xmMsg?`<p class="xmmsg">${xmMsg}</p>`:''}`}
MENUS.xmas={title:'聖誕少女 諾艾兒',tabs:['聖誕問答','拐杖糖兌換'],r:[rXmQuiz,rXmShop]};
function openXmas(){xmMsg='';if(!xmActive()){say('諾艾兒：「明年聖誕節再見囉～」');return}openMenu('xmas')}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled||menuOpen!=='xmas')return;const a=b.dataset.act,v=b.dataset.v,X=XST();
  if(a==='xmscr'){const r=XM_SCR.find(q=>q.k===v),n=+b.dataset.n||1;if(!r||!xmAllGot(X)||X.candy<r.c*n)return;X.candy-=r.c*n;STA.scr=STA.scr||{s:0,l:0};STA.scr[r.k]=(STA.scr[r.k]||0)+n;xmMsg=`兌換成功！獲得 📜 ${r.n} ×${n}`;sfx('coin');logLoot(`🎄 拐杖糖兌換：<b class="ac">${r.n}</b> ×${n}`);cloudSave();renderMenu();return}
  if(a==='xqstart'){if(X.quiz)return;xqStart();xmMsg='';sfx('ui')}
  else if(a==='xqans'){if(!XQ||XQ.wrong||X.quiz)return;const q=XM_Q[XQ.ord[XQ.i]],pick=XQ.opts[+v];
    if(pick===q[1]){XQ.i++;sfx('coin');if(XQ.i>=10){X.quiz=1;X.candy+=XM_QUIZ_REWARD;XQ=null;xmMsg='';sfx('level');logLoot(`聖誕問答全對！獲得 <b class="it" style="color:#ff8a9a">🍬 拐杖糖</b> ×${XM_QUIZ_REWARD}`);cloudSave()}else{xqOpts();xmMsg='答對了！下一題～'}}
    else{XQ.wrong={q:XQ.ord[XQ.i],a:pick};xmMsg='';sfx('hurt')}}
  else if(a==='xmbuy'){const it=XM_SHOP.find(s=>s.id===v);if(!it||X.got[v]||X.candy<it.c)return;X.candy-=it.c;X.got[v]=1;
    if(v==='deer'){const P=PST();P.n=(P.n||0)+1;P.list.push({u:'p'+P.n,id:'deer',lv:1,xp:0,st:0,pas:PAS_R[Math.random()*PAS_R.length|0]});xmMsg='聖誕麋鹿加入了！到「☰ → 寵物」把牠帶在身上吧～'}
    else{wdGrant(XM_OUT[v]);xmMsg=`「${it.n}」已放進服飾店的衣櫃，記得去換上喔！`}
    sfx('level');cloudSave()}
  else return;renderMenu()});

/* --- 管理員：活動設定（阿瓈） --- */
function rXmAdmin(){const on=EVCFG.xmasDeco!==false;return `<div class="xmadm"><h4>🎄 聖誕活動</h4><p>活動期間：每年 12/1 ～ 12/31（台灣時間），聖誕 NPC、問答、兌換、拐杖糖掉落會自動開始與結束。</p>
  <p>今天：<b>${xmActive()?'活動進行中':'非活動期間'}</b></p>
  <div class="xmrow"><span>村莊聖誕裝飾（下雪、聖誕樹、禮物、拐杖糖）</span><b class="${on?'on':''}">${on?'開啟':'關閉'}</b><button data-act="xmdeco">${on?'關閉裝飾':'開啟裝飾'}</button></div>
  <p class="dim">裝飾只在活動期間出現；關閉後全部玩家的村莊都會恢復原本的樣子。</p>
  <h4>🏰 魔物攻城</h4><p>每週一、三、五、日 16:00～16:15（台灣時間）自動舉行。</p><div class="xmrow"><span>魔物攻城</span><b class="${EVCFG.siegeOff?'':'on'}">${EVCFG.siegeOff?'關閉':'開啟'}</b><button data-act="sgtog">${EVCFG.siegeOff?'開啟攻城':'關閉攻城'}</button></div>${xmMsg?`<p class="xmmsg">${xmMsg}</p>`:''}</div>`}
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act=sgtog]');if(!b||menuOpen!=='li')return;if(!isAdmin()){xmMsg='只有管理員可以設定';renderMenu();return}
  const nv=!EVCFG.siegeOff;NET.kvSet('evcfg/siegeOff',nv).then(()=>{EVCFG=Object.assign({},EVCFG,{siegeOff:nv});xmMsg=nv?'已關閉魔物攻城':'已開啟魔物攻城';renderMenu()}).catch(err=>{xmMsg='設定失敗：'+(err&&err.message||err)+'（請確認已發布最新的資料庫規則）';renderMenu()})});
mB.addEventListener('click',e=>{const b=e.target.closest('button[data-act=xmdeco]');if(!b||menuOpen!=='li')return;if(!isAdmin()){xmMsg='只有管理員可以設定';renderMenu();return}
  const nv=EVCFG.xmasDeco===false;NET.kvSet('evcfg/xmasDeco',nv).then(()=>{EVCFG=Object.assign({},EVCFG,{xmasDeco:nv});xmMsg=nv?'已開啟村莊聖誕裝飾':'已關閉村莊聖誕裝飾';renderMenu()}).catch(err=>{xmMsg='設定失敗：'+(err&&err.message||err)+'（請確認已發布最新的資料庫規則）';renderMenu()})});

/* --- 登入時的聖誕活動公告（接在今日活動公告後面、世界王公告前面） --- */
let xmShown=false;
function xmShowNotice(){xmShown=true;const X=XST(),el=document.getElementById('xmNote')||Object.assign(document.createElement('div'),{id:'xmNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const left=XM_SHOP.filter(it=>!X.got[it.id]).length,d=twNow(),dl=31-d.getUTCDate();
  el.innerHTML=`<div class="xmb0"><div class="xmrib">🎄 聖誕活動・12/1 ～ 12/31</div><div class="xmbody"><img class="xmnfull" src="img/xmas/noel.webp" alt=""><div class="xmnr">
   <div class="xmtalk"><b>聖誕少女 諾艾兒</b><p>聖誕快樂～我在<b>噴水池前面</b>等你喔！答對問答、收集拐杖糖，就能換到限定的聖誕服飾和麋鹿！</p></div>
   <div class="xmcards"><div><span>🎅</span><b>聖誕問答</b><em>${X.quiz?'已完成 ✔':'10 題全對送 100 根'}</em></div><div><span><img src="${XM_IMG.cane}" alt=""></span><b>拐杖糖</b><em>打倒魔物 70% 掉落</em></div><div><span>🎁</span><b>兌換獎勵</b><em>${left?'還有 '+left+' 樣可換':'全部換到了！'}</em></div></div>
   <p class="xmhave">目前拐杖糖 <b>${X.candy.toLocaleString()}</b> 根・活動${dl>0?'剩 '+dl+' 天':'最後一天'}</p></div></div>
   <button class="xmok" type="button">知道了，聖誕快樂！</button></div>`;
  el.hidden=false;el.querySelector('.xmok').onclick=()=>{el.hidden=true;sfx('ui')};el.onclick=e=>{if(e.target===el){el.hidden=true}}}
setInterval(()=>{if(/autotest/.test(location.search)&&XM_FORCE===null)return;if(xmShown||!xmActive()||typeof evShown==='undefined'||!evShown)return;const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};if(menuOpen||talk||vis('gate')||vis('tut')||vis('evNote')||vis('death'))return;xmShowNotice()},700);
/* ===== 英雄練功場（v13.2） =====
   英雄祝福東邊的空地會一直生出練功用的魔物，沒帶上場的隊友（休憩所裡的）會自己過去打。
   經驗是「依時間」給的：線上每分鐘約 3% 的升級經驗（落後主角每 10 級再多 1 倍），離線（或畫面關掉超過 90 秒）減半、最多算 12 小時。
   隊友最多只會練到主角的等級。只給經驗：不會掉金幣、素材、裝備、寵物蛋。
   練功魔物不在 slimes 裡：主角打不到、也不會攻擊主角。 */
const TRN=[],TSHOT=[];let trnSpT=0;
const TRN_MAX=18,IDLE_RATE=.03/60,IDLE_OFF=.5,IDLE_CAP=12*3600,IDLE_GAP=90;
const TRN_K=['slime','slime','gslime','bat','mush','skel'];
function trnBox(){return{x0:RX(TF.x0+16)*F,x1:RX(TF.x1-10)*F,y0:(TF.y0+16)*F,y1:(TF.y1-8)*F}}
function trnSpawn(){const B=trnBox(),k=TRN_K[Math.random()*TRN_K.length|0];
  const m={kind:k,x:B.x0+Math.random()*(B.x1-B.x0),y:B.y0+Math.random()*(B.y1-B.y0),hp:k==='skel'?4:3,hurt:0,t:Math.random()*3,mt:Math.random()*2,tx:0,ty:0,born:.5};m.max=m.hp;m.tx=m.x;m.ty=m.y;TRN.push(m);
  if(inView(m.x,m.y))fxRing(m.x,m.y-6,'#c080ff',4,22,.45,2)}
const inView=(x,y)=>x>camX-40&&x<camX+VW+40&&y>camY-40&&y<camY+VH+80;
function trnUpdate(dt){if(scene!=='village')return;
  const want=RESTERS.length?TRN_MAX:6;trnSpT-=dt;if(TRN.length<want&&trnSpT<=0){trnSpawn();trnSpT=TRN.length<want/2?.15:.7}
  const B=trnBox();for(const m of TRN){m.t+=dt;m.hurt=Math.max(0,m.hurt-dt);m.born=Math.max(0,m.born-dt);m.mt-=dt;
    if(m.mt<=0){m.mt=1.5+Math.random()*2.5;m.tx=Math.max(B.x0,Math.min(B.x1,m.x+(Math.random()-.5)*90));m.ty=Math.max(B.y0,Math.min(B.y1,m.y+(Math.random()-.5)*70))}
    const dx=m.tx-m.x,dy=m.ty-m.y,d=Math.hypot(dx,dy);if(d>2&&m.hurt<=0){const sp=(m.kind==='bat'?40:16)*dt;m.x+=dx/d*Math.min(sp,d);m.y+=dy/d*Math.min(sp,d)}}
  for(let i=TSHOT.length-1;i>=0;i--){const s=TSHOT[i],T=s.T;if(!T||T.hp<=0||!TRN.includes(T)){TSHOT.splice(i,1);continue}const dx=T.x-s.x,dy=T.y-14-s.y,d=Math.hypot(dx,dy),st=s.sp*dt;if(d<=st+4){TSHOT.splice(i,1);trnHit(s.r,T,s.dmg)}else{s.x+=dx/d*st;s.y+=dy/d*st}}}
/* 休憩所隊友：找最近的練功魔物 → 走過去 → 打。回傳 true 表示這一幀已經處理過（不再閒晃） */
function trnRester(r,dt){if(!TRN.length)return false;const role=ALLY_DEF[r.id].role,far=role!=='atk',rng=far?110:24;r.atkT=(r.atkT||Math.random())-dt;r.punch=Math.max(0,(r.punch||0)-dt);
  if(!r.T||r.T.hp<=0||!TRN.includes(r.T)){let bd=1e9,bt=null;for(const m of TRN){if(m.born>0)continue;const n=RESTERS.filter(q=>q!==r&&q.T===m).length,d=Math.hypot(m.x-r.x,m.y-r.y)+n*80;if(d<bd){bd=d;bt=m}}r.T=bt;if(!bt)return false}
  const T=r.T,dx=T.x-r.x,dy=T.y-r.y,d=Math.hypot(dx,dy);
  if(d>rng){const sp=(d>200?95:62)*dt;r.x+=dx/d*sp;r.y+=dy/d*sp;r.moving=true;r.walk+=dt;r.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');return true}
  r.moving=false;r.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
  if(r.atkT<=0){r.atkT=.85+Math.random()*.35;r.punch=.2;const col=role==='heal'?'#9effb0':role==='mana'?'#7ac8ff':role==='magic'?(ALLY_DEF[r.id].el==='fire'?'#ff9a40':'#7ad0ff'):role==='range'?'#e8e0c0':'#ffffff';
    if(far)TSHOT.push({r,T,x:r.x,y:r.y-22,sp:role==='range'?380:260,col,dmg:1});else{if(inView(T.x,T.y))fxSlash(T.x,T.y-10,18,'#ffffff');trnHit(r,T,1.5)}}
  return true}
function trnHit(r,T,dmg){if(T.hp<=0)return;T.hp-=dmg;T.hurt=.12;if(!inView(T.x,T.y)){if(T.hp<=0)trnKill(r,T);return}burst(T.x,T.y-10,['#ffffff','#ffd080'],3,50);if(T.hp<=0)trnKill(r,T)}
function trnKill(r,T){const i=TRN.indexOf(T);if(i>=0)TRN.splice(i,1);if(inView(T.x,T.y)){burst(T.x,T.y-8,T.kind==='gslime'?['#7aff8a','#d0ffd0']:T.kind==='skel'?['#e8e0d0','#a09880']:['#b0e0ff','#ffffff'],10,80);
    if(r&&r.acc>=1){pop(r.x,r.y-56,'+'+Math.round(r.acc)+' EXP','#ffd27a');r.acc=0}}}
const TRN_IMG=m=>{const H=m.hurt>0;if(m.kind==='slime')return H?up2c(SLIME_W):up2c(SLIME);if(m.kind==='bat')return(H?MOBW.bat:MOBIMG.bat)[Math.floor(m.t*10)%2];return H?MOBW[m.kind]:MOBIMG[m.kind]};
function trnDraw(m){const img=TRN_IMG(m);if(!img)return;const X=Math.round(m.x)-camX,Y=Math.round(m.y)-camY,fly=m.kind==='bat'?14+Math.sin(m.t*5)*3:0,bob=!fly&&Math.sin(m.t*6+m.x)>.4?1:0;
  ctx.globalAlpha=.5;ctx.drawImage(SH.sl,X-5,Y-2);ctx.globalAlpha=m.born>0?1-m.born/.5:1;ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height+2-fly+bob));ctx.globalAlpha=1}
function drawTShots(){if(!TSHOT.length)return;ctx.save();ctx.globalCompositeOperation='lighter';for(const s of TSHOT){const X=s.x-camX,Y=s.y-camY;ctx.fillStyle=s.col;ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(X,Y,6,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillRect(X-2,Y-2,4,4)}ctx.restore()}

/* ===== 依時間累積經驗（線上、離線都算） ===== */
function idleIds(){return pl.owned.filter(id=>!pl.party.includes(id)&&ALLY_LV[id])}
/* 給一位隊友 s 秒的練功經驗；回傳獲得的經驗（會跨等級，最多到主角等級） */
function idleGive(id,s,mul){const L=ALLY_LV[id];STA.idleF=STA.idleF||{};let f=STA.idleF[id]||0,g=0;
  while(s>0&&L.lv<pl.lv){const nd=need(L.lv),ps=nd*IDLE_RATE*mul*(1+Math.min(4,(pl.lv-L.lv)/10))/* 落後主角越多練越快，最多 5 倍 */,left=nd-L.exp-f;if(left<=ps*s){s-=left/ps;g+=left;L.lv++;L.exp=0;f=0}else{f+=ps*s;g+=ps*s;s=0}}
  const w=Math.floor(f);L.exp+=w;f-=w;if(L.lv>=pl.lv)f=0;STA.idleF[id]=f;return g}
function idleRun(now){const last=STA.idleAt;STA.idleAt=now;if(!last||now<=last)return null;let s=(now-last)/1000;const off=s>IDLE_GAP;if(off)s=Math.min(s,IDLE_CAP);
  const rep=[];for(const id of idleIds()){const lv0=ALLY_LV[id].lv,g=idleGive(id,s,off?IDLE_OFF:1);if(g>0){rep.push({id,lv0,lv:ALLY_LV[id].lv,g});const r=RESTERS.find(q=>q.id===id);if(r){r.acc=(r.acc||0)+g;if(ALLY_LV[id].lv>lv0&&scene==='village'){pop(r.x,r.y-70,'Lv '+ALLY_LV[id].lv+'！','#ffd27a');burst(r.x,r.y-30,['#ffd27a','#ffffff'],14,90)}}}}
  if(rep.some(e=>e.lv>e.lv0))ahudC._k='';
  if(off&&s>=300&&rep.length)idleReport(s,rep);return{off,s,rep}}
setInterval(()=>{if(ONLINE&&document.visibilityState==='visible')idleRun(Date.now())},5000);
function idleReport(s,rep){if(/[?&]autotest\b/.test(location.search)&&!window.__idleShow)return;const el=document.getElementById('exitDlg');if(!el||menuOpen)return;
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),dur=(h?h+' 小時 ':'')+m+' 分鐘';
  el.innerHTML=`<div class="dbox idleRep"><h3>⚔ 英雄練功場・離線報告</h3><p>你不在的這 <b>${dur}</b>，休憩所的隊友在練功場打怪練功：</p><div class="irl">`+rep.map(e=>`<div class="iri"><img src="${ALLY_SRC[e.id][2]}" alt=""><b>${ALLY_DEF[e.id].name}</b><span>${e.lv>e.lv0?`Lv ${e.lv0} → <em>Lv ${e.lv}</em>`:'Lv '+e.lv}</span><small>+${Math.round(e.g).toLocaleString()} EXP</small></div>`).join('')+`</div><p class="hint2">落後主角越多練得越快；離線時經驗減半，最多累積 12 小時；隊友最高練到主角等級。練功場只給經驗，不會有掉落物。</p><div class="row"><button id="irOk">太好了</button></div></div>`;
  el.hidden=false;menuOpen='exitdlg';document.getElementById('irOk').onclick=()=>{el.hidden=true;if(menuOpen==='exitdlg')menuOpen=null;sfx('ui')};sfx('level')}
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
/* ===== HD-2D 畫面（v14.0） =====
   遊戲照舊畫在 2D 畫布 #game 上（所有判定、座標都不變），每畫完一幀就交給 WebGL 做「鏡頭後製」：
   1. 鏡頭傾斜：整個畫面當成往後倒的平面做透視（上面遠、下面近），主角所在那一列保持 1:1 不變形
   2. 景深：離主角那一列越遠越模糊（上方遠景模糊較多）
   3. 泛光：燈火、魔法等亮處向外暈開
   4. 調色與暗角
   名牌、滑鼠瞄準都用 hdFwd／hdInv 換算，所以點哪打哪、名字跟著人走。
   WebGL 不能用時自動退回經典 2D。設定 → 畫面 → HD-2D 畫面 可以關閉。 */
/* 鏡頭參數：t=傾斜量；q 讓畫面最上緣剛好對到原畫最上緣；z 讓主角那一列不變形 */
function hdDp(){const t=HD.t,q=1-t,wp=(1-HD.Yp)/(q+t*(1-HD.Yp));return 1-t*wp}
/* 2D 畫布左右多畫一點（VW = 螢幕寬 ÷ Dp），透視後上緣剛好填滿、主角那列仍是 1:1 */
function hdK(){const t=HD.t,q=1-t,wp=(1-HD.Yp)/(q+t*(1-HD.Yp)),Dp=1-t*wp;return{t,q,z:q*HD.VW0/(Dp*VW),vp:1-wp}}
/* 螢幕(u,v) → 原畫(X,Y)，0～1，v=0 是上緣 */
function hdInv(u,v){if(!HD.on)return[u,v];const k=HD.k||hdK(),w=1-v,D=1-k.t*w;return[.5+(u-.5)*k.z/D,1-w*k.q/D]}
/* 原畫(X,Y) → 螢幕(u,v) */
function hdFwd(X,Y){if(!HD.on)return[X,Y];const k=HD.k||hdK(),w=(1-Y)/(k.q+k.t*(1-Y)),D=1-k.t*w;return[.5+(X-.5)*D/k.z,1-w]}
const HD_VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const HD_FS={
  down:'precision mediump float;uniform sampler2D s;uniform vec2 r,o;void main(){vec2 uv=gl_FragCoord.xy*r;vec3 c=texture2D(s,uv+o*vec2(-1.,-1.)).rgb+texture2D(s,uv+o*vec2(1.,-1.)).rgb+texture2D(s,uv+o*vec2(-1.,1.)).rgb+texture2D(s,uv+o).rgb;gl_FragColor=vec4(c*.25,1.);}',
  bright:'precision mediump float;uniform sampler2D s;uniform vec2 r,o;void main(){vec2 uv=gl_FragCoord.xy*r;vec3 c=(texture2D(s,uv+o*vec2(-1.,-1.)).rgb+texture2D(s,uv+o*vec2(1.,-1.)).rgb+texture2D(s,uv+o*vec2(-1.,1.)).rgb+texture2D(s,uv+o).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,.9,l),1.);}',
  blur:'precision mediump float;uniform sampler2D s;uniform vec2 r,o;void main(){vec2 uv=gl_FragCoord.xy*r;vec3 c=texture2D(s,uv).rgb*.227;c+=(texture2D(s,uv+o*1.385).rgb+texture2D(s,uv-o*1.385).rgb)*.316;c+=(texture2D(s,uv+o*3.231).rgb+texture2D(s,uv-o*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}',
  fin:`precision mediump float;uniform sampler2D s,b,g;uniform vec2 r;uniform vec4 k;uniform float bl,dk;
    void main(){vec2 f=gl_FragCoord.xy*r;float v=1.-f.y,w=1.-v,D=1.-k.x*w;vec2 uv=vec2(.5+(f.x-.5)*k.z/D,1.-w*k.y/D);
      vec3 c=texture2D(s,uv).rgb,bb=texture2D(b,uv).rgb;float dv=k.w-v,dof=smoothstep(.1,.42,dv)+smoothstep(.22,.55,-dv)*.75;c=mix(c,bb,clamp(dof,0.,1.));
      c+=texture2D(g,uv).rgb*bl;c=c*1.03+vec3(.01,.004,-.004);float L=dot(c,vec3(.299,.587,.114));c=mix(vec3(L),c,1.08);
      vec2 q=f-vec2(.5,.47);c*=1.-dk*smoothstep(.35,.85,length(q*vec2(1.,1.25)));
      float edge=step(0.,uv.x)*step(uv.x,1.);c*=mix(.55,1.,edge);gl_FragColor=vec4(c,1.);}`};
function hdInit(){if(HD.ok!==null)return HD.ok;HD.ok=false;try{
  const cv=document.createElement('canvas');cv.id='hd';cvs.parentNode.insertBefore(cv,cvs.nextSibling);const gl=cv.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl){cv.remove();return false}
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const vs=sh(gl.VERTEX_SHADER,HD_VS),P={};for(const k in HD_FS){const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HD_FS[k]));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));P[k]={p,u:n=>gl.getUniformLocation(p,n)}}
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
  HD.coarse=matchMedia('(pointer:coarse)').matches;HD.gl=gl;HD.cv=cv;HD.P=P;HD.src=tex();HD.fb=[0,1,2,3].map(()=>({t:tex(),f:gl.createFramebuffer(),w:0,h:0}));HD.ok=true;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();HD.ok=false;hdApply()});
 }catch(e){console.warn('HD-2D 無法啟用：',e&&e.message);HD.ok=false;const c=document.getElementById('hd');if(c)c.remove()}return HD.ok}
function hdSize(F,w,h){const gl=HD.gl;if(F.w===w&&F.h===h)return;F.w=w;F.h=h;gl.bindTexture(gl.TEXTURE_2D,F.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,F.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,F.t,0)}
/* 每畫完一幀呼叫：把 #game 送進 WebGL 做後製 */
function hdPost(){if(!HD.on||!HD.ok)return;const gl=HD.gl,cv=HD.cv,W=cvs.width,H=cvs.height,OW=HD.VW0;if(cv.width!==OW||cv.height!==H){cv.width=OW;cv.height=H}
  const sw=OW*CS+'px';if(cv.style.width!==sw){cv.style.width=sw;cv.style.height=cvs.style.height}
  HD.k=hdK();/* 這一幀的鏡頭參數，名牌換算共用 */const dv=HD.coarse?6:4,w=Math.max(8,Math.ceil(W/dv)),h=Math.max(8,Math.ceil(H/dv)),[A,B,C,Dd]=HD.fb;for(const F of HD.fb)hdSize(F,w,h);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,HD.src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cvs);
  const run=(k,inT,out,o)=>{const P=HD.P[k];gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.f:null);const ow=out?out.w:W,oh=out?out.h:H;gl.viewport(0,0,ow,oh);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,inT);gl.uniform1i(P.u('s'),0);gl.uniform2f(P.u('r'),1/ow,1/oh);if(o)gl.uniform2f(P.u('o'),o[0],o[1]);gl.drawArrays(gl.TRIANGLES,0,3)};
  run('down',HD.src,A,[.5/W*dv*.5,.5/H*dv*.5]);run('blur',A.t,B,[1/w,0]);run('blur',B.t,A,[0,1/h]);
  run('bright',HD.src,C,[.5/W*dv*.5,.5/H*dv*.5]);run('blur',C.t,Dd,[1.6/w,0]);run('blur',Dd.t,C,[0,1.6/h]);
  const P=HD.P.fin,k=HD.k;gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,OW,H);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,HD.src);gl.uniform1i(P.u('s'),0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform1i(P.u('b'),1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,C.t);gl.uniform1i(P.u('g'),2);
  const night=scene==='village'&&typeof nightF==='function'?nightF():1;gl.uniform2f(P.u('r'),1/OW,1/H);gl.uniform4f(P.u('k'),k.t,k.q,k.z,k.vp);gl.uniform1f(P.u('bl'),.35+.45*night);gl.uniform1f(P.u('dk'),.32);gl.drawArrays(gl.TRIANGLES,0,3)}
/* 開關：HD-2D 開啟時隱藏舊的 CSS 景深／泛光（由 WebGL 取代，也比較省電） */
function hdApply(){const want=!!SET.hd2d&&!/[?&]hdoff\b/.test(location.search);HD.on=want&&hdInit();document.body.classList.toggle('hd2d',HD.on);if(HD.cv){HD.cv.style.display=HD.on?'':'none';HD.cv.style.filter=cvs.style.filter}if(typeof fit==='function')fit();
  const $=id=>document.getElementById(id);$('fxBlur').style.display=!HD.on&&SET.dof?'':'none';$('fxBloom').style.display=!HD.on&&SET.bloom?'':'none';if(typeof redraw==='function')redraw()}
/* ===== 魔物攻城（v14.1） =====
   每週一、三、五、日 台灣時間 16:00～16:15。魔物從東邊石門沿著大路攻向噴水池廣場。
   每位在村莊裡的玩家，自己的畫面會生出一批魔物（只在有在玩時才生，掛機不會害大家）；
   魔物走到廣場＝「攻破」，扣全村共用的城門耐久。15 分鐘結束時耐久 > 0 就算守住。
   共用資料：siege/{日期}/{帳號} = {n 名字, k 擊退數, b 被攻破數, t}；每個人只寫自己的那一格，大家讀加總。
   攻城魔物不掉金幣和素材（只給經驗）；結束後依結果發獎勵（每場只能領一次）。
   管理員可在 阿瓈 → 活動設定 關閉（evcfg/siegeOff）。 */
const SG={day:'',all:{},me:{k:0,b:0},sent:'',sendT:0,spT:0,un:null,act:0,res:null,lastPh:''};
let SG_FORCE=null;/* 測試用：'live' 強制進行中、'pre' 強制預告、false 強制關閉 */
const SG_DAYS=[0,1,3,5],SG_H=16,SG_LEN=15*60e3,SG_PRE=10*60e3;
const SG_WP=[[780,292],[700,296],[610,268],[520,240],[440,256],[350,262],[260,306]];/* 石門 → 廣場（沿大路） */
const SG_K=['skel','rat','spider','beetle','ghost','bat'];
function sgStart(now=Date.now()){const d=new Date(now+8*3600e3);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),SG_H)-8*3600e3}
function sgDayOk(now=Date.now()){return SG_DAYS.includes(new Date(now+8*3600e3).getUTCDay())}
function sgPhase(now=Date.now()){if(SG_FORCE!==null)return SG_FORCE||'off';if(typeof EVCFG!=='undefined'&&EVCFG&&EVCFG.siegeOff)return 'off';if(!sgDayOk(now))return 'off';const s=sgStart(now);
  if(now>=s-SG_PRE&&now<s)return 'pre';if(now>=s&&now<s+SG_LEN)return 'live';if(now>=s+SG_LEN&&now<s+SG_LEN+3*3600e3)return 'done';return 'off'}
const siegeLive=()=>sgPhase()==='live';
function sgTot(){let k=0,b=0,n=0;const A=Object.assign({},SG.all||{},{[NET.me||'_me']:SG.me});/* 自己的用本機最新值 */for(const v of Object.values(A)){if(!v)continue;k+=v.k||0;b+=v.b||0;if((v.k||0)+(v.b||0)>0)n++}return{k,b,n:Math.max(1,n)}}
/* 城門耐久：每個參戰者大約能承受 30 隻攻破 */
function sgHP(){const T=sgTot();return Math.max(0,Math.round(100-T.b*100/(30*T.n)))}
function sgListen(){const day=twDay();if(SG.day===day&&SG.un)return;if(SG.un){try{SG.un()}catch(_){}}SG.day=day;SG.all={};SG.me={k:0,b:0};SG.sent='';
  if(ONLINE&&NET.kvOn)SG.un=NET.kvOn('siege/'+day,v=>{SG.all=v||{};const m=SG.all[NET.me];if(m&&(m.k||0)>=SG.me.k){SG.me.k=m.k||0;SG.me.b=m.b||0}})}
function sgSend(force){if(!ONLINE||!NET.me)return;const s=SG.me.k+'/'+SG.me.b;if(s===SG.sent&&!force)return;SG.sent=s;const v={n:PNAME,k:SG.me.k,b:SG.me.b,t:Date.now()};SG.all[NET.me]=v;try{NET.kvSet('siege/'+SG.day+'/'+NET.me,v)}catch(_){}}
/* 每幀：生魔物、行軍、同步、公告 */
function sgUpdate(dt){const ph=sgPhase();if(ph!==SG.lastPh){sgPhaseChange(SG.lastPh,ph);SG.lastPh=ph}{const sv=ph==='live'&&scene==='village';if(SG.vis!==sv){SG.vis=sv;document.body.classList.toggle('siege',sv)}}
  if(ph==='off'){if(SG.bar)SG.bar.hidden=true;return}sgListen();sgBar(ph);if(ph!=='live')return;
  SG.sendT-=dt;if(SG.sendT<=0){SG.sendT=4;sgSend()}
  if(scene!=='village')return;if(Math.hypot(pad.x,pad.y)>.1||pl.moving||pl.atk>0)SG.act=time;
  const el=Math.max(0,Math.min(SG_LEN,Date.now()-sgStart()))/* 開打後經過的時間（強制開啟時可能是負的，夾在 0～15 分） */,mine=slimes.filter(s=>s.siege&&s.hp>0).length,cap=10+Math.min(10,Math.floor(el/90e3));SG.spT-=dt;
  if(mine<cap&&SG.spT<=0&&time-SG.act<60){SG.spT=Math.max(.5,1.6-el/SG_LEN);sgSpawn()}}
function sgSpawn(){const k=SG_K[Math.random()*SG_K.length|0],m=mob(k,0,0),lv=pl.lv,el=Math.random()<.06;m.x=RX(GX-10+(Math.random()-.5)*30)*F;m.y=(300+(Math.random()-.5)*36)*F;
  m.max=m.hp=m.ghost=Math.round((40+lv*26)*(el?4:1));m.dmg=Math.round(8+lv*2.2);m.exp=Math.round((10+lv*3)*(el?3:1));m.siege=1;m.wp=0;m.aggro=false;if(el){m.elite=1;m.dmg=Math.round(m.dmg*1.5)}slimes.push(m);
  if(Math.abs(m.x-pl.x)<VW)fxRing(m.x,m.y-8,'#ff5040',4,24,.5,2)}
/* 攻城魔物：主角或隊友靠近（170 內）就照一般 AI 打架；否則沿大路走向廣場。回傳 true＝這幀已處理 */
function siegeMarch(s,dt){const near=Math.hypot(pl.x-s.x,pl.y-s.y)<170||allies.some(a=>a.ko<=0&&Math.hypot(a.x-s.x,a.y-s.y)<120);if(near||s.hurt>0){s.aggro=true;return false}
  const W=SG_WP[s.wp]||SG_WP[SG_WP.length-1],tx=RX(W[0])*F,ty=W[1]*F,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy);s.t+=dt;s.hurt=Math.max(0,s.hurt-dt);
  if(d<14){if(s.wp>=SG_WP.length-1){sgBreach(s);return true}s.wp++;return true}const sp=(s.kind==='bat'?60:38)*dt;s.x+=dx/d*sp;s.y+=dy/d*sp;s.face=dx<0?-1:1;if(s.kind==='bat')s.z=12+Math.sin(s.t*6)*3;return true}
function sgBreach(s){s.hp=0;const i=slimes.indexOf(s);if(i>=0)slimes.splice(i,1);SG.me.b+=s.elite?3:1;burst(s.x,s.y-10,['#ff4030','#ffa040','#401010'],16,90);fxRing(s.x,s.y,'#ff3020',6,40,.5,3);sfx('hurt');
  if(Math.random()<.4)say('⚠ 魔物攻進廣場了！城門耐久 '+sgHP()+'%')}
function siegeKill(s){if(!s.siege)return;SG.me.k+=s.elite?3:1}
function sgPhaseChange(a,b){if(b==='pre')say('📯 魔物大軍正在逼近！16:00 開始攻城，到村莊東邊石門集合防守');
  if(b==='live'){sfx('boss');say('🏰 魔物攻城開始！擋住從東邊石門沿大路來的魔物，別讓牠們攻進廣場（15 分鐘）');if(scene==='dungeon')setTimeout(()=>say('🏰 村莊正在被攻城！回村一起防守'),2500)}
  if(a==='live'&&b!=='live'){for(let i=slimes.length-1;i>=0;i--)if(slimes[i].siege)slimes.splice(i,1);sgSend(true);setTimeout(sgResult,2500)}}
/* 結算：守住（耐久 > 0）或失守；每場只領一次 */
function sgResult(){const day=SG.day||twDay();STA.siege=STA.siege||{};if(STA.siege[day])return;const mk=SG.me.k;if(mk<=0)return;const win=sgHP()>0,lvM=1+pl.lv/25;STA.siege[day]=win?2:1;STA.siegeN=(STA.siegeN||0)+1;
  const got=[];let g;if(win&&mk>=10){g=Math.round(20000*lvM);STA.scr=STA.scr||{s:0,l:0};STA.scr.l=(STA.scr.l||0)+2;const mt=fourMat();pl.mats[mt]=(pl.mats[mt]||0)+1;got.push('祝福卷軸（大）×2',matN(mt))}else g=Math.round((win?8000:4000)*lvM);
  pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;got.unshift(g.toLocaleString()+' G');SG.res={win,mk,got};logLoot(`🏰 魔物攻城${win?'<b class="ac">守住了</b>':'失守了'}！你擊退 ${mk} 隻，獲得 ${got.join('、')}`);sfx(win?'level':'ui');cloudSave()}
/* 畫面上方的攻城狀態列 */
function sgBar(ph){let el=SG.bar;if(!el){el=SG.bar=document.createElement('div');el.id='sgBar';document.getElementById('wrap').appendChild(el)}
  if(ph==='done'&&!(SG.res||(STA.siege&&STA.siege[SG.day]))){el.hidden=true;return}el.hidden=false;const now=Date.now(),s=sgStart(),hp=sgHP(),T=sgTot();
  const mm=t=>{t=Math.max(0,Math.ceil(t/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
  const top=Object.values(SG.all||{}).filter(v=>v&&v.k>0).sort((a,b)=>b.k-a.k).slice(0,3).map((v,i)=>`${'🥇🥈🥉'[i*2]+'🥇🥈🥉'[i*2+1]}${v.n} ${v.k}`).join('　');
  const h=ph==='pre'?`<b>📯 魔物攻城</b><span>${mm(s-now)} 後開始・到東邊石門集合</span>`:ph==='live'?`<b>🏰 魔物攻城</b><i class="sgHp"><em style="width:${hp}%"></em><u>城門 ${hp}%</u></i><span>剩 ${mm(s+SG_LEN-now)}・你擊退 ${SG.me.k}・全村 ${T.k}</span>${top?`<small>${top}</small>`:''}`
    :`<b>🏰 攻城${hp>0?'守住了！':'失守了'}</b><span>全村擊退 ${T.k} 隻・你 ${SG.me.k} 隻</span>`;
  if(el._h!==h){el.innerHTML=h;el._h=h}el.classList.toggle('live',ph==='live')}
/* ===== 登入時的攻城公告（攻城日、還沒結束才跳；接在聖誕公告後面、世界王公告前面） ===== */
let sgShown=false;
function sgNoticeOk(now=Date.now()){if(SG_FORCE!==null)return SG_FORCE==='pre'||SG_FORCE==='live'||SG_FORCE==='notice';if(EVCFG&&EVCFG.siegeOff)return false;return sgDayOk(now)&&now<sgStart(now)+SG_LEN}
function sgShowNotice(){sgShown=true;const el=document.getElementById('sgNote')||Object.assign(document.createElement('div'),{id:'sgNote'});if(!el.parentNode)document.getElementById('wrap').appendChild(el);
  const now=Date.now(),s=sgStart(now),live=now>=s&&now<s+SG_LEN,left=Math.max(0,s-now),hh=Math.floor(left/36e5),mm=Math.ceil(left%36e5/6e4);
  const when=live?'<b class="sgLive">🔥 正在攻城中！快回村防守</b>':`距離開始還有 <b>${hh?hh+' 小時 ':''}${mm} 分鐘</b>`;
  el.innerHTML=`<div class="sgN0"><div class="sgRib">🏰 魔物攻城・今天 ${SG_H}:00</div><div class="sgNb">
    <p class="sgLead">魔物大軍將從<b>東邊石門</b>沿著大路攻向<b>噴水池廣場</b>！所有在村莊的冒險者一起守住城門 15 分鐘。</p>
    <div class="sgCards"><div><span>⏰</span><b>${SG_H}:00～${SG_H}:15</b><em>每週一、三、五、日</em></div><div><span>🛡</span><b>守住城門</b><em>別讓魔物攻進廣場</em></div><div><span>🎁</span><b>守城獎勵</b><em>擊退 10 隻以上：祝福卷軸（大）×2＋魔王素材</em></div></div>
    <p class="sgWhen">${when}</p></div><button class="sgOk" type="button">知道了，準備守城！</button></div>`;
  el.hidden=false;el.querySelector('.sgOk').onclick=()=>{el.hidden=true;sfx('ui')};el.onclick=e=>{if(e.target===el)el.hidden=true}}
setInterval(()=>{if(/autotest/.test(location.search)&&SG_FORCE===null)return;if(sgShown||!ONLINE||typeof evShown==='undefined'||!evShown)return;const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden};
  if(menuOpen||talk||vis('gate')||vis('tut')||vis('evNote')||vis('xmNote')||vis('wbNote')||vis('death'))return;if(typeof xmActive==='function'&&xmActive()&&!xmShown)return;if(!sgNoticeOk()){sgShown=true;return}sgShowNotice()},800);
/* ===== 影子競技場（v14.2） =====
   非同步 PvP：每個玩家的「影子」（主角＋上場隊友的能力、陣型）存在 arena/{帳號}。
   挑戰時雙方都由 AI 控制；開戰前畫面分上下：上半部是對手的影子陣型，下半部可以用滑鼠／手指拖曳擺放自己的隊伍。
   你擺的陣型同時也是你的防守陣型。贏了加積分，輸了扣積分（只有挑戰方的積分會變）。每天 10 場。
   戰鬥在獨立的畫布上跑，不會動到地城、村莊的任何狀態。 */
const AR={el:null,cv:null,g:null,st:'list',opp:null,list:null,U:[],fx:[],t:0,raf:0,drag:null,res:null,W:640,H:360,un:null};
const AR_DAY=10,AR_LEN=60;
function arSt(){const A=STA.arena=STA.arena||{pts:1000,w:0,l:0,day:'',n:0};if(A.day!==twDay()){A.day=twDay();A.n=0;A.fw=0}return A}
/* 預設陣型（下半部的 0～1 座標）：主角在中間前排，隊友散開 */
const AR_FORM0={h:[.5,.3],a:[[.25,.55],[.75,.55],[.5,.8]]};
function arForm(){const A=arSt();return A.form&&A.form.h?A.form:JSON.parse(JSON.stringify(AR_FORM0))}
/* 自己的影子資料（主角能力是當下的實際數值） */
function arMine(){const d=derive(totals()),atkP=1+petP('atk'),al=pl.party.filter(Boolean).map(id=>{const a={id};allyStats(a,true);return{id,lv:a.lv,max:Math.round(a.max),atk:Math.round(a.atk*atkP),def:Math.round(a.def||0)}});
  return{n:PNAME,lv:pl.lv,o:myOutfit(),h:{max:Math.round(d.max),atk:Math.round(Math.max(d.atk,d.matk)*atkP),def:Math.round(d.def*(1+petP('def')))},al,form:arForm(),pts:arSt().pts,t:Date.now()}}
function arPublish(){if(!ONLINE||!NET.me)return;try{NET.kvSet('arena/'+NET.me,arMine())}catch(_){}}
/* 沒有其他玩家時的練習影子 */
function arBot(i){const lv=Math.max(1,pl.lv+[-3,0,3][i]),R=ROSTER.slice().sort(()=>Math.random()-.5).slice(0,3),f=1+lv/12;
  return{bot:1,n:['見習影子','老練影子','菁英影子'][i],lv,o:'-1.-1.-1',h:{max:Math.round((60+lv*14)*1.2),atk:Math.round((6+lv*3.2)),def:Math.round(lv*.8)},al:R.map(id=>({id,lv,max:Math.round(75+lv*11),atk:Math.round(7+lv*2.7),def:Math.round(2+lv)})),form:{h:[.5,.3],a:[[.2,.5],[.8,.5],[.5,.75]]},pts:arSt().pts+[-60,0,60][i]}}
/* 對手名單：依積分接近程度挑 3 位，不足補練習影子 */
function arLoad(cb){if(!ONLINE||!NET.kvOn){cb([]);return}let done=false;const un=NET.kvOn('arena',v=>{if(done)return;done=true;setTimeout(()=>{try{un()}catch(_){}},0);const me=arSt().pts;
  cb(Object.entries(v||{}).filter(([k,e])=>k!==NET.me&&e&&e.h&&Array.isArray(e.al)).map(([k,e])=>Object.assign({k},e)).sort((a,b)=>Math.abs(a.pts-me)-Math.abs(b.pts-me)))});setTimeout(()=>{if(!done){done=true;cb([])}},4000)}
function arPick(all){const L=all.slice(0,8).sort(()=>Math.random()-.5).slice(0,3);for(let i=L.length;i<3;i++)L.push(arBot(i));return L.sort((a,b)=>a.pts-b.pts)}
/* ---------- 介面 ---------- */
function arOpen(){if(menuOpen&&menuOpen!=='arena')closeMenu();arSt();menuOpen='arena';let el=AR.el;if(!el){el=AR.el=document.createElement('div');el.id='arena';document.body.appendChild(el)}el.hidden=false;AR.st='list';AR.list=null;arRender();arLoad(all=>{AR.list=arPick(all);if(AR.st==='list')arRender()});arPublish()}
function arClose(){cancelAnimationFrame(AR.raf);AR.raf=0;if(AR.el)AR.el.hidden=true;if(menuOpen==='arena')menuOpen=null;AR.st='list'}
function arRender(){const A=arSt(),el=AR.el,left=AR_DAY-A.n;
  if(AR.st==='list'){const L=AR.list;el.innerHTML=`<div class="arBox"><div class="arHd"><b>⚔ 影子競技場</b><span>積分 <em>${A.pts}</em>・${A.w} 勝 ${A.l} 敗・今日剩 <em>${left}</em> 場</span><button class="arX" data-ar="close">✕</button></div>
    <p class="arTip">挑戰其他玩家的「影子」：雙方都由 AI 戰鬥。開戰前可以拖曳擺放自己的隊伍，這個陣型也會成為你的防守陣型。</p>
    <div class="arL">${L?L.map((o,i)=>`<button class="arO" data-ar="pick" data-i="${i}" ${left>0?'':'disabled'}><img src="${rankAv(o.o)}" alt=""><span><b>${esc(o.n)}${o.bot?' <small>練習</small>':''}</b><small>Lv ${o.lv}・積分 ${o.pts}</small><i>${o.al.map(a=>ALLY_DEF[a.id]?ALLY_DEF[a.id].name:'').join('・')||'單獨作戰'}</i></span><em>挑戰</em></button>`).join(''):'<p class="arTip">尋找對手中……</p>'}</div>
    <div class="arF"><button data-ar="refresh">🔄 換一批對手</button><button data-ar="form">🛡 防守陣型</button><button data-ar="rank">🏆 排行</button></div></div>`;return}
  const o=AR.opp,setup=AR.st==='setup'||AR.st==='form';el.innerHTML=`<div class="arStage"><div class="arTop"><b>${AR.st==='form'?'🛡 防守陣型':esc(o.n)+' 的影子・Lv '+o.lv}</b><span id="arInfo">${setup?'拖曳下半部的隊友擺好位置':''}</span><button class="arX" data-ar="back">✕</button></div><canvas id="arCv" width="${AR.W}" height="${AR.H}"></canvas>
    <div class="arBt">${AR.st==='setup'?'<button class="pri" data-ar="go">⚔ 開戰</button><button data-ar="reset">重設陣型</button>':AR.st==='form'?'<button class="pri" data-ar="save">儲存陣型</button><button data-ar="reset">重設陣型</button>':AR.st==='end'?'<button class="pri" data-ar="again">再挑戰</button><button data-ar="back">返回名單</button>':'<button data-ar="skip">⏩ 加速</button>'}</div></div>`;
  AR.cv=document.getElementById('arCv');AR.g=AR.cv.getContext('2d');AR.g.imageSmoothingEnabled=false;arBindDrag();if(!AR.raf)AR.raf=requestAnimationFrame(arLoop)}
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ar]');if(!b||!AR.el||AR.el.hidden)return;const a=b.dataset.ar;sfx('ui');
  if(a==='close')arClose();else if(a==='rank'){arClose();openRank(RKS.findIndex(r=>r[0]==='arena'))}else if(a==='refresh'){AR.list=null;arRender();arLoad(all=>{AR.list=arPick(all);arRender()})}
  else if(a==='pick'){AR.opp=AR.list[+b.dataset.i];arSetup('setup')}else if(a==='form'){AR.opp=null;arSetup('form')}
  else if(a==='reset'){const F=JSON.parse(JSON.stringify(AR_FORM0));arPlace(AR.U.filter(u=>u.side===0),F)}
  else if(a==='save'){arSaveForm();AR.st='list';arRender();arLoad(all=>{AR.list=arPick(all);if(AR.st==='list')arRender()})}
  else if(a==='go')arGo();else if(a==='skip')AR.fast=AR.fast?0:1;else if(a==='again'){if(arSt().n<AR_DAY)arSetup('setup');else{AR.st='list';arRender()}}
  else if(a==='back'){cancelAnimationFrame(AR.raf);AR.raf=0;AR.st='list';arRender();if(!AR.list)arLoad(all=>{AR.list=arPick(all);arRender()})}});
/* ---------- 單位 ---------- */
const AR_TINT=new WeakMap();
function arTint(img){if(!img)return null;let c=AR_TINT.get(img);if(c)return c;c=cv(img.width,img.height);const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(70,30,130,.5)';g.fillRect(0,0,c.width,c.height);AR_TINT.set(img,c);return c}
function arImgs(kind,o){if(kind==='hero')return{down:outfitFrame(o||'-1.-1.-1','down'),up:outfitFrame(o||'-1.-1.-1','up')};const C=ALLY_C[kind];if(!C)return{};const f=d=>{const fr=C.dirs[d]||C.dirs.down;return fr[Math.min(C.idle||0,fr.length-1)]};return{down:f('down'),up:f('up')}}
function arUnits(S,side){const U=[],mk=(kind,nm,st,role,pos)=>{const im=arImgs(kind,S.o);U.push({side,kind,nm,role,tank:kind!=='hero'&&ALLY_DEF[kind]&&ALLY_DEF[kind].tank,max:st.max*3,hp:st.max*3/* 競技場血量 ×3，戰鬥約 20～40 秒 */,atk:st.atk,def:st.def||0,im,x:0,y:0,cd:Math.random()*.5,sk:3+Math.random()*2,hurt:0,dead:false})};
  mk('hero',S.n,S.h,'hero');for(const a of S.al)if(ALLY_DEF[a.id])mk(a.id,ALLY_DEF[a.id].name,a,ALLY_DEF[a.id].role);arPlace(U,S.form||AR_FORM0);return U}
function arPlace(U,F){const H=AR.H,W=AR.W;U.forEach((u,i)=>{const p=i===0?F.h:(F.a[i-1]||[.2+.3*i,.6]);const x=Math.max(.06,Math.min(.94,p[0])),y=Math.max(.08,Math.min(.92,p[1]));u.fx=x;u.fy=y;u.x=x*W;u.y=u.side===0?H/2+y*(H/2):H/2-y*(H/2)})}
function arSetup(st){AR.st=st;AR.res=null;AR.fx=[];AR.fast=0;AR.t=0;const me=arMine();AR.U=arUnits(me,0);if(AR.opp)AR.U=AR.U.concat(arUnits(AR.opp,1));arRender()}
function arSaveForm(){const M=AR.U.filter(u=>u.side===0),F={h:[M[0].fx,M[0].fy],a:M.slice(1).map(u=>[u.fx,u.fy])};arSt().form=F;arPublish();say('🛡 已儲存陣型（也是你的防守陣型）')}
function arBindDrag(){const c=AR.cv,P=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*AR.W,(e.clientY-r.top)/r.height*AR.H]};
  c.onpointerdown=e=>{if(AR.st!=='setup'&&AR.st!=='form')return;const[x,y]=P(e);let best=null,bd=34;for(const u of AR.U)if(u.side===0){const d=Math.hypot(u.x-x,u.y-18-y);if(d<bd){bd=d;best=u}}if(best){AR.drag=best;try{c.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}};
  c.onpointermove=e=>{const u=AR.drag;if(!u)return;const[x,y]=P(e);u.x=Math.max(AR.W*.06,Math.min(AR.W*.94,x));u.y=Math.max(AR.H/2+AR.H*.04+18,Math.min(AR.H*.96,y+18));u.fx=u.x/AR.W;u.fy=(u.y-AR.H/2)/(AR.H/2);e.preventDefault()};
  c.onpointerup=c.onpointercancel=()=>{if(AR.drag){AR.drag=null;sfx('ui')}}}
/* ---------- 戰鬥 AI ---------- */
function arGo(){const A=arSt();if(A.n>=AR_DAY)return;A.n++;arSaveForm();AR.st='fight';AR.t=0;arRender()}
function arStep(dt){AR.t+=dt;for(const u of AR.U){if(u.dead)continue;u.hurt=Math.max(0,u.hurt-dt);u.cd-=dt;u.sk-=dt;
    const foes=AR.U.filter(v=>v.side!==u.side&&!v.dead),mates=AR.U.filter(v=>v.side===u.side&&!v.dead);if(!foes.length)break;
    const heal=u.role==='heal'||u.role==='mana',low=heal?mates.filter(v=>v.hp<v.max*.7).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]:null;
    const tank=foes.find(v=>v.tank&&Math.hypot(v.x-u.x,v.y-u.y)<170);let T=low||tank||foes.reduce((b,v)=>Math.hypot(v.x-u.x,v.y-u.y)<Math.hypot(b.x-u.x,b.y-u.y)?v:b);
    const rng=u.role==='atk'?34:u.role==='hero'?70:140,d=Math.hypot(T.x-u.x,T.y-u.y);
    if(d>rng){const sp=(u.role==='atk'?78:64)*dt;u.x+=(T.x-u.x)/d*sp;u.y+=(T.y-u.y)/d*sp;u.mv=1;continue}u.mv=0;if(u.cd>0)continue;
    const sk=u.sk<=0;if(sk)u.sk=u.role==='hero'?5:6;u.cd=u.role==='hero'?.8:1;
    if(low){const h=Math.round(u.atk*(sk?3.5:2.2));low.hp=Math.min(low.max,low.hp+h);arPop(low,'+'+h,'#7aff9a');AR.fx.push({k:'beam',x:u.x,y:u.y-20,tx:low.x,ty:low.y-20,c:'#7aff9a',t:.3});continue}
    const m=sk?(u.role==='hero'?2.6:1.9):1,col=u.role==='magic'?'#7ad0ff':u.role==='range'?'#f0e0b0':u.role==='hero'?'#ffd27a':'#ffffff';
    const hit=v=>{const dmg=Math.max(1,Math.round((u.atk*m-v.def*.5)*(.9+Math.random()*.2)));v.hp-=dmg;v.hurt=.15;arPop(v,dmg,sk?'#ffb040':'#ffffff');if(v.hp<=0){v.hp=0;v.dead=true;AR.fx.push({k:'boom',x:v.x,y:v.y-16,t:.5})}};
    if(rng>40)AR.fx.push({k:'shot',x:u.x,y:u.y-20,tx:T.x,ty:T.y-20,c:col,t:.25});else AR.fx.push({k:'slash',x:T.x,y:T.y-18,t:.25});
    hit(T);if(sk&&(u.role==='magic'||u.role==='hero'))for(const v of foes)if(v!==T&&!v.dead&&Math.hypot(v.x-T.x,v.y-T.y)<60)hit(v)}
  for(const f of AR.fx)f.t-=dt;AR.fx=AR.fx.filter(f=>f.t>0);
  const alive=s=>AR.U.some(u=>u.side===s&&!u.dead),pct=s=>{const L=AR.U.filter(u=>u.side===s);return L.reduce((a,u)=>a+u.hp/u.max,0)/L.length};
  if(!alive(0)||!alive(1)||AR.t>=AR_LEN)arEnd(alive(0)&&(!alive(1)||pct(0)>=pct(1)))}
function arPop(u,t,c){AR.fx.push({k:'pop',x:u.x+(Math.random()-.5)*10,y:u.y-44,s:String(t),c,t:.8})}
function arEnd(win){if(AR.st!=='fight')return;AR.st='end';const A=arSt(),o=AR.opp,diff=(o.pts-A.pts)/40,dp=win?Math.round(Math.max(8,Math.min(32,20+diff))):-Math.round(Math.max(4,Math.min(20,12+diff)));
  A.pts=Math.max(0,A.pts+dp);if(win)A.w++;else A.l++;const got=[];if(win){const g=Math.round(3000*(1+pl.lv/25));pl.gold+=g;STA.goldTotal=(STA.goldTotal||0)+g;got.push(g.toLocaleString()+' G');if(!A.fw){A.fw=1;STA.scr=STA.scr||{s:0,l:0};STA.scr.s=(STA.scr.s||0)+1;got.push('祝福卷軸（小）×1（今日首勝）')}}
  AR.res={win,dp,got};logLoot(`⚔ 影子競技場${win?'勝利':'落敗'}（對手 ${esc(o.n)}）：積分 ${dp>0?'+':''}${dp}${got.length?'，獲得 '+got.join('、'):''}`);sfx(win?'level':'hurt');arPublish();cloudSave();arRender()}
/* ---------- 繪圖 ---------- */
addEventListener('keydown',e=>{if(e.key==='Escape'&&AR.el&&!AR.el.hidden){arClose();e.stopImmediatePropagation()}},true);
function arLoop(ts){AR.raf=0;if(!AR.el||AR.el.hidden||AR.st==='list')return;if(menuOpen!=='arena'){arClose();return}if(AR.lt&&ts/1000-AR.lt<(SET.hfps?.013:.031)){AR.raf=requestAnimationFrame(arLoop);return}/* 跟遊戲一樣：省電模式 30fps */const now=ts/1000,dt=Math.min(.05,now-(AR.lt||now));AR.lt=now;
  if(AR.st==='fight'){const n=AR.fast?3:1;for(let i=0;i<n;i++)arStep(dt)}arDraw();AR.raf=requestAnimationFrame(arLoop)}
function arDraw(){const g=AR.g,W=AR.W,H=AR.H;if(!g)return;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2a1838');bg.addColorStop(.5,'#3a2a30');bg.addColorStop(1,'#2a2420');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;for(let x=0;x<W;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  g.fillStyle=AR.st==='setup'||AR.st==='form'?'rgba(255,210,122,.08)':'rgba(0,0,0,0)';g.fillRect(0,H/2,W,H/2);g.strokeStyle='rgba(255,200,120,.45)';g.setLineDash([6,6]);g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();g.setLineDash([]);
  if(AR.st==='form'){g.fillStyle='rgba(255,255,255,.35)';g.font='14px "Noto Serif TC",serif';g.textAlign='center';g.fillText('對手會從上方進攻',W/2,H/4)}
  const L=AR.U.slice().sort((a,b)=>a.y-b.y);for(const u of L){const im=u.side===0?u.im.up:arTint(u.im.down);g.globalAlpha=u.dead?.25:1;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(u.x,u.y,13,5,0,0,7);g.fill();
    if(im){const s=u.kind==='hero'?1:1,w=im.width*s,h=im.height*s,bob=u.mv?Math.sin(AR.t*14+u.x)*1.5:0;g.drawImage(im,Math.round(u.x-w/2),Math.round(u.y-h+2+bob),w,h);if(u.hurt>0){g.globalCompositeOperation='lighter';g.globalAlpha=.4;g.drawImage(im,Math.round(u.x-w/2),Math.round(u.y-h+2),w,h);g.globalCompositeOperation='source-over';g.globalAlpha=1}}
    if(!u.dead){const bw=30,r=u.hp/u.max;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(u.x-bw/2,u.y+4,bw,4);g.fillStyle=u.side===0?'#7adf6a':'#c070ff';g.fillRect(u.x-bw/2,u.y+4,bw*r,4)}
    g.font='11px "Noto Serif TC",serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(u.nm,u.x,u.y+18);g.fillStyle=u.side===0?'#f4e8d0':'#d8b8ff';g.fillText(u.nm,u.x,u.y+18);g.globalAlpha=1;
    if(AR.drag===u){g.strokeStyle='#ffd27a';g.lineWidth=2;g.beginPath();g.ellipse(u.x,u.y,18,7,0,0,7);g.stroke()}}
  for(const f of AR.fx){const a=Math.min(1,f.t*4);g.globalAlpha=a;if(f.k==='shot'||f.k==='beam'){g.strokeStyle=f.c;g.lineWidth=f.k==='beam'?3:2;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.tx,f.ty);g.stroke()}
    else if(f.k==='slash'){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(f.x,f.y,14,-.8+f.t*6,.8+f.t*6);g.stroke()}else if(f.k==='boom'){g.fillStyle='rgba(255,160,80,.5)';g.beginPath();g.arc(f.x,f.y,(1-f.t*2)*26+4,0,7);g.fill()}
    else if(f.k==='pop'){g.font='bold 13px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.8)';const y=f.y-(.8-f.t)*30;g.strokeText(f.s,f.x,y);g.fillStyle=f.c;g.fillText(f.s,f.x,y)}}g.globalAlpha=1;
  const inf=document.getElementById('arInfo');if(inf&&AR.st==='fight')inf.textContent=`剩 ${Math.max(0,Math.ceil(AR_LEN-AR.t))} 秒${AR.fast?'・加速中':''}`;
  if(AR.st==='end'&&AR.res){const R=AR.res;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,H/2-46,W,92);g.textAlign='center';g.font='bold 30px "Noto Serif TC",serif';g.fillStyle=R.win?'#ffd27a':'#c8b0b0';g.fillText(R.win?'勝利！':'落敗……',W/2,H/2-6);
    g.font='14px "Noto Serif TC",serif';g.fillStyle='#f4e8d0';g.fillText(`積分 ${R.dp>0?'+':''}${R.dp}（目前 ${arSt().pts}）${R.got.length?'・'+R.got.join('、'):''}`,W/2,H/2+24)}}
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
/* ===== 登入畫面動畫（v14.6） =====
   標題逐字落下＋火光閃爍、背景緩慢推移、飄起的火星與霧氣（canvas，只在登入畫面顯示時跑，30fps）、
   登入成功時用一層淡出的黑幕銜接到遊戲畫面。系統設定「減少動態效果」時全部關閉。 */
(()=>{const G=document.getElementById('gate');if(!G)return;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h1=G.querySelector('h1');if(h1){const t=h1.firstChild;if(t&&t.nodeType===3){const f=document.createDocumentFragment();[...t.textContent].forEach((c,i)=>{const s=document.createElement('span');s.className='gch';s.style.setProperty('--i',i);s.textContent=c;f.appendChild(s)});h1.replaceChild(f,t)}}
  if(RM)return;const cv=document.createElement('canvas');cv.id='gFx';G.insertBefore(cv,G.querySelector('.gin'));const g=cv.getContext('2d');let W=0,H=0,raf=0,lt=0;
  const P=[];const add=y=>P.push({x:Math.random()*W,y:y??H+10,vx:(Math.random()-.5)*12,vy:-(18+Math.random()*38),s:.6+Math.random()*1.8,l:0,L:4+Math.random()*6,ph:Math.random()*7,hue:Math.random()<.8?28:45});
  const fit=()=>{W=cv.width=G.clientWidth;H=cv.height=G.clientHeight};
  function step(ts){raf=0;if(G.hidden){P.length=0;return}raf=requestAnimationFrame(step);if(ts-lt<32)return;const dt=Math.min(.06,(ts-lt)/1000||.03);lt=ts;
    if(cv.width!==G.clientWidth||cv.height!==G.clientHeight)fit();const want=Math.round(Math.min(70,W*H/16000));while(P.length<want)add(P.length<want/2?Math.random()*H:undefined);
    g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';for(let i=P.length-1;i>=0;i--){const p=P[i];p.l+=dt;p.x+=(p.vx+Math.sin(ts/900+p.ph)*10)*dt;p.y+=p.vy*dt;
      const a=Math.min(1,p.l/.6)*Math.max(0,1-p.l/p.L)*(.55+.45*Math.sin(ts/120+p.ph));if(p.l>p.L||p.y<-10){P.splice(i,1);continue}
      const r=p.s*3.2,gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);gr.addColorStop(0,`hsla(${p.hue},100%,75%,${a})`);gr.addColorStop(.4,`hsla(${p.hue},100%,55%,${a*.5})`);gr.addColorStop(1,'hsla(20,100%,40%,0)');g.fillStyle=gr;g.fillRect(p.x-r,p.y-r,r*2,r*2)}
    g.globalCompositeOperation='source-over'}
  const go=()=>{if(!raf&&!G.hidden)raf=requestAnimationFrame(step)};fit();go();
  /* 登入成功（#gate 被隱藏）時：停掉動畫、用黑幕淡出進入遊戲；之後若又顯示（登出）就重新開始 */
  new MutationObserver(()=>{if(G.hidden){const f=document.createElement('div');f.id='gFade';f.innerHTML='<b>灰燼村</b>';document.body.appendChild(f);setTimeout(()=>f.remove(),1600)}else go()}).observe(G,{attributes:true,attributeFilter:['hidden']});
})();
/* ===== 技能特效加強（v14.7） =====
   1. 必殺技立繪：畫面斜切的大橫幅＋放大的全身像素立繪＋表情頭像＋集中線（cutIn 第 5 個參數傳入全身圖）
   2. 技能施放光環：主角與隊友放技能時腳下光圈、光柱、火花（skillFlare）
   3. 技能名稱提示字（「XXX！」）往上移，不再蓋住頭頂與名字（在 pop() 裡處理）
   4. 暴擊：大字跳動的傷害數字、白閃、放射狀火花、震動（critFx） */
const UFACE={ayu:AYU_FACE,hui:HUI_FACE,aya:AYA_FACE,yun:YUN_FACE,yang:YANG_FACE,song:SONG_FACE,shui:SHUI_FACE,tian:TIAN_FACE};
const UART=new Map();
/* 全身立繪：把遊戲裡的角色像素圖放大 5 倍（保持像素感），結果快取成圖片網址 */
function ultBody(id){if(UART.has(id))return UART.get(id);let src=null;try{if(id==='me')src=outfitFrame(myOutfit(),'down');else{const C=ALLY_C[id];if(C){const fr=C.dirs.down;src=fr[Math.min(C.idle||0,fr.length-1)]}}}catch(_){}
  if(!src)return '';const k=5,c=cv(src.width*k,src.height*k),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,0,0,c.width,c.height);const u=c.toDataURL();if(id!=='me')UART.set(id,u);return u}
function ultFace(id){const F=UFACE[id];if(!F)return ALLY_SRC[id]?ALLY_SRC[id][2]:'';for(const k of['興奮','大笑','開心','通常'])if(F[k])return F[k];return ALLY_SRC[id][2]}
function skillFlare(x,y,col,big){if(scene==='village'&&!inCombatZone())return;FX.push({k:'mcircle',x,y,col,r:big?58:30,dur:big?1.2:.75,t:0,rot:Math.random()*6});fxRing(x,y-4,col,6,big?60:34,big?.6:.42,big?4:3);fxRing(x,y-4,'#ffffff',4,big?40:22,.3,2);burst(x,y-26,[col,'#ffffff',col],big?26:14,big?150:95);if(big)fxPillar(x,y,col,.7)}
const SK_COL=id=>{const D=ALLY_DEF[id];if(!D)return '#ffd27a';return D.role==='heal'?'#7aff9a':D.role==='mana'?'#7ac8ff':D.role==='magic'?(D.el==='fire'?'#ff9a40':'#5ab8ff'):D.role==='range'?'#f0e0a0':'#ffb060'};
/* 暴擊：s＝被打的目標、dmg＝傷害 */
function critFx(s,dmg){pops.push({x:s.x,y:s.y-34,t:String(Math.round(dmg)),c:'#ffe070',life:1.1,big:1,age:0});pops.push({x:s.x,y:s.y-62,t:'暴擊！',c:'#ff6a3a',life:1,crit:1,age:0});
  FX.push({k:'crit',x:s.x,y:s.y-14,dur:.35,t:0});burst(s.x,s.y-16,['#ffffff','#ffe070','#ff8a30','#ff4020'],22,190);fxRing(s.x,s.y-12,'#ffe070',6,46,.32,3);if(SET.shake)shake=Math.max(shake,.12);sfx('hit')}
/* ===== 內掛：自動掛機（v15.0） =====
   把「Ashen AFK 外掛」的功能做進遊戲裡，所有玩家都能用（成績照常計算）。
   模式：巡邏打怪／地城尋王／單層完整攻略（選難度、章、關、次數 1～50）／困難連續突破／今日挑戰／無盡裂隙。
   做法：遊戲內直接讀取地圖、魔物與所有招式範圍（不用看畫面猜），
     1. 移動：地城用格子 BFS 找路；村莊直接走＋繞障礙。
     2. 戰鬥：自動攻擊（沿用設定的自動攻擊）、保持射程距離風箏；技能／必殺可勾選。
     3. 閃避：每 0.1 秒在周圍 33 個落點評估危險度（預警圈、彈幕、光束、擴散環、地雷、隕石、審判綠圈、魔王本體），選安全又能接近目標的位置。
     4. 流程：開寶箱、走樓梯、選裂隙祝福、倒下時在魔王房門口重來（最多 3 次）。
   手動操作（方向鍵／搖桿）會暫時接手 1.5 秒；F8 啟動／停止。 */
const AUTO={skip:new Set(),prog:null,unstick:0,ux:0,uy:0,on:false,mode:'stage',sk:true,ult:true,diff:'normal',ch:1,f:1,rep:1,done:0,fail:0,ph:'',msg:'待機中',ix:0,iy:0,path:null,pathT:0,pathFor:'',decT:0,goal:null,man:0,stuckT:0,lastP:null,chT:0,retry:0,wasAtk:null,startedAt:0,deadT:0,busyT:0,riftStart:0};
const AUTO_MODES=[['patrol','巡邏打怪','在目前位置自動找怪打'],['boss','地城尋王','在目前的地城直接找魔王打'],['stage','單層完整攻略','選好章節與樓層，自動重複攻略（開寶箱、打王、回村再進）'],['hard','困難連續突破','依序挑戰還沒通過的困難樓層'],['daily','今日挑戰','自動完成今天的挑戰關卡'],['rift','無盡裂隙','一路往上爬，祝福自動選']];
const BOON_PRI=['atk','hp','vamp','def','cd','spd','exp','gold','mat'];
try{Object.assign(AUTO,JSON.parse(localStorage.getItem('ashenAuto')||'{}'),{on:false,done:0,fail:0})}catch(_){}
function autoSave(){try{localStorage.setItem('ashenAuto',JSON.stringify({mode:AUTO.mode,sk:AUTO.sk,ult:AUTO.ult,diff:AUTO.diff,ch:AUTO.ch,f:AUTO.f,rep:AUTO.rep}))}catch(_){}}
/* 樓層能不能進（跟樓層選單同一套規則） */
function floorOk(C,f,hard){const CL={1:cleared,2:cleared2,3:cleared3,4:cleared4}[C],OP={1:MAXF,2:CH2_OPEN,3:CH3_OPEN,4:CH4_OPEN},HD=STA.hard||{};if(!chOpen(C)||f>OP[C])return false;if(C===1?(f>unlockedFloor()&&!CL[f]):(f>1&&!CL[f-1]&&!CL[f]))return false;/* 跟樓層選單一致：上一層或這一層打過就能選（舊存檔可能只記到後面的樓層） */
  if(hard)return chDone(C)&&(f===1?(C===1||!!HD[(C-1)+'-'+MAXF]):!!HD[C+'-'+(f-1)]);return true}
function autoNextHard(){const HD=STA.hard||{};for(const C of[1,2,3,4])for(let f=1;f<=MAXF;f++)if(!HD[C+'-'+f]&&floorOk(C,f,true))return[C,f];return null}
function autoSay(m){if(AUTO.msg!==m){AUTO.msg=m;autoChip()}}
function autoStart(){if(AUTO.on)return;if(pl.hp<=0&&!menuOpen){say('倒下中，無法掛機');return}Object.assign(AUTO,{on:true,done:0,fail:0,retry:0,path:null,ph:'',startedAt:time,busyT:0,riftStart:0,prog:null,unstick:0});AUTO.skip.clear();AUTO.tmp=new Map();AUTO.gl=null;AUTO.pw=null;AUTO.tgt=null;AUTO.brave=0;AUTO.wn=0;AUTO.wk='';AUTO.wasAtk=SET.autoAtk;SET.autoAtk=1;if(menuOpen==='auto')closeMenu();say('🤖 開始掛機：'+AUTO_MODES.find(m=>m[0]===AUTO.mode)[1]+'（F8 或按「停止」結束）');sfx('level');autoChip()}
function autoStop(why){if(!AUTO.on)return;AUTO.on=false;AUTO.ix=AUTO.iy=0;if(AUTO.wasAtk!==null){SET.autoAtk=AUTO.wasAtk;AUTO.wasAtk=null}if(charge)releaseCharge(charge.slot);say('🤖 掛機結束'+(why?'：'+why:''));autoChip()}
/* ---------- 魔王專屬策略（v15.4，參考 Ashen AFK V3.2.1 的 40 隻魔王策略清冊） ----------
   [類型, 預警邊距 px, 閃避後停攻秒數]
   far＝離開危險區並與魔王拉開距離；lat＝直線／交叉預警優先橫移（光束邊距加大）；ring＝利用環形缺口；
   short＝密集預警只做短距離閃避、貼近輸出；safe＝安全圈優先；mark＝印記不盲目逃；refl＝反射／護盾姿態停攻 */
const BSTRAT={'1-1':['far',18,0.65],'1-2':['lat',16,0.65],'1-3':['far',22,0.85],'1-4':['ring',16,0.65],'1-5':['far',20,0.75],'1-6':['lat',16,0.6],'1-7':['lat',20,0.7],'1-8':['far',22,0.75],'1-9':['far',26,0.8],'1-10':['safe',20,0.65],'2-1':['lat',20,0.65],'2-2':['ring',18,0.65],'2-3':['lat',20,0.65],'2-4':['far',18,0.65],'2-5':['short',15,0.65],'2-6':['far',18,0.8],'2-7':['far',18,0.7],'2-8':['far',20,0.75],'2-9':['lat',22,0.7],'2-10':['safe',22,0.65],'3-1':['lat',18,0.65],'3-2':['far',24,0.75],'3-3':['short',18,0.65],'3-4':['far',24,0.8],'3-5':['far',18,0.75],'3-6':['lat',18,0.65],'3-7':['lat',22,0.7],'3-8':['far',20,0.7],'3-9':['lat',22,0.75],'3-10':['safe',16,0.4],'4-1':['lat',16,0.65],'4-2':['lat',18,0.65],'4-3':['short',14,0.65],'4-4':['far',20,0.75],'4-5':['short',18,0.65],'4-6':['lat',18,0.65],'4-7':['mark',20,0.65],'4-8':['far',18,0.7],'4-9':['ring',24,0.8],'4-10':['refl',20,0.65]};
function bossStrat(){if(window.__noStrat||scene!=='dungeon'||!boss||boss.hp<=0||!boss.active)return null;const S=BSTRAT[curCh+'-'+curFloor];return S?{t:S[0],m:S[1],rec:S[2]}:null}
/* 魔王姿態：反射之盾→完全停攻；鐵壁（物理無效）→停一般攻擊、改用技能；聖光護盾（魔法無效）→不放技能 */
function bossStance(){if(scene==='dungeon'&&boss&&boss.active&&boss.hp>0)return boss.stance||null;if(scene==='village'&&WBE&&typeof wbStance==='function')return wbStance()||null;return null}
/* ---------- 危險度：位置 (x,y) 在接下來 T 秒內會不會被打到（0 = 安全） ---------- */
function segD(px,py,x,y,ang,len){const dx=Math.cos(ang),dy=Math.sin(ang),t=Math.max(0,Math.min(len,(px-x)*dx+(py-y)*dy));return Math.hypot(px-x-dx*t,py-y-dy*t)}
function autoDanger(x,y){let d=0;const ST=AUTO.st,M=ST?ST.m:14,BM=ST&&ST.t==='lat'?10:0;
  for(const h of hazards){if(h.type==='tele'){if(!h.done&&Math.hypot(x-h.x,(y-h.y)*1.1)<h.r+M)d+=h.delay-h.t<.9?6:2}
    else if(h.type==='blob'||h.type==='banana'){const vx=h.vx||0,vy=h.vy||0;for(let k=0;k<=6;k++){const t=k*.1,X=h.type==='banana'?h.tx:h.x+vx*t,Y=h.type==='banana'?h.ty:h.y+vy*t+(h.type==='blob'?30:0);if(Math.hypot(x-X,y-Y)<(h.type==='banana'?36:22)){d+=4-k*.4;break}}}
    else if(h.type==='spore'){if(Math.hypot(x-h.x,y-h.y)<(h.r||50)+M)d+=3}}
  for(const e of SIGE){const t=e.t||0;switch(e.k){
    case'beam':if(t<(e.delay||0)+(e.dur||0)&&segD(x,y,e.x,e.y,e.ang+(e.rot||0)*Math.max(0,t-(e.delay||0)),e.len)<e.w/2+M+BM+(e.rot?18:0))d+=(e.delay||0)-t<.8?6:2;break;
    case'pool':if(t<(e.delay||0)+e.dur&&Math.hypot(x-e.x,y-e.y)<e.r+M)d+=4;break;
    case'orb':if(Math.hypot(x-e.x,y-e.y)<(e.r||12)+40)d+=3;break;
    case'ring':{const p=Math.max(0,t-(e.delay||0))/e.dur;if(p<1){const r=e.r0+(e.max-e.r0)*Math.min(1,p+.15),dd=Math.hypot(x-e.x,y-e.y);if(Math.abs(dd-r)<(e.band||20)/2+M+8&&dd>(e.r0+(e.max-e.r0)*p)-4){let inGap=false;if(e.gapA!=null){let da=Math.atan2(y-e.y,x-e.x)-e.gapA;da=Math.atan2(Math.sin(da),Math.cos(da));inGap=Math.abs(da)<(e.gapW||.95)/2}if(!inGap)d+=5}}break}
    case'mine':if(Math.hypot(x-e.x,y-e.y)<e.r+M)d+=4;break;
    case'fall':if(t<e.delay&&Math.hypot(x-e.x,y-e.y)<50)d+=e.delay-t<.7?6:2;break;
    case'mark':if(e.tg&&e.tg.x!=null&&e.delay-t<1.2&&Math.hypot(x-e.tg.x,y-e.tg.y)<e.r+10)d+=4;break;
    case'boom':if(Math.hypot(x-e.x,y-e.y)<46)d+=3;break}}
  if(JUD.on&&JUD.zones.length){const z=JUD.zones.reduce((a,b)=>Math.hypot(x-a.x,(y-a.y)*1.2)<Math.hypot(x-b.x,(y-b.y)*1.2)?a:b),dz=Math.hypot(x-z.x,(y-z.y)*1.2);if(dz>z.r-8)d+=8+dz/40}
  for(const s of slimes){if(s.hp<=0||s.kind==='wboss')continue;const big=s.kind==='boss',r=big?(s.rad||34)+30:30,dd=Math.hypot(x-s.x,y-s.y);if(dd<r)d+=big?3:1.2;if(big&&(s.state==='dash'||s.state==='charge'||s.dash>0)){const a=Math.atan2(s.vy||0,s.vx||0);if(segD(x,y,s.x,s.y,a,220)<40)d+=4}}
  if(scene==='village'&&WBE)for(const z of WBZ){if(z.r&&z.x!=null&&Math.hypot(x-z.x,y-z.y)<z.r+M)d+=3}
  return d}
/* ---------- 找路：地城用格子 BFS ---------- */
function autoWalk(x,y){return !blocked(x,y,8,4)}
function autoLine(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/10);for(let i=1;i<=n;i++){const t=i/n;if(!autoWalk(x0+(x1-x0)*t,y0+(y1-y0)*t))return false}return true}
function autoPath(tx,ty){if(scene!=='dungeon'||!DG||!DG.W)return null;const W=DG.W,H=DG.H,T=TS,si=Math.floor(pl.x/T),sj=Math.floor(pl.y/T),ti=Math.floor(tx/T),tj=Math.floor(ty/T);if(si===ti&&sj===tj)return[[tx,ty]];
  const ok=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!DG.solidAt((i+.5)*T,(j+.5)*T)&&(i===ti&&j===tj||!blocked((i+.5)*T,(j+.5)*T,8,4)),prev=new Int32Array(W*H).fill(-1),Q=new Int32Array(W*H);let qh=0,qt=0;const s0=sj*W+si,g=tj*W+ti;prev[s0]=s0;Q[qt++]=s0;
  while(qh<qt){const c=Q[qh++];if(c===g)break;const i=c%W,j=(c/W)|0;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ni=i+di,nj=j+dj,n=nj*W+ni;if(!ok(ni,nj)||prev[n]>=0)continue;if(di&&dj&&(!ok(i+di,j)||!ok(i,j+dj)))continue;prev[n]=c;Q[qt++]=n}}
  if(prev[g]<0)return null;const P=[];for(let c=g;c!==s0;c=prev[c])P.push([(c%W+.5)*T,(((c/W)|0)+.5)*T]);P.reverse();P[P.length-1]=[tx,ty];return P}
/* 下一個要走去的點：沿路徑，能直線走到的就跳過中間點 */
function autoWaypoint(tx,ty){if(scene!=='dungeon')return[tx,ty];const key=Math.round(tx/24)+','+Math.round(ty/24);if(!AUTO.path||AUTO.pathFor!==key||time-AUTO.pathT>1.2){AUTO.path=autoPath(tx,ty);AUTO.pathFor=key;AUTO.pathT=time}
  const P=AUTO.path;if(!P||!P.length)return[tx,ty];while(P.length>1&&Math.hypot(P[0][0]-pl.x,P[0][1]-pl.y)<TS*.6)P.shift();let k=0;for(let i=Math.min(P.length-1,6);i>0;i--)if(autoLine(pl.x,pl.y,P[i][0],P[i][1])){k=i;break}return P[k]}
/* ---------- 選目標 ---------- */
const autoMobs=()=>slimes.filter(s=>s.hp>0&&s.kind!=='wboss'&&!(s.ghostOnly));
function autoNearestMob(maxD){let b=null,bd=maxD||1e9;for(const s of autoMobs()){if(s.kind==='boss'&&!s.active)continue;const d=Math.hypot(s.x-pl.x,s.y-pl.y);if(d<bd){bd=d;b=s}}return b}
function bossCenter(){const R=DG.R&&DG.R.boss;return R?[(R[0]+R[2]/2)*TS,(R[1]+R[3]/2)*TS]:null}
function autoChestTarget(){return(DG.chests||[]).find(c=>!c.hidden&&!c.open&&!AUTO.skip.has(c)&&!autoTmpSkip().has(c)&&autoPath(c.x,c.y))}
/* 暫時跳過（v15.6）：原地卡太久的目標先略過 12 秒 */
function autoTmpSkip(){const M=AUTO.tmp||(AUTO.tmp=new Map());for(const[k,v]of M)if(time>v)M.delete(k);return M}
/* 目標承諾（v15.6）：選定的小怪或寶箱至少追 1.5 秒，除非它沒了或魔王開打；避免兩個目標輪流把人往反方向拉 */
function autoCommit(g){const L=AUTO.gl,o=g&&(g.fight||g.ch);
  if(g&&g.kind!=='boss'&&L&&L.o&&L.o!==o&&time-L.t<1.5){const ok=L.k==='mob'?L.o.hp>0:L.k==='chest'?!L.o.open&&!L.o.hidden:false;if(ok)return L.k==='mob'?{x:L.o.x,y:L.o.y,kind:'mob',fight:L.o}:{x:L.o.x,y:L.o.y,kind:'chest',ch:L.o}}
  if(!L||L.o!==o)AUTO.gl={k:g&&g.kind,o,t:time};return g}
/* 原地看門狗（v15.6）：不論目標怎麼換，5 秒內移動不到 40 px（又沒有在打身邊的怪）就繞路並暫時跳過目前目標 */
function autoWatch(g){const W=AUTO.pw;if(g&&g.kind==='boss'){AUTO.pw=null;return false}if(!W||Math.hypot(pl.x-W.x,pl.y-W.y)>40){AUTO.pw={x:pl.x,y:pl.y,t:time};return false}
  const f=g&&g.fight;if(f&&Math.hypot(f.x-pl.x,f.y-pl.y)<Math.max(ATK_RANGE+30,170)){W.t=time;return false}
  if(time-W.t<5)return false;W.t=time;const gk=g?g.kind+Math.round(g.x/64)+','+Math.round(g.y/64):'';AUTO.wn=AUTO.wk===gk?(AUTO.wn||0)+1:1;AUTO.wk=gk;/* 同一個目標卡第 2 次起：接下來 4 秒無視危險度直接走過去（地上殘留的範圍、站在出口旁的怪都不再擋路） */if(AUTO.wn>=2&&!(g&&g.fight))AUTO.brave=time+4;const o=g&&(g.fight||g.ch);if(o&&g.kind!=='boss')autoTmpSkip().set(o,time+12);AUTO.gl=null;AUTO.prog=null;autoUnstick();return true}
/* 地城裡這一刻要做什麼：回傳 {x,y,kind,fight} */
function autoDungeonGoal(full){const B=boss&&boss.hp>0?boss:null;
  if(B&&B.active)return{x:B.x,y:B.y,kind:'boss',fight:B};
  /* 路上 200 px 內、或已經追著我們的小怪先清掉（巡邏模式才會整層清光） */const tk=autoTmpSkip(),near=autoMobs().filter(s=>{if(s.kind==='boss'||tk.has(s))return false;const d=Math.hypot(s.x-pl.x,s.y-pl.y),h=s===AUTO.tgt?80:0;/* 正在追的怪門檻放寬（遲滯），避免在門檻邊緣來回切換目標 */return d<200+h||(s.aggro&&d<360+h)}).sort((a,b)=>Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(b.x-pl.x,b.y-pl.y))[0];if(near&&autoPath(near.x,near.y)){AUTO.tgt=near;return{x:near.x,y:near.y,kind:'mob',fight:near}}AUTO.tgt=null;
  if(full){const c=autoChestTarget();if(c)return{x:c.x,y:c.y,kind:'chest',ch:c}}
  if(B){const c=bossCenter();return{x:c[0],y:c[1],kind:'bossroom'}}
  const bc=DG.chests&&DG.chests[1];if(bc&&!bc.hidden&&!bc.open&&!AUTO.skip.has(bc))return{x:bc.x,y:bc.y,kind:'chest',ch:bc};
  if(DG.exitB&&!DG.exitB.hidden)return{x:DG.exitB.x,y:DG.exitB.y,kind:'stairs'};return null}
/* ---------- 每幀 ---------- */
function autoUpdate(dt){AUTO.ix=AUTO.iy=0;if(!AUTO.on){AUTO.hold=false;AUTO.noAtk=AUTO.noSk=false;return}AUTO.busyT-=dt;AUTO.st=bossStrat();const stn=bossStance();AUTO.noAtk=stn==='refl'||stn==='phys';AUTO.noSk=stn==='refl'||stn==='mag';AUTO.holdT=Math.max(0,(AUTO.holdT||0)-dt);
  if(K2.up||K2.down||K2.left||K2.right||Math.hypot(pad.x,pad.y)>.2)AUTO.man=1.5;if(AUTO.man>0){AUTO.man-=dt;autoSay('手動操作中（放開後繼續掛機）');return}
  if(typeof CUT!=='undefined'&&CUT.on){cutEnd();return}
  if(talk||pl.hp<=0)return;
  if(scene==='village')return autoVillage(dt);autoDungeon(dt)}
/* 選單／對話框的自動處理（遊戲暫停時也會跑：由 setInterval 呼叫） */
function autoDialogs(){if(!AUTO.on)return;const ex=document.getElementById('exitDlg');
  if(menuOpen==='death'){AUTO.deadT+=.25;if(AUTO.deadT<1.2)return;AUTO.deadT=0;const c=document.getElementById('dCont');if(c&&AUTO.retry<3){AUTO.retry++;autoSay(`倒下了，從魔王房門口重來（第 ${AUTO.retry} 次）`);c.click()}else{AUTO.fail++;const x=document.getElementById('dExit');AUTO.retry=0;if(x)x.click();if(AUTO.fail>=3||AUTO.mode==='boss'||AUTO.mode==='daily')autoStop('連續失敗，先停下來（請強化隊伍再試）')}return}
  if(ex&&!ex.hidden&&ex.querySelector('.rfCard')){const C=[...ex.querySelectorAll('.rfCard')].sort((a,b)=>BOON_PRI.indexOf(a.dataset.k)-BOON_PRI.indexOf(b.dataset.k));autoSay('選擇裂隙祝福：'+(RBOON[C[0].dataset.k]||{}).n);C[0].click();return}
  if(ex&&!ex.hidden&&menuOpen==='exitdlg'){const ok=ex.querySelector('#irOk');if(ok){ok.click();return}}
  if(menuOpen&&menuOpen!=='auto'&&menuOpen!=='death'&&menuOpen!=='exitdlg'&&menuOpen!=='cut'&&time-AUTO.startedAt>2){/* 其他選單開著時不動作 */}}
setInterval(autoDialogs,250);
function autoVillage(dt){const m=AUTO.mode;
  if(m==='patrol'){const s=autoNearestMob(520);if(s){autoSay('攻擊附近的魔物');return autoSteer(s.x,s.y,s)}autoSay('巡邏中（附近沒有魔物，往村外野地走）');return autoSteer(RX(640)*F,300*F,null)}
  if(AUTO.busyT>0)return;
  if(m==='boss'){autoStop('不在地城裡（地城尋王要先進入地城）');return}
  if(m==='stage'){if(AUTO.done>=AUTO.rep){autoStop(`完成 ${AUTO.done} 次攻略`);return}const hard=AUTO.diff==='hard';if(!floorOk(AUTO.ch,AUTO.f,hard)){autoStop(`${AUTO.ch}-${AUTO.f}${hard?'（困難）':''} 還沒開放`);return}
    MOD=hard?{kind:'hard',hp:2.2,dmg:1.7,gold:2,exp:1.6}:null;AUTO.busyT=3;AUTO.retry=0;autoSay(`進入 ${AUTO.ch}-${AUTO.f}${hard?'（困難）':''}・第 ${AUTO.done+1}/${AUTO.rep} 次`);enterDungeon(AUTO.f,AUTO.ch);return}
  if(m==='hard'){const n=autoNextHard();if(!n){autoStop('所有開放的困難樓層都通過了');return}MOD={kind:'hard',hp:2.2,dmg:1.7,gold:2,exp:1.6};AUTO.busyT=3;AUTO.retry=0;AUTO.cur=n.join('-');autoSay(`困難突破：進入 ${n[0]}-${n[1]}`);enterDungeon(n[1],n[0]);return}
  if(m==='daily'){const D=dailyPick();if(STA.dailyBoss===D.day){autoStop('今日挑戰已經完成了');return}if(!floorUnlocked(D.ch,D.f)){autoStop('今日挑戰的樓層還沒開放');return}MOD={kind:'daily',day:D.day,hp:1.6,dmg:1.4,gold:1.3,exp:1.3};AUTO.busyT=3;autoSay(`今日挑戰：進入 ${D.ch}-${D.f}`);enterDungeon(D.f,D.ch);return}
  if(m==='rift'){if(AUTO.riftStart){autoStop('裂隙冒險結束');return}AUTO.riftStart=1;AUTO.busyT=3;autoSay('進入無盡裂隙');riftEnter(1)}}
function autoDungeon(dt){const m=AUTO.mode,full=m==='stage'||m==='hard'||m==='patrol';
  if(m==='patrol'){const s=autoNearestMob(1e9);if(s&&(s.kind!=='boss'||s.active)){autoSay('巡邏：攻擊魔物');return autoGo(s.x,s.y,s)}autoSay('這層的小怪都清完了');return}
  const g=autoCommit(autoDungeonGoal(full));if(g&&autoWatch(g))return;
  if(!g){/* 打完了 */if(m==='boss'){autoStop('魔王打倒了');return}if(m==='daily'){autoSay('今日挑戰完成，回村');AUTO.busyT=3;exitDungeon(false);return}
    autoAfterClear();return}
  if(g.kind==='chest'){autoSay('開寶箱');if(nearAct&&nearAct.k==='chest'){doInteract();return}if(Math.hypot(g.x-pl.x,g.y-pl.y)<44&&!g.ch.open){openChest(g.ch);return}return autoGo(g.x,g.y,null,g.ch)}
  if(g.kind==='stairs'){if(m==='rift'){autoSay('走上樓梯前往下一層');if(nearAct&&nearAct.k==='riftup'){doInteract();return}if(!(MOD&&MOD.kind==='rift')){autoStop('這趟裂隙已經結束了');return}if(Math.hypot(g.x-pl.x,g.y-pl.y)<80){const dx=g.x-pl.x,dy=g.y-pl.y,l=Math.hypot(dx,dy)||1;AUTO.ix=dx/l;AUTO.iy=dy/l;return}return autoGo(g.x,g.y,null)}autoAfterClear();return}
  autoSay(g.kind==='boss'?`討伐魔王（${Math.ceil(g.fight.hp/g.fight.max*100)}%）`:g.kind==='mob'?'清除路上的魔物':'前往魔王房');autoGo(g.x,g.y,g.fight)}
function autoAfterClear(){if(AUTO.busyT>0)return;const m=AUTO.mode;AUTO.retry=0;
  if(m==='stage'){AUTO.done++;autoChip();autoSay(`第 ${AUTO.done}/${AUTO.rep} 次完成，回村`);AUTO.busyT=3;exitDungeon(false);return}
  if(m==='hard'){AUTO.done++;autoSay(`${AUTO.cur||''} 困難突破成功，回村挑戰下一層`);AUTO.busyT=3;exitDungeon(false);return}
  if(m==='rift'){return}autoStop('完成')}
/* 走向目標並戰鬥：每 0.1 秒挑一個「安全又能靠近」的落點 */
/* 卡住偵測（v15.1）：3 秒內離目標沒有更近 20 px 就算卡住 → 往能走的方向繞 0.7 秒並重新找路；
   同一個寶箱卡 3 次就先跳過（之後還會回來試），不會整趟停在原地 */
function autoGo(tx,ty,foe,item){if(AUTO.unstick>0){AUTO.unstick-=RDT||.016;AUTO.ix=AUTO.ux;AUTO.iy=AUTO.uy;return}
  const key=Math.round(tx/40)+','+Math.round(ty/40),d=Math.hypot(tx-pl.x,ty-pl.y),P=AUTO.prog;
  if(!P||P.key!==key)AUTO.prog={key,best:d,t:time,n:0};else if(d<P.best-20){P.best=d;P.t=time}else if(time-P.t>(foe?6:3)&&!(foe&&d<ATK_RANGE)){P.t=time;P.best=d;P.n++;autoUnstick();if(item&&P.n>=3){AUTO.skip.add(item);AUTO.prog=null}return}
  const[wx,wy]=autoWaypoint(tx,ty);return autoSteer(wx,wy,foe,tx,ty)}
function autoUnstick(){AUTO.path=null;let bd=null,bs=-1;for(let i=0;i<12;i++){const a=i/12*PI*2+Math.random()*.4,x=pl.x+Math.cos(a)*70,y=pl.y+Math.sin(a)*70;if(!autoLine(pl.x,pl.y,x,y))continue;const s=Math.random()+(AUTO.lastUn&&Math.cos(a-AUTO.lastUn)>.5?-.6:0);if(s>bs){bs=s;bd=a}}if(bd===null)bd=Math.random()*PI*2;AUTO.lastUn=bd;AUTO.ux=Math.cos(bd);AUTO.uy=Math.sin(bd);AUTO.unstick=.7;autoSay('卡住了，換條路走')}
function autoSteer(wx,wy,foe,tx,ty){tx=tx??wx;ty=ty??wy;AUTO.decT-=RDT||.016;
  if(foe)autoSkills(foe);
  if(AUTO.decT>0&&AUTO.goal){const g=AUTO.goal,dx=g[0]-pl.x,dy=g[1]-pl.y,l=Math.hypot(dx,dy);if(l>6){AUTO.ix=dx/l;AUTO.iy=dy/l}return}AUTO.decT=.1;
  /* 看得到目標、而且在射程附近 → 保持射程距離風箏；否則沿著路徑走向下一個路點 */const los=foe&&Math.hypot(tx-pl.x,ty-pl.y)<ATK_RANGE+60&&autoLine(pl.x,pl.y,tx,ty),want=foe?(foe.kind==='boss'?Math.max(110,(foe.rad||34)+70)+(AUTO.st?(AUTO.st.t==='far'?50:AUTO.st.t==='short'?-15:0):0)+(AUTO.noAtk?60:0):120):0,
    dist=(x,y)=>{if(!los)return Math.hypot(x-wx,y-wy)*1.5;const d=Math.hypot(x-tx,y-ty);return Math.abs(d-want)+(d>ATK_RANGE-20?(d-ATK_RANGE+20)*3:0)};
  const DW=!foe&&AUTO.brave>time?0:400,dng=(x,y)=>DW?autoDanger(x,y)*DW:0;
  let best=[pl.x,pl.y],bs=dng(pl.x,pl.y)+dist(pl.x,pl.y)+(foe?0:12);
  if(JUD.on&&JUD.zones.length){/* 審判：直接把每個綠圈中心當候選落點（走得到的才算） */for(const z of JUD.zones){const x=z.x,y=z.y;if(Math.hypot(x-pl.x,y-pl.y)<300&&autoLine(pl.x,pl.y,x,y)){const s=autoDanger(x,y)*400+Math.hypot(x-pl.x,y-pl.y)*.5;if(s<bs){bs=s;best=[x,y]}}}}
  for(let i=0;i<16;i++){const a=i/16*PI*2;for(const r of[36,72]){const x=pl.x+Math.cos(a)*r,y=pl.y+Math.sin(a)*r;if(!autoLine(pl.x,pl.y,x,y))continue;const s=dng(x,y)+dist(x,y)+r*.05;if(s<bs){bs=s;best=[x,y]}}}
  /* 原地不動（推牆或找不到更好的落點）而且離路點還遠：1 秒後繞路 */if(AUTO.lastP&&Math.hypot(pl.x-AUTO.lastP[0],pl.y-AUTO.lastP[1])<3&&(Math.hypot(best[0]-pl.x,best[1]-pl.y)>10||(!los&&Math.hypot(wx-pl.x,wy-pl.y)>24))){AUTO.stuckT+=.1;if(AUTO.stuckT>1){AUTO.stuckT=0;autoUnstick();return}}else AUTO.stuckT=0;AUTO.lastP=[pl.x,pl.y];
  /* 危險或審判圈外：先別攻擊（攻擊時移動只剩 25% 速度），全速移動到安全處 */const dNow=autoDanger(pl.x,pl.y);if(dNow>=4&&Math.hypot(best[0]-pl.x,best[1]-pl.y)>10)AUTO.holdT=Math.max(AUTO.holdT,AUTO.st?AUTO.st.rec:.3);AUTO.hold=AUTO.holdT>0||AUTO.noAtk;
  AUTO.goal=best;const dx=best[0]-pl.x,dy=best[1]-pl.y,l=Math.hypot(dx,dy);if(l>6){AUTO.ix=dx/l;AUTO.iy=dy/l}}
/* 技能與必殺 */
function autoSkills(foe){if(!inCombatZone()||AUTO.holdT>0||AUTO.noSk)return;const d=Math.hypot(foe.x-pl.x,foe.y-pl.y);if(d>ATK_RANGE)return;
  if(AUTO.ult&&ultCd<=0&&pl.lv>=60&&pl.mp>=ULT.me.mp&&(foe.kind==='boss'||onScr().length>=3))castUlt();
  if(AUTO.ult&&foe.kind==='boss')allies.forEach((a,i)=>{const U=ULT[a.id];if(U&&(a.lv||1)>=60&&a.ko<=0&&!a.ult&&(a.sk3T||0)<=0&&a.mp>=U.mp)allyUltKey(i)});
  if(AUTO.sk&&!charge&&pl.cd<=0)for(let i=0;i<2;i++){const id=pl.slot[i],S=id&&SKILLS[id];if(!S||pl.lv<S.lv||(pl.cds[id]||0)>0||pl.mp<S.mp)continue;startCharge(i);setTimeout(()=>releaseCharge(i),600);break}}
/* ---------- 介面：設定面板（選單）＋畫面上的狀態條 ---------- */
MENUS.auto={title:'🤖 自動掛機',tabs:['掛機'],r:[rAuto]};
function rAuto(){const M=AUTO_MODES.find(m=>m[0]===AUTO.mode),hard=AUTO.diff==='hard',stg=AUTO.mode==='stage',ok=floorOk(AUTO.ch,AUTO.f,hard);
  return `<div class="auP"><p class="auTip">官方內掛：所有玩家都能用，打出來的成績照常計算。掛機時方向鍵／搖桿可以隨時手動接手，放開 1.5 秒後繼續；F8 啟動／停止。</p>
  <div class="auModes">${AUTO_MODES.map(([k,n,d])=>`<button data-act="aumode" data-v="${k}" class="${AUTO.mode===k?'on':''}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
  ${stg?`<div class="auStage"><div class="auRow"><span>難度</span><button data-act="audiff" data-v="normal" class="${hard?'':'on'}">普通</button><button data-act="audiff" data-v="hard" class="${hard?'on':''}">🔥 困難</button></div>
    <div class="auRow"><span>章節</span>${[1,2,3,4].map(c=>`<button data-act="auch" data-v="${c}" class="${AUTO.ch===c?'on':''}" ${chOpen(c)?'':'disabled'}>${c}</button>`).join('')}</div>
    <div class="auRow auFl"><span>樓層</span>${Array.from({length:MAXF},(_,i)=>i+1).map(f=>`<button data-act="aufl" data-v="${f}" class="${AUTO.f===f?'on':''}" ${floorOk(AUTO.ch,f,hard)?'':'disabled'}>${f}</button>`).join('')}</div>
    <div class="auRow"><span>次數</span><input type="range" min="1" max="50" step="1" value="${AUTO.rep}" data-act="aurep" aria-label="攻略次數"><output>${AUTO.rep} 次</output></div>
    <p class="auSel">${AUTO.ch}-${AUTO.f}・${flName(AUTO.f,AUTO.ch)}・王：${bossNm(AUTO.f,AUTO.ch)}${ok?'':'　<b class="auNo">🔒 還沒開放</b>'}</p></div>`:''}
  <div class="auRow auChk"><label><input type="checkbox" data-act="ausk" ${AUTO.sk?'checked':''}> 使用技能</label><label><input type="checkbox" data-act="auult" ${AUTO.ult?'checked':''}> 使用必殺</label></div>
  <button class="auGo ${AUTO.on?'stop':''}" data-act="${AUTO.on?'austop':'augo'}" ${!AUTO.on&&stg&&!ok?'disabled':''}>${AUTO.on?'■ 停止掛機':'▶ 開始掛機：'+M[1]}</button>${AUTO.on?`<p class="auSel">狀態：${AUTO.msg}</p>`:''}</div>`}
mB.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||menuOpen!=='auto')return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='aumode')AUTO.mode=v;else if(a==='audiff'){AUTO.diff=v;if(!floorOk(AUTO.ch,AUTO.f,v==='hard'))AUTO.f=1}else if(a==='auch'){AUTO.ch=+v;AUTO.f=1}else if(a==='aufl')AUTO.f=+v;else if(a==='ausk')AUTO.sk=b.checked;else if(a==='auult')AUTO.ult=b.checked;
  else if(a==='augo'){autoSave();autoStart();return}else if(a==='austop'){autoStop();renderMenu();return}else return;autoSave();sfx('ui');if(a!=='ausk'&&a!=='auult')renderMenu()});
mB.addEventListener('input',e=>{const r=e.target.closest('[data-act=aurep]');if(!r||menuOpen!=='auto')return;AUTO.rep=+r.value;const o=r.nextElementSibling;if(o)o.textContent=AUTO.rep+' 次';autoSave()});
function autoChip(){let el=document.getElementById('autoChip');if(!el){el=document.createElement('div');el.id='autoChip';el.innerHTML='<i>🤖</i><span></span><button type="button">停止</button>';document.getElementById('wrap').appendChild(el);el.querySelector('button').onclick=e=>{e.stopPropagation();autoStop()};el.onclick=()=>openMenu('auto')}
  el.hidden=!AUTO.on;if(!AUTO.on)return;const M=AUTO_MODES.find(m=>m[0]===AUTO.mode)[1],prog=AUTO.mode==='stage'?`　${Math.min(AUTO.done+1,AUTO.rep)}/${AUTO.rep}`:AUTO.mode==='rift'&&MOD&&MOD.kind==='rift'?`　第 ${MOD.n} 層`:'';el.querySelector('span').textContent=`${M}${prog}・${AUTO.msg}`}
addEventListener('keydown',e=>{if(e.key==='F8'){e.preventDefault();if(AUTO.on)autoStop();else if(!menuOpen||menuOpen==='auto'){if(menuOpen)closeMenu();autoStart()}}});
/* ===== 同一帳號只能在一台裝置上玩（v15.2） =====
   登入時寫入 sess/{帳號} = {id: 這次登入的隨機編號, t: 時間}，並監聽它。
   另一台裝置登入會蓋掉 id → 這台收到後立刻「停止所有雲端存檔」並跳出提示、回到登入畫面。
   這樣舊裝置就不會再用比較舊的進度把新裝置的存檔蓋回去（等級進度回溯）。
   另外：畫面從背景切回來的前 4 秒先不存檔，等雲端把「是否被別台登入」的消息送到再說。 */
const SESS={id:'',t0:0,ready:false,kicked:false,hold:false,un:null};
function sessClaim(){if(!NET||!NET.me||!NET.kvSet||!NET.kvOn)return;SESS.id=Math.random().toString(36).slice(2,10)+Date.now().toString(36);SESS.t0=Date.now();SESS.kicked=false;SESS.ready=false;
  Promise.resolve(NET.kvSet('sess/'+NET.me,{id:SESS.id,t:SESS.t0,ua:String(navigator.userAgent||'').slice(0,80)})).catch(()=>{}).then(()=>{SESS.ready=true});
  if(SESS.un){try{SESS.un()}catch(_){}}SESS.un=NET.kvOn('sess/'+NET.me,v=>{if(!SESS.ready||!v||!v.id||SESS.kicked)return;if(v.id!==SESS.id&&(v.t||0)>=SESS.t0)sessKick()})}
function sessKick(why){SESS.kicked=true;ONLINE=false;/* 先停掉存檔，避免舊進度覆蓋 */try{if(AUTO.on)autoStop()}catch(_){}if(menuOpen)closeMenu();menuOpen='kicked';
  let el=document.getElementById('kickDlg');if(!el){el=document.createElement('div');el.id='kickDlg';document.body.appendChild(el)}
  el.innerHTML=`<div class="kbox"><b>⚠ ${why?'這台的進度比雲端舊':'這個帳號已在另一台裝置登入'}</b><p>${why||''}為了保護你的存檔進度，這台裝置已經自動登出，<br>這邊的遊戲進度不會再上傳（不會蓋掉另一台的進度）。</p><button type="button" id="kickRe">重新登入</button></div>`;el.hidden=false;
  document.getElementById('kickRe').onclick=()=>location.reload();sfx('err')}
addEventListener('visibilitychange',()=>{if(document.hidden||!ONLINE)return;SESS.hold=true;setTimeout(()=>{SESS.hold=false},4000)});
/* ===== 自動測試用掛鉤：網址加上 ?autotest 才會把內部狀態掛到 window.__t（給 tools/test.py 用，正常遊玩不會啟用） ===== */
if(/[?&]autotest\b/.test(location.search))window.__t={pl,F,RX,ITEMS,BOSSMAT,MENUS,STA,SET,CNPCS,allies,slimes,cleared,cleared2,cleared3,cleared4,ALLY_LV,
  syncParty,openMenu,closeMenu,openRank,openLi,enterDungeon,exitDungeon,killSlime,respawnAtDoor,showDeath,hideDeath,outfitC,cv,
  get boss(){return boss},get scene(){return scene},get DG(){return DG},get WBE(){return WBE},get WBS(){return WBS},get MOD(){return MOD},
  get TRD(){return TRD},get camX(){return camX},get camY(){return camY},get VW(){return VW},get VH(){return VH},OPS,NPCS,set PROF(v){PROF=v},setGMin:v=>{GMIN_FORCE=v},applyOutfit:()=>applyOutfit(),set XM_FORCE(v){XM_FORCE=v},xmDecoOn:()=>xmDecoOn(),XST:()=>XST(),xmOnKill:s=>xmOnKill(s),XM_OUT,get XQ(){return XQ},XM_Q,get EVCFG(){return EVCFG},set EVCFG(v){EVCFG=v},get RCNT(){return RCNT},DGS,frameGap:()=>frameGap(),SPR,MOBIMG,get ground(){return ground},get objs(){return objs},get lights(){return lights},TS,get hazards(){return hazards},STAR_NEED,EQ_STAR_NEED,fourMat:()=>fourMat(),petP:k=>petP(k),get matDrops(){return matDrops},itemTag:i=>itemTag(i),wbNoTrade:()=>wbNoTrade(),tradeInvite:o=>tradeInvite(o),wbBusy:(c,s)=>wbBusy(c,s),newCopy:b=>newCopy(b),itemAlias:i=>itemAlias(i),FLOORS,FL3,FL4,mwbCast:(E,k,r)=>mwbCast(E,k,r),get WBE2(){return WBE},wbStance:()=>wbStance(),WBZ,wbZoneCast:(E,k)=>wbZoneCast(E,k),wbRwCfg:()=>wbRwCfg(),get WBSCH(){return WBSCH},PST:()=>PST(),petOnKill:s=>petOnKill(s),petHatch:c=>petHatch(c),petStarUp:(u,m)=>petStarUp(u,m),petIconX:t=>petIcon(t,5),rPet:()=>rPet(),mailUnread:()=>mailUnread(),mailList:()=>mailList(),openTalk:n=>openTalk(n),talkLine:()=>talk&&talk.lines.join(''),closeTalk:()=>{talk=null;dlg.hidden=true}};
if(window.__t)Object.assign(window.__t,{TRN,RESTERS,TF,trnBox:()=>trnBox(),idleRun:n=>idleRun(n),idleIds:()=>idleIds(),need:l=>need(l),snap:()=>snap(),applySnap:d=>applySnap(d)});
if(window.__t)Object.assign(window.__t,{riftEnter:(n,r)=>riftEnter(n,r),riftAsk:n=>riftAsk(n),riftB:k=>riftB(k),RBOON,RCURSE,derive:t=>derive(t),totals:()=>totals(),killSlime:s=>killSlime(s),exitDungeon:a=>exitDungeon(a)});
if(window.__t)Object.assign(window.__t,{HD,hdApply:()=>hdApply(),hdFwd:(x,y)=>hdFwd(x,y),hdInv:(u,v)=>hdInv(u,v),scrXY:(x,y)=>scrXY(x,y),hdK:()=>hdK()});
if(window.__t)Object.assign(window.__t,{hdPost:()=>hdPost(),render:()=>render()});
if(window.__t){Object.assign(window.__t,{SG,sgPhase:n=>sgPhase(n),sgHP:()=>sgHP(),sgStart:n=>sgStart(n),sgResult:()=>sgResult(),sgSpawn:()=>sgSpawn(),siegeLive:()=>siegeLive(),inCombatZone:()=>inCombatZone()});Object.defineProperty(window.__t,'SG_FORCE',{set:v=>{SG_FORCE=v},get:()=>SG_FORCE})}
if(window.__t)Object.assign(window.__t,{recalc:f=>recalc(f)});
if(window.__t)Object.assign(window.__t,{AR,arOpen:()=>arOpen(),arSetup:s=>arSetup(s),arStep:d=>arStep(d),arMine:()=>arMine(),arBot:i=>arBot(i),arSt:()=>arSt(),arClose:()=>arClose(),ARP});
if(window.__t&&!Object.getOwnPropertyDescriptor(window.__t,'menuOpen'))Object.defineProperty(window.__t,'menuOpen',{get:()=>menuOpen});
if(window.__t)Object.assign(window.__t,{STORY,CUT,cutPlay:(c,k,d)=>cutPlay(c,k,d),cutSeen:(c,k)=>cutSeen(c,k),cutEnd:()=>cutEnd(),cutNext:()=>cutNext()});
if(window.__t){Object.assign(window.__t,{wxAt:n=>wxAt(n),seasonAt:n=>seasonAt(n),wxB:k=>wxB(k),wxEl:e=>wxEl(e),wxUpdate:d=>wxUpdate(d),petP:k=>petP(k),WX_FX,SEASONS});for(const[k,set]of[['WX_FORCE',v=>{WX_FORCE=v}],['SEASON_FORCE',v=>{SEASON_FORCE=v}]])Object.defineProperty(window.__t,k,{set});Object.defineProperty(window.__t,'weather',{get:()=>weather});Object.defineProperty(window.__t,'wxBoltT',{set:v=>{wxBoltT=v}})}
if(window.__t)Object.assign(window.__t,{updClock:d=>updateClock(d),updateInfo:()=>{infoK='';updateInfo()}});
if(window.__t)Object.assign(window.__t,{AF:k=>AF(k),enhAf2:i=>enhAf2(i),isMax:i=>isMax(i),afTxt:i=>afTxt(i),RKS,openRank:t=>openRank(t),boardEntry:()=>boardEntry(),sgShowNotice:()=>sgShowNotice(),sgNoticeOk:n=>sgNoticeOk(n),rLiWeek:()=>rLiWeek()});
if(window.__t)Object.assign(window.__t,{critFx:(s,d)=>critFx(s,d),skillFlare:(x,y,c,b)=>skillFlare(x,y,c,b),cutIn:(a,b,c,d,e)=>cutIn(a,b,c,d,e),ultFace:i=>ultFace(i),ultBody:i=>ultBody(i),SIGE,sgBeam:(...a)=>sgBeam(...a)});
if(window.__t)Object.assign(window.__t,{pops,pop:(x,y,t,c)=>pop(x,y,t,c),FX});
if(window.__t)Object.defineProperty(window.__t,'HITSTOP',{get:()=>HITSTOP,set:v=>{HITSTOP=v}});
if(window.__t&&!Object.getOwnPropertyDescriptor(window.__t,'time'))Object.defineProperty(window.__t,'time',{get:()=>time});
if(window.__t)Object.assign(window.__t,{AUTO,autoStart:()=>autoStart(),autoStop:w=>autoStop(w),autoDanger:(x,y)=>autoDanger(x,y),autoPath:(x,y)=>autoPath(x,y),floorOk:(c,f,h)=>floorOk(c,f,h),autoNextHard:()=>autoNextHard(),JUD,sgTele:(...a)=>sgTele(...a)});
if(window.__t)Object.assign(window.__t,{showDeath:()=>showDeath(),closeMenu:()=>closeMenu()});
if(window.__t)Object.assign(window.__t,{blocked:(x,y,a,b)=>blocked(x,y,a,b)});
if(window.__t)Object.defineProperty(window.__t,'talk',{get:()=>talk});
if(window.__t)Object.assign(window.__t,{autoGo:(x,y,f,i)=>autoGo(x,y,f,i)});
if(window.__t){Object.assign(window.__t,{chatSetTab:k=>chatSetTab(k),logLoot:h=>logLoot(h),gainExp:v=>gainExp(v),need:l=>need(l),MAX_LV,AFX,SESS,sessKick:()=>sessKick(),cloudSave:()=>cloudSave(),XM_SCR,fireShot:T=>fireShot(T),shots,updateHud:()=>updateHud()});Object.defineProperty(window.__t,'ONLINE',{get:()=>ONLINE})}
if(window.__t)Object.assign(window.__t,{renderMenu:()=>renderMenu()});
if(window.__t)Object.assign(window.__t,{bkMaybe:S=>bkMaybe(S),rBackup:()=>rBackup()});
if(window.__t)Object.assign(window.__t,{bkReset:()=>{bkLast=0}});
if(window.__t)Object.assign(window.__t,{bossStrat:()=>bossStrat(),autoUpdate:d=>autoUpdate(d)});
if(window.__t)Object.assign(window.__t,{autoCommit:g=>autoCommit(g),autoWatch:g=>autoWatch(g),autoTmpSkip:()=>autoTmpSkip()});
if(window.__t)Object.assign(window.__t,{wbSpawn:()=>wbSpawn(),wbPurge:()=>wbPurge()});
}
