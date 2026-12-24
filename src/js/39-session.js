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
