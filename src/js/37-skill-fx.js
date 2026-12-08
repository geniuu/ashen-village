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
