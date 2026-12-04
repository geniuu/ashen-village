/* ===== 自動測試用掛鉤：網址加上 ?autotest 才會把內部狀態掛到 window.__t（給 tools/test.py 用，正常遊玩不會啟用） ===== */
if(/[?&]autotest\b/.test(location.search))window.__t={pl,F,RX,ITEMS,BOSSMAT,MENUS,STA,SET,CNPCS,allies,slimes,cleared,cleared2,cleared3,cleared4,ALLY_LV,
  syncParty,openMenu,closeMenu,openRank,openLi,enterDungeon,exitDungeon,killSlime,respawnAtDoor,showDeath,hideDeath,outfitC,cv,
  get boss(){return boss},get scene(){return scene},get DG(){return DG},get WBE(){return WBE},get WBS(){return WBS},get MOD(){return MOD},
  get TRD(){return TRD},get camX(){return camX},get camY(){return camY},get VW(){return VW},get VH(){return VH},OPS,NPCS,PST:()=>PST(),petOnKill:s=>petOnKill(s),petHatch:c=>petHatch(c),petIconX:t=>petIcon(t,5),rPet:()=>rPet(),mailUnread:()=>mailUnread(),mailList:()=>mailList(),openTalk:n=>openTalk(n),talkLine:()=>talk&&talk.lines.join(''),closeTalk:()=>{talk=null;dlg.hidden=true}};
