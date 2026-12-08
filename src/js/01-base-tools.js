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

