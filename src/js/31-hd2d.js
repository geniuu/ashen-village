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
