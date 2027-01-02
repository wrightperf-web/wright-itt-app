// Battle renderer: WebGL2, no libraries. Posed mesh characters, camera, particles, slashes, full-screen scenes and post effects.
// World units: a hero is about 1 unit tall. x runs right, z is depth up the floor, h is height off the floor.
const Stage=(()=>{
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a)
const ease={lin:t=>t,in:t=>t*t*t,out:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,outQ:t=>1-(1-t)**5,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,inQ:t=>t**4,inS:t=>t*t,ioS:t=>t*t*(3-2*t),sinIn:t=>1-Math.cos(t*Math.PI/2),sin:t=>Math.sin(t*Math.PI)}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)

/* ---------- rigs: bone anchors as fractions of each sprite ---------- */
// hip, neck, top, arm [shoulder, hand, tip], cape [root, mid, tip], hair [root, mid, tip], off (rear arm or shield), feet
const rigs={
// Kael: k3-stance.webp, one drawing with the sword in its sheath. Only used until his sheets are loaded.
u0:{hip:[.58,.48],neck:[.61,.18],top:[.63,.02],arm:[[.48,.24],[.45,.37],[.63,.42]],cape:[[.42,.23],[.24,.39],[.09,.59]],hair:[[.52,.08],[.46,.11],[.43,.14]],feet:[[.23,.97],[.85,.97]],zone:[['hip',.8,.35,.69,.47,.05]]},
u1:{hip:[.5,.5],neck:[.54,.2],top:[.55,.02],arm:[[.58,.27],[.73,.38],[.92,.05]],cape:[[.4,.24],[.28,.45],[.08,.72]],hair:[[.45,.15],[.3,.27],[.18,.44]],feet:[[.22,.97],[.72,.97]]},
u2:{hip:[.46,.46],neck:[.47,.2],top:[.43,.05],arm:[[.58,.28],[.88,.28],[.96,.24]],bow:[[.72,.03],[.87,.28],[.73,.58]],cape:[[.28,.25],[.18,.5],[.07,.74]],feet:[[.1,.97],[.75,.97]]},
u3:{hip:[.5,.45],neck:[.5,.27],top:[.45,.05],arm:[[.58,.33],[.77,.31],[1,.24]],off:[[.42,.35],[.1,.5]],cape:[[.33,.55],[.18,.72],[.05,.85]],hair:[[.33,.12],[.24,.18],[.14,.25]],feet:[[.18,.97],[.65,.97]]},
u4:{hip:[.6,.47],neck:[.62,.2],top:[.63,.03],arm:[[.38,.2],[.25,.47],[.46,.6]],off:[[.7,.25],[.88,.42]],cape:[[.3,.18],[.1,.5],[.05,.8]],feet:[[.17,.97],[.82,.97]]},
u5:{hip:[.53,.43],neck:[.53,.22],top:[.52,.03],arm:[[.6,.27],[.9,.27],[.93,.15]],cape:[[.38,.25],[.22,.42],[.07,.62]],hair:[[.42,.14],[.3,.2],[.18,.29]],feet:[[.1,.97],[.78,.97]]},
a1:{hip:[.66,.56],neck:[.6,.38],top:[.57,.29],arm:[[.66,.38],[.86,.26],[.87,.04]],cape:[[.55,.42],[.3,.6],[.08,.68]],hair:[[.48,.4],[.3,.43],[.1,.5]],feet:[[.25,.97],[.92,.97]]},
a2:{w:1,hip:[.44,.64],neck:[.46,.34],top:[.42,.18],arm:[[.55,.4],[.86,.38],[.98,.36]],bow:[[.72,.02],[.86,.38],[.75,.78]],cape:[[.3,.42],[.18,.58],[.06,.72]],feet:[[.18,.96],[.7,.96],[.42,.96]]},
a3:{hip:[.38,.49],neck:[.43,.28],top:[.38,.05],arm:[[.5,.31],[.75,.25],[.97,.24]],off:[[.35,.33],[.06,.4]],cape:[[.28,.58],[.15,.68],[.05,.78]],hair:[[.35,.12],[.25,.17],[.16,.24]],feet:[[.06,.96],[.65,.96]]},
a4:{hip:[.62,.48],neck:[.7,.22],top:[.73,.05],arm:[[.58,.17],[.3,.4],[.25,.6]],off:[[.8,.28],[.92,.4]],cape:[[.5,.15],[.25,.2],[.07,.6]],feet:[[.12,.96],[.75,.96]]},
a5:{hip:[.4,.55],neck:[.46,.32],top:[.47,.07],arm:[[.52,.36],[.7,.34],[.7,.33]],cape:[[.32,.4],[.15,.55],[.05,.75]],hair:[[.38,.2],[.25,.15],[.12,.25]],feet:[[.3,.92],[.95,.5]]},
u6:{hip:[.68,.45],neck:[.3,.38],top:[.03,.5],arm:[[.42,.5],[.38,.8],[.35,.95]],jaw:[[.18,.5],[.1,.63]],cape:[[.8,.34],[.95,.45],[.85,.2]],feet:[[.08,.92],[.55,.88],[.86,.94]]},
u7:{w:1,hip:[.56,.5],neck:[.44,.25],top:[.34,.06],arm:[[.47,.33],[.4,.55],[.02,.72]],cape:[[.64,.25],[.8,.42],[.95,.68]],feet:[[.33,.96],[.84,.97]]},
u8:{w:1,hip:[.6,.48],neck:[.53,.25],top:[.5,.06],arm:[[.58,.3],[.5,.56],[.02,.88]],cape:[[.76,.32],[.88,.55],[.94,.85]],feet:[[.38,.96],[.88,.97]]},
u9:{hip:[.55,.68],neck:[.3,.38],top:[.08,.22],arm:[[.3,.6],[.27,.8],[.25,.95]],cape:[[.42,.48],[.6,.15],[.95,.5]],hair:[[.75,.76],[.85,.86],[.92,.93]],feet:[[.08,.96],[.4,.96],[.57,.97]]}}
// Run bodies: the idle drawing without its legs. The legs are separate jointed pieces, see drawLegs.
for(let i=1;i<6;i++)rigs['r'+i]={...rigs['u'+i],feet:[]}
const legs={2:{size:[245,150],hip:[-0.0286,0.481],thigh:[139,150,31,31,0],shin:[102,109,34,-4,143],tl:116.9316,ta:0.7188,sl:106},4:{size:[244,141],hip:[0.1048,0.4714],thigh:[129,141,33,33,0],shin:[111,121,42,7,133],tl:97.2008,ta:0.6394,sl:110},5:{size:[238,157],hip:[0.0321,0.4905],thigh:[139,157,34,34,0],shin:[95,114,29,-2,143],tl:115.2562,ta:0.6747,sl:111},1:{size:[172,127],hip:[0.006,0.4381],thigh:[101,127,21,21,0],shin:[67,118,20,20,105],tl:104.8618,ta:0.6092,sl:92},3:{size:[138,120],hip:[0.0095,0.4381],thigh:[71,119,19,19,0],shin:[63,120,18,18,75],tl:88.7694,ta:0.3931,sl:96}}
// Weapons are stiff. w:1 = own layer in front of the body (drawn with its hand), w:2 = own layer behind the fist.
// zone = parts painted into the body that must move as one piece: [bone, ax, ay, bx, by, radius]
for(const n of ['u7','u2','r2'])rigs[n].w=1
// swords turn at the wrist, fist included
for(const [n,x,y] of [['u7',.403,.529]])rigs[n].arm=[rigs[n].arm[0],[x,y],rigs[n].arm[2]]
for(const n of ['u1','r1','a1','u3','r3','a3'])rigs[n].w=1
for(const n of ['u4','r4'])rigs[n].zone=[['wp',.25,.46,.47,.61,.14]]
rigs.a4.zone=[['wp',.33,.37,.25,.58,.13]]
for(const n of ['u2','r2'])rigs[n].zone=[['wp',.73,.03,.87,.15,.06],['wp',.87,.15,.91,.3,.07],['wp',.91,.3,.73,.57,.06]]
rigs.a2.zone=[['wp',.72,.02,.86,.2,.06],['wp',.86,.2,.87,.5,.07],['wp',.87,.5,.75,.77,.06]]
for(const n of ['u5','r5'])rigs[n].zone=[['arm',.84,.27,.95,.14,.07]]
rigs.a5.zone=[['off',.24,.48,.24,.28,.06]];rigs.u8.zone=[['wp',.47,.55,.56,.5,.05]]
// Bags, scabbard and tabard hang off the belt instead of blowing about with the cape.
for(const k of ['u','r'])for(const [i,...z] of [[2,['hip',.27,.46,.36,.56,.07]],[4,['hip',.61,.46,.62,.66,.065]],[5,['hip',.33,.45,.38,.62,.1]]])rigs[k+i].zone=[...(rigs[k+i].zone||[]),...z]
// The attack drawings are not all at the same scale as the idle ones. These factors keep each face the same size.
const artScale={a1:1.42,a2:1,a3:1,a4:.98,a5:.83}
const art=u=>(u.run||u.air>0)&&tex['r'+u.kind]&&tex['g'+u.kind]&&u.img=='u'+u.kind?'r'+u.kind:u.img
const size=u=>u.s*(artScale[u.img]||1)*(u.foe?1:depth(u.z))
const zero=()=>({sw:0,hx:0,hy:0,sp:0,hd:0,arm:0,wp:0,off:0,cp:0,jaw:0,rot:0,sx:1,sy:1,lean:0,tk:0})

const GX=22,GY=26
function bones(r){ // [name, ax, ay, bx, by, reach]
const b=[['hip',r.hip[0]-.06,r.hip[1]+.06,r.hip[0]+.06,r.hip[1]+.06,1],['spine',r.hip[0],r.hip[1]-.06,r.neck[0],r.neck[1]+.05,1.3],['head',r.neck[0],r.neck[1]-.04,r.top[0],r.top[1],1.3]]
r.feet.forEach((f,i)=>b.push(['f'+i,f[0],f[1]-.13,f[0],f[1],1.05]))
if(r.arm){b.push(['arm',...r.arm[0],...r.arm[1],.8]);b.push(['wp',...r.arm[1],...r.arm[2],1])}
if(r.bow){b.push(['wp',...r.bow[0],...r.bow[1],1]);b.push(['wp',...r.bow[1],...r.bow[2],1])}
if(r.off)b.push(['off',...r.off[0],...r.off[1],.9]);if(r.jaw)b.push(['jaw',...r.jaw[0],...r.jaw[1],.8])
if(r.cape){b.push(['c1',...r.cape[0],...r.cape[1],1]);b.push(['c2',...r.cape[1],...r.cape[2],1])}
if(r.hair){b.push(['h1',...r.hair[0],...r.hair[1],.8]);b.push(['h2',...r.hair[1],...r.hair[2],.8])}
return b}
const meshes={}
function buildMesh(name,w,h){ // distance-weighted skinning, up to every bone per vertex
const r=rigs[name],ar=w/h,bs=bones(r),names=[...new Set(bs.map(b=>b[0]))],uv=new Float32Array((GX+1)*(GY+1)*2),wt=[],idx=[]
for(let j=0;j<=GY;j++)for(let i=0;i<=GX;i++){
const u=i/GX,v=j/GY,k=j*(GX+1)+i;uv[k*2]=u;uv[k*2+1]=v;const acc={};let sum=0
for(const [n,ax,ay,bx,by,rr] of bs){const px=(u-ax)*ar,py=v-ay,dx=(bx-ax)*ar,dy=by-ay,t=clamp((px*dx+py*dy)/(dx*dx+dy*dy+1e-6)),d=Math.hypot(px-dx*t,py-dy*t)/rr;const q=1/((d+.025)**3.6);if(!(acc[n]>q)){sum+=q-(acc[n]||0);acc[n]=q}}
let solo='';for(const [n,ax,ay,bx,by,rr] of r.zone||[]){const px=(u-ax)*ar,py=v-ay,dx=(bx-ax)*ar,dy=by-ay,t=clamp((px*dx+py*dy)/(dx*dx+dy*dy+1e-6));if(names.includes(n)&&Math.hypot(px-dx*t,py-dy*t)<rr)solo=n}
wt.push(names.map(n=>solo?+(n==solo):(acc[n]||0)/sum))
if(i<GX&&j<GY)idx.push(k,k+1,k+GX+1,k+1,k+GX+2,k+GX+1)}
return meshes[name]={name,r,ar,names,uv,wt,idx:new Uint16Array(idx),n:wt.length}}
// Writes posed local positions, in units, feet at y=0. Facing right; callers mirror.
const M=()=>[1,0,0,1,0,0],mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]
const about=(m,x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return mul(m,[c,s,-s,c,x-c*x+s*y,y-s*x-c*y])}
function poseMesh(m,p,wave,out){
const r=m.r,ar=m.ar,P=q=>[(q[0]-.5)*ar,1-q[1]]
// angles are written for right-facing art: positive leans forward. Left-facing art flips the sign.
const d=r.arm&&(m.name>'u5'&&m.name<'v')?1:-1,B={root:M()},hip=P(r.hip),neck=P(r.neck)
B.hip=[1,0,0,1,-d*p.hx,p.hy];r.feet.forEach((f,i)=>{const q=p.ft?.[i],[x,y]=P(f);B['f'+i]=q?mul([1,0,0,1,q[0],q[1]],about(M(),x,y,q[2])):M()})
B.spine=about(B.hip,...hip,d*p.sp);B.head=about(B.spine,...neck,d*p.hd)
if(r.arm){B.arm=about(B.spine,...P(r.arm[0]),d*p.arm);B.wp=about(B.arm,...P(r.arm[1]),d*p.wp)}
if(r.off)B.off=about(B.spine,...P(r.off[0]),d*p.off)
if(r.jaw)B.jaw=about(B.head,...P(r.jaw[0]),d*p.jaw)
if(r.cape){B.c1=about(B.spine,...P(r.cape[0]),d*p.cp+wave[0]);B.c2=about(B.c1,...P(r.cape[1]),d*p.cp*.6+wave[1])}
if(r.hair){const root=r===rigs.u9?B.hip:B.head;B.h1=about(root,...P(r.hair[0]),wave[0]*.9);B.h2=about(B.h1,...P(r.hair[1]),wave[1]*1.1)}
const L=m.names.map(n=>B[n]),c=Math.cos(d*p.rot),s=Math.sin(d*p.rot),fin=(X,Y)=>{X=X*p.sx-d*p.lean*Y;Y*=p.sy;const cy=Y-.45;return [X*c-cy*s,X*s+cy*c+.45]}
if(r.arm){const wm=about(B.wp,...P(r.arm[1]),d*p.sw),at=q=>{const [x,y]=P(q);return fin(wm[0]*x+wm[2]*y+wm[4],wm[1]*x+wm[3]*y+wm[5])};
const g0=P(r.arm[1]),G=at(r.arm[1]),an=Math.atan2(wm[1],wm[0])+d*p.rot,z=Math.sqrt(Math.abs(p.sx*p.sy)),ca=Math.cos(an)*z,sa=Math.sin(an)*z,stiff=q=>{const [x,y]=P(q),X=x-g0[0],Y=y-g0[1];return [G[0]+X*ca-Y*sa,G[1]+X*sa+Y*ca]}
m.grip=G;m.tip=stiff(r.arm[2]);if(r.w)m.quad=[[0,0],[1,0],[1,1],[0,1]].map(stiff)}
if(!out)return
const jt=(b,q)=>{const t=B[b],[x,y]=P(q);return fin(t[0]*x+t[2]*y+t[4],t[1]*x+t[3]*y+t[5])},J={spine:[jt('spine',r.hip),jt('spine',r.neck)],head:[jt('spine',r.neck),jt('head',r.top)]};J.hip=[J.spine[0],[J.spine[0][0],J.spine[0][1]+.1]]
if(r.arm){J.arm=[jt('spine',r.arm[0]),m.grip];J.wp=[m.grip,m.tip]}if(r.off)J.off=[jt('spine',r.off[0]),jt('off',r.off[1])]
if(r.cape){J.c1=[jt('spine',r.cape[0]),jt('c1',r.cape[1])];J.c2=[J.c1[1],jt('c2',r.cape[2])]}if(r.hair){J.h1=[jt('head',r.hair[0]),jt('h1',r.hair[1])];J.h2=[J.h1[1],jt('h2',r.hair[2])]}
r.feet.forEach((f,i)=>J['f'+i]=[jt('f'+i,[f[0],f[1]-.13]),jt('f'+i,f)]);m.J=J
for(let k=0;k<m.n;k++){const x=(m.uv[k*2]-.5)*ar,y=1-m.uv[k*2+1],w=m.wt[k];let X=0,Y=0
for(let b=0;b<L.length;b++){const q=w[b];if(q<.004)continue;const t=L[b];X+=q*(t[0]*x+t[2]*y+t[4]);Y+=q*(t[1]*x+t[3]*y+t[5])}
X=X*p.sx-d*p.lean*Y;Y*=p.sy;const cy=Y-.45;out[k*2]=X*c-cy*s;out[k*2+1]=X*s+cy*c+.45}}

/* ---------- GL ---------- */
let cap=0,drawn=0,reason='',quality=1,slowN=0,cv,gl,prog={},tex={},fbo=[],atlas,white1,ready=false,W=0,H=0,dpr=1,lost=false
const buf={}
const VS2=`#version 300 es
in vec2 p;in vec2 t;in vec4 c;out vec2 uv;out vec4 col;void main(){uv=t;col=c;gl_Position=vec4(p,0.,1.);}`
const head=`#version 300 es
precision highp float;in vec2 uv;in vec4 col;out vec4 o;uniform sampler2D s;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
`
const FS={
quad:head+`void main(){o=texture(s,uv)*col;}`,
// col.a is opacity, col.rgb is tint
unit:head+`uniform vec4 flash,rim;uniform vec2 px;uniform float burn;uniform vec3 burnC;void main(){vec4 t=texture(s,uv);float a=t.a;
vec3 c=t.rgb*col.rgb;c=mix(c,flash.rgb*a,flash.a);
if(rim.a>0.){float e=0.,g=0.;for(int i=0;i<12;i++){float q=float(i)*.5236;vec2 d=vec2(cos(q),sin(q))*px;e+=texture(s,uv+d*3.).a;g+=texture(s,uv+d*9.).a;}e/=12.;g/=12.;
c+=rim.rgb*rim.a*a*(1.-e)*1.6;float gl=max(e,g*.7)*(1.-a);c+=rim.rgb*rim.a*gl*.95;a+=gl*rim.a*.12;}
if(burn>0.){float n=fb(uv*9.)*.75+(1.-uv.y)*.25;float k=burn*1.15;if(n<k-.08){o=vec4(0);return;}float ed=1.-smoothstep(0.,.09,n-k+.08);c=mix(c,burnC*a*2.2,ed);}
o=vec4(c,a)*col.a;}`,
slash:head+`uniform float seed,T;void main(){float v=uv.y,u=uv.x;float body=smoothstep(0.,.06,v)*(1.-smoothstep(.95,1.,v));float br=ns(vec2(u*4.+seed+T,v*22.))*.6+ns(vec2(u*13.+T*3.,v*55.+seed))*.4;
float keep=smoothstep(0.,.9,u)*1.15+.1;float cut=step(br,keep)*step(.06,u+v*.25);float e=v+br*.16*(1.-u);float hot=smoothstep(.60,.63,e)*smoothstep(.2,.55,u),mid=smoothstep(.26,.29,e);
vec3 c=mix(col.rgb*.42,col.rgb*1.15,mid);c=mix(c,vec3(1.),hot);float a=body*cut*(1.-smoothstep(.985,1.,u));o=vec4(c*a,a*mix(.45,.85,mid))*col.a;}`,
cel:head+`uniform float k,T,seed,mode;uniform vec3 c1,c2,c3;uniform vec4 rc;
float wl(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=vec2(h21(i+g),h21(i+g+7.7));d=min(d,length(g+q-f));}return d;}
void tone(float v,float h){float e=max(fwidth(v),.004)*1.2;float a=smoothstep(0.,e,v);vec3 c=mix(c1,c2,smoothstep(0.,e,v-.17-h));c=mix(c,c3,smoothstep(0.,e,v-.42-h));o=vec4(c*a,a)*col.a;}
void main(){vec2 p=uv*2.-1.;float r=length(p),an=atan(p.y,p.x);
if(mode<.5){float y=uv.y;float n=fb(vec2(p.x*2.6+seed,y*2.1-T*2.9)),m=fb(vec2(p.x*6.+seed,y*4.-T*4.6));float w=mix(.86,.16,pow(y,.75));float v=(1.-abs(p.x+(n-.5)*y*1.1)/w)*.75+(n-.5)*.9+(m-.5)*.45-y*.55+k*.35-.16;v=min(v,(y-.1*p.x*p.x-.012)*5.5);v=min(v,(1.-y)*2.);tone(v*step(.001,k),.05);}
else if(mode<1.5){float q=1.-pow(1.-min(k*1.5,1.),3.);vec2 wb=vec2(fb(p*3.+seed),fb(p*3.-seed))-.5;p+=wb*.34;r=length(p);float b=1.-wl(p*2.7+seed+p*k*-.5),b2=1.-wl(p*6.+seed*2.);float R=.16+.66*q;float v=R+(b-.5)*.42+(b2-.5)*.13-r;float er=b*.9+b2*.25+r*.3-(k-.28)*2.05;if(er<0.||v<0.){o=vec4(0);return;}float l=1.-wl(p*2.7+seed+p*k*-.5+vec2(-.13,.16));float h=(l-.45)*.9+(.62-k)*1.25-r*.35;float e=.03;vec3 c=mix(c1*.55,c1,smoothstep(0.,e,h+.18));c=mix(c,c2,smoothstep(0.,e,h-.12));c=mix(c,c3,smoothstep(0.,e,h-.46));float a=smoothstep(0.,.025,v)*smoothstep(0.,.03,er);o=vec4(c*a,a)*col.a;}
else if(mode<2.5){float y=uv.y;float n=ns(vec2(y*9.-T*13.,seed))-.5,m=ns(vec2(y*26.-T*30.,seed+4.))-.5;float w=(k<.15?k/.15:1.-pow(max(0.,(k-.45)/.55),2.))*.8;float fl=1.+2.2*smoothstep(.14,0.,y)*.6;fl=1.+1.1*smoothstep(.16,0.,y);float v=w*.8*fl-abs(p.x+n*.16)+m*.12*w;v=min(v,(y-.055*p.x*p.x-.004)*16.);v*=step(.01,w);tone(v*1.3,-.1);}
else if(mode<3.5){vec2 d=vec2(fb(uv*4.+vec2(T*1.8,seed))-.5,fb(uv*4.+vec2(seed,T*1.8))-.5);vec2 q=clamp(uv+d*.13*rc.w,0.,1.);float m=texture(s,mix(rc.xy,rc.xy+vec2(rc.z,rc.z),vec2(q.x,1.-q.y))).a;float n=fb(uv*7.-vec2(T*2.5,0.)+seed);float v=m*.58-.17+(n-.5)*.5-(1.-k)*1.3;tone(v,.02);}
else if(mode<4.5){float a=an*1.6+r*6.-T*9.;float n=ns(vec2(a*1.6+seed,r*5.))*.6+ns(vec2(a*4.,r*13.+seed))*.4;float env=smoothstep(.16,.45,r)*smoothstep(1.,.72,r);tone((n-.62+k*.34)*env*1.3,.03);}
else{float R=mix(.2,.93,1.-pow(1.-k,2.5));float n=ns(vec2(an*7.+seed,T*3.))*.5+ns(vec2(an*19.,seed))*.5;float w=(1.-k)*.3*(.45+n);tone((w-abs(r-R+n*.1))*3.2,0.);}}`,
scene:head+`uniform float time,mode,amt;uniform vec3 a,b,d;uniform vec2 asp,ctr;uniform vec4 e;void main(){vec2 p=(uv-.5)*asp,q=p-ctr;float r=length(q),an=atan(q.y,q.x);vec3 c=a;float al=amt;
if(mode<.5){float y=p.y*9.;float l=0.;for(int i=0;i<3;i++){float fi=float(i);float row=floor(y*(1.+fi*.9)+fi*7.);float sp=6.+h21(vec2(row,fi))*13.;float x=p.x*.55+time*sp*.35+h21(vec2(row,3.))*9.;float s1=smoothstep(.55,1.,ns(vec2(x*(1.2+fi),row*3.1)));float yy=fract(y*(1.+fi*.9)+fi*7.);l+=s1*smoothstep(0.,.5,yy)*smoothstep(1.,.5,yy)*(.75-fi*.18);}c=mix(a,b,clamp(l,0.,1.)*.9+.12*fb(p*2.+vec2(time*2.,0.)));c+=d*pow(clamp(l,0.,1.),3.)*.9;}
else if(mode<1.5){float n=ns(vec2(an*26.,floor(time*18.)));float n2=ns(vec2(an*60.,floor(time*18.)+9.));float e=smoothstep(.15,1.15,r+n*.35);al*=e*smoothstep(.45,.85,n*.7+n2*.45);c=b;}
else if(mode<2.5){float sw=an+2.6/(r+.28)-time*1.3;vec2 z=vec2(cos(sw),sin(sw))*r;float f=fb(z*3.2+time*.25);float g=fb(z*6.-time*.3+f*2.);c=mix(a,b,smoothstep(.25,.85,f));c=mix(c,d,smoothstep(.55,.95,g)*.8);c+=d*.16/(r+.12)*.6;float st=h21(floor((p+3.)*70.));c+=step(.9965,st)*(.5+.5*sin(time*6.+st*90.));}
else if(mode<3.5){float ray=.5+.5*sin(an*14.+time*.7+sin(an*5.-time)*1.3);ray*=.55+.45*sin(an*31.-time*1.6);float cl=fb(vec2(p.x*1.6+time*.1,p.y*3.4)+2.);c=mix(a,b,clamp(1.15-r*.95,0.,1.));c=mix(c,d,clamp(ray*(1.-r*.55)*.75+.22/(r+.1)*.5,0.,1.));c=mix(c,a*.55+b*.35,smoothstep(.5,.78,cl)*smoothstep(.12,-.4,p.y)*.9);}
else if(mode<4.5){float y=uv.y;c=mix(b,a,smoothstep(.0,.85,y));float mw=fb(vec2(p.x*1.4+p.y*.9,p.y*2.)+5.);c+=d*smoothstep(.5,.9,mw)*.32;for(int i=0;i<3;i++){vec2 g=(p+vec2(time*.02*float(i+1),0.)+4.)*(26.+float(i)*22.);vec2 id=floor(g);float s0=h21(id+float(i)*7.);vec2 o2=fract(g)-.5;float tw=.55+.45*sin(time*5.+s0*80.);c+=step(.945,s0)*smoothstep(.32,0.,length(o2))*tw*vec3(.9,.97,1.);}}
else{if(mode>5.5&&mode<6.5){float hy=ctr.y,y=p.y-hy;float s0=length(vec2(p.x-e.x,(y-e.y)*1.));float sun=1.-smoothstep(e.z-.006,e.z+.006,s0);if(y>=0.){c=mix(b,a,smoothstep(0.,.85,y));c+=d*.28*exp(-max(0.,s0-e.z)*3.2);c=mix(c,d,sun);float cb=fb(vec2(p.x*1.5-time*.16,y*8.)+3.);float ct=smoothstep(.52,.535,cb)*smoothstep(.0,.05,y)*smoothstep(.75,.15,y);c=mix(c,mix(a,b,.55)*(.75+.5*sun),ct*.8);float cf=smoothstep(.60,.615,cb)*ct;c=mix(c,mix(b,d,.45),cf*.6);}else{float q=-y;float rp=sin(q*90./(q+.12)+time*3.)*.02+ns(vec2(p.x*14.+time*1.5,q*60./(q+.15)))*.06;float s1=1.-smoothstep(e.z-.01,e.z+.01,length(vec2((p.x-e.x+rp)*1.,(q*1.5-e.y))));c=mix(b,a,smoothstep(0.,.4,q))*.5;float gl=step(.55,ns(vec2(p.x*5.+time*.5,q*120./(q+.2)-time*1.5)));c=mix(c,d*.85,s1*(.35+.5*gl));c+=b*.22*gl*smoothstep(.5,0.,q);}c*=1.-.35*smoothstep(.04,0.,abs(y));}
else if(mode>6.5){float lr=log(r+.02);float n=ns(vec2(an*9.5,lr*2.2-time*6.))*.55+ns(vec2(an*27.,lr*3.-time*9.))*.45;c=mix(a,b,smoothstep(.42,.5,n));c=mix(c,d,smoothstep(.62,.68,n));c=mix(c,d,smoothstep(.34,.0,r));c=mix(c,a*.5,smoothstep(.7,1.3,r)*.6);}
else{float cl=fb(p*2.3+vec2(time*.35,time*.1));float cl2=fb(p*5.-vec2(time*.6,0.));c=mix(a,b,smoothstep(.3,.75,cl));c=mix(c,d,smoothstep(.6,.95,cl2*cl*2.1)*.7);}}
o=vec4(c*al,al)*col.a;}`,
live:head+`uniform float lid;uniform vec4 e1,e2;uniform vec3 skin;vec4 eye(vec4 c,vec4 e){vec2 q=(uv-e.xy)/e.zw;q.y-=q.x*(e.x<.66?.28:.22);float in1=step(dot(q*vec2(1.,.9),q*vec2(1.,.9)),1.);float ln=-1.+2.*lid+.35*(q.x*q.x);float dark=dot(c.rgb,vec3(.33));float a=in1*step(q.y,ln)*step(.02,lid);vec3 s2=skin*(.93+.07*q.y);c.rgb=mix(c.rgb,s2,a);float l=in1*smoothstep(.34,.1,abs(q.y-ln))*step(.02,lid);c.rgb=mix(c.rgb,vec3(.13,.07,.08),l);return c;}void main(){vec4 c=texture(s,uv);c=eye(c,e1);c=eye(c,e2);o=c*col;}`,
down:head+`uniform vec2 px;void main(){vec3 c=texture(s,uv+px*vec2(.5,.5)).rgb+texture(s,uv+px*vec2(-.5,.5)).rgb+texture(s,uv+px*vec2(.5,-.5)).rgb+texture(s,uv+px*vec2(-.5,-.5)).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.78,1.1,l),1.);}`,
blur:head+`uniform vec2 px;void main(){vec3 c=texture(s,uv).rgb*.204;c+=(texture(s,uv+px*1.41).rgb+texture(s,uv-px*1.41).rgb)*.304;c+=(texture(s,uv+px*3.29).rgb+texture(s,uv-px*3.29).rgb)*.094;o=vec4(c,1.);}`,
post:head+`uniform sampler2D g;uniform float bloom,ab,rad,inv,bars,vig,sat,time;uniform vec2 ctr;uniform vec4 flash,inkA,inkB;void main(){vec2 d=uv-ctr;vec3 c;
if(rad>.001){c=vec3(0);for(int i=0;i<9;i++){float k=1.-rad*(float(i)+h21(uv*917.+time))/9.;vec2 q=ctr+d*k;c+=vec3(texture(s,q+d*ab).r,texture(s,q).g,texture(s,q-d*ab).b);}c/=9.;}
else if(ab>.0004)c=vec3(texture(s,uv+d*ab).r,texture(s,uv).g,texture(s,uv-d*ab).b);else c=texture(s,uv).rgb;
c+=texture(g,uv).rgb*bloom;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);
if(inv>0.){float k=smoothstep(.42,.5,l+(ns(uv*vec2(7.,160.))-.5)*.07);c=mix(c,mix(inkA.rgb,inkB.rgb,k),inv);}
c=mix(c,flash.rgb,flash.a);c*=1.-vig*smoothstep(.35,.95,length((uv-.5)*vec2(1.1,1.)));if(uv.y<bars||uv.y>1.-bars)c=vec3(0.);o=vec4(c,1.);}`}
function mk(fs){const p=gl.createProgram();for(const [t,src] of [[gl.VERTEX_SHADER,VS2],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'t');gl.bindAttribLocation(p,2,'c');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return {p,u}}
function target(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f,w,h}}
const images={}
function loadImage(n){return images[n]??=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete images[n];ok(null)};i.src=pict(n)})}
async function texture(n,wrap){if(tex[n])return tex[n];const i=await loadImage(n);if(!i||!gl||tex[n])return tex[n];tex[n]=upload(i,wrap);tex[n].w=i.width;tex[n].h=i.height;if(rigs[n]&&!meshes[n])buildMesh(n,i.width,i.height);if(rigs[n]?.w&&n[0]!='r')await texture(n+'w');return tex[n]}
function upload(i,wrap){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);const w=wrap?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);return {t}}

/* ---------- effect atlas, drawn once ---------- */
const AT={}
function makeAtlas(){
const S=2048,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d')
let cx=0,cy=0,row=0;const cell=(n,w,h,fn)=>{if(cx+w>S){cx=0;cy+=row;row=0}x.save();x.beginPath();x.rect(cx,cy,w,h);x.clip();x.translate(cx,cy);fn(w,h);x.restore();AT[n]=[(cx+1.5)/S,(cy+1.5)/S,(cx+w-1.5)/S,(cy+h-1.5)/S];cx+=w;row=Math.max(row,h)}
const rad=(w,stops)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);stops.forEach(([o,a,k='255,255,255'])=>g.addColorStop(o,'rgba('+k+','+a+')'));x.fillStyle=g;x.fillRect(0,0,w,w)}
const circ=(r,lw,a=1)=>{x.lineWidth=lw;x.strokeStyle='rgba(255,255,255,'+a+')';x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()}
cell('magic',512,512,()=>{x.translate(256,256);circ(244,5);circ(228,2,.8);circ(168,3);circ(160,1.5,.7);circ(74,3);x.font='26px Georgia';x.fillStyle='#fff';x.textAlign='center';const g='✦☽ᚠᚱ✧ᛟᛉ☀ᚹᛏ✦ᛞᚾ☾ᛒᛇ✧ᛗᛚᚨ';for(let i=0;i<30;i++){x.save();x.rotate(i/30*TAU);x.fillText(g[i%g.length],0,-188);x.restore()}x.strokeStyle='#fff';for(let k=0;k<2;k++){x.lineWidth=3;x.beginPath();for(let i=0;i<4;i++){const a=(i/3+k/6)*TAU;x[i?'lineTo':'moveTo'](Math.sin(a)*160,Math.cos(a)*160)}x.stroke()}for(let i=0;i<12;i++){x.save();x.rotate(i/12*TAU);x.fillRect(-1.5,-74,3,-28);x.beginPath();x.arc(0,-114,5,0,TAU);x.fill();x.restore()}x.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,r=i%2?24:62;x.lineTo(Math.sin(a)*r,Math.cos(a)*r)}x.closePath();x.stroke()})
cell('hexes',512,512,()=>{x.strokeStyle='#fff';for(let j=-1;j<11;j++)for(let i=-1;i<9;i++){const X=i*66+(j%2?33:0),Y=j*57,d=Math.hypot(X-256,Y-256)/256;if(d>1)continue;x.globalAlpha=(.25+.75*d*d)*(d>.94?.5:1);x.lineWidth=3;x.beginPath();for(let k=0;k<6;k++)x.lineTo(X+36*Math.sin(k/6*TAU),Y+36*Math.cos(k/6*TAU));x.closePath();x.stroke();x.globalAlpha*=.13;x.fillStyle='#fff';x.fill()}x.globalAlpha=1;x.translate(256,256);circ(246,7);circ(234,2,.6)})
cell('crack',512,512,()=>{x.translate(256,256);x.strokeStyle='#fff';x.lineCap='round';let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let i=0;i<13;i++){let a=i/13*TAU+R()*.3,X=0,Y=0,w=11;while(Math.hypot(X,Y)<130+R()*110&&w>1){const nx=X+Math.cos(a)*26,ny=Y+Math.sin(a)*26;x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.lineTo(nx,ny);x.stroke();X=nx;Y=ny;a+=(R()-.5)*1.1;w*=.82;if(R()>.65){x.lineWidth=w*.6;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a+.9)*34,Y+Math.sin(a+.9)*34);x.stroke()}}}})
cell('glow',256,256,w=>rad(w,[[0,1],[.18,.72],[.45,.22],[.75,.05],[1,0]]))
cell('ring',256,256,w=>rad(w,[[0,0],[.66,0],[.84,.5],[.9,1],[.94,.6],[1,0]]))
cell('disc',256,256,w=>rad(w,[[0,1],[.92,1],[.97,.5],[1,0]]))
cell('shock',256,256,()=>{x.translate(128,128);for(let i=0;i<150;i++){const a=i/150*TAU,r=86+28*Math.abs(Math.sin(i*12.9898)*43758.5%1);x.strokeStyle='rgba(255,255,255,'+(.35+.6*Math.abs(Math.sin(i*7.1)))+')';x.lineWidth=3;x.beginPath();x.moveTo(Math.cos(a)*68,Math.sin(a)*68);x.lineTo(Math.cos(a)*r,Math.sin(a)*r);x.stroke()}circ(70,5)})
cell('star',256,256,()=>{x.translate(128,128);const g=x.createRadialGradient(0,0,0,0,0,126);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;for(let k=0;k<2;k++){x.save();x.rotate(k*Math.PI/4);x.scale(k?.5:1,k?.5:1);x.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,r=i%2?8:126;x.lineTo(Math.sin(a)*r,Math.cos(a)*r)}x.fill();x.restore()}})
cell('burst',256,256,()=>{x.translate(128,128);x.fillStyle='#fff';for(let i=0;i<18;i++){const a=i/18*TAU+(i%3)*.09,l=62+64*Math.abs(Math.sin(i*5.3)),w=.035+.045*Math.abs(Math.sin(i*2.7));x.beginPath();x.moveTo(Math.cos(a)*l,Math.sin(a)*l);x.lineTo(Math.cos(a-w*3)*16,Math.sin(a-w*3)*16);x.lineTo(Math.cos(a+w*3)*16,Math.sin(a+w*3)*16);x.fill()}x.beginPath();x.arc(0,0,20,0,TAU);x.fill()})
cell('smoke',256,256,()=>{for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26)*70,X=128+Math.cos(a)*r,Y=128+Math.sin(a)*r,R=40-r*.22,g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}})
cell('streak',256,32,(w,h)=>{const im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=Math.abs(j-h/2+.5)/(h/2),a=Math.pow(u,1.4)*(u>.93?(1-u)/.07:1)*Math.max(0,1-(v/(0.25+.75*u))**1.6);im.data.set([255,255,255,a*255],(j*w+i)*4)}x.putImageData(im,cx,cy)})
cell('beam',64,256,(w,h)=>{const g=x.createLinearGradient(0,0,w,0);[[0,0],[.2,.14],[.38,.7],[.5,1],[.62,.7],[.8,.14],[1,0]].forEach(([o,a])=>g.addColorStop(o,'rgba(255,255,255,'+a+')'));x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';const e=x.createLinearGradient(0,0,0,h);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(.07,'#000');e.addColorStop(.9,'#000');e.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=e;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'})
cell('blade',128,512,()=>{const g=x.createLinearGradient(0,0,128,0);g.addColorStop(.1,'rgba(255,255,255,.55)');g.addColorStop(.49,'#fff');g.addColorStop(.51,'rgba(255,255,255,.5)');g.addColorStop(.9,'rgba(255,255,255,.95)');x.fillStyle=g;x.beginPath();x.moveTo(64,508);x.lineTo(36,440);x.lineTo(42,120);x.lineTo(86,120);x.lineTo(92,440);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(2,96);x.quadraticCurveTo(64,138,126,96);x.lineTo(118,122);x.quadraticCurveTo(64,150,10,122);x.fill();x.fillRect(54,26,20,84);x.beginPath();x.arc(64,18,16,0,TAU);x.fill()})
cell('petal',64,64,()=>{x.fillStyle='#fff';x.beginPath();x.moveTo(32,4);x.bezierCurveTo(62,18,54,54,32,60);x.bezierCurveTo(10,54,2,18,32,4);x.fill()})
cell('shard',64,64,()=>{x.fillStyle='#fff';x.beginPath();x.moveTo(30,2);x.lineTo(50,38);x.lineTo(34,62);x.lineTo(14,30);x.fill()})
cell('arrow',256,64,()=>{x.fillStyle='#fff';x.fillRect(20,29,196,6);x.beginPath();x.moveTo(254,32);x.lineTo(206,14);x.lineTo(216,32);x.lineTo(206,50);x.fill();for(let i=0;i<3;i++){x.beginPath();x.moveTo(12+i*16,32);x.lineTo(0+i*16,10);x.lineTo(16+i*16,10);x.lineTo(32+i*16,32);x.lineTo(16+i*16,54);x.lineTo(0+i*16,54);x.fill()}})
cell('thorn',64,256,()=>{const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(255,255,255,.25)');g.addColorStop(.5,'#fff');g.addColorStop(1,'rgba(255,255,255,.4)');x.fillStyle=g;x.beginPath();x.moveTo(30,2);x.quadraticCurveTo(38,140,60,254);x.lineTo(4,254);x.quadraticCurveTo(30,130,30,2);x.fill()})
cell('claw',256,256,()=>{x.fillStyle='#fff';for(let i=0;i<4;i++){x.beginPath();x.moveTo(60+i*52,6+Math.abs(i-1.5)*14);x.quadraticCurveTo(64+i*48,130,6+i*50,250-Math.abs(i-1.5)*16);x.quadraticCurveTo(34+i*48,120,60+i*52,6+Math.abs(i-1.5)*14);x.fill()}})
cell('note',128,128,()=>{x.fillStyle='#fff6df';x.fillRect(10,30,108,70);x.strokeStyle='#7a5730';x.lineWidth=5;x.strokeRect(10,30,108,70);x.beginPath();x.moveTo(10,30);x.lineTo(64,72);x.lineTo(118,30);x.stroke();x.fillStyle='#d8483b';x.beginPath();x.arc(64,72,11,0,TAU);x.fill()})
const soft=(n,w,h,fn)=>cell(n,w,h,()=>{x.shadowColor='#fff';x.fillStyle='rgba(255,255,255,.8)';x.strokeStyle='#fff';for(const b of [34,16,0]){x.shadowBlur=b;x.globalAlpha=b?.55:1;fn()}x.shadowBlur=0;x.globalAlpha=1})
const feather=(a,l,w,X,Y)=>{x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(0,-w*.3);x.quadraticCurveTo(l*.6,-w,l,0);x.quadraticCurveTo(l*.6,w*.7,0,w*.3);x.fill();x.restore()}
for(let i=0;i<9;i++){
 const beat=(1-Math.cos(i*TAU/9))*.5,grip=i/8
 const panel=(name,paint)=>soft(name+i,168,168,()=>{x.save();x.scale(.328125,.328125);x.shadowBlur*=.33;paint();x.restore()})
 panel('bird',()=>{for(const s of [-1,1])for(let i=0;i<10;i++){const q=i/9;feather(-Math.PI/2+s*.16-(1.28*q)*(1-.44*beat)-beat*(1.88+q*.65)+ (s>0?.42:0),(218-95*q)*(s>0?.86:1),20+7*q,262-i*9+(s>0?34:0),262+i*3)}for(let i=0;i<5;i++)feather(Math.PI-.42+i*.2+beat*.25,205-Math.abs(i-2)*26,15,214,292);x.beginPath();x.ellipse(268,282,82,32,-.18,0,TAU);x.fill();x.beginPath();x.moveTo(316,284);x.quadraticCurveTo(372,262,380,226);x.quadraticCurveTo(398,204,420,220);x.lineTo(470,238);x.lineTo(422,246);x.quadraticCurveTo(404,296,330,304);x.fill();for(let i=0;i<3;i++)feather(Math.PI+.5+i*.3,58,7,404,214)})
panel('claws',()=>{x.beginPath();x.moveTo(190,512);x.quadraticCurveTo(206,400,168,330);x.quadraticCurveTo(256,262,352,330);x.quadraticCurveTo(312,410,330,512);x.fill();[[176,338,-.62,170],[212,300,-.24,232],[256,286,.02,252],[302,300,.27,228],[344,346,.85,160]].forEach(([X,Y,a,l])=>{x.save();x.translate(X,Y);x.rotate(a*(1-grip*1.4));l*=1-grip*(.38+.15*Math.cos(X));x.beginPath();x.moveTo(-19,26);x.lineTo(-17,-l*.45);x.lineTo(-23,-l*.5);x.lineTo(-12,-l*.56);x.quadraticCurveTo(-8,-l*.85,16,-l);x.quadraticCurveTo(12,-l*.7,14,-l*.55);x.lineTo(24,-l*.49);x.lineTo(17,-l*.44);x.lineTo(19,26);x.fill();x.restore()})})
}
cell('white',16,16,(w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h)})
cell('soft',256,64,(w,h)=>{x.translate(128,32);x.scale(1,.25);const g=x.createRadialGradient(0,0,0,0,0,126);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-128,-128,256,256)})
// Pip's delivery slip with its torn edge, and the mark she stamps on it.
cell('receipt',256,320,()=>{x.beginPath();x.moveTo(14,12);x.lineTo(242,12);x.lineTo(242,288);for(let i=0;i<12;i++)x.lineTo(242-(i+.5)*19,i%2?288:306);x.lineTo(14,288);x.closePath();x.fillStyle='#fbf1d8';x.fill();x.strokeStyle='#7d5c38';x.lineWidth=5;x.stroke();x.fillStyle='#6b4a2c';x.textAlign='center';x.font='bold 30px Georgia';x.fillText('DELIVERED',128,56);x.fillRect(34,72,188,4);x.globalAlpha=.6;for(const [i,l] of [[0,112],[1,86],[2,124],[3,70]]){x.fillRect(34,98+i*26,l,7);x.fillRect(194,98+i*26,28,7)}})
cell('stamp',128,128,()=>{x.translate(64,64);circ(56,8);circ(43,3);x.lineWidth=13;x.lineCap=x.lineJoin='round';x.strokeStyle='#fff';x.beginPath();x.moveTo(-22,2);x.lineTo(-5,19);x.lineTo(25,-18);x.stroke()})
atlas=upload(c);const w=document.createElement('canvas');w.width=w.height=4;const y=w.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,4,4);white1=upload(w)}

/* ---------- world state ---------- */
const cam={x:0,y:0,z:1,r:0},shake={a:0,t:0},view={w:4.9,h:2.75,base:.27,portrait:false}
const post={bloom:.75,ab:0,rad:0,inv:0,bars:0,vig:.35,sat:1,cx:.5,cy:.5,flash:[1,1,1,0],inkA:[0,0,0],inkB:[1,1,1]}
const world={scroll:0,sil:null,dim:0,dimC:[.02,.02,.06],scene:null,art:null,live:null,lift:0},units=new Map()
let parts=[],slashes=[],sprites=[],ghosts=[],tweens=[],time=0,real=0,stop=0,slow=1,speed=1,gen=0,skipping=false,running=false,last=0,onFrame=null
function layout(){const F=globalThis.Frame,r=F?{width:cv.clientWidth*F.k,height:cv.clientHeight*F.k}:cv.getBoundingClientRect();if(!r.width||!r.height)return false;dpr=Math.min(2,globalThis.devicePixelRatio||1)*quality;if(r.width*dpr>1900)dpr=1900/r.width;const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr)
const asp=w/h;view.portrait=asp<1;if(view.portrait){view.w=3.25;view.h=3.25/asp;view.base=.29}else{view.h=2.95;view.w=view.h*asp;if(view.w<4.7){view.w=4.7;view.h=4.7/asp}view.base=.27}
if(w!=W||h!=H){W=cv.width=w;H=cv.height=h;if(gl){for(const f of fbo){gl.deleteTexture(f.t);gl.deleteFramebuffer(f.f)}const q=Math.max(2,W>>2),k=Math.max(2,H>>2);fbo=[target(W,H),target(q,k),target(q,k)]}}return true}
const midY=()=>view.h*(.5-view.base)
// world point to clip space. par is the parallax factor, 1 for the action plane.
function toClip(x,y,par=1){const sx=shake.a?Math.sin(real*71)*shake.a:0,sy=shake.a?Math.sin(real*93+1)*shake.a:0,z=1+(cam.z-1)*(par<1?.35+.65*par:1)
let X=(x-(cam.x+sx)*par)*z,Y=(y-midY()-(cam.y+sy)*par)*z;if(cam.r){const c=Math.cos(cam.r),s=Math.sin(cam.r);[X,Y]=[X*c-Y*s,X*s+Y*c]}return [X/(view.w/2),Y/(view.h/2)]}
function project(x,z,h=0){const [a,b]=toClip(x,z+h);return [(a+1)/2,(1-b)/2]}
const depth=z=>1-.1*z

/* tweens and scripts run on game time, so hit-stop, 2x and skip all just work */
function tw(o,to,ms,e=ease.out){return new Promise(ok=>{const from={};for(const k in to)from[k]=o[k];tweens.push({o,to,from,t:0,d:Math.max(.001,ms/1000),e,ok,g:gen})})}
const wait=ms=>tw({},{},ms)
function spring(o,to,ms){return tw(o,to,ms,ease.back)}
function step(dt){
real+=dt
if(stop>0){stop-=dt;shake.t+=dt;decay(dt);return}
dt*=slow;time+=dt;decay(dt)
const done=[];tweens=tweens.filter(t=>{t.t+=dt;const k=clamp(t.t/t.d),e=t.e(k);for(const n in t.to)t.o[n]=Array.isArray(t.to[n])?t.to[n].map((v,i)=>lerp(t.from[n][i],v,e)):lerp(t.from[n],t.to[n],e);if(k>=1){done.push(t);return false}return true});done.forEach(t=>t.ok())
for(const p of parts){p.t+=dt;p.vx+=p.ax*dt;p.vy+=p.ay*dt;if(p.drag){const d=Math.exp(-p.drag*dt);p.vx*=d;p.vy*=d}p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;if(p.floor!=null&&p.y<p.floor){p.y=p.floor;p.vy*=-.4;p.vx*=.6;p.vr*=.5}}
parts=parts.filter(p=>p.t<p.life);for(const s of slashes)s.t+=dt;slashes=slashes.filter(s=>s.t<s.life);for(const g of ghosts)g.t+=dt;ghosts=ghosts.filter(g=>g.t<g.life)
for(const u of units.values()){ // idle breathing, cloth follow-through from real movement
if(u.pace)u.gait+=Math.min(u.kind?dt*1.92:Infinity,Math.abs(u.x-u.px)/strideOf(u))*TAU
if(u.sm){const k=1-Math.exp(-dt*48);for(const n in u.pose)u.sm[n]=n=='rot'?u.pose[n]:lerp(u.sm[n],u.pose[n],k)}else u.sm={...u.pose}
const a=clamp((u.x-u.px)/dt*.11*(u.face),-1.1,1.1)||0;u.px=u.x;const vy=clamp((u.h-u.ph)/dt*.1,-.8,.8)||0;u.ph=u.h
u.vel=lerp(u.vel,a,1-Math.exp(-dt*16));u.gait+=dt*u.gaitRate*(u.walk>.01?1:0);u.c1v+=((-u.vel*.7-vy*.5-u.walk*(u.kind==1||u.kind==3?.14:u.kind==4?.22:.34))-u.c1)*130*dt-u.c1v*9*dt;u.c1+=u.c1v*dt;u.c2v+=(u.c1*1.5-u.c2)*95*dt-u.c2v*7*dt;u.c2+=u.c2v*dt;u.c1=clamp(u.c1,-1.2,1.2);u.c2=clamp(u.c2,-1.5,1.5)
u.flash[3]=Math.max(0,u.flash[3]-dt*u.fade)}}
function decay(dt){shake.a*=Math.exp(-dt*9);if(shake.a<.0008)shake.a=0;post.flash[3]=Math.max(0,post.flash[3]-dt*4.6)}

/* ---------- batching ---------- */
let V=[],draws=0
function push(x,y,u,v,c){V.push(x,y,u,v,c[0],c[1],c[2],c[3])}
function flush(pr,t,set){if(!V.length)return;gl.useProgram(pr.p);if(t){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(pr.u.s,0)}set?.(pr.u);const a=new Float32Array(V);gl.bindBuffer(gl.ARRAY_BUFFER,buf.v);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,a.length/8);V=[];draws++}
// Premultiplied colour with zero alpha is additive, so glows and solids share a batch.
function quad(tn,x,y,w,h,rot,col,alpha,add,squash=1,par=1,screen=false){const t=AT[tn],c=Math.cos(rot),s=Math.sin(rot),k=[col[0]*alpha,col[1]*alpha,col[2]*alpha,add?0:alpha],P=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const X=x+(a*w*c-b*h*s),Y=y+(a*w*s+b*h*c)*squash;return screen?[X/(view.w/2),Y/(view.h/2)]:toClip(X,Y,par)})
const U=[[t[0],t[3]],[t[2],t[3]],[t[2],t[1]],[t[0],t[1]]];for(const i of [0,1,2,0,2,3])push(P[i][0],P[i][1],U[i][0],U[i][1],k)}
const fsq=(c=[1,1,1,1])=>{for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])push(x,y,(x+1)/2,(y+1)/2,c)}

function background(){if(world.art){const A=world.art,t=tex[A.img];if(!t)return;const s=Math.max(view.h*1.04,view.w*A.span/(t.w/t.h)),h=s,w=h*t.w/t.h;A.box=[-A.fx*w,-view.h*view.base-(h-view.h)*A.fy,w,h];const [x,y]=A.box,p=A.par,Q=[toClip(x,y,p),toClip(x+w,y,p),toClip(x+w,y+h,p),toClip(x,y+h,p)],U=[[0,1],[1,1],[1,0],[0,0]];for(const i of [0,1,2,0,2,3])push(Q[i][0],Q[i][1],U[i][0],U[i][1],[...A.tint,1]);flush(prog.quad,t.t);return}
const t=tex.ruins,sk=tex.sky;if(!t||!sk)return
// The floor is stretched so its far edge always sits behind the last row of fighters. Sky, ruins and floor scroll at their own speed.
const d=world.dim,c=world.dimC,T=[lerp(1,c[0],d),lerp(1,c[1],d),lerp(1,c[2],d),1],F=.298,top=view.h*(1-view.base),z=floorTop(),low=-view.h*(view.base+.1),X=view.w*.75,w=Math.max(view.w*1.22,(top+.3-z)/(1-F)*t.w/t.h),H=w*t.h/t.w,sc=world.scroll
const strip=(x0,y0,x1,y1,p0,p1,u,v0,v1,s0,s1)=>{const A=toClip(x0,y0,p0),B=toClip(x1,y0,p0),C=toClip(x1,y1,p1),D=toClip(x0,y1,p1),q=(x,s)=>.5+(x+sc*s)/u;for(const [p,uu,v] of [[A,q(x0,s0),v0],[B,q(x1,s0),v0],[C,q(x1,s1),v1],[A,q(x0,s0),v0],[C,q(x1,s1),v1],[D,q(x0,s1),v1]])push(p[0],p[1],uu,1-v,T)}
const sw=Math.max(view.w*.92,(top+.55-z)*sk.w/sk.h),sh=sw*sk.h/sk.w;strip(-X*1.3,z-1.2,X*1.3,z+.3,.4,.4,sw,Math.min(.9,1.5/sh),0,.07,.07);strip(-X*1.3,z+.3,X*1.3,z+.3+sh,.4,.4,sw,0,1,.07,.07);flush(prog.quad,sk.t)
for(let j=0;j<8;j++){const q=j/8,r=(j+1)/8,y=k=>lerp(low,z,k),p=k=>lerp(1.06,.92,k),s=()=>.95;strip(-X,y(q),X,y(r),p(q),p(r),w,F*q,F*r,s(q),s(r))}
strip(-X,z,X,z+(1-F)*H,.92,.92,w,F,1,.95,.95);flush(prog.quad,t.t)}
const floorTop=()=>view.portrait?1.72:.88
function scene(s){if(!s||s.amt<=0)return;fsq([1,1,1,1]);flush(prog.scene,atlas.t,u=>{gl.uniform1f(u.time,s.t0?time-s.t0:time);gl.uniform1f(u.mode,s.mode);gl.uniform1f(u.amt,s.amt);gl.uniform3fv(u.a,s.a);gl.uniform3fv(u.b,s.b);gl.uniform3fv(u.d,s.d);const m=Math.max(W,H);gl.uniform2f(u.asp,2*W/m,2*H/m);gl.uniform2f(u.ctr,s.cx||0,s.cy||0);gl.uniform4f(u.e,...(s.e||[0,.2,.3]),0)})}
const tmp=new Float32Array((GX+1)*(GY+1)*2)
// Each fighter waits in their own way. Feet stay planted, everything above them moves.
const sn=Math.sin,idles=[
(t,p)=>{const b=sn(t*2.7);p.hy+=-.02+.021*b;p.sp+=.034*b;p.hd-=.04*sn(t*2.7-.8);p.arm+=.03*sn(t*2.7-.5);p.hx+=.014*sn(t*1.35)},
(t,p)=>{const b=sn(t*.95);p.hx+=.022*b;p.sp+=.04*sn(t*.95-.3);p.hd+=.06*sn(t*.95-1);p.hy+=.009*sn(t*1.9);p.arm+=.04*sn(t*1.9-.6)},
(t,p)=>{const b=sn(t*2);p.hy+=-.017+.016*b;p.sp+=.03*b;p.hd+=.035*sn(t*2-.9);p.arm+=.045*sn(t*2-.4);p.hx+=.012*sn(t)},
(t,p)=>{const b=sn(t*1.8);p.hy+=.012*b;p.hx+=.016*sn(t*.9);p.sp+=.034*b;p.arm+=.15*sn(t*1.8-.4);p.wp+=.3*sn(t*3.1);p.off+=.2*sn(t*1.8-1.3);p.hd+=.05*sn(t*1.8-.9)},
(t,p)=>{const b=sn(t*1.6);p.hy+=-.014+.018*b;p.sy*=1+.012*b;p.sp+=.03*b;p.arm+=.07*sn(t*1.6-.6);p.off+=.08*sn(t*1.6-.9);p.hd+=.03*sn(t*.8)},
(t,p)=>{const b=Math.abs(sn(t*2.6));p.hy+=-.045+.055*b;p.sp+=.035*sn(t*2.6);p.hd+=.08*sn(t*1.3);p.arm+=.07*sn(t*2.6-.5);p.hx+=.014*sn(t*1.3)},
(t,p)=>{const b=sn(t*2.1);p.hy+=-.024+.024*b;p.hx+=.02*sn(t*1.05);p.sp+=.03*b;p.hd+=.08*sn(t*.85);p.jaw+=.12+.13*sn(t*3.3);p.cp+=.3*sn(t*1.9);p.arm+=.03*b},
(t,p)=>{const b=sn(t*2.3);p.hy+=-.015+.016*b;p.sp+=.04*b+.01*sn(t*19);p.hd+=.09*sn(t*1.2)+.018*sn(t*23);p.arm+=.07*sn(t*2.3-.6);p.sw+=.13*sn(t*2.3-1.2);p.cp+=.1*sn(t*1.7)},
(t,p)=>{const b=sn(t*1.4);p.hy+=-.012+.016*b;p.sp+=.03*b;p.hd+=.05*sn(t*.7);p.arm+=.045*sn(t*1.4-.7);p.sw+=.06*sn(t*1.4-1.2);p.cp+=.14*sn(t*1.5)},
(t,p)=>{const b=sn(t*1.5);p.hy+=.012*b;p.sp+=.05*b;p.hd+=.1*sn(t*.8);p.cp+=.26*sn(t*1.9);p.arm+=.03*b}]
// One run cycle: [time, hip angle, knee bend]. Contact, weight, push off, tuck, knee drive, reach.
const beat=[[0,34,14],[.1,24,36],[.24,2,28],[.4,-27,14],[.5,-30,46],[.62,-10,100],[.76,24,104],[.88,44,62],[1,34,14]]
function limb(k,t){t=((t%1)+1)%1;let i=0;while(beat[i+1][0]<t)i++;const n=beat.length-1,A=beat[(i+n-1)%n],B=beat[i],C=beat[i+1],D=beat[i+2]||beat[1],q=(t-B[0])/(C[0]-B[0]),cr=j=>{const m0=(C[j]-A[j])/2,m1=(D[j]-B[j])/2,q2=q*q,q3=q2*q;return (2*q3-3*q2+1)*B[j]+(q3-2*q2+q)*m0+(-2*q3+3*q2)*C[j]+(q3-q2)*m1},robe=k==1||k==3,big=k==4?.85:1;return [cr(1)*Math.PI/180*(robe?.62:big),cr(2)*Math.PI/180*(robe?.75:big)]}
function stride(k,g){const L=legs[k],t=g/TAU,tl=L.tl/420,sl=L.sl/420,R=[limb(k,t),limb(k,t+.5)].map(([h,n])=>{const s=h-n,kx=Math.sin(h)*tl,ky=-Math.cos(h)*tl,sx=Math.sin(s),sy=-Math.cos(s);return {h,s,kx,ky,low:Math.min(...[-.03,.1].map(f=>ky+sy*sl+f*sx))}})
return {R,y:-Math.min(R[0].low,R[1].low)+.028*Math.max(0,Math.cos(g*2+.9))}}
// Standing legs: both feet stay planted wherever the hips go, so the knees do the bending.
const footAt={0:[.85,.23],1:[.62,.34],2:[.75,.1],3:[.6,.3],4:[.82,.17],5:[.78,.1]}
function stance(k,hx,hy){const L=legs[k],tl=L.tl/420,sl=L.sl/420,ar=(meshes['u'+k]||meshes['r'+k]).ar;return [0,1].map(i=>{const x=(footAt[k][i]-.5)*ar-hx-(i?.022:-.008),y=.02-hy-(i?.008:0),D=clamp(Math.hypot(x,y),.05,tl+sl-.002),h=Math.atan2(x,-y)+Math.acos(clamp((tl*tl+D*D-sl*sl)/(2*tl*D),-1,1)),kx=Math.sin(h)*tl,ky=-Math.cos(h)*tl,q=D/Math.max(D,Math.hypot(x,y)),s=Math.atan2(x*q-kx,-(y*q-ky));return {h,s,kx,ky}})}
function footwork(u,p,run){const k=u.kind,L=legs[k],tl=L.tl/420,W=clamp(u.walk),A=clamp(u.air),c=stride(k,u.gait),robe=k==1||k==3?.55:1,hx=run.hip[0]+p.hx+.02*W,sy=run.hip[1]+p.hy,hy=lerp(sy,c.y+p.hy*.5,W),st=W<1?stance(k,hx,hy):c.R
const R=[0,1].map(i=>{let h=lerp(st[i].h,c.R[i].h,W),s=lerp(st[i].s,c.R[i].s,W);h=lerp(h,[.85,.2][i]*robe,A);s=lerp(s,[-.35,-1.15][i]*robe,A);return {h,s,kx:Math.sin(h)*tl,ky:-Math.cos(h)*tl}})
p.leg={R,y:hy};p.hx+=.02*W;p.hy=hy-run.hip[1];return W}
// Thigh and shin are stiff pieces turning at the hip and knee. far = the leg on the other side of the body.
function drawLegs(u,F,far,col,set,my=1){const c=F.leg,L=legs[u.kind],t=tex['g'+u.kind];if(!c||!L||!t)return;const s=size(u),f=u.flip?-1:1,q=c.R[far?1:0],hx=F.hip[0]+(far?.022:-.008),hy=F.hip[1]+(far?.008:0),dk=far?.72:1,C=[col[0]*dk,col[1]*dk,col[2]*(far?.8:1),col[3]]
const put=([w,h,px,py,ox],x,y,a)=>{const ca=Math.cos(a),sa=Math.sin(a),P=[[0,0],[w,0],[w,h],[0,h]].map(([i,j])=>{const X=(i-px)/420,Y=(py-j)/420;return toClip(u.x+(x+X*ca-Y*sa)*s*f,u.z+u.h+(y+X*sa+Y*ca)*s*my)}),[tw0,th0]=L.size,U=[[ox,0],[ox+w,0],[ox+w,h],[ox,h]].map(([i,j])=>[i/tw0,j/th0]);for(const i of [0,1,2,0,2,3])push(P[i][0],P[i][1],U[i][0],U[i][1],C)}
if(u.kind==1||u.kind==3){put(L.thigh,hx,hy,q.h-L.ta);put(L.shin,hx+q.kx,hy+q.ky,q.s)}else{put(L.shin,hx+q.kx,hy+q.ky,q.s);put(L.thigh,hx,hy,q.h-L.ta)}
flush(prog.unit,t.t,r=>{set(r);gl.uniform2f(r.px,2/t.w,2/t.h)})}
function posed(u,out=tmp){const m=meshes[art(u)],t=time*u.rate+u.seed,p={...(u.sm||u.pose)};if(!m)return null
const q=S0();idles[u.kind]?.(t,q);const k=u.fps?.18:u.calm*(1-.6*u.walk);for(const n in q)p[n]+=(q[n]-(n=='sx'||n=='sy'?1:0))*k
const run=art(u)[0]=='r'&&legs[u.kind]
if(u.img=='a4')p.arm=clamp(p.arm,-.16,.14)
if(p.tk&&m.r.feet.length)p.ft=m.r.feet.map((f,i)=>[(m.r.hip[0]-f[0])*m.ar*.32*p.tk,(i%2?.07:.12)*p.tk,(u.foe?.5:-.5)*p.tk])
if(run){const g=u.gait,robe=u.kind==1||u.kind==3,K=u.kind,W=footwork(u,p,run)
// Counter-rotate head and shoulders as the planted leg takes weight.
p.sp+=W*([.28,.23,.3,.23,.26,.32][K]+.075*sn(g*2+.6)+.04*sn(g))
p.hd-=W*(.14+.055*sn(g*2-.35));p.cp+=W*(.16+.09*sn(g*2-.45))
p.arm+=W*[.34,.14,.13,.18,.21,.2][K]*sn(g);p.off-=W*(robe?.34:.19)*sn(g);p.wp+=W*[.1,0,0,.1,.04,0][K]*sn(g-.7);p.sw+=W*([-.55,-.12,0,0,0,0][K]+(K?0:.08*sn(g-.5)));p.sx*=1-.012*W*sn(g*2+1.2);p.sy*=1+.012*W*sn(g*2+1.2)}
if((!run||u.walk<.5)&&u.kind==7){const e=p.sw*.22;p.arm+=e;p.sw-=e} // the arm carries part of every sword move
const big=u.kind==9?1.8:1,sway=sn(t*1.9)*.09*big+sn(t*3.7+1)*.035
poseMesh(m,p,[(sway+u.c1)*(u.foe?-1:1),(sn(t*1.9-1)*.17*big+sn(t*4.4)*.05+u.c2)*(u.foe?-1:1)],out);m.leg=p.leg;if(run)m.hipAt=[run.hip[0]+p.hx,run.hip[1]+p.hy];return m}
// k3-run: how far he has travelled, in sheet pixels, when each of the twelve drawings starts. Measured from the heel
// (the toe at push-off) of the planted boot, so it stays where it landed. The last number is a full stride.
const runAt=[0,65,143,228,298,346,394,462,535,639,706,754,802],runLen=802,runScale=1.44
// Match the stride by distance alone. Keep the body anchored to its shadow.
const S0=zero,strideLen=[runLen*runScale/512,1.02,1.42,1.02,1.34,1.38]
// World distance for one full stride of this fighter.
const strideOf=u=>strideLen[u.kind]*u.s*(u.kind?1:depth(u.z))
// The gait at which one of the twelve running cells starts.
const runGait=i=>(runAt[i]+1)/runLen*TAU
function runCel(u){const d=((u.gait/TAU%1)+1)%1*runLen;let i=11;while(i&&runAt[i]>d)i--;return 100+i}
// Every display frame is its own frame, nothing is held back to a lower rate.
function grab(u){const m=posed(u);return m&&{m,local:tmp,quad:m.quad,tip:m.tip,grip:m.grip,leg:m.leg,hip:m.hipAt}}
function frameOf(u){const M=u.mix;if(M){const q=(time-M.t)/M.d;if(q>=1||q<0||skipping||Math.abs(u.x-M.x)+Math.abs(u.h-M.h)>.55||u.flip!=M.flip||u.s!=M.s||u.a<.5||!meshes[art(u)]||!meshes[art(M.u)])u.mix=null;else return between(u,M,ease.ioS(q))}return grab(u)}
// In-between of two drawings. Both are bent to one shared skeleton part of the way across, so limbs, face and weapon line up and the change of drawing happens at the halfway pose.
function between(u,M,e){
const uo={...u,mix:null,img:M.u.img,pose:M.u.pose,sm:M.u.sm,run:M.u.run,air:M.u.air,walk:M.u.walk,gait:M.u.gait};const copy=F=>({...F,J:F.m.J,local:Float32Array.from(F.local)}),A=copy(grab(uo)),C=copy(grab(u)),za=size(uo),zc=size(u)
const sc=(J,z)=>{const o={};for(const k in J)o[k]=J[k].map(p=>[p[0]*z,p[1]*z]);return o},Ja=sc(A.J,za),Jc=sc(C.J,zc),T={}
const geo=([a,b])=>[Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1])],carry=(s,t,p)=>{const [a0,l0]=geo(s),[a1,l1]=geo(t),k=l1/l0,c=Math.cos(a1-a0)*k,n=Math.sin(a1-a0)*k,x=p[0]-s[0][0],y=p[1]-s[0][1];return [t[0][0]+x*c-y*n,t[0][1]+x*n+y*c]}
for(const k of new Set([...Object.keys(Ja),...Object.keys(Jc)])){if(k[0]=='f')continue;Ja[k]??=Jc[k].map(p=>carry(Jc.spine,Ja.spine,p));Jc[k]??=Ja[k].map(p=>carry(Ja.spine,Jc.spine,p))}
const from={head:'spine',wp:'arm',c2:'c1',h2:'h1'}
for(const k of ['hip','spine','head','arm','wp','off','c1','c2','h1','h2']){if(!Ja[k])continue;const [a0,l0]=geo(Ja[k]),[a1,l1]=geo(Jc[k]);let d=a1-a0;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;const an=a0+d*e,l=lerp(l0,l1,e),o=from[k]?T[from[k]][1]:[lerp(Ja[k][0][0],Jc[k][0][0],e),lerp(Ja[k][0][1],Jc[k][0][1],e)];T[k]=[o,[o[0]+Math.cos(an)*l,o[1]+Math.sin(an)*l]]}
const bend=(F,J,z,O)=>{const near=f=>{let b=null,bd=9;for(const k in O)if(k[0]=='f'){const d=Math.abs(O[k][1][0]-f[1][0]);if(d<bd){bd=d;b=O[k]}}return b},t=F===A?e:1-e,D=F.m.names.map(n=>{let s=J[n],g=T[n];if(n[0]=='f'){const o=near(s);g=o?s.map((p,i)=>[lerp(p[0],o[i][0],t),lerp(p[1],o[i][1],t)]):s}if(!s||!g){s=J.spine;g=T.spine}
const [a0,l0]=geo(s),[a1,l1]=geo(g),k=clamp(l1/l0,.7,1.4),c=Math.cos(a1-a0)*k,w=Math.sin(a1-a0)*k;return [c,w,g[0][0]-s[0][0]*c+s[0][1]*w,g[0][1]-s[0][0]*w-s[0][1]*c]})
for(let i=0;i<F.m.n;i++){const w=F.m.wt[i],x=F.local[i*2]*z,y=F.local[i*2+1]*z;let X=0,Y=0;for(let b=0;b<D.length;b++){const q=w[b];if(q<.004)continue;const d=D[b];X+=q*(d[0]*x-d[1]*y+d[2]);Y+=q*(d[1]*x+d[0]*y+d[3])}F.local[i*2]=X/z;F.local[i*2+1]=Y/z}
if(F.quad&&T.wp){const s=J.wp,g=T.wp,d=geo(g)[0]-geo(s)[0],c=Math.cos(d),n=Math.sin(d),mv=p=>{const x=p[0]*z-s[0][0],y=p[1]*z-s[0][1];return [(g[0][0]+x*c-y*n)/z,(g[0][1]+x*n+y*c)/z]};F.quad=F.quad.map(mv);F.tip=mv(F.tip);F.grip=[g[0][0]/z,g[0][1]/z]}
if(F.hip)F.hip=[F.hip[0]+(T.hip[0][0]-J.hip[0][0])/z,F.hip[1]+(T.hip[0][1]-J.hip[0][1])/z]}
if(e<.5){bend(A,Ja,za,Jc);A.u=uo;return A}bend(C,Jc,zc,Ja);return C} // always one solid drawing, never two see-through ones
function weaponTrail(u){const w=u.wt;if(!w)return;const m=meshes[art(u)];if(!m)return;if(!stop){posed(u,null);const s=size(u),f=u.flip?-1:1,q=v=>[u.x+v[0]*s*f,u.z+u.h+v[1]*s];const a=q(m.grip),b=q(m.tip);w.p.push({g:a,an:Math.atan2(b[1]-a[1],b[0]-a[0]),L:Math.hypot(b[0]-a[0],b[1]-a[1]),t:time,i:u.img})}
w.p=w.p.filter(e=>time-e.t<w.life);if(w.p.length<2)return;const P=[];for(let i=0;i<w.p.length;i++){const A=w.p[i],B=w.p[i+1];const at=(g,an,L,t)=>P.push({a:[g[0]+Math.cos(an)*L*.42,g[1]+Math.sin(an)*L*.42],b:[g[0]+Math.cos(an)*L*1.04,g[1]+Math.sin(an)*L*1.04],t,i:A.i});if(!B||B.i!=A.i){at(A.g,A.an,A.L,A.t);continue}
// fill in between two frames along the arc the blade really travelled
let da=B.an-A.an;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;const k=Math.max(1,Math.ceil(Math.abs(da)/.1));for(let j=0;j<k;j++){const q=j/k;at([lerp(A.g[0],B.g[0],q),lerp(A.g[1],B.g[1],q)],A.an+da*q,lerp(A.L,B.L,q),lerp(A.t,B.t,q))}}
const n=P.length;if(n<3)return;for(let i=0;i<n;i++){const e=P[i],k=1-Math.pow(i/(n-1),.8);e.a=[lerp(e.a[0],e.b[0],k),lerp(e.a[1],e.b[1],k)]} // crescent: thin tail, full at the blade
const C=[...w.col,1];for(let i=0;i<n-1;i++){if(P[i].i!=P[i+1].i)continue;const u0=1-(time-P[i].t)/w.life,u1=1-(time-P[i+1].t)/w.life,a=toClip(...P[i].a),b=toClip(...P[i].b),c=toClip(...P[i+1].a),d=toClip(...P[i+1].b);for(const [p,x,y] of [[a,u0,0],[b,u0,1],[c,u1,0],[b,u0,1],[d,u1,1],[c,u1,0]])push(p[0],p[1],x*.96,y,C)}
flush(prog.slash,atlas.t,q=>{gl.uniform1f(q.seed,w.seed);gl.uniform1f(q.T,time*5)})}
function unitQuads(u,m,local,off,col,my=1){const s=size(u),f=u.flip?-1:1,x=u.x+off[0],y=u.z+u.h+off[1],g=m.idx,cl=[]
const sm=0; // bodies are never torn or stretched, speed is shown with after-images
for(let k=0;k<m.n;k++){let dx=0;if(sm){const back=f*local[k*2]/m.ar+.5,j=Math.floor(k/(GX+1));dx=-sm*Math.max(0,sm*f>0?1-back:back)*(.35+.9*Math.abs(Math.sin(j*12.9898)*43758.5%1))}cl.push(toClip(x+local[k*2]*s*f+dx,y+local[k*2+1]*s*my))}
for(let i=0;i<g.length;i++){const k=g[i];push(cl[k][0],cl[k][1],m.uv[k*2],m.uv[k*2+1],col)}}
function drawWeapon(u,F,col,set,my=1,ra=[0,1]){const t=tex[u.img+'w'];if(!rigs[u.img].w||u.bare||!t||!F.quad)return;const s=size(u),f=u.flip?-1:1,Q=F.quad,mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],[x0,x1]=ra,c=[mix(Q[0],Q[1],x0),mix(Q[0],Q[1],x1),mix(Q[3],Q[2],x1),mix(Q[3],Q[2],x0)].map(q=>toClip(u.x+q[0]*s*f,u.z+u.h+q[1]*s*my)),U=[[x0,0],[x1,0],[x1,1],[x0,1]];for(const i of [0,1,2,0,2,3])push(c[i][0],c[i][1],U[i][0],U[i][1],col);flush(prog.unit,t.t,q=>{set(q);gl.uniform2f(q.px,2/t.w,2/t.h)})}
// Authored cels are a rigid quad. Game time controls the exposure of each pose.
// Baked weapons stay straight. The procedural rig remains available on a cache miss.
// Whole drawings, with ground registration shared by the pose and run sheets.
// Numbers: 16-21 act, 32-39 jog, 48-53 guard, 56-61 sling, 64-69 enemy, 80-83 ready (everyone but Kael).
// Kael alone: 100-111 k3-run, 112-127 k3-guard, 128-143 k3-blade, 144-147 k3-draw. His sword is out in 128-141 and 145-147.
function sheet(u,i){
 if(i>=144)return 'k3-draw'
 if(i>=128)return 'k3-blade'
 if(i>=112)return 'k3-guard'
 if(i>=100)return 'k3-run'
 if(i>=80)return 'ready'+u.kind
 if(i>=64)return 'enemy'+u.kind
 if(i>=56)return 'sling'
 if(i>=48)return 'guard'+u.kind
 return (i>=32?'jog':'act')+u.kind
}
// Shared code plays 48-53 for every hero. Kael answers with his own drawings; any other low number is his stance.
const kaelCel={48:112,49:113,50:114,51:116,52:115,53:123}
const ownCel=(u,i)=>u.kind===0&&i<100?kaelCel[i]??112:i
// Opening poses a skill may skip because the fighter is already past them in the ready hold.
const readySwap=[[112,113,114,115,121,122],[52],[52,17,18],[52],[52],[52,57,58,59]]
function takeReady(u,ms=350){
 const base=u.kind?80:117,n=u.kind?3:4
 if(u.dead||!tex[sheet(u,base)])return false
 u.cels=null;u.ready={start:time,step:ms/n/1000,base,n}
 return true
}
function readyHold(u){const r=u.ready;return u.kind?83:121+Math.floor(Math.max(0,time-r.start-r.n*r.step)/.48)%2}
function readyCel(u){const r=u.ready,i=Math.max(0,Math.floor((time-r.start)/r.step));return i<r.n?r.base+i:readyHold(u)}
function playCels(u,keys){
 keys=keys.map(([i,ms])=>[ownCel(u,i),ms])
 if(u.ready){
  const hold=readyHold(u),swap=readySwap[u.kind]||[]
  for(const k of keys){if(!swap.includes(k[0]))break;k[0]=hold}
  u.ready=null
 }
 if(skipping){u.cels=null;return} // a pose from before the skip must not come back after it
 if(!keys.every(([i])=>tex[sheet(u,i)]))return
 let end=0
 u.cels={start:time,keys:keys.map(([frame,ms])=>[frame,end+=ms/1000])}
 u.relax=time+end
}
function celIndex(u){
 const k=u.kind,base=k>=6?64:k?48:112,loaded=tex[sheet(u,base)]
 if(skipping||u.dead)return loaded?base:-1
 if(u.cels){
  const t=time-u.cels.start
  for(const [idx,until] of u.cels.keys)if(t>=0&&t<until)return idx
  // Every await in a move rounds up to a frame, so at 2x on a slow phone a move can outlast its cels.
  // Kael's drawn sword stays in the last pose until the move plays on. Only a sheathing cel puts it away.
  const last=u.cels.keys[u.cels.keys.length-1]?.[0]
  if(k===0&&last>=128&&last!==142&&last!==143&&last!==144)return last
  u.cels=null
 }
 if(u.ready)return readyCel(u)
 if(u.run&&u.air<.01&&u.img==='u'+k){
  if(k===0){if(tex['k3-run'])return runCel(u)}
  else{
   if(u.walk<.28&&loaded)return 52
   if(tex['jog'+k])return 32+Math.floor(((u.gait/TAU%1)+1)%1*8)
  }
 }
 if(!loaded)return k===2&&tex.act2&&!u.run&&!u.air&&u.img==='u2'?16:-1
 if(k>=6)return 64
 if(k===0){
  // Rise through the four wide stances and exhale in reverse. Blink at rest.
  if(time<(u.relax||0)+.25)return 112
  const t=u.relax==null?time+(u.seed||0):time-u.relax,q=t%2.4
  if(q>.14&&q<.25&&Math.floor(t/2.4)%2===0)return 116
  return [112,113,114,115,114,113][Math.min(5,Math.floor(q/.4))]
 }
 // Let the neutral pose settle before the next breath. Heroes blink independently.
 if(time<(u.relax||0)+.25)return 48
 const t=time+(u.seed||0)
 if(t%4.83<.105)return 51
 const breath=t%2.56
 return breath<.56?48:breath<1.01?49:breath<1.52?50:breath<2.03?49:48
}
// Kael's idle and ready are one drawing, the approved k3-stance.webp, moved a little on every display frame:
// breathing and cape in idle, lower and leaning in when his turn comes. His soles never leave the ground.
const stanceCel=i=>i>=112&&i<125,stanceH=331/512*1.44,stanceW=stanceH*680/840,stanceX=.58
const ramp=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
function stanceLow(u,index){
 const goal=index===124?1.5:index===123?-1.1:index>=117?1:0,gap=time-(u.stT??-9)
 if(gap<0||gap>.07)u.stK=u.stT==null?goal:goal<0?-.35:Math.max(goal,.8) // coming out of another drawing he settles instead of popping
 else u.stK+=(goal-u.stK)*(1-Math.exp(-gap*(Math.abs(goal)>Math.abs(u.stK)?13:7)))
 u.stT=time;return u.stK
}
// One idle for every hero: the same slow breath, the same gust every 2.56 s. Feet and legs stay still, the chest
// lifts, the head follows, and whatever hangs behind the body streams back and up. h is height above the ground (0-1),
// back is how far behind the body a point lies (0 at the body, 1 at the cloth's tip), low is where cloth starts.
const IDLE=TAU/2.56
function idleAt(u,h,back,low){
 const t=(time+(u.seed||0))*IDLE,b=.5-.5*Math.cos(t),chest=ramp(h,.34,.74),cloth=Math.pow(back,1.25)*ramp(h,low,low+.2)*(1-ramp(h,.72,.88))
 const gust=.5-.5*Math.cos(t-.9-back*1.3),flap=Math.sin(t*2-back*5)
 return [-cloth*(.085*gust+.008*flap)-.003*chest*b,chest*.011*b+cloth*(.042*gust+.008*flap)]
}
// Left edge of the cloth in each hero's 384 px guard cell, the body line it hangs from, and how low it reaches.
const cloths=[,[.245,.40,.06],[.247,.40,.2],[.262,.40,.06],[.112,.38,.12],[.229,.40,.2]]
// Point on Kael's picture (0-1, y down) to an offset from his feet, in units of his size.
function stanceAt(u,x,y,low){
 const h=1-y,up=ramp(h,.3,.78),d=idleAt(u,h,clamp((.44-x)/.44),.27),cloth=Math.pow(clamp((.5-x)/.5),1.4)*ramp(h,.27,.42)*(1-ramp(h,.74,.86))
 return [(x-stanceX-.03*low*cloth+up*.05*low)*stanceW+d[0]*stanceH,(h+d[1]-ramp(h,.02,.34)*.052*Math.max(low,-.2)-up*.02*Math.abs(low)+cloth*.03*low)*stanceH]
}
function stanceMesh(u,index,sz,sign,sy,color,done){
 const low=u.stK||0,NX=14,NY=20,P=[]
 const at=(x,y)=>{const p=stanceAt(u,x,y,low);return toClip(u.x+p[0]*sz*sign,u.z+u.h+p[1]*sz*sy)}
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)P.push(at(i/NX,j/NY))
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const q=P[(j+b)*(NX+1)+i+a];push(q[0],q[1],(i+a)/NX,(j+b)/NY,color)}
 done(tex.u0)
 if(index===116&&tex['k3-blink']){for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const q=at((440+26*a)/680,(90+26*b)/840);push(q[0],q[1],a,b,color)}done(tex['k3-blink'])}
}
// The other heroes: their first guard drawing (or the blink), moved by the same idle.
function idleMesh(u,t,i,sz,sign,scale,sy,color,done){
 const c=cloths[u.kind],N=16,P=[],g=486/512,H=331/512
 for(let j=0;j<=N;j++)for(let k=0;k<=N;k++){const x=k/N,y=j/N,h=(g-y)/H,d=idleAt(u,Math.max(0,h),clamp((c[1]-x)/(c[1]-c[0])),c[2]);P.push(toClip(u.x+(x-220/512+d[0]*H)*sz*scale*sign,u.z+u.h+(g-y+d[1]*H)*sz*scale*sy))}
 for(let j=0;j<N;j++)for(let k=0;k<N;k++)for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const q=P[(j+b)*(N+1)+k+a];push(q[0],q[1],(i%3+(k+a)/N)/3,(Math.floor(i/3)+(j+b)/N)/2,color)}
 done(t)
}
function paintCel(u,index,dim){
 const foe=u.kind>=6,base=[144,128,112,100,80,64,56,48,32,16].find(n=>index>=n)
 const t=tex[sheet(u,index)],sz=u.s*(foe?1:depth(u.z)),sign=u.flip?-1:1
 const cols=base>=100||base===32?4:base===80?2:3
 const rows=t.h/(t.w/cols),i=index-base,x0=i%cols,y0=Math.floor(i/cols)
 const scale=foe?[1.55,1.55,1.5,1.42][u.kind-6]:base===100?runScale:base>100?kaelSize(index):1.44
 // A slow breath while the ready pose is held. The soles stay on the ground line.
 const breath=u.ready&&u.kind?1+.008*Math.sin((time-u.ready.start)*3.2):1
 const tint=u.tint.map((k,j)=>lerp(k,world.dimC[j],dim))
 const stance=base===112&&stanceCel(index)&&tex.u0
 if(stance)stanceLow(u,index)
 // Standing up to put the sword away takes a moment, and his feet stay where they were.
 const was=u.celWas
 if(index===142&&was===141)u.riseT=time
 u.celWas=index
  // Dropping into the draw takes a moment too.
 if(index===144&&was>=112&&was<125)u.riseT=time
 const into=ramp((time-(u.riseT??-9))/.1,0,1),rise=index===142?lerp(.89,1,ramp((time-(u.riseT??-9))/.16,0,1)):index>=144?lerp(1.14,1,into):1,foot=base===128&&index>=142?226/512:220/512
 const corners=[[0,0],[1,0],[1,1],[0,1]]
 function layer(fade,sy){
  const color=[...tint,u.a*fade],done=t=>flush(prog.unit,t.t,q=>{
   gl.uniform4fv(q.flash,world.sil?[...world.sil[1],1]:u.fill||u.flash)
   gl.uniform4f(q.rim,...u.rimC,world.sil?0:u.rim)
   gl.uniform2f(q.px,2/t.w,2/t.h)
   gl.uniform1f(q.burn,u.burn);gl.uniform3fv(q.burnC,u.burnC)
  })
  if(stance){stanceMesh(u,index,sz,sign,sy,color,done);return}
  if(base===48&&i<4&&cloths[u.kind]){idleMesh(u,t,i<3?0:3,sz,sign,scale,sy,color,done);return}
  for(const k of [0,1,2,0,2,3]){
   const [x,y]=corners[k],X=x-(foe?.5:foot),Y=486/512-y,p=toClip(u.x+X*sz*scale*sign,u.z+u.h+Y*scale*sz*sy*breath*rise)
   push(p[0],p[1],(x0+x)/cols,(y0+y)/rows,color)
  }
  done(t)
 }
 if(u.mirror)layer(u.mirror*.5,-.8)
 layer(1,1)
}

function drawUnit(u){
 if(u.a<=.003)return
 const d=world.dim*(u.lit?0:.72),cell=celIndex(u)
 if(cell>=0){paintCel(u,cell,d);return}
 // Keep the previous rig only if a drawing sheet fails to load.
 if(!tex[art(u)])return
 const F=frameOf(u);if(!F)return
 const m=F.m,T=u.tint,c=world.dimC
if((u.trail>0||u.smear)&&!stop){u.tt=(u.tt||0)+1;if(u.tt%2==0)ghosts.push({u:{...(F.u||u)},m,local:Float32Array.from(F.local),t:0,life:.24,x:u.x})}
const col=[lerp(T[0],c[0],d),lerp(T[1],c[1],d),lerp(T[2],c[2],d),u.a],t=tex[art(u)],set=q=>{if(world.sil)gl.uniform4f(q.flash,...world.sil[1],1);else gl.uniform4fv(q.flash,u.fill||u.flash);gl.uniform4f(q.rim,...u.rimC,world.sil?0:u.rim);gl.uniform2f(q.px,2/t.w,2/t.h);gl.uniform1f(q.burn,u.burn);gl.uniform3fv(q.burnC,u.burnC)},body=(c,s1,s2,my)=>{const v=F.u||u;drawLegs(v,F,true,c,s1,my);drawLegs(v,F,false,c,s1,my);unitQuads(v,m,F.local,[0,0],c,my);flush(prog.unit,tex[art(v)].t,s1);drawWeapon(v,F,c,s2,my)};if(u.mirror){const rc=[col[0]*.55,col[1]*.55,col[2]*.6,u.a*u.mirror];const s2=q=>{set(q);gl.uniform4f(q.rim,0,0,0,0)};body(rc,s2,s2,-.8)}weaponTrail(u);body(col,set,set);}
function drawGhosts(){for(const g of ghosts){const a=(1-g.t/g.life)*.5*g.u.a;unitQuads(g.u,g.m,g.local,[0,0],[1,1,1,a]);flush(prog.unit,tex[g.m.name].t,q=>{gl.uniform4f(q.flash,...g.u.trailC,.8);gl.uniform4f(q.rim,0,0,0,0);gl.uniform1f(q.burn,0)})}}
function drawSlash(s){const k=clamp(s.t/s.life),hd=ease.out(clamp(k/.42)),tl=ease.in(clamp((k-.25)/.75))*.96,N=26,al=1-ease.in(clamp((k-.45)/.55)),c=Math.cos(s.tilt),n=Math.sin(s.tilt),P=[]
for(let i=0;i<=N;i++){const q=lerp(tl,hd,i/N),a=s.a0+s.sweep*q,taper=Math.sin(clamp(i/N)*Math.PI*.5)*(1-(i/N)**9),wd=s.w*taper,R=s.r
for(const [rr,v] of [[R-wd,0],[R+wd*.16,1]]){const ex=Math.cos(a)*rr,ey=Math.sin(a)*rr*s.sq;P.push([...toClip(s.x+ex*c-ey*n,s.y+ex*n+ey*c),i/N,v])}}
const C=[...s.col,al];for(let i=0;i<N;i++){const a=P[i*2],b=P[i*2+1],e=P[i*2+2],f=P[i*2+3];for(const p of [a,b,e,b,f,e])push(p[0],p[1],p[2],p[3],C)}
flush(prog.slash,atlas.t,u=>{gl.uniform1f(u.seed,s.seed);gl.uniform1f(u.T,time*5)})}
function drawParts(layer){for(const p of parts){if(p.layer!=layer||p.t<0)continue;const k=p.t/p.life,a=p.a*(p.fi?clamp(k/p.fi):1)*(1-ease.in(clamp((k-p.fo)/(1-p.fo)))),z=lerp(p.s0,p.s1,ease[p.se](k))
let w=z*p.wx,h=z*p.wy,r=p.rot;if(p.stretch){const v=Math.hypot(p.vx,p.vy);r=Math.atan2(p.vy,p.vx);w=z*(1+v*p.stretch)*p.wx}
quad(p.tex,p.x,p.y,w,h,r,p.col,a,p.add,p.sq,1,layer=='screen')}
for(const s of sprites)if(s.layer==layer&&s.a>0&&!s.cel&&!s.sheet&&(s.follow?follow(s):1,1))quad(s.tex,s.x,s.y,s.w*(s.s??1),s.h*(s.s??1),s.rot||0,s.col,s.a,s.add,s.sq||1,1,layer=='screen')
flush(prog.quad,atlas.t);drawPictures(layer);for(const s of sprites)if(s.cel&&s.layer==layer&&s.a>0)drawCel(s)}
// Cells of a loaded picture sheet, drawn as sprites. In each layer they come after the atlas sprites.
// Columns and rows of each sheet. Sheets that are not listed are 4x4.
const sheetGrid={fx6:[4,2],fx7:[4,2],fx8:[4,2],'fx-parcel':[4,2]}
function pictureCell(s){
 const p=s.seq;if(!p)return s.cell
 let t=time-p.start;if(p.loop)t%=p.end
 for(const [cell,until] of p.keys)if(t<until)return cell
 return p.keys[p.keys.length-1][0]
}
function drawPictures(layer){
 let bound=null
 for(const s of sprites){
  const t=s.sheet&&s.layer===layer&&s.a>0&&tex[s.sheet];if(!t)continue
  if(bound&&bound!==t)flush(prog.quad,bound.t)
  bound=t
  if(s.follow){s.x=s.follow.x+(s.ox||0);s.y=s.follow.z+s.follow.h+(s.oy||0)}
  const [cols,rows]=sheetGrid[s.sheet]||[4,4],i=pictureCell(s),cx=i%cols,cy=Math.floor(i/cols),ex=1/t.w,ey=1/t.h
  const w=s.w*s.s,h=(s.h??s.w)*s.s,c=Math.cos(s.rot),n=Math.sin(s.rot),color=[s.col[0]*s.a,s.col[1]*s.a,s.col[2]*s.a,s.add?0:s.a]
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const a=(u-s.ax)*w*(s.flip?-1:1),b=(s.ay-v)*h,x=s.x+a*c-b*n,y=s.y+a*n+b*c,p=layer==='screen'?[x/(view.w/2),y/(view.h/2)]:toClip(x,y)
   push(p[0],p[1],(cx+u)/cols+(u?-ex:ex),(cy+v)/rows+(v?-ey:ey),color)
  }
 }
 if(bound)flush(prog.quad,bound.t)
}
// Tip coordinates in the painted cells keep effects attached as drawings change.
const celTips={
 1:[[.24,.82],[.26,.78],[.28,.87],[.23,1.05],[.53,.82],[.15,.86]],
 2:[[.23,.45],[.37,.60],[.5,.664],[.473,.738],[.427,.87],[.39,.71]],
 3:[[.32,.3],[.29,.65],[.34,.92],[.31,.96],[.46,.78],[.54,.67]]
}
// Kael's sword in k3-blade.webp: guard x, y and tip x, y in pixels of each 512 px cell.
// Kael's sheets were drawn at slightly different sizes. These keep his head and shoulders close to k3-stance.webp.
const kaelScale=1.44,kaelSize=i=>kaelScale*(i<128?.88:i===128?.96:i<142?1.08:1),kaelSword=[
 [299,253,226,310],[256,412,340,485],[295,252,372,172],[155,230,53,260],
 [260,228,340,155],[313,429,402,495],[150,325,43,326],[240,406,339,448],
 [310,358,412,395],[322,321,432,320],[230,321,154,241],[248,232,325,157],
 [260,361,349,426],[176,353,251,431],[260,302,239,321],
 null,null,[243,335,222,357],[237,307,185,348],[273,400,348,467]]
// Pommel on the idle, ready, recoil, landing and victory drawings.
const kaelHilt=[[309,299],[309,296],[309,295],[309,293],[309,299],[309,299],[305,293],[301,293],[301,299],[301,299],[300,300],[271,261],[285,322],[293,291],[286,292],[308,298]]
// World points of his guard and tip, or nothing while the sword is in its sheath.
function swordAt(u,index){
 const p=index>=128&&kaelSword[index-128];if(!p||index===144)return
 const z=u.s*depth(u.z)*kaelSize(index)/512,at=(x,y)=>[u.x+(x-220)*z*(u.flip?-1:1),u.z+u.h+(486-y)*z]
 return [at(p[0],p[1]),at(p[2],p[3])]
}
function paintedTip(u,index=celIndex(u)){
 const z=u.s*depth(u.z)
 if(u.kind===0&&index>=0){const w=swordAt(u,index);if(w)return w[1]
  if(stanceCel(index)&&tex.u0){const p=stanceAt(u,.80,.352,u.stK||0);return [u.x+p[0]*z*(u.flip?-1:1),u.z+u.h+p[1]*z]}
  const [x,y]=index===143?[287,287]:index===144?[270,340]:kaelHilt[index-112]||kaelHilt[0]
  const k=kaelSize(index)*z/512;return [u.x+(x-220)*k*(u.flip?-1:1),u.z+u.h+(486-y)*k]}
 const a=u.kind===5&&index===60?[.39,.75]:celTips[u.kind]?.[index-16];if(!a)return
 return [u.x+a[0]*z*(u.flip?-1:1),u.z+u.h+a[1]*z]
}
function follow(s){const u=s.follow
 if(s.at==='edge'&&u.kind===0){
  const w=swordAt(u,celIndex(u));if(!w){s.w=s.h=0;return} // no fire on a sheathed sword
  s.h=.36*u.s*s.size;s.w=s.h*.72
  s.x=lerp(w[0][0],w[1][0],s.q);s.y=lerp(w[0][1],w[1][1],s.q)+s.h*.31;return
 }
 if(s.at==='tip'){const a=paintedTip(u);if(a){[s.x,s.y]=a;return}}const m=frameOf(u);if(!m?.tip)return;const z=size(u),f=u.flip?-1:1,q=v=>[u.x+v[0]*z*f,u.z+u.h+v[1]*z];if(s.at=='blade'){const a=q(m.grip),b=q(m.tip),L=Math.hypot(b[0]-a[0],b[1]-a[1]);s.x=lerp(a[0],b[0],.62);s.y=lerp(a[1],b[1],.62);s.rot=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2;s.h=L*1.75;s.w=L*.62}
else if(s.at=='edge'){const a=q(m.grip),b=q(m.tip),L=Math.hypot(b[0]-a[0],b[1]-a[1]);s.h=L*s.size;s.w=Math.max(s.h*.7,L*.2);s.x=lerp(a[0],b[0],s.q)+(s.rot||0)*-s.h*.3;s.y=lerp(a[1],b[1],s.q)+s.h*.31}
else if(s.at=='tip')[s.x,s.y]=q(m.tip);else{s.x=u.x+(s.ox||0);s.y=u.z+u.h+(s.oy||0)}}
function drawCel(s){if(s.follow)follow(s);const c=Math.cos(s.rot||0),n=Math.sin(s.rot||0),w=s.w*(s.s??1)*(s.fx||1),h=s.h*(s.s??1),P=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>toClip(s.x+a*w*c-b*h*n,s.y+(a*w*n+b*h*c)*(s.sq||1)));const U=[[0,0],[1,0],[1,1],[0,1]];for(const i of [0,1,2,0,2,3])push(P[i][0],P[i][1],U[i][0],U[i][1],[1,1,1,s.a]);const id=s.shape==='bird'?'bird'+Math.floor((time-s.born)*20)%9:s.shape==='claws'?'claws'+Math.round(clamp(s.grip||0)*8):s.shape
const t=AT[id]||[0,0,1,1]
flush(prog.cel,atlas.t,u=>{gl.uniform1f(u.k,s.k);gl.uniform1f(u.T,time);gl.uniform1f(u.seed,s.seed);gl.uniform1f(u.mode,s.cel-1);gl.uniform3fv(u.c1,s.c[0]);gl.uniform3fv(u.c2,s.c[1]);gl.uniform3fv(u.c3,s.c[2]);gl.uniform4f(u.rc,t[0],t[1],t[2]-t[0],s.wob??1)})}
// Living illustration for the lobby: cloth, hair, breathing and blinking on one painting.
function drawLive(v){const t=tex[v.img],N=44;if(!t)return;const P=[],T=time,[x0,y0,w,h]=v.box
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,q=j/N;let dx=0,dy=0;const br=Math.sin(T*1.7),up=clamp((.97-q)/.6);dy+=br*.0042*up;dx+=br*.001*up
const cl=Math.pow(clamp((.4-u)/.4),1.35)*clamp((q-.13)/.06)*clamp((.62-q)/.1)*(1-clamp((u-.16)/.07)*clamp((q-.37)/.05));dy+=cl*(.030*Math.sin(T*2.5+u*11)+.012*Math.sin(T*4.1+u*19+q*9));dx+=cl*.016*Math.sin(T*2+q*9+u*5)
const hd=clamp((.3-q)/.1),a=.016*Math.sin(T*.8)*hd+v.nod*.02*hd;dx+=-(q-.3)*a*1.2;dy+=-(u-.6)*a*.85
const fd=Math.hypot((u-.66)*1,(q-.17)*1.1),hr=clamp((fd-.085)/.13)*clamp((.3-q)/.06)*clamp((u-.3)/.08);dx+=hr*(.0075*Math.sin(T*3+q*26+u*9)+.003*Math.sin(T*5.3+u*31));dy+=hr*.005*Math.sin(T*2.6+u*22)
P.push([...toClip(x0+(u+dx)*w,y0+(1-q+dy)*h,v.par),u,q])}
const C=[...v.tint,1];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;for(const q of [k,k+1,k+N+1,k+1,k+N+2,k+N+1])push(...P[q],C)}
flush(prog.live,t.t,u=>{const b=((T*.31)%1)*3.2,c=((T*.31+.02)%5)<1?0:1;let l=b<.16?Math.sin(b/.16*Math.PI):0;if(v.shut)l=1;gl.uniform1f(u.lid,l);gl.uniform4fv(u.e1,v.eyes[0]);gl.uniform4fv(u.e2,v.eyes[1]);gl.uniform3fv(u.skin,v.skin)})}

function render(){
if(!gl||lost||!W)return;V=[];draws=0
gl.bindFramebuffer(gl.FRAMEBUFFER,fbo[0].f);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
const sil=world.sil;if(sil){fsq([...sil[0],1]);flush(prog.quad,white1.t)}else{background();scene(world.scene);drawParts('back')}
const list=[...units.values()].sort((a,b)=>(b.z-(b.front||0)*9)-(a.z-(a.front||0)*9))
for(const u of list)if(u.a>.01&&u.shadow){const k=u.a*u.shadow*(1-u.burn),hi=clamp(u.h*.5,0,.75),z=size(u),m=meshes[art(u)];quad('soft',u.x,u.z+.035*u.s,u.sw*u.s*1.12*(1-hi*.5),.25*u.s,0,[.01,0,.04],.6*k*(1-hi*.5),false);if(m&&u.h<.12&&celIndex(u)<0)for(const f of m.r.feet)quad('soft',u.x+(f[0]-.5)*m.ar*z*(u.flip?-1:1),u.z+(1-f[1])*z*.6,.34*u.s,.085*u.s,0,[0,0,.02],.75*k*(1-.7*u.walk),false)}
flush(prog.quad,atlas.t);drawParts('ground');if(world.live){const A=world.art?.box,L=world.live;if(A){L.box=[A[0],A[1],A[2]*L.w,A[3]];drawLive(L)}}drawGhosts();for(const u of list)drawUnit(u)
drawParts('world');for(const s of slashes)drawSlash(s);drawParts('top');drawParts('screen')
// bloom and grade
gl.disable(gl.BLEND);const pass=(pr,src,dst,set)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);fsq();flush(pr,src.t,set)}
pass(prog.down,fbo[0],fbo[1],u=>gl.uniform2f(u.px,2/W,2/H))
for(const k of [1,2.2]){pass(prog.blur,fbo[1],fbo[2],u=>gl.uniform2f(u.px,k/fbo[1].w,0));pass(prog.blur,fbo[2],fbo[1],u=>gl.uniform2f(u.px,0,k/fbo[1].h))}
pass(prog.post,fbo[0],null,u=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,fbo[1].t);gl.uniform1i(u.g,1);gl.uniform1f(u.bloom,post.bloom);gl.uniform1f(u.ab,post.ab+shake.a*.12);gl.uniform1f(u.rad,post.rad);gl.uniform1f(u.inv,post.inv);gl.uniform1f(u.bars,post.bars);gl.uniform1f(u.vig,post.vig);gl.uniform1f(u.sat,post.sat);gl.uniform1f(u.time,real%7);gl.uniform2f(u.ctr,post.cx,post.cy);gl.uniform4f(u.flash,post.flash[0],post.flash[1],post.flash[2],Math.pow(post.flash[3],1.7));gl.uniform4f(u.inkA,...post.inkA,1);gl.uniform4f(u.inkB,...post.inkB,1);gl.activeTexture(gl.TEXTURE0)})}

/* ---------- API ---------- */
function build(){prog={};for(const k in FS)prog[k]=mk(FS[k]);buf.v=gl.createBuffer();gl.bindVertexArray(gl.createVertexArray());gl.bindBuffer(gl.ARRAY_BUFFER,buf.v);for(const [i,n,o] of [[0,2,0],[1,2,8],[2,4,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)}tex={};fbo=[];W=H=0;makeAtlas()}
function mount(el){ // one canvas lives for the whole session and is moved into each battle
if(!cv){cv=document.createElement('canvas');cv.className='gl';try{gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(gl)build();else reason='no WebGL2'}catch(e){console.warn(e);gl=null;reason=String(e.message||e).slice(0,160)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{build();lost=false;preload([...wanted],true)})
document.addEventListener('visibilitychange',()=>{last=0})}
el.prepend(cv);layout();if(!running){running=true;last=0;requestAnimationFrame(frame)}return !!gl}
const wanted=new Set()
// Kael has no separate attack, run body or leg pictures, so a0, r0 and g0 are dropped from any list.
function preload(list,guardOnly=false){list=[...new Set(list)].filter(n=>!/^[arg]0$/.test(n));for(let k=0;k<10;k++)if(list.includes('u'+k)){
 if(k>=6)list.push('enemy'+k)
 else if(!k)list.push('k3-guard','k3-blink',...(guardOnly?[]:['k3-run','k3-blade','k3-draw']))
 else {list.push('guard'+k);if(guardOnly)continue;list.push('jog'+k,'act'+k);if(k===5)list.push('sling')}
}return Promise.all([...new Set(list)].map(n=>{wanted.add(n);return texture(n,n=='ruins'||n=='sky')}))}
async function frame(t){
if(!running)return;if(!cv.isConnected){running=false;return}
const gap=last?t-last:16,dt=Math.min(.05,gap/1000);last=t
// Drop the render resolution a step when the phone can't hold a smooth rate.
if(gap<250){slowN=Math.max(0,slowN+(gap>24?1:-.5));if(slowN>45&&quality>.5){quality*=.8;slowN=0}}
if(skipping){for(let i=0;i<240&&skipping;i++){stop=0;step(.05);for(let k=0;k<6;k++)await null}}
else step(dt*speed)
if(t-drawn>=(cap?1000/cap-3:0)&&layout()){drawn=t;render();onFrame?.()}requestAnimationFrame(frame)}
function unit(id,o){const u={id,x:0,z:0,h:0,s:1,a:1,face:1,flip:false,foe:false,img:'u0',pose:zero(),tint:[1,1,1],flash:[1,1,1,0],fade:7,rim:0,rimC:[1,1,1],burn:0,burnC:[1,.5,.2],lit:false,shadow:1,sw:.95,calm:1,rate:1,seed:rnd(9),fps:0,smear:0,walk:0,run:false,gait:0,gaitRate:0,air:0,pace:false,mix:null,sm:null,mirror:0,hot:null,fill:null,bare:false,wt:null,trail:0,trailC:[1,1,1],front:0,px:0,ph:0,vel:0,c1:0,c2:0,c1v:0,c2v:0,...o};u.px=u.x;let img=u.img
Object.defineProperty(u,'img',{enumerable:true,get:()=>img,set(v){if(v==img)return;if(!skipping&&meshes[v]&&u.a>.5)u.mix={u:{img,pose:{...u.pose},sm:{...(u.sm||u.pose)},run:u.run,air:u.air,walk:u.walk,gait:u.gait,kind:u.kind},t:time,d:v[0]=='a'?.12:.18,x:u.x,h:u.h,s:u.s,flip:u.flip};img=v;u.sm=null}})
units.set(id,u);return u}
function part(o){const p={x:0,y:0,vx:0,vy:0,ax:0,ay:0,drag:0,t:0,life:.5,s0:.2,s1:0,se:'lin',rot:0,vr:0,tex:'glow',col:[1,1,1],a:1,add:true,fi:0,fo:.3,stretch:0,wx:1,wy:1,sq:1,layer:'world',floor:null,...o};if(parts.length<900)parts.push(p);return p}
function burst(n,f){for(let i=0;i<n;i++)part(f(i,n))}
function slash(o){slashes.push({x:0,y:0,r:.8,w:.35,a0:2.4,sweep:-3.4,tilt:0,sq:.45,col:[1,.3,.2],life:.3,t:0,seed:rnd(50),...o})}
function sprite(o){const s={k:0,seed:rnd(40),tex:'glow',x:0,y:0,w:1,h:1,rot:0,col:[1,1,1],a:1,add:true,layer:'world',s:1,...o};sprites.push(s);s.kill=()=>{sprites=sprites.filter(q=>q!=s)};return s}
// One cell of a picture sheet loaded with preload: S.picture('fx0',{cell:3,x,y,w:1.5}). Takes everything a sprite does, and:
//   w is the width of the whole cell in world units (h follows it), ax and ay the point of the cell that sits on x, y
//   (fractions from the top left, default the middle), flip mirrors it, follow with ox and oy sticks to a fighter.
//   add:true is for art painted on black, the default is for art with transparency.
// play([[cell, ms], ...]) shows cells in turn on game time and holds the last one. The promise ends with the sequence,
// so p.play(keys).then(p.kill) removes it. play(keys,true) repeats until the next play or kill.
function picture(name,o){
 const s=sprite({sheet:name,cell:0,h:null,add:false,ax:.5,ay:.5,...o})
 s.play=(keys,loop=false)=>{let end=0;s.seq={start:time,loop,keys:keys.map(([cell,ms])=>[cell,end+=ms/1000]),end};return loop?Promise.resolve():wait(end*1000)}
 return s
}
function reset(){gen++;tweens=[];parts=[];slashes=[];sprites=[];ghosts=[];units.clear();Object.assign(cam,{x:0,y:0,z:1,r:0});shake.a=0;stop=0;slow=1;skipping=false;Object.assign(world,{dim:0,dimC:[.02,.02,.06],scene:null,art:null,live:null,sil:null,lift:0,scroll:0});cap=0;time=0;Object.assign(post,{bloom:.75,ab:0,rad:0,inv:0,bars:0,vig:.35,sat:1,cx:.5,cy:.5,flash:[1,1,1,0]})}
function settle(){for(const u of units.values())u.cels=u.ready=null; // end of an action: nothing from a skipped scene may linger
sprites=[];world.scene=null;world.art=null;world.sil=null;skipping=false;slow=1;stop=0;Object.assign(post,{bloom:.75,ab:0,rad:0,inv:0,bars:0,sat:1,cx:.5,cy:.5})}
return {TAU,legs,paintedTip,playCels,celIndex,ready:takeReady,strideOf,runGait,stride,clamp,lerp,rnd,ease,hex,zero,rigs,meshes,cam,post,world,units,view,shake,tw,wait,spring,part,burst,slash,sprite,picture,pictureCell,cel:(mode,o)=>sprite({cel:mode+1,add:false,...o}),unit,mount,preload,reset,settle,clearFx(){parts=[];slashes=[];sprites=[];ghosts=[]},project,depth,step,render,layout,ghostsClear:()=>ghosts=[],
anchor(u,k){if(k==='tip'){const a=paintedTip(u);if(a)return a}const r=rigs[u.img],m=meshes[u.img],q=k=='tip'?r.arm[2]:k=='hand'?r.arm[1]:k=='head'?r.neck:r.hip,s=size(u),ar=m?m.ar:1;return [u.x+(q[0]-.5)*ar*s*(u.flip?-1:1),u.z+u.h+(1-q[1])*s]},
hitstop:s=>{if(!skipping)stop=Math.max(stop,s)},kick:a=>{shake.a=Math.max(shake.a,a)},flash:(c,a=1)=>{post.flash=[...c,a]},
tipOf(u){const s={follow:u,at:'tip',x:u.x,y:u.z+u.h+.5*u.s};posed(u,null);follow(s);return [s.x,s.y]},get gl(){return gl},get reason(){return reason},get draws(){return draws},get parts(){return parts.length},get time(){return time},get W(){return W},get H(){return H},
set speed(v){speed=v},set cap(v){cap=v},halt(o){tweens=tweens.filter(t=>t.o!==o)},floorTop,set slow(v){slow=v},get slow(){return slow},set skip(v){skipping=v},get skip(){return skipping},set onFrame(f){onFrame=f},stopLoop(){running=false},startLoop(){if(!running){running=true;last=0;requestAnimationFrame(frame)}}}
})()
