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
