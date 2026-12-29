/* 칸 인형 3세대: 인형 사진을 10개 층의 그물망으로 나눠 휘고 접으며 움직인다.
   .r-khan 요소의 클래스(cheer, think, wave …)가 곧 동작 이름. KHAN.setAmp(0~1)로 부리를 여닫는다. */
/* 칸·민이·아빠가 함께 쓰는 WebGL 화면 하나. 따로 만들면 사파리에서 그림이 서로 바뀌어 입혀진다 */
window.RIGGL=()=>{const R=window.RIGGL;if(!R.gl){const c=document.createElement('canvas'),o={alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true};R.gl=c.getContext('webgl2',o)||c.getContext('webgl',o);if(!R.gl)throw 0;R.cv=c;R.n=0;R.v2=!!(window.WebGL2RenderingContext&&R.gl instanceof WebGL2RenderingContext)}return R};
window.KHAN=(()=>{
const ATL={"w": 1024, "h": 1151, "l": {"tail": [261, 792, 550, 930, 323, 892], "footL": [175, 859, 385, 1045, 2, 892], "footR": [398, 859, 554, 1080, 665, 603], "wingL": [0, 376, 258, 945, 271, 2], "wingR": [436, 378, 701, 975, 2, 2], "body": [193, 376, 556, 892, 533, 2], "ruff": [163, 211, 519, 496, 2, 603], "jaw": [215, 199, 500, 311, 616, 892], "head": [202, 0, 501, 228, 362, 603], "beak": [298, 153, 401, 337, 216, 892], "lid": [222, 56, 463, 123, 2, 1082]}},W=701,VX=-380,VY=-270,VW=1460,VH=1390,PI=Math.PI;
const ACTS=['sleep','surprise','shiver','hug','shake','nod','point','peck','sad','spread','walk','dance','wave','think','cheer','look','fly','flap'];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},S=Math.sin,rnd=(a,b)=>a+Math.random()*(b-a);
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const SEAM=[[180,206],[222,208],[253,213],[273,211],[300,218],[350,222],[395,225],[417,223],[447,214],[480,208],[520,204]];
const seam=x=>{for(let i=1;i<SEAM.length;i++)if(x<=SEAM[i][0]){const a=SEAM[i-1],b=SEAM[i];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0])))}return 204};
let gl,cv,prog,U={},vbuf,sbuf,ibuf,ready=false,failed=false,mesh=[],nV=0,pos,tex;
const CELL={wingL:26,wingR:26,head:24,jaw:15,beak:24,ruff:30,body:38,tail:40,footL:40,footR:40,lid:18};
function build(){const st=[],ix=[];for(const k of Object.keys(ATL.l)){const [x0,y0,x1,y1,ax,ay]=ATL.l[k],c=CELL[k],nx=Math.max(1,Math.ceil((x1-x0)/c)),ny=Math.max(1,Math.ceil((y1-y0)/c)),b=nV,i0=ix.length;
for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,y=y0+(y1-y0)*j/ny;st.push(x,y,(ax+x-x0)/ATL.w,(ay+y-y0)/ATL.h);nV++}
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i,d=a+nx+1;ix.push(a,a+1,d,a+1,d+1,d)}mesh.push({k,b,n:nV-b,i0,ic:ix.length-i0})}
for(const k of['mouth','tongue']){const b=nV,i0=ix.length,N=12;for(let i=0;i<=N;i++)for(let j=0;j<2;j++){const x=k==='mouth'?mix(250,450,i/N):mix(296,406,i/N);st.push(x,j,0,0);nV++}
for(let i=0;i<N;i++){const a=b+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}mesh.push({k,b,n:nV-b,i0,ic:ix.length-i0})}
pos=new Float32Array(nV*2);mesh.st=new Float32Array(st);mesh.ix=new Uint16Array(ix);mesh.by=Object.fromEntries(mesh.map(m=>[m.k,m]))}
function init(img){const R=RIGGL(),g2=R.v2;cv=R.cv;gl=R.gl;
const sh=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(h);return h};
prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,`attribute vec2 p;attribute vec4 s;uniform vec4 v;varying vec2 u,o;void main(){u=s.zw;o=s.xy;gl_Position=vec4((p.x-v.x)/v.z*2.-1.,1.-(p.y-v.y)/v.w*2.,0.,1.);}`));
gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 u,o;uniform sampler2D t;uniform vec4 c;uniform float cut,lit;void main(){if(c.a>0.){float k=smoothstep(0.,.35,o.y);gl_FragColor=vec4(c.rgb*(.55+.45*k),1.);return;}vec4 q=texture2D(t,u);q*=1.-smoothstep(cut-1.5,cut+1.5,o.y);q.rgb*=lit;gl_FragColor=q;}`));
gl.linkProgram(prog);gl.useProgram(prog);for(const n of['v','c','cut','lit','t'])U[n]=gl.getUniformLocation(prog,n);
const ap=U.ap=gl.getAttribLocation(prog,'p'),as=U.as=gl.getAttribLocation(prog,'s');sbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sbuf);gl.bufferData(gl.ARRAY_BUFFER,mesh.st,gl.STATIC_DRAW);gl.enableVertexAttribArray(as);gl.vertexAttribPointer(as,4,gl.FLOAT,false,0,0);
vbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);gl.bufferData(gl.ARRAY_BUFFER,pos.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
ibuf=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.ix,gl.STATIC_DRAW);
tex=R.n++;gl.activeTexture(gl.TEXTURE0+tex);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
if(g2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);cv.addEventListener('webglcontextlost',()=>{ready=false;failed=true;document.documentElement.classList.remove('k3')})}

/* ---------- 자세: 값마다 용수철로 따라가서 동작 사이가 부드럽게 이어진다 ---------- */
const KEYS={x:[160,20],y:[420,34],rot:[90,14],sq:[260,20],lean:[60,11],hy:[70,13],hp:[110,15],hr:[80,12],hd:[90,14],al:[95,13],ar:[95,13],cl:[60,9],cr:[60,9],ll:[80,14],lr:[80,14],tl:[70,9],fl:[260,24],fr:[260,24],ra:[80,13],rb:[80,13],puff:[50,11]};
const NAMES=Object.keys(KEYS);
const rest=()=>({x:0,y:0,rot:0,sq:0,lean:0,hy:0,hp:0,hr:0,hd:0,al:0,ar:0,cl:0,cr:0,ll:1,lr:1,tl:0,fl:0,fr:0,ra:0,rb:0,puff:0,lid:0,jaw:-1,k:1,air:0});
/* al/ar: 날개를 바깥쪽으로 드는 각(라디안), 음수는 몸 앞으로 접기 · cl/cr: 끝으로 갈수록 휘는 정도 */
const beat=(t,p)=>(t%p)/p;
const POSE={
idle(t,g,s){g.lean=.012*S(t*.9);g.hr=.025*S(t*.9+.6);g.al=.03*S(t*1.5);g.ar=.03*S(t*1.5+.4);g.hy=s.look;g.hp=s.lookY;if(s.fid>0){const f=s.fid;if(s.fk===0){g.al=.32+.16*S(f*24);g.ar=.32+.16*S(f*24);g.puff=1;g.k=2}else if(s.fk===1){g.tl=.22*S(f*13);g.lean+=.02*S(f*13);g.k=2}else if(s.fk===2){g.hr=.24;g.hy=.5}else{g.y=-10*Math.abs(S(f*8));g.sq=-.03*Math.abs(S(f*8))}}},
talk(t,g,s){const a=s.amp;g.lean=.014*S(t*1.3)+.01*s.gs;g.hy=s.look*.5+.2*s.gs;g.hr=.05*S(t*2.1)+.05*s.gs;g.hp=-.15+a*.5;g.hd=a*5;g.sq=.012*a;g.tl=.05*S(t*3);
const o=.5+.5*S(t*4.3),q=.4+.6*s.env;switch(s.gk){case 0:g.al=(.3+.14*o)*q;g.ar=(.3+.14*o)*q;g.cl=g.cr=.5*q;break;case 1:g.ar=(1.15+.2*o)*q;g.cr=.55*q;g.al=.08;break;case 2:g.al=(1.15+.2*o)*q;g.cl=.55*q;g.ar=.08;break;case 3:g.lean+=.03;g.hp+=.2;g.al=g.ar=.16*q;break;case 4:g.ar=-.75*q;g.cr=-.75*q;g.lr=.86;g.al=.12;break;default:g.al=.62*q;g.ar=.62*q;g.cl=g.cr=.5*q;g.hr*=1.6}},
wave(t,g){g.ar=2.05+.3*S(t*10);g.cr=.25+.35*S(t*10-.9);g.hr=.13;g.hy=.25;g.lean=.03*S(t*5);g.al=.18;g.k=2.2;g.lid=t>.9&&t<1.7?1:0},
cheer(t,g){const p=.78,b=beat(t,p),up=b<.2?0:sm(0,1,1-Math.abs((b-.58)/.4));g.y=-105*up;g.sq=b<.2?-.09*S(b/.2*PI):b>.94?-.05:.04*up;const w=b<.2?1.35:2.35;g.al=w+.12*S(t*22);g.ar=w+.12*S(t*22+1);g.cl=g.cr=.2+.25*up;g.hp=-.45*up;g.hr=.09*S(t*4);g.fl=g.fr=14*up;g.ra=-.3*up;g.rb=.3*up;g.lid=up>.35?1:0;g.k=2.6;g.jaw=.25+.5*up;g.air=up},
flap(t,g){const f=t*9.2;g.al=1.25+.95*S(f);g.ar=1.25+.95*S(f);g.y=-40-22*S(f-1.2);g.cl=g.cr=.15-.75*Math.cos(f);g.lean=.02*S(t*2);g.hp=-.2+.1*S(f);g.fl=g.fr=-10;g.ra=.35+.12*S(t*5);g.rb=-.35+.12*S(t*5+1);g.tl=.08*S(f);g.k=5;g.air=1},
fly(t,g){const c=beat(t,3.4),gl=c>.66?1:0,f=t*7.6;g.al=gl?1.55:1.35+.8*S(f);g.ar=gl?1.55:1.35+.8*S(f);g.cl=g.cr=gl?-.12:.1-.6*Math.cos(f);g.rot=.13;g.y=-30-18*S(f-1.2)*(1-gl)-10*S(t*1.7);g.hp=-.15;g.hy=.45;g.hr=-.08;g.ra=.5;g.rb=.15;g.tl=.1;g.k=4;g.air=1},
think(t,g){g.ar=-1.18;g.cr=-1.05;g.lr=.8;g.al=.06;g.hr=.2+.03*S(t*2);g.hy=-.5+.1*S(t*1.1);g.hp=-.55;g.lean=-.02;g.puff=.2},
nod(t,g){g.hp=.55+.75*S(t*8.5);g.hd=8+10*S(t*8.5);g.al=g.ar=.12;g.k=2;g.lid=0},
shake(t,g){g.hy=.95*S(t*9);g.hr=.05*S(t*9);g.al=.42;g.ar=.42;g.cl=g.cr=.6;g.k=2.2},
hug(t,g){g.al=-.98+.03*S(t*2.4);g.ar=-.98+.03*S(t*2.4);g.cl=g.cr=-.95;g.ll=g.lr=.86;g.lean=.035*S(t*1.9);g.hr=.13*S(t*1.9);g.hp=.35;g.hd=8;g.lid=beat(t,3)>.25?1:0;g.puff=.5},
shiver(t,g){POSE.hug(t,g);g.x=5*S(t*46);g.lean=.012*S(t*41);g.lid=beat(t,1.9)<.3?1:0;g.hd=16;g.hp=.2;g.hr=.03*S(t*43);g.k=5},
surprise(t,g){const e=Math.exp(-t*3.2);g.y=-70*e*Math.abs(S(t*7));g.al=g.ar=.95+.1*S(t*18)*e;g.cl=g.cr=.75;g.hp=-.5;g.hd=-10;g.jaw=.75;g.sq=.05*e;g.k=2.5;g.lean=-.015},
point(t,g){g.ar=1.42+.07*S(t*6);g.cr=-.12;g.al=-.3;g.cl=-.5;g.hy=.75;g.lean=.045;g.hr=.05;g.k=1.5},
peck(t,g){const b=beat(t,1.25),d=b<.5?Math.abs(S(b*2*PI*2)):0;g.lean=.05;g.hd=34*d+10;g.hp=1.15*d+.35;g.jaw=d>.5?.5:b>.5?.18+.18*S(t*22):.05;g.al=g.ar=.22;g.sq=-.03*d;g.k=3;g.tl=.1*d},
sad(t,g){g.hp=.95;g.hd=26+3*S(t*1.6);g.hr=-.1+.03*S(t*1.1);g.al=g.ar=-.1;g.cl=g.cr=-.18;g.sq=-.02;g.lid=.5;g.lean=.01*S(t)},
spread(t,g){g.al=1.42+.06*S(t*2.6);g.ar=1.42+.06*S(t*2.6);g.cl=g.cr=.22;g.hr=.1*S(t*1.7);g.hp=-.25;g.sq=.02;g.puff=.6;g.lid=beat(t,2.8)<.22?1:0;g.jaw=.22},
walk(t,g){const f=t*5.6;g.al=1.2+.12*S(f);g.ar=1.2-.12*S(f);g.cl=g.cr=.2;g.fl=38*Math.max(0,S(f));g.fr=38*Math.max(0,-S(f));g.lean=.05*S(f);g.x=12*S(f);g.y=-8*Math.abs(S(f));g.hr=-.06*S(f);g.ra=-.25*Math.max(0,S(f));g.rb=.25*Math.max(0,-S(f));g.tl=.12*S(f);g.k=3},
dance(t,g){const f=t*6.4,sd=S(f/2)>0?1:-1;g.lean=.07*S(f/2);g.x=20*S(f/2);g.y=-14*Math.abs(S(f/2+.4));g.sq=.03*Math.cos(f);g.al=sd>0?2.0:.35;g.ar=sd>0?.35:2.0;g.cl=g.cr=.45;g.hr=-.16*S(f/2);g.hy=.4*S(f/2);g.fl=22*Math.max(0,S(f/2));g.fr=22*Math.max(0,-S(f/2));g.tl=.18*S(f);g.lid=beat(t,2.6)<.5?1:0;g.jaw=.2;g.k=2.2},
look(t,g){const b=beat(t,3.2);g.hy=b<.45?-.95:.95;g.hp=-.15;g.hr=b<.45?-.07:.07;g.al=g.ar=.05;g.lean=b<.45?-.015:.015},
sleep(t,g){g.lid=1;g.hp=.5;g.hd=12+4*S(t*1.5);g.al=g.ar=.05;g.sq=.012*S(t*1.5);g.puff=.3*S(t*1.5)}
};
const NOD=1;
function mk(el){return{el,t0:0,act:'idle',at:0,p:Object.fromEntries(NAMES.map(k=>[k,k==='ll'||k==='lr'?1:0])),v:Object.fromEntries(NAMES.map(k=>[k,0])),jaw:0,lid:0,look:0,lookY:0,ln:rnd(.8,2),bl:rnd(1,3),bt:-1,fid:0,fk:0,fn:rnd(5,9),amp:0,env:0,gk:0,gn:0,gs:0,sil:1,rs:0,rv:0,air:0,ph:rnd(0,9)}}
let AMP=0;
function step(s,act,talk,dt,t){if(act!==s.act){s.act=act;s.at=t}
const g=rest(),k=t-s.at;s.ln-=dt;if(s.ln<0){const z=Math.abs(s.look)>.1;s.look=z?0:rnd(-.7,.7);s.lookY=z?0:rnd(-.3,.25);s.ln=z?rnd(1.6,4):rnd(.8,1.8)}
if(s.fid>0){s.fid-=dt}else{s.fn-=dt;if(s.fn<0&&act==='idle'&&!talk){s.fk=Math.random()*4|0;s.fid=s.fk===2?1.5:.8;s.fn=rnd(6,11)}}
const a=talk?AMP:0;s.amp=a;s.env+=(Math.min(1,a*2.2)-s.env)*Math.min(1,dt*(a*2.2>s.env?9:2.2));s.gn-=dt;if(a<.06)s.sil+=dt;else{if((s.sil>.22&&s.gn<1.1)||s.gn<0){let n;do n=Math.random()*6|0;while(n===s.gk);s.gk=n;s.gs=Math.random()<.5?-1:1;s.gn=rnd(1.6,2.8)}s.sil=0}
if(act==='idle')(talk?POSE.talk:POSE.idle)(talk?t:t+s.ph,g,s);else{POSE[act](k,g,s);if(talk){g.hp+=a*.3;g.hd+=a*4}}
if(calm){for(const n of['x','y','rot','sq','lean','fl','fr'])g[n]*=.15}
/* 글자 옆에서는 날개를 옆으로 뻗지 않고 접어서 든다 */
if(s.tight)for(const [A,C,L] of[['al','cl','ll'],['ar','cr','lr']]){const q=sm(.3,.8,g[A])*(1-sm(2,2.5,g[A])*.4);g[L]*=1-.36*q;g[C]+=1.15*q}
/* 날개 끝은 어깨보다 늦게 따라온다 */
g.cl-=clamp(s.v.al*.055,-.9,.9);g.cr-=clamp(s.v.ar*.055,-.9,.9);g.tl+=clamp(s.v.lean*1.2,-.2,.2);
const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(const q of NAMES){const [K,C]=KEYS[q],ks=K*g.k,c=C*Math.sqrt(g.k);let p=s.p[q],v=s.v[q];for(let i=0;i<n;i++){v+=(ks*(g[q]-p)-c*v)*h;p+=v*h}s.p[q]=p;s.v[q]=v}
s.air+=((g.air||0)-s.air)*Math.min(1,dt*10);
/* 목깃은 고개를 따라 출렁인다 */
{const tg=-s.v.hr*.5-s.v.x*.004-s.v.lean*2;for(let i=0;i<n;i++){s.rv+=(130*(tg-s.rs)-9*s.rv)*h;s.rs+=s.rv*h}}
const jt=talk?Math.max(a,g.jaw>0&&act!=='cheer'?0:0):Math.max(0,g.jaw);s.jaw+=(jt-s.jaw)*Math.min(1,dt*(jt>s.jaw?30:17));
s.bl-=dt;if(s.bl<0){s.bt=0;s.bl=Math.random()<.22?.34:rnd(1.8,4.6)}let b=0;if(s.bt>=0){s.bt+=dt;b=s.bt<.06?s.bt/.06:s.bt<.1?1:1-(s.bt-.1)/.11;if(s.bt>.21){s.bt=-1;b=0}}
const lt=g.lid;s.lid+=(lt-s.lid)*Math.min(1,dt*20);s.blink=Math.max(b,s.lid)}

/* ---------- 그물망 변형 ---------- */
const o=[0,0];
function draw(s,w,h){const p=s.p,st=mesh.st,GY=1035,br=S((s.ph+performance.now()/1000)*1.9);const cr=Math.cos(p.rot),srr=S(p.rot),sy=1+p.sq,sx=1-p.sq*.7,gr=.5+.5*br;
const root=(x,y)=>{x+=p.lean*(GY-y);const dx=x-350,dy=y-600;o[0]=350+dx*cr-dy*srr+p.x;o[1]=600+dx*srr+dy*cr+p.y};
const bodyD=(x,y)=>{const u=clamp((GY-y)/620);const e=Math.exp(-(((y-720)/190)**2));x=370+(x-370)*(sx*(1+(.012*br+.03*p.puff)*e));y=GY-(GY-y)*sy-(2.5*br+3*p.puff)*u;root(x,y)};
const chr=Math.cos(p.hr),shr=S(p.hr);
const headD=(x,y)=>{const nx=clamp((x-351)/150,-1,1),ny=clamp((y-155)/155,-1,1),f=(1-nx*nx);x+=p.hy*30*f*(1-.35*ny*ny);y+=p.hp*20*f*(1-ny*ny*.6);const dx=x-350,dy=y-285;x=350+dx*chr-dy*shr;y=285+dx*shr+dy*chr+p.hd;bodyD(x,y)};
const jawY=(x,y)=>{const q=(x-350)/108,w0=q*q<1?Math.pow(1-q*q,.75):0,t=clamp((y-seam(x))/90,0,1);return y+s.jaw*46*w0*(1-.45*t)};
const wing=(L,x,y)=>{const sg=L?1:-1,Sx=L?182:514,Sy=425,Tx=L?52:636,Ty=930,A=L?p.al:p.ar,B=L?p.cl:p.cr,K=L?p.ll:p.lr;const lx=Tx-Sx,ly=Ty-Sy,len=Math.hypot(lx,ly),ux=lx/len,uy=ly/len,rx=x-Sx,ry=y-Sy;const u=(rx*ux+ry*uy),n=-rx*uy+ry*ux,q=u/len,base=Math.atan2(uy,ux);
let cx=0,cy=0;const c=clamp(q),N=6;for(let i=0;i<N;i++){const f=base+sg*(A+B*c*(i+.5)/N);cx+=Math.cos(f)*len*K*c/N;cy+=S(f)*len*K*c/N}
const f=base+sg*(A+B*c),e=u<0?u:u>len?u-len:0,cf=Math.cos(f),sf=S(f);bodyD(Sx,Sy);const bx=o[0],by=o[1],R=cr,Q=srr;let X=cx+cf*e-sf*n,Y=cy+sf*e+cf*n;o[0]=bx+X*R-Y*Q;o[1]=by+X*Q+Y*R};
const foot=(L,x,y)=>{const px=L?291:456,py=888,r=L?p.ra:p.rb,c=Math.cos(r),q=S(r),dx=x-px,dy=y-py;x=px+dx*c-dy*q;y=py+dx*q+dy*c-(L?p.fl:p.fr);const u=clamp((960-y)/80);x+=p.lean*(GY-y)*u*0;root(x,y)};
const F={body:bodyD,head:headD,lid:headD,
jaw:(x,y)=>headD(x,jawY(x,y)),
beak:(x,y)=>{const t=(y-157)/176;x+=p.hy*15*(.4+t);y=157+(y-157)*(1-.07*s.jaw)+p.hp*12*t-s.jaw*7;headD(x,y)},
ruff:(x,y)=>{const u=clamp((y-205)/270);headD(x,y);const hx=o[0],hy=o[1];bodyD(x+s.rs*60*u*u,y);const w1=1-sm(.02,.62,u);o[0]=mix(o[0],hx,w1);o[1]=mix(o[1],hy,w1)},
wingL:(x,y)=>wing(1,x,y),wingR:(x,y)=>wing(0,x,y),footL:(x,y)=>foot(1,x,y),footR:(x,y)=>foot(0,x,y),
tail:(x,y)=>{const c=Math.cos(p.tl),q=S(p.tl),dx=x-405,dy=y-840;bodyD(405+dx*c-dy*q,840+dx*q+dy*c)},
mouth:(x,j)=>{const y=seam(x);headD(x,j?jawY(x,y)+7:y-5)},tongue:(x,j)=>{const q=(x-351)/55,y=seam(x);headD(x,j?jawY(x,y)+7:jawY(x,y)-s.jaw*20*Math.sqrt(Math.max(0,1-q*q)))}};
for(const m of mesh){const f=F[m.k];for(let i=m.b,e=m.b+m.n;i<e;i++){f(st[i*4],st[i*4+1]);pos[i*2]=o[0];pos[i*2+1]=o[1]}}
if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(prog);gl.uniform1i(U.t,tex);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf);gl.bindBuffer(gl.ARRAY_BUFFER,sbuf);gl.vertexAttribPointer(U.as,4,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);gl.vertexAttribPointer(U.ap,2,gl.FLOAT,false,0,0);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos);gl.uniform4f(U.v,VX,VY,VW,VH);
const d=(k,cut=9999,lit=1,c)=>{const m=mesh.by[k];gl.uniform1f(U.cut,cut);gl.uniform1f(U.lit,lit);c?gl.uniform4f(U.c,c[0],c[1],c[2],1):gl.uniform4f(U.c,0,0,0,0);gl.drawElements(gl.TRIANGLES,m.ic,gl.UNSIGNED_SHORT,m.i0*2)};
const fl=p.al<-.12,fr=p.ar<-.12;d('tail',9999,.92);if(!fl)d('wingL');if(!fr)d('wingR');d('footL');d('footR');d('body');if(fr)d('wingR',9999,1.12);if(fl)d('wingL',9999,1.12);d('ruff');
if(s.jaw>.02){d('mouth',9999,1,[.42,.07,.09]);if(s.jaw>.12)d('tongue',9999,1,[.93,.42,.42])}d('jaw');d('head');if(s.blink>.02)d('lid',56+s.blink*68);d('beak')}

const MAP=new WeakMap();let last=0;
const actOf=el=>{const c=el.classList;for(const a of ACTS)if(c.contains(a))return a;return'idle'};
function frame(ms){requestAnimationFrame(frame);if(!ready)return;const t=ms/1000,dt=Math.min(.05,Math.max(.001,t-last));last=t;const dpr=Math.min(2.5,window.devicePixelRatio||1);
document.querySelectorAll('.r-khan').forEach(el=>{const c=el.querySelector('canvas');if(!c)return;const H=el.clientHeight;if(!H||!el.offsetParent)return;const sc=el.closest('.actor.off');if(sc)return;let s=MAP.get(el);if(!s){s=mk(el);s.tight=!!el.closest('.guide,.pop,.cert,.sv,.mini-stage');MAP.set(el,s)}
const u=H/1080*dpr,w=Math.round(VW*u),h=Math.round(VH*u);if(w<8)return;step(s,actOf(el),el.classList.contains('talking'),dt,t);draw(s,w,h);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d');g.clearRect(0,0,w,h);
if(!el.closest('.a-drift,.a-soar,.a-rise,.flyer,.a-lie')){const up=clamp(-s.p.y/160),r=1-.45*up,X=(365+s.p.x-VX)*u,Y=(1022-VY)*u;g.save();g.translate(X,Y);g.scale(1,.13);const q=g.createRadialGradient(0,0,0,0,0,215*u*r);q.addColorStop(0,`rgba(20,30,30,${.34*(1-.6*up)})`);q.addColorStop(1,'rgba(20,30,30,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,215*u*r,0,7);g.fill();g.restore()}
g.drawImage(cv,0,cv.height-h,w,h,0,0,w,h)})}
if(ATL&&typeof document!=='undefined'){const img=new Image();img.onload=()=>{try{build();init(img);ready=true;document.documentElement.classList.add('k3')}catch(e){failed=true;console.warn('khan3',e)}};img.src='assets/rig/khan3.webp';requestAnimationFrame(frame)}
return{ACTS,setAmp:v=>{AMP=v},get ready(){return ready},
/* 점검용: 동작을 t초까지 계산해 그린 그림을 돌려준다 */
snap(act,t,H=360,talk=0,tight=0){const s=mk(null);s.tight=tight;s.ph=0;const a=talk;for(let i=0;i<t*60;i++){AMP=a?a*(.5+.5*S(i*.35)):0;step(s,act,!!a,1/60,i/60)}const u=H/1080,c=document.createElement('canvas');c.width=VW*u;c.height=VH*u;draw(s,c.width|0,c.height|0);c.getContext('2d').drawImage(cv,0,cv.height-c.height,c.width,c.height,0,0,c.width,c.height);return c}}})();
