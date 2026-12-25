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
