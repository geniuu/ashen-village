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

