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

