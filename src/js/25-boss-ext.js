/* ===== 魔王追加招式（v10.0）：四大魔王與部分魔王共用 =====
   bxCross 十字（或斜十字）光柱｜bxCage 包圍圈＋中心爆破（先站中間、再跑出去）｜bxSpiral 旋轉彈幕｜bxChase 追蹤落雷 */
function bxLine(x0,y0,an,n,step,delay,dmg,col,eff){for(let i=0;i<n;i++){const x=x0+Math.cos(an)*i*step,y=y0+Math.sin(an)*i*step;if(!DG.solidAt(x,y)&&inBossRoom(x,y))tele(x,y,24,delay+i*.035,dmg,eff||null,col)}}
function bxCross(s,diag,col,dmg,eff){const cx=pl.x,cy=pl.y;tele(cx,cy,28,.85,dmg,eff||null,col);for(const b of diag?[PI/4,3*PI/4]:[0,PI/2])for(const o of[0,PI])bxLine(cx+Math.cos(b+o)*30,cy+Math.sin(b+o)*30,b+o,7,30,.9,dmg,col,eff)}
function bxCage(s,col,dmg,eff){const cx=pl.x,cy=pl.y,n=10;for(let i=0;i<n;i++){const an=i/n*PI*2,x=cx+Math.cos(an)*92,y=cy+Math.sin(an)*64;if(!DG.solidAt(x,y))tele(x,y,34,1,dmg,eff||null,col)}
  setTimeout(()=>{if(s.hp>0&&boss===s&&scene==='dungeon')tele(cx,cy,52,.75,dmg,eff||null,col)},1000)}
function bxSpiral(s,col,dmg,n,arms){sfx('throw');for(let i=0;i<n;i++)setTimeout(()=>{if(s.hp<=0||boss!==s||scene!=='dungeon')return;for(let k=0;k<arms;k++)shoot(s,i*.33+k*PI*2/arms,{col,dmg,sp:160,h:34});if(i%3===0)sfx('throw')},i*95)}
function bxChase(s,col,dmg,n){for(let i=0;i<n;i++)setTimeout(()=>{if(s.hp<=0||boss!==s||scene!=='dungeon'||pl.hp<=0)return;tele(pl.x,pl.y,40,.8,dmg,null,col)},i*450)}
