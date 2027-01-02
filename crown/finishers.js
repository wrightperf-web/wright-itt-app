// Finishers. The battle models do all the acting: no portrait cut-ins. Every script is a short storyboard of shots.
// Each hero has an opening, a place, a hit sheet (fx0 to fx5) and an ending that nobody else uses.
(()=>{
const {S,tw,wait,E,rnd,cam,post,world,view,part,burst,slash,sprite,TAU,lerp,hex,col,foeCol,white,pose,mid,look,dim,dust,embers,ring,crack,circle,gather,calmDown,sfx,still,outro,zone,confetti,field}=Moves.kit,ui=Moves.ui
// dark, middle and hot tones for the drawn effects
const pal=[['#6e0c1a','#ff4326','#ffe79a'],['#a85f18','#ffcb4d','#fffbe2'],['#0a5246','#38eb9b','#ecffe2'],['#25094f','#9c36ff','#f4d4ff'],['#183a94','#5cb4ff','#ffffff'],['#9a2f0c','#ff9426','#fff1ac']].map(a=>a.map(hex))
const foePal={6:['#4a0410','#ff2740','#ffc0a0'],7:['#0c2c66','#4fb0ff','#f0fbff'],8:['#260650','#a03cff','#f6d0ff'],9:['#6a1404','#ff6a1c','#ffe78a']};for(const k in foePal)foePal[k]=foePal[k].map(hex)
const CY=()=>view.h*(.5-view.base),big=()=>view.portrait?.74:1,unitP=()=>Math.max(view.w,view.h)/2

/* ---------- shots ---------- */
// A scene with nobody else in it. The next alone or toField ends it.
function alone(u,scene,o={}){u.cels=null;S.clearFx();S.halt(cam);world.sil=null;world.art=null;world.scene={amt:1,t0:0,...scene};for(const v of S.units.values())if(v!=u){v.hide=v.hide??v.a;v.a=0}const s=(o.s||1.3)*big();Object.assign(u,{x:(o.x||0)*view.w/2,z:0,s,h:CY()+(o.y??-.3)*(view.portrait?view.h*.42:view.h),shadow:0,lit:true,a:1,mirror:scene.mode==6?.5:0,walk:0,run:false,fill:o.fill||null,flip:!!o.flip,rim:o.rim??0,smear:0,fps:12,trail:0});if(o.img)u.img=o.img;Object.assign(u.pose,S.zero(),o.pose||{});Object.assign(cam,{x:0,y:0,z:o.z||1,r:o.r||0})}
// A painting behind the hero. Pixel ix, iy of it goes to the world point x, y, or as near as the edges allow.
// Returns the world point of any pixel, so feet can meet painted ground.
const paintings={sky:[1198,601],ruins:[2048,1153]}
function painted(img,ix,iy,x,y,span,tint){
const [W,H]=paintings[img],h=Math.max(view.h*1.04,view.w*span*H/W),w=h*W/H,half=view.w/w/2,low=view.h*view.base
const fx=S.clamp(ix/W-x/w,half,1-half),fy=S.clamp(((1-iy/H)*h-y-low)/(h-view.h))
world.scene=null;world.art={img,span,fx,fy,par:1,tint}
return (px,py)=>[(px/W-fx)*w,(1-py/H)*h-low-(h-view.h)*fy]}
// Jump to a new spot next to the target and leave a wisp of smoke.
function appear(u,x,z,h=0,flip=false){u.px=x;Object.assign(u,{x,z:Math.max(-.05,z),h,flip,a:1,front:1,lit:true,rim:.35});part({tex:'smoke',x,y:z+h+.4,col:u.rimC,life:.25,s0:.6,s1:1.1,a:.5,rot:rnd(6)})}
// Back to the battlefield, hero at home.
function toField(u,i,T,d=.9,sc){u.cels=null;S.clearFx();S.halt(cam);S.flash(pal[i][2],.85);world.art=null;field(u);dim(d,1,pal[i][0].map(v=>v*.2));world.scene=sc||null;T.forEach(v=>v.lit=true);u.fps=12;u.rimC=col[i][1]}
const reach=t=>.42*t.s+.34
// Plays cells of an effect sheet once. fx0, fx1 and fx2 are painted on black and need add:true. fx3 to fx5 are transparent.
function show(sheet,keys,o){const f=S.picture(sheet,o);f.play(keys).then(f.kill);return f}
const fade=(o,ms)=>tw(o,{a:0},ms).then(o.kill)
// The last hit ends a skip. Tells whether there was one: the ending is left out then.
function arrive(){const was=S.skip;S.skip=false;ui.cine(true);return was}
// Several enemies: each gets its own small hit besides the big one in the middle.
const each=(T,f)=>{if(T.length>1)T.forEach((v,k)=>wait(40+k*50).then(()=>f(v)))}
const closer=(...a)=>{S.halt(cam);return look(...a)}

/* 0 Kael: Scarlet Dawn. One breath, the draw splits the dark, and the cuts only land when the sword is home. */
const cut=(x,y,w,rot,flip)=>show('fx0',[[8,30],[9,40],[10,75],[11,110]],{x,y,w,rot,flip,add:true,layer:'top'})
Moves.hero[0][2]=async(u,t,T,H)=>{const P=pal[0],[c,c2]=col[0],k0=u.s*S.depth(u.z)
// a. in, and out
ui.cine(true);ui.title('Scarlet Dawn',0);u.lit=true;u.front=1;dim(.94,700,[.02,0,.01]);look(u.x+.1,u.z+.52,2.2,850,.96)
S.playCels(u,[[121,500]]);await wait(460)
S.playCels(u,[[122,600]]);burst(5,i=>({tex:'smoke',add:false,col:[.8,.82,.9],a:.35,x:u.x+.21*k0,y:u.z+.78*k0,vx:rnd(.25,.5),vy:rnd(-.02,.1),t:-i*.05,life:.55,s0:.05,s1:.26,rot:rnd(6),fo:.1}));await wait(480)
// b. nothing but black, then the draw
alone(u,{mode:5,a:[.01,0,.005],b:[.05,0,.012],d:[.16,.015,.025]},{s:1.6,z:1.02});u.h=CY()-.5*u.s;u.rimC=c2
sprite({tex:'soft',col:P[0],layer:'ground',x:0,y:u.h+.03,w:2.6*u.s,h:.2*u.s,a:.45});tw(cam,{z:1.12},430,E.lin)
S.playCels(u,[[122,190],[121,250],[144,70],[145,50],[146,50],[147,70],[130,830]]);await wait(330)
{const q=S.paintedTip(u,121);part({tex:'star',x:q[0],y:q[1],col:white,life:.2,s0:0,s1:.7,se:'sin',layer:'top'})}await wait(110)
sfx('draw');await wait(165)
S.flash(P[2],.9);S.kick(.12);sfx('slash');tw(world.scene,{b:[.5,.04,.06],d:[1,.34,.18]},140);show('fx0',[[1,35],[2,45],[3,130],[4,90],[5,90],[6,110]],{x:.3*u.s,y:u.h+.62*u.s,w:2.7*big(),rot:.25,flip:true,add:true,layer:'top'});embers(.3*u.s,u.h+.3*u.s,c2,26,2.4,1.2);S.hitstop(.09);await wait(390)
// c. three real cuts
const [x,z]=zone(T),R=reach(t);toField(u,0,T);look(t.x,t.z+.5,1.45,1,.8)
appear(u,t.x-R,t.z);S.playCels(u,[[131,95],[132,45],[133,400]]);await wait(105);sfx('slash');cut(t.x,t.z+.55,2.7,-.5,true);H.hit(.1,{pow:.9,stop:.05,quiet:true});S.kick(.05);sfx('hit');await wait(165)
appear(u,t.x+R,t.z,0,true);S.playCels(u,[[134,60],[135,45],[136,400]]);await wait(75);sfx('slash');cut(t.x,t.z+.5,2.7,.6,false);H.hit(.1,{pow:.8,stop:.05,quiet:true,still:true});S.kick(.05);sfx('hit');await wait(165)
appear(u,t.x-R-.1,t.z,.7);S.playCels(u,[[131,105],[132,40],[133,400]]);tw(u,{h:0,x:t.x-R+.1},120,E.in);await wait(120);sfx('slash');cut(t.x,t.z+.45,3.1,-1.1,true);dust(u.x,u.z,6);H.hit(.14,{pow:1.2,stop:.07,quiet:true});S.kick(.08);sfx('hit');await wait(190)
// d. past them in one step. Nothing seems to happen, then the cuts catch up.
appear(u,t.x-R-.3,t.z);S.playCels(u,[[134,120],[137,900]]);await wait(110);sfx('whoosh');dust(u.x,u.z,7)
closer(x+.5,z+.5,1.12,260,.6);part({tex:'streak',x,y:z+.5,col:white,life:.26,s0:.5,s1:.2,wx:view.w*1.6,wy:.3,layer:'top'});await tw(u,{x:x+(view.portrait?.85:1.55),z:Math.max(0,z-.2)},120,E.in)
S.playCels(u,[[135,3000]]);u.rim=0;dust(u.x,u.z,5);S.flash(white,.45);world.scene={mode:5,amt:.95,a:[.05,0,.01],b:[.34,.02,.05],d:[.6,.08,.06],t0:0};T.forEach(v=>{v.fill=[.06,0,.02,1]});await wait(110)
for(let k=0;k<10;k++){const v=T[k%T.length],y=v.z+.5*v.s,o=sprite({tex:'streak',layer:'top',x:v.x+rnd(-.1,.1),y,w:3.2,h:.09,rot:rnd(-1.3,1.3),col:k%3?c2:white});tw(o,{h:.01,a:0},170,E.in).then(o.kill);cut(v.x+rnd(-.2,.2),y+rnd(-.15,.15),2.1,rnd(6),k%2>0);sfx('slash');S.kick(.02);H.hit(.035,{pow:.4,stop:.01,still:true,quiet:true});await wait(46)}
await wait(90)
// e. flick, turn the blade, slide it home
S.playCels(u,[[140,130],[141,120],[142,160],[143,1500]]);wait(255).then(()=>sfx('sheathe'));await wait(415)
// f. the click
arrive();S.playCels(u,[[143,540],[112,1060]]);sfx('click');T.forEach(v=>{v.fill=null})
{const q=S.paintedTip(u,143);part({tex:'star',x:q[0],y:q[1],col:white,life:.25,s0:0,s1:1,se:'sin',layer:'top'})}
const W=view.portrait?2.4:2.8,main=[[0,40],[1,45],[2,55],[3,90],[4,80],[5,80],[6,90],[7,110],[12,130],[13,140],[14,160],[15,160]]
show('fx0',main,{x,y:z+.6,w:W,rot:-.3,flip:true,add:true,layer:'top'});wait(70).then(()=>{show('fx0',main.slice(1,8),{x,y:z+.6,w:W*.85,rot:.5,add:true,layer:'top'});S.kick(.1)});each(T,v=>cut(v.x,v.z+.5*v.s,2.6,rnd(6)))
world.scene.b=[.62,.06,.06];world.scene.d=[1,.5,.25];tw(world.scene,{amt:0},420,E.in);S.flash(P[2],.9);S.kick(.16);sfx('boom');crack(x,z,c,2.6)
H.hit(1,{pow:1.7,up:.4,stop:.15,big:true,quiet:true});embers(x,z,c2,46,3,1.5);await wait(480);await outro(u,'u0')}

/* 1 Eira: Second Sun. Flowers open around a prayer, a second sun blooms above the clouds, and it comes down. */
const bloom=(x,y,w,o={})=>show('fx1',[[8,45],[9,55],[10,90],[11,130]],{x,y,w,add:true,layer:'top',...o})
Moves.hero[1][2]=async(u,t,T,H,A)=>{const P=pal[1],[c,c2]=col[1]
// a. a prayer, and the stones flower
ui.cine(true);ui.title('Second Sun',1);u.lit=true;u.front=1;dim(.45,400,[.3,.2,.1]);look(u.x+.1,u.z+.45,2,420,.96);sfx('magic')
S.playCels(u,[[16,130],[17,600],[18,260]])
;[[-.55,.1],[.6,.08],[-.25,-.12],[.35,-.14],[.05,.2]].forEach(([dx,dz],k)=>wait(110+k*90).then(()=>{sfx('tick');show('fx1',[[8,90],[9,110],[10,330],[11,120]],{x:u.x+dx,y:u.z+dz+.06,w:1.15,add:true,layer:dz>0?'ground':'world'})}))
drift(c2,16,{add:true,up:.5,dir:.4});await wait(840)
// b. above the clouds. The painted sun is on the left, hers opens over the staff.
alone(u,{mode:0,amt:0},{s:1.75,z:1.04})
const at=painted('sky',210,413,-.9,CY()-.4,1.15,[.5,.44,.6]);u.x=view.portrait?.2:.35;u.h=CY()-1.1*(view.portrait?.9:1);u.rimC=c2;u.rim=.35
{const q=at(210,413),o=sprite({tex:'glow',layer:'back',x:q[0],y:q[1],w:2.6,h:2.6,col:[1,.55,.25],a:.5});tw(o,{a:.9},900)}
for(const [dx,dy,w,h,l,k] of [[-.9,.1,3.6,.7,'ground',.85],[1.1,.12,3.8,.7,'ground',.8],[-.3,-.06,3.4,.6,'world',1],[1.3,-.12,3.6,.7,'world',.95],[-1.9,-.16,3.6,.8,'world',.9]]){const o=sprite({tex:'soft',add:false,layer:l,x:u.x+dx,y:u.h+dy,w,h,a:.9,col:[.95*k,.66*k,.62*k]});tw(o,{x:o.x-.25},1500,E.lin)}
S.playCels(u,[[18,240],[19,820],[20,500]]);tw(cam,{z:1.1},1300,E.lin);await wait(240)
const q=S.paintedTip(u,19),sunW=view.portrait?1.9:2,sky=S.picture('fx1',{x:q[0],y:q[1]+.12,w:sunW,add:true,layer:'ground'});sky.play([[0,130],[1,130],[2,140],[3,900]]);tw(world.art,{tint:[.78,.68,.74]},600);sfx('charge');gather(q[0],q[1],c2,26,1.3);tw(u,{rim:.9},500)
await wait(400);S.flash(P[2],.5);S.kick(.04);await wait(420)
sfx('whoosh');tw(sky,{y:sky.y+4,x:sky.x+.8},240,E.in);await wait(220)
// c. it hangs over the enemies and drops its light petal by petal
const [x,z]=zone(T),top=view.portrait?3.1:1.75;toField(u,1,T,.7);A.forEach(v=>v.lit=true);Object.assign(cam,{x:x*.35,y:.1,z:1.04});S.playCels(u,[[20,260],[21,1900]])
const sun=S.picture('fx1',{cell:3,x:x*.7,y:top,w:2.2,s:.4,add:true,layer:'back'});tw(sun,{s:1},260,E.back);tw(sun,{rot:1.1},1900,E.lin);sfx('magic');await wait(210)
for(let k=0;k<6;k++){const v=T[k%T.length],bx=v.x+(k<T.length?0:rnd(-.4,.4)),by=v.z+.45*v.s
part({tex:'petal',x:lerp(sun.x,bx,.3),y:lerp(sun.y,by,.3),vx:(bx-sun.x)*6,vy:(by-sun.y)*6,life:.12,s0:.3,s1:.2,rot:k,col:c2,layer:'top'});bloom(bx,by,2.3);S.kick(.03);sfx('hit');H.hit(.06,{pow:.6,stop:.02,quiet:true});await wait(108)}
A.forEach(v=>{v.rimC=c2;tw(v,{rim:1},200).then(()=>tw(v,{rim:0},900));part({tex:'beam',x:v.x,y:v.z+1.2,col:hex('#8dffb0'),life:.9,s0:1,s1:.7,wy:3.4,fi:.15,a:.6});bloom(v.x,v.z+.1,1.3,{layer:'ground'})});H.heal();sfx('heal');await wait(330)
// d. the sun folds into a bud, comes down and opens once more
closer(x,z+.6,1.2,260,.75);sun.layer='top';sun.play([[2,90],[1,90],[0,2000]]);sfx('charge');await tw(sun,{x,y:z+.6},290,E.in)
const skipped=arrive();sun.kill();S.playCels(u,[[21,1900]])
const W=view.portrait?2.5:2.8,main=[[0,35],[1,50],[2,65],[3,130],[4,100],[5,100],[6,110],[7,130],[12,150],[13,170],[14,190],[15,200]]
tw(show('fx1',main,{x,y:z+.65,w:W,add:true,layer:'top'}),{rot:.5},1400,E.out);each(T,v=>bloom(v.x,v.z+.5*v.s,2.5));part({tex:'glow',x,y:z+.05,col:c,life:.9,s0:4.5,s1:2,sq:.3,layer:'ground'})
S.flash([1,.95,.72],.95);post.rad=.18;tw(post,{rad:0},420,E.out);S.kick(.12);sfx('heavy');sfx('heal');burst(26,()=>({tex:'petal',col:rnd()<.5?c:c2,x:x+rnd(-1,1),y:z+rnd(.3,1.4),vx:rnd(-1,1),vy:rnd(.1,1.2),ay:-.9,drag:1,life:rnd(.9,1.6),s0:rnd(.07,.14),s1:.05,rot:rnd(6),vr:rnd(-4,4),layer:'top',fo:.6}))
H.hit(1,{pow:1.5,up:.3,stop:.14,big:true,quiet:true});await wait(400)
// e. one petal comes back to her open hand
if(!skipped){closer(u.x+.2,u.z+.5,1.75,280,.95);const k0=u.s*S.depth(u.z),hx=u.x+.38*k0,hy=u.z+.76*k0,o=S.picture('fx1',{cell:14,ax:.38,ay:.56,x:hx+.35,y:hy+.75,w:1.2,add:true,layer:'top'});await during(520,v=>{o.x=hx+.35*(1-v)+.1*Math.sin(v*8)*(1-v);o.y=hy+.04+.75*(1-v);o.rot=.9*Math.sin(v*6)*(1-v)});sfx('tick');part({tex:'star',x:hx,y:hy,col:c2,life:.3,s0:0,s1:.4,se:'sin',layer:'top'});fade(o,300);await wait(190)}
await outro(u,'u1');A.forEach(calmDown)}

/* 2 Tarin: Starfall. He never leaves the ground: one arrow goes up, and the sky comes down as green glass. */
Moves.hero[2][2]=async(u,t,T,H)=>{const P=pal[2],[c,c2]=col[2]
// a. the wind turns. He waits for it.
ui.cine(true);ui.title('Starfall',2);u.lit=true;u.front=1;dim(.75,500,[.01,.07,.06]);look(u.x+.18,u.z+.5,1.95,520,.96);sfx('whoosh')
drift([.25,.6,.3],26,{dir:2});drift(c,10,{dir:2.4,add:true});S.playCels(u,[[16,330],[17,250],[18,400]]);await wait(870)
// b. a ridge between black pines, under the whole sky
alone(u,{mode:4,a:hex('#020a1c'),b:hex('#0a3c48'),d:hex('#48e6a8')},{s:1.35,x:-.22});const fy=u.h=CY()-.85;u.rimC=c;u.rim=.35
for(const [px,h] of [[-1.02,2.3],[-.84,1.5],[-.66,1.9],[-.5,1.1],[.5,1.2],[.66,2],[.82,1.5],[1,2.5]]){const H1=h*(view.portrait?1.35:1);sprite({tex:'thorn',add:false,layer:'back',col:[.01,.055,.06],x:px*view.w/2,y:fy+H1/2-.1,w:H1*.34,h:H1})}
sprite({tex:'white',add:false,layer:'back',col:[.006,.03,.034],x:0,y:fy-1.95,w:view.w*1.6,h:4})
S.playCels(u,[[18,190],[19,260],[20,520],[21,900]]);tw(cam,{z:1.1},950,E.lin);await wait(450);sfx('charge');gather(...S.paintedTip(u,20),c2,20,.9);await wait(510)
const p=S.paintedTip(u,20),ar=sprite({tex:'arrow',add:false,col:white,layer:'top',x:p[0],y:p[1],w:.95,h:.22,rot:.38}),tail=sprite({tex:'streak',col:c,layer:'top',x:p[0]-.5,y:p[1]-.2,w:1.6,h:.2,rot:.38});sfx('shot');S.kick(.05)
for(const o of [ar,tail])tw(o,{x:o.x+5.2,y:o.y+2.1},260,E.lin).then(o.kill)
S.halt(cam);tw(cam,{y:.32,z:1.02},380,E.io);await wait(210)
part({tex:'star',x:view.w*.3,y:CY()+view.h*.42,col:c2,life:.4,s0:0,s1:2.2,se:'sin',layer:'back'});sfx('magic')
burst(34,()=>({tex:'streak',col:rnd()<.3?white:c,layer:'back',x:rnd(-.3,1.1)*view.w,y:CY()+rnd(.3,.9)*view.h,vx:-rnd(4,6),vy:-rnd(4.4,6.6),t:-rnd(.35),life:.5,s0:.1,s1:.06,stretch:.3,wy:.35,fi:.2}));await wait(450)
// c. star after star
const [x,z]=zone(T);toField(u,2,T,.8,{mode:4,amt:.6,a:[.01,.03,.1],b:[.03,.14,.17],d:[.2,.8,.6],t0:0});S.playCels(u,[[21,420],[16,1400]]);Object.assign(cam,{x:x*.5,y:.1,z:1.1})
for(let k=0;k<18;k++){const v=T[k%T.length],tx=v.x+rnd(-.5,.5),ty=v.z+rnd(-.05,.25),f=S.picture('fx2',{cell:8,ax:.41,ay:.62,x:tx+1,y:ty+1.7,w:rnd(1.6,2.3),add:true,layer:'top'})
tw(f,{x:tx,y:ty},120,E.lin).then(()=>{f.play([[9,55],[10,80],[11,110]]).then(f.kill);if(k%2)sfx('hit')});if(k>2)H.hit(.026,{pow:.4,stop:0,quiet:true});S.kick(.022);await wait(44)}
// d. a held breath, then the great one
await wait(130);dim(1,80,[0,.03,.05]);closer(x,z+.7,1.15,240,.7);sfx('charge')
const W=view.portrait?2.5:2.8,star=S.picture('fx2',{ax:.32,ay:.82,x:x+2.3,y:z+3,w:W,add:true,layer:'top'});star.play([[0,110],[1,100],[2,90],[3,900]]);await tw(star,{x,y:z+.05},400,E.in)
const skipped=arrive();star.kill();show('fx2',[[4,80],[5,100],[6,130],[7,150],[12,160],[13,180],[14,190],[15,200]],{ax:.32,ay:.82,x,y:z+.05,w:W,add:true,layer:'top'})
for(const d of [-1,1])wait(60).then(()=>show('fx2',[[5,70],[6,110],[7,130]],{ax:.32,ay:.82,x:x+d*.5,y:z+.05,w:1.9,flip:d<0,add:true,layer:d<0?'ground':'top'}));each(T,v=>show('fx2',[[9,60],[10,90],[11,130]],{ax:.41,ay:.62,x:v.x,y:v.z+.2,w:2.6,add:true,layer:'top'}))
S.flash(c2,.9);S.kick(.16);sfx('boom');ring(x,z+.03,c,4.2,520,.3,'shock','ground');H.hit(1,{pow:1.6,up:.35,stop:.14,big:true,quiet:true})
// e. glass keeps falling, quietly. He lowers the bow.
burst(34,()=>({tex:'shard',col:rnd()<.3?c2:c,x:x+rnd(-2.2,2.2),y:z+rnd(1.4,3),vx:rnd(-.2,.1),vy:-rnd(.5,1.3),t:-rnd(.4),life:rnd(.9,1.6),s0:rnd(.04,.1),s1:.03,rot:rnd(6),vr:rnd(-5,5),fi:.15,layer:'top',fo:.6}));await wait(380)
if(!skipped){S.playCels(u,[[17,170],[16,1400]]);for(const ms of [180,170,210]){sfx('tick');part({tex:'star',x:x+rnd(-1,1),y:z+rnd(.1,.6),col:white,life:.35,s0:0,s1:.4,se:'sin',layer:'top'});await wait(ms)}}
await outro(u,'u2')}

/* 3 Vesper: Eclipse. The lights go out, the moon over black water is swallowed, and it comes back as feathers. */
// The only finisher with a moon over water.
const horizon=(a,b,d,o={})=>({mode:6,amt:1,t0:0,a:hex(a),b:hex(b),d:hex(d),cx:0,cy:o.cy??(view.portrait?-.2:-.17),e:[o.sx||0,o.sy??.17,o.R??.25]})
Moves.hero[3][2]=async(u,t,T,H)=>{const P=pal[3],[c,c2]=col[3],pu=unitP()
// a. three lights, and she puts them out one by one
ui.cine(true);ui.title('Eclipse',3);u.lit=true;u.front=1;u.rimC=c;dim(.4,140,[.04,0,.08]);look(u.x+.05,u.z+.55,2,420,.96);circle(u.x,u.z,c,1.5,800)
S.playCels(u,[[17,620],[18,300]]);const lamps=[[-.55,.75],[.15,1.12],[.62,.7]].map(([dx,dy])=>sprite({tex:'glow',x:u.x+dx,y:u.z+dy,w:.42,h:.42,col:[1,.8,.5],layer:'world'}))
await wait(170);for(const [k,o] of lamps.entries()){o.kill();sfx('tick');part({tex:'smoke',add:false,col:[.5,.35,.65],x:o.x,y:o.y,vy:.5,life:.5,s0:.08,s1:.3,a:.5,rot:rnd(6)});dim(.6+k*.18,90);await wait(180)}
tw(u,{rim:.9},120);await wait(90)
// b. black water, and the moon above it
alone(u,horizon('#05010f','#3a1266','#f4e4ff',{R:.3,sy:.3}),{s:.95});u.h=(view.portrait?-.2:-.17)*pu+CY()-.1*big();u.rimC=c2;tw(cam,{z:1.14},1300,E.lin)
const mx=0,my=(world.scene.cy+.3)*pu+CY(),moon=S.picture('fx3',{x:mx,y:my,w:2.08*.3*pu/.725,layer:'back'});moon.play([[0,430],[1,170],[2,170],[3,420],[4,300]]);S.playCels(u,[[18,330],[19,1300]])
drift([.5,.2,.8],22,{dir:-1});await wait(420);sfx('charge');tw(world.scene,{d:[.2,.07,.3],b:[.1,.03,.2]},380);await wait(360)
S.flash(c,.45);S.kick(.06);sfx('roar');u.rim=1;const cor=sprite({tex:'shock',layer:'back',x:mx,y:my,w:1.9*.6*pu,h:1.9*.6*pu,col:c,s:.85,a:.8});tw(cor,{s:1.08,rot:.5,a:.35},480);await wait(560)
// c. hands from below
const [x,z]=zone(T);toField(u,3,T,.9,{mode:2,amt:.8,a:[.02,0,.05],b:[.15,.03,.28],d:[.5,.2,.75],cx:x/pu,cy:.1,t0:0});Object.assign(cam,{x:x*.6,y:.12,z:1.14});S.playCels(u,[[21,330],[20,500],[19,1900]])
const hands=[];for(let k=0;k<3;k++){const hx=x+[-.75,.8,.05][k],hz=z+[.1,0,.3][k],o=S.cel(3,{shape:'claws',c:P,k:0,x:hx,y:hz-1,w:1.9,h:1.9,layer:k==2?'ground':'top',rot:[.22,-.22,0][k],a:k==2?1:.92});hands.push(o);wait(k*100).then(()=>{sfx('heavy');S.kick(.06);dust(hx,hz,6,1.2,[.5,.3,.7]);tw(o,{k:1,y:hz+.72},190,E.back)});await wait(100)}await wait(130)
for(let k=0;k<4;k++){const v=T[k%T.length];hands.forEach(o=>{o.grip=0;tw(o,{grip:1},110,E.io)});show('fx3',[[8,45],[9,50],[10,70],[11,110]],{x:v.x+rnd(-.15,.15),y:v.z+.6*v.s,w:1.9,rot:rnd(-.5,.5),layer:'top'});H.hit(.07,{pow:.5,stop:.03,still:true,quiet:true});T.forEach(v=>tw(v,{h:.14+k*.1},100));sfx('hit');S.kick(.05);await wait(128)}
// d. the moon takes them in
const W=view.portrait?2.3:2.6,sy=z+.85,dark=S.picture('fx3',{x,y:sy,w:W,s:.15,layer:'top'});dark.play([[0,130],[1,110],[2,110],[3,2000]]);tw(dark,{s:1},240,E.back);hands.forEach(o=>tw(o,{k:-1},240).then(o.kill));sfx('roar')
for(let k=0;k<6;k++){burst(8,()=>{const a=rnd(TAU),d=rnd(1.2,2.4),f=.3;return {tex:'streak',col:rnd()<.5?c:c2,x:x+Math.cos(a)*d,y:sy+Math.sin(a)*d*.8,vx:-Math.cos(a)*d/f,vy:-Math.sin(a)*d*.8/f,life:f,s0:.1,s1:.02,stretch:.3,wy:.5,fo:.8,layer:'top'}});S.kick(.03);H.hit(.03,{pow:.25,stop:0,quiet:true,still:true});await wait(78)}
await wait(90);await still(110,[.92,.82,1],[.1,0,.2])
const skipped=arrive();dark.kill();tw(show('fx3',[[4,80],[5,100],[6,130],[7,150],[12,170],[13,190],[14,200],[15,200]],{x,y:sy,w:W*1.06,layer:'top'}),{rot:-.45},1250,E.out);each(T,v=>show('fx3',[[10,70],[11,160]],{x:v.x,y:v.z+.6*v.s,w:2.5,layer:'top'}))
T.forEach(v=>{S.halt(v);tw(v,{h:0},100,E.in)});S.flash([.8,.6,1],.9);S.kick(.16);sfx('boom');ring(x,sy,c,3.6,460);ring(x,z+.03,c2,4,560,.3,'ring','ground')
burst(18,()=>({tex:'petal',add:false,col:rnd()<.5?[.07,.03,.1]:[.3,.1,.42],x:x+rnd(-1.4,1.4),y:sy+rnd(-.4,.9),vx:rnd(-.8,.8),vy:rnd(-.2,.9),ay:-.8,drag:1,life:rnd(1,1.7),s0:rnd(.08,.17),s1:.07,wx:.5,rot:rnd(6),vr:rnd(-3,3),layer:'top',fo:.7}))
H.hit(1,{pow:1.7,stop:.16,big:true,quiet:true});await wait(420)
// e. a feather settles by her hat, and she bows to it
if(!skipped){closer(u.x+.1,u.z+.5,1.8,280,.95);S.playCels(u,[[20,190],[17,1500]]);const k0=u.s*S.depth(u.z),hx=u.x+.42*k0,hy=u.z+.62*k0,o=S.picture('fx3',{cell:15,ax:.66,ay:.38,x:hx,y:hy+.9,w:2.2,layer:'top'});await during(520,v=>{o.x=hx+.16*Math.sin(v*7)*(1-v);o.y=hy+.9*(1-v);o.rot=.7*Math.sin(v*7)*(1-v)});fade(o,260);await wait(130)}
await outro(u,'u3')}

/* 4 Aldric: Judgment. Mace on shield, an oath in a ruined chapel, and a hammer made of light. */
Moves.hero[4][2]=async(u,t,T,H)=>{const [gold,c2]=col[4],k0=u.s*S.depth(u.z)
// a. two knocks on the shield
ui.cine(true);ui.title('Judgment',4);u.lit=true;u.front=1;dim(.7,300,[.03,.05,.13]);look(u.x+.12,u.z+.5,1.95,320,.96)
S.playCels(u,[[80,110],[81,100],[82,190],[81,130],[82,500]])
for(const ms of [210,320]){await wait(ms);sfx('guard');S.kick(.06);S.hitstop(.04);const x=u.x+.2*k0,y=u.z+.77*k0;ring(x,y,gold,1.7,360);part({tex:'star',x,y,col:white,life:.22,s0:.9,s1:.1,layer:'top'});dust(u.x,u.z,4,.7)}
await wait(330)
// b. the oath, in a chapel without a roof
alone(u,{mode:0,amt:0},{s:1.45,z:1.04});const ix=view.portrait?430:800,at=painted('ruins',ix,930,view.portrait?.1:0,CY()-1,1.1,[.3,.38,.68]);[u.x,u.h]=at(ix,930);u.rimC=c2;u.rim=.3
for(const [dx,w,a] of [[-1.7,.5,.3],[-.95,.8,.38],[1.35,.6,.26]])sprite({tex:'beam',layer:'back',x:u.x+dx,y:u.h+1.3,w,h:view.h*1.5,rot:-.28,col:gold,a})
const shaft=sprite({tex:'beam',layer:'ground',x:u.x+.05,y:u.h+view.h*.55,w:2.3,h:view.h*1.3,col:[1,.85,.5],a:0});sprite({tex:'soft',layer:'ground',x:u.x,y:u.h+.03,w:2.6,h:.28,col:gold,a:.5})
burst(26,()=>({tex:'glow',col:gold,x:u.x+rnd(-1.6,1.6),y:u.h+rnd(0,2.2),vx:rnd(-.06,.06),vy:rnd(.05,.25),t:-rnd(.4),life:rnd(.8,1.5),s0:rnd(.02,.06),s1:.01,fi:.3,a:.8}))
S.playCels(u,[[17,600],[18,200],[19,1200]]);tw(cam,{z:1.12},1350,E.lin);tw(shaft,{a:.75},650,E.in);await wait(590);sfx('magic');tw(u,{rim:.9},300);await wait(230)
{const x=u.x-.32*u.s,y=u.h+1.01*u.s,o=sprite({tex:'glow',layer:'top',x,y,w:1.5,h:1.5,col:gold,s:.1});tw(o,{s:1},420);part({tex:'star',x,y,col:white,life:.5,s0:0,s1:1.6,se:'sin',layer:'top'});gather(x,y,c2,26,1.1)}sfx('charge');await wait(550)
// c. his own two blows
const [x,z]=zone(T),R=reach(t);toField(u,4,T,.8);look(t.x,t.z+.5,1.35,1,.8)
appear(u,t.x-R-.1,t.z,.8);S.playCels(u,[[19,60],[20,45],[21,500]]);await tw(u,{h:0},100,E.in);sfx('heavy');crack(t.x-.1,t.z,gold,2.3);dust(t.x,t.z,12,1.7);S.kick(.1);H.hit(.16,{pow:1.3,stop:.1,quiet:true});await wait(240)
appear(u,t.x+R+.1,t.z,0,true);S.playCels(u,[[18,60],[19,45],[20,160],[16,500]]);await wait(110);sfx('heavy');slash({x:t.x,y:t.z+.5,r:1.2,w:.5,a0:-.4,sweep:3.3,tilt:.2,sq:.6,col:gold});dust(t.x,t.z,7,1.2);S.kick(.08);H.hit(.14,{pow:1.2,up:.3,stop:.07,quiet:true});await wait(230)
// d. the mace goes up, and light answers it
S.halt(cam);appear(u,t.x-R-.7,t.z);S.playCels(u,[[18,100],[19,1900]]);look(x-.2,z+.75,1.12,240,.7);sfx('magic');await wait(130)
for(let k=0;k<3;k++){const v=T[k%T.length];show('fx4',[[8,80],[9,45],[10,90],[11,110]],{ax:.5,ay:.69,x:v.x+(k<T.length?0:rnd(-.4,.4)),y:v.z-.02,w:2.3,layer:'top'});await wait(95);sfx('hit');S.kick(.05);H.hit(.05,{pow:.5,stop:.02,quiet:true});await wait(45)}
await wait(70)
const W=view.portrait?2.5:2.9,hammer=S.picture('fx4',{ax:.49,ay:.92,x,y:z-.08,w:W,a:0,layer:'top'});hammer.play([[0,270],[1,2000]]);tw(hammer,{a:1},110);sfx('charge');S.playCels(u,[[19,270],[20,60],[21,1900]]);await wait(325)
const skipped=arrive();hammer.play([[2,110],[3,140]]).then(()=>{hammer.kill();show('fx4',[[4,90],[5,100],[6,120],[7,140],[12,150],[13,160],[14,170],[15,170]],{ax:.5,ay:.76,x,y:z-.08,w:W,layer:'top'})})
S.playCels(u,[[21,1900]]);S.flash([1,.94,.7],.95);post.rad=.25;tw(post,{rad:0},420,E.out);S.kick(.19);sfx('boom');crack(x,z,gold,3.8);dust(x,z,16,2.4,[.6,.56,.52]);ring(x,z+.03,gold,5,560,.3,'shock','ground')
burst(12,()=>({tex:'shard',add:false,col:[.3,.28,.3],x:x+rnd(-.5,.5),y:z+.1,vx:rnd(-2.6,2.6),vy:rnd(2,4.6),ay:-10,life:rnd(.6,1),s0:rnd(.08,.17),s1:.07,rot:rnd(6),vr:rnd(-12,12),floor:z,fo:.8,layer:'top'}))
H.hit(1,{pow:1.8,up:.4,stop:.18,big:true,quiet:true});await wait(470)
// e. he gets up in the last of the light
if(!skipped){closer(u.x+.15,u.z+.5,1.6,300,.85);const o=sprite({tex:'beam',layer:'ground',x:u.x,y:u.z+1.4,w:1.7,h:3.6,col:gold,a:0});tw(o,{a:.55},160).then(()=>tw(o,{a:0,w:.5},520,E.in)).then(o.kill);S.playCels(u,[[17,200],[16,1600]]);await wait(330);sfx('guard');await wait(270)}
await outro(u,'u4')}

/* ---------- small helpers for the scripts above and below ---------- */
function drift(c,n=30,o={}){burst(n,()=>({tex:o.tex||'petal',add:!!o.add,col:c,x:rnd(-.6,.6)*view.w,y:CY()+rnd(-.5,.5)*view.h,vx:rnd(.5,1.8)*(o.dir||1),vy:rnd(-.3,.3)+(o.up||0),life:rnd(.8,1.6),s0:rnd(.05,.12),s1:.05,rot:rnd(6),vr:rnd(-5,5),fi:.1,layer:'top'}))}

/* 5 Pip: Special Delivery */
const PACK='fx-parcel' // 0 closed, 1 squashed, 2 stretched, 3 lid cracking, 4 bursting, 5 and 6 small, 7 letter
const paper=[.86,.66,.4],ribbon=[.76,.08,.14]
// Calls f with 0 to 1 on every step of the Stage clock, so skip, 2x and hit-stop need no extra care.
const during=(ms,f)=>{let q=0;return tw({get v(){return q},set v(x){q=x;f(x)}},{v:1},ms,E.lin)}
// A jump from where the fighter is to a floor spot, ending at height h.
function hop(u,x,z,h,top,ms){const a=[u.x,u.z,u.h];return during(ms,q=>{u.x=lerp(a[0],x,q);u.z=lerp(a[1],z,q);u.h=lerp(a[2],h,q)+top*4*q*(1-q)})}
const scraps=(x,y,n,pow=1)=>burst(n,()=>({tex:rnd()<.5?'shard':'white',add:false,col:rnd()<.45?ribbon:paper,x,y,vx:rnd(-2.2,2.2)*pow,vy:rnd(.3,2.8)*pow,ay:-3.6,drag:1.5,life:rnd(.5,1.1),s0:rnd(.04,.09),s1:.04,wx:1.5,wy:.8,rot:rnd(6),vr:rnd(-9,9),layer:'top',fo:.7}))
// A small delivery opens: ribbon and paper, no fire.
function pop(x,y,w){const f=S.picture('fx5',{cell:8,x,y,w,rot:rnd(-.6,.6),layer:'top'});f.play([[8,35],[9,45],[10,80],[11,110]]).then(f.kill);scraps(x,y,6)}
Moves.hero[5][2]=async(u,t,T,H)=>{const P=pal[5],[,c2]=col[5]
// a. check the address, grin, into the bag, tighten the strap
const k0=u.s*S.depth(u.z);ui.cine(true);ui.title('Special Delivery',5);u.lit=true;u.front=1;dim(.35,200,[.12,.07,.03]);look(u.x+.12,u.z+.52,2.15,280,.96);sfx('tick')
S.playCels(u,[[80,90],[81,360],[51,110],[57,170],[52,90]]);await wait(90)
const held=S.picture(PACK,{follow:u,ox:.19*k0,oy:.8*k0,w:.7,s:.2,layer:'world',cell:5});tw(held,{s:1},110,E.back);held.play([[5,150],[6,110],[5,300]]);sfx('tick');await wait(360)
part({tex:'star',x:u.x+.13*k0,y:u.z+.78*k0,col:white,life:.26,s0:0,s1:.32,se:'sin',layer:'top'});tw(held,{s:.25,ox:-.05*k0,oy:.46*k0},110,E.in).then(held.kill);await wait(110)
sfx('guard');dust(u.x,u.z,3,.5);await wait(170);sfx('whoosh');await wait(90)
// b. over the roofs painted in city.webp. Spots are pixels of that picture (2048x1152), so her feet meet the tiles on every
// screen. The view stays right of x=946: the left part of the painting is a blurred gap behind Kael.
alone(u,{mode:0,amt:0});u.s=.98;u.run=true;u.walk=1;u.gait=0;world.scene=null;post.bloom=.3;S.flash(P[2],.6)
const art=world.art={img:'city',span:2.5,fx:.7,fy:.4,par:1,tint:[1,1,1]};let at=[925,682],ran=at[0]
const put=(ix,iy,up=0)=>{const h=Math.max(view.h*1.04,view.w*art.span*9/16),w=h*16/9,half=view.w/w/2;art.fx=S.clamp(ix/2048+.05,.462+half,1-half);art.fy=S.clamp(((1-iy/1152)*h-.42*view.h)/(h-view.h))
u.x=(ix/2048-art.fx)*w;u.h=(1-iy/1152)*h-view.h*view.base-(h-view.h)*art.fy+up;u.gait+=(ix-ran)/2048*w/S.strideOf(u)*TAU;ran=ix}
put(...at)
for(let k=0;k<6;k++)wait(70+k*150).then(()=>{if(!u.run)return;const x=u.x-.08,y=u.h+.42,r=rnd(6),vx=rnd(.6,1.2),vy=rnd(.3,.6),o=S.picture(PACK,{cell:7,x,y,rot:r,w:.42,layer:'world'});sfx('tick');during(620,q=>{o.x=x-vx*q;o.y=y+vy*4*q*(1-q)-.5*q*q;o.rot=r+5*q;o.a=1-q**4}).then(o.kill)})
for(const [ix,iy,ms,up] of [[1105,754,310,0],[1128,805,140,.28],[1212,806,160,0],[1236,927,180,.34],[1275,962,90,0],[1490,800,200,.35]]){const [ax,ay]=at;at=[ix,iy];if(up){S.playCels(u,[[18,ms]]);sfx('whoosh')}await during(ms,q=>put(lerp(ax,ix,q),lerp(ay,iy,q),up*4*q*(1-q)));if(up&&ix<1400){dust(u.x,u.h,3,.45,[1,.86,.72]);sfx('step')}}
// c. small deliveries, one after the other. Each one is released as the next is loaded.
u.run=false;u.walk=0;u.gait=0;world.art=null;post.bloom=.75;toField(u,5,T,.35);u.front=1;const [x,z]=zone(T);Object.assign(cam,{x:(u.x+x)*.35,y:.06,z:1.02,r:0});tw(cam,{z:1.07},880,E.lin);S.playCels(u,[[58,50],[60,60]]);await wait(90)
const landed=[];for(let k=0;k<10;k++){const firm=k>6,ms=firm?92:74,v=T[k%T.length],from=S.paintedTip(u,60),tx=v.x+rnd(-.18,.18)*v.s,ty=v.z+rnd(.35,.6)*v.s,o=S.picture(PACK,{cell:5,x:from[0],y:from[1],w:firm?.95:.74,layer:'top'});S.playCels(u,[[61,ms*.6],[60,ms]]);sfx('shot');o.play([[5+k%2,70],[6-k%2,70]],true)
landed.push(during(270,q=>{o.x=lerp(from[0],tx,q);o.y=lerp(from[1],ty,q)+1.8*q*(1-q);o.rot=-6*q}).then(()=>{o.kill();pop(tx,ty,firm?1.5:1.1);sfx('hit');S.kick(firm?.06:.03);H.hit(firm?.08:.04,{pow:firm?.8:.45,stop:firm?.03:.008,quiet:true})}));await wait(ms)}
await Promise.all(landed)
// d. she whistles for the big one. It lands behind every enemy and shows above them, so it never covers one.
// One world unit is 264 pixels at 844x390 and 2x density: keep W x 264 x zoom at or below the 768 pixels of a cell.
const W=view.portrait?2.1:2.45,pz=Math.min(S.floorTop()-.06,Math.max(...T.map(v=>v.z))+.3),lid=pz+.43*W,knot=[x+.028*W,pz+.468*W],top=lid+1.05,low=Math.min(...T.map(v=>v.z))-.15
S.playCels(u,[[81,300],[51,220],[52,400]]);sfx('whistle');ring(u.x+.25,u.z+.84,white,.5,260);await wait(170)
S.halt(cam);tw(cam,{x:x*.75,y:(top+low)/2-CY(),z:S.clamp(view.h/(top-low+.1),.94,1.1)},260,E.io)
const shade=sprite({tex:'soft',add:false,col:[.03,.02,.05],layer:'back',x,y:(z+pz)/2,w:.3,h:.1,a:0});tw(shade,{w:W*1.05,h:.62,a:.75},380,E.in);await wait(150)
const box=S.picture(PACK,{cell:2,x,y:pz+3.4,w:W,ay:700/768,layer:'back'});sfx('whoosh');await tw(box,{y:pz},240,E.in)
box.play([[1,75],[2,65],[0,90]]);S.kick(.14);sfx('boom');dust(x,pz,16,2.1);ring(x,pz,[.8,.6,.4],3,420,.3,'shock','ground');T.forEach(v=>{S.playCels(v,[[69,150],[64,120]]);tw(v,{h:.12},80).then(()=>tw(v,{h:0},110,E.in))});await wait(110)
// e. onto the lid, hand on the bow, and away with the ribbon. The jump stays low so her hat fits under top, the upper edge of the shot.
u.front=0;u.shadow=0;S.playCels(u,[[17,60],[18,290],[21,70],[16,150]]);sfx('whoosh');await hop(u,x-.18,pz,lid-pz,.5,330)
S.playCels(u,[[21,85],[16,400]]);sfx('step');dust(u.x,lid,4,.6,[.9,.75,.55]);during(200,q=>{box.rot=.03*Math.sin(q*9)*(1-q)});await wait(90)
box.play([[3,60]]);sfx('charge');const leak=sprite({tex:'soft',x:x-.05*W,y:pz+.28*W,w:.6*W,h:.1*W,col:[1,.8,.35],a:.25,layer:'ground'});tw(leak,{a:1,w:.95*W,h:.34*W},500,E.in);await wait(100)
const strand=sprite({tex:'white',add:false,col:ribbon,layer:'ground',x:knot[0],y:knot[1],w:.01,h:.05});S.playCels(u,[[18,380],[21,110],[48,500]]);sfx('whoosh');const off=hop(u,u.hx,u.hz,0,.45,380)
// Taut at first, then it slips out of the bow and trails from her hand.
during(380,q=>{const hx=u.x+.34*k0,hy=u.z+u.h+.66*k0,dx=knot[0]-hx,dy=knot[1]-hy,d=Math.hypot(dx,dy)||1,l=Math.min(d,1.15);Object.assign(strand,{x:hx+dx/d*l/2,y:hy+dy/d*l/2,w:l,rot:Math.atan2(dy,dx),a:1-q**5});box.rot=.03*q*Math.sin(q*40);box.x=x+.02*q*Math.sin(q*57)}).then(strand.kill)
await off;Object.assign(u,{x:u.hx,z:u.hz,h:0,shadow:1});dust(u.x,u.z,5);box.rot=0;box.x=x;box.play([[4,90]]);sfx('magic');S.kick(.04);await wait(80)
// the last hit. It also ends a skip, and then the receipt is left out.
const skipped=S.skip;S.skip=false;ui.cine(true);leak.kill();tw(box,{a:0},110).then(box.kill);tw(shade,{a:0},300).then(shade.kill);S.halt(cam);tw(cam,{z:1},120)
for(const [dx,dy,w,rot,ms] of [[0,.05,1.9,0,0],[-.8,-.1,1.65,.5,45],[.8,.1,1.65,-.5,70],[0,.75,1.5,3,95]])wait(ms).then(()=>{const f=S.picture('fx5',{x:x+dx,y:z+.8+dy,w,rot,layer:'top'});tw(f,{y:f.y-.35},1395,E.in);f.play([[0,35],[1,45],[2,65],[3,90],[4,95],[5,105],[6,120],[7,130],[12,150],[13,170],[14,190],[15,200]]).then(f.kill)})
S.flash([1,.93,.75],.85);post.rad=.25;tw(post,{rad:0},420,E.out);S.kick(.17);sfx('boom');ring(x,z+.03,c2,4.2,560,.3,'shock','ground');dust(x,z,14,2.2,[.8,.68,.5]);scraps(x,z+.8,44,1.7);confetti(x,z+.8,24,1.8);await wait(70)
H.hit(1,{pow:1.7,up:.5,stop:.15,big:true,quiet:true});sfx('heavy');await wait(340)
// f. sign here
if(!skipped){S.halt(cam);look(u.x+.12,u.z+.5,1.95,230,.95);S.playCels(u,[[81,330],[80,170],[51,140],[48,400]])
const sx=u.x+.6*k0,sy=u.z+1.3*k0,ex=u.x+.24*k0,ey=u.z+.27*k0,slip=sprite({tex:'receipt',add:false,layer:'top',x:sx,y:sy,w:.3,h:.375,rot:.5});await during(330,q=>{const sway=Math.sin(q*9)*(1-q);slip.x=lerp(sx,ex,q)+.1*sway;slip.y=lerp(sy,ey,E.ioS(q));slip.rot=lerp(.5,-.1,q)+.3*sway})
const mark=sprite({tex:'stamp',add:false,col:ribbon,layer:'top',x:ex+.05,y:ey-.09,w:.14,h:.14,rot:.2,s:1.7});tw(mark,{s:1},50,E.in);sfx('stamp');S.kick(.03);await wait(80)
wait(300).then(()=>{for(const o of [slip,mark])tw(o,{y:o.y+.3,a:0},200,E.in).then(o.kill)})}
await outro(u,'u5')}

/* bosses: the model itself fills the frame and roars */
Moves.kit.roar=async(u,title)=>{const P=foePal[u.kind],[c,c2]=foeCol[u.kind],s0=u.s;ui.title(title,u.kind,true);S.flash(P[2],.8);const k9=u.kind==9?1:u.kind==6?.95:1
alone(u,{mode:5,a:P[0].map(v=>v*.22),b:P[0].map(v=>v*.8),d:P[1].map(v=>v*.75)},{x:u.kind==9?.38:.16,y:u.kind==9?-.56:-.46,s:2.05*k9,rim:.7,r:.05});S.playCels(u,u.kind===9?[[67,125],[66,550]]:u.kind===6?[[66,119],[65,543]]:[[65,146],[67,499]]);u.rimC=c;const fl=[-.8,-.25,.35,.9].map((f,k)=>S.cel(0,{x:f*view.w/2,y:CY()-view.h*(view.portrait?.16:.2)+rnd(.2),w:view.w*.55,h:view.h*(view.portrait?.5:.85),c:P,layer:k%2?'ground':'back',k:0,a:.95}));fl.forEach(f=>tw(f,{k:.8},200));Object.assign(u.pose,{sp:.2,hd:.3,jaw:-.1,cp:.25});tw(cam,{z:1.16,r:-.03},720,E.lin);await wait(130);sfx('roar');S.kick(.1);post.rad=.2;tw(post,{rad:0},420);pose(u,{sp:-.24,hd:-.45,jaw:.55,cp:-.3,sw:-2,arm:-.5},140,E.back);const m=mid(u);for(let k=0;k<4;k++){ring(u.x-.5*u.s,u.h+.6*u.s,k%2?c2:c,4.5,420);S.kick(.07);u.pose.hd=-.45+(k%2)*.1;await wait(115)}S.flash(P[2],.8);fl.forEach(f=>f.kill());world.scene=null;for(const v of S.units.values())if(v.hide!=null){v.a=v.dead?0:v.hide;v.hide=null}Object.assign(u,{s:u.hs,h:0,x:u.hx,z:u.hz,shadow:1,lit:true});Object.assign(u.pose,S.zero(),{sp:-.2,sw:u.kind>6?-1.6:0})}
})()
