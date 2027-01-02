// Book One's road: the two fights before each stage's boss, six side quests, hidden chests and the map that holds them.
var Road=(()=>{
// A fight is written as waves split by |. w wolf, s skeleton, W and S their leaders. hp and dmg are shares of the stage's numbers.
const fight=(spec,hp,dmg,name)=>(h,d,hx=1,dx=1)=>{h*=hx;d*=dx;return spec.split('|').map(w=>[...w].map(c=>{const e=/w/i.test(c)?6:7,top=c<'a';return {e,h:Math.round(h*hp*(top?2.6:1)),d:Math.round(d*dmg*(top?1.5:1)),boss:top,...(top&&name?{name}:{})}}))}
// [title, text, portrait, plan]
const legs=[
[['Loose Stones','Something has been pacing the wagon since the last bend. One set of tracks. Then two.',6,fight('w',.55,.75)],
['The Bolted Horses','The horses are halfway down the pass. Two wolves stand between you and them.',6,fight('w|w',.5,.8)]],
[['Fog on the Bank','The river is loud and the fog is thick. Somebody in there is counting coins.',7,fight('s|ws',.25,.5)],
['The Toll Line','A line of dead soldiers waits for the bridge. They’ve been waiting a long time, and you just cut in.',7,fight('ss|wS',.22,.5,'Line sergeant')]],
[['Claw Marks','Every tree on the ridge is scratched at the same height. Tarin says that isn’t how wolves do it.',6,fight('ww|sw',.2,.48)],
['The Collar Post','Iron stakes, fresh chain, and a pack that was told to stay.',6,fight('ws|wW',.19,.5,'Collared alpha')]],
[['Snow Gate','The gatehouse has no door and no roof. It does have guards.',7,fight('ss|sws',.18,.46)],
['The Empty Barracks','Forty beds, all made. Nobody has slept here in a century. The blankets are warm.',7,fight('ws|sS',.18,.48,'Barracks captain')]],
[['First Bell','It rings once under the baker’s floor. Then the floorboards lift.',7,fight('ss|wsw',.15,.44)],
['Forty Steps Down','The stairs under the bell tower go further than the tower goes up.',7,fight('sws|sS',.15,.46,'Bell warden')]],
[['Blue Light','The torches down here burn blue and give no heat. Wolves have followed you in.',6,fight('ww|sws',.15,.44)],
['The Kneeling Hall','Hundreds of knights on one knee, facing the same way. Three of them stand up.',7,fight('sss|wS',.14,.46,'Kneeling knight')]],
[['The Small Door','Everyone ducks. Aldric doesn’t need to be told. He has been through here before.',7,fight('sw|sws|ss',.12,.42)],
['Last Watch','Aldric’s old regiment holds the corridor. He knows every one of them by their boots.',7,fight('ss|wsw|sS',.12,.45,'Watch commander')]],
[['Below the Throne','It’s warm down here, and the wall is breathing.',7,fight('wsw|ss|wsw',.11,.4)],
['Crown Guard','The last soldiers who ever swore to it. They turn together, like one man.',7,fight('ss|sws|wSw',.11,.44,'Crown captain')]]]
// Side quests. n: story stages needed. pal: heroes who gain bond points.
const sides=[
{n:1,at:[20,76],name:'The Goat That Won’t Die',text:'Greta has buried her goat twice. It was at the gate again this morning, and it brought company.',e:7,pal:[1],h:[150,24],plan:fight('s|ws|ss',.3,.5),rule:{text:'They’re slow. Use the extra turns.',foeSpd:.9},tag:'Enemies are 10% slower'},
{n:2,at:[37,20],name:'A Bridge With Two Owners',text:'Bram has the deed to the footbridge. So does Hilda. Both are real, and the dead are collecting on it while they argue.',e:7,pal:[2],h:[260,36],plan:fight('ss|ws|sS',.2,.5,'Deputy toll man'),rule:{text:'They were here first. They move first.',foeStart:40},tag:'Enemies start 40% up the action bar'},
{n:2,at:[29,56],name:'Night Shift at the Sickroom',text:'Six beds, one nurse, and wolves that smell blood through the shutters. Odile needs someone at the door until dawn.',e:6,pal:[1],h:[280,38],plan:fight('ww|ww|wW',.19,.48,'Gray matron'),rule:{text:'They were waiting in the dark.',foeStart:50},tag:'Ambush · Enemies start 50% up the action bar'},
{n:3,at:[46,80],name:'The Wolf Without a Collar',text:'One wolf on the ridge has slipped its chain. The rest of the pack was sent to bring it back.',e:6,pal:[2],h:[400,46],plan:fight('ww|www|wW',.16,.46,'Chain runner'),rule:{text:'Fast pack. Slow them or break them.',foeSpd:1.2},tag:'Enemies are 20% faster'},
{n:5,at:[60,76],name:'Pip’s Bun Route',text:'Twelve hot buns, eleven doors, one hour. Marta says the last courier took two. Hours, and buns.',e:6,pal:[5,3],h:[560,56],plan:fight('ws|ww|sW',.16,.48,'Bun thief'),rule:{text:'Hot buns! Everybody run!',heroSpd:1.2},tag:'Your party is 20% faster'},
{n:6,at:[79,80],name:'A Guard Who Lies About Dragons',text:'Joss tells the whole tavern he killed a dragon. Aldric would like a word, because Joss is wearing his regiment’s badge.',e:7,pal:[4],h:[1000,82],plan:fight('ss|sws|sS',.13,.52,'Old Fourth captain'),rule:{text:'Heavy armor. Slow, and it hurts.',foeSpd:.8},tag:'Enemies are 20% slower and hit harder'}]
// Fights of Books Two to Ten are written in story/book*.txt. Every fight of a stage shares one health total, split by weight.
const num={w:6,s:7,p:8,d:9},twists={ambush:{foeStart:40,text:'They were waiting for you.',tag:'Ambush · Enemies start 40% up the action bar'},fast:{foeSpd:1.2,text:'They’re quick. Slow them or break them.',tag:'Enemies are 20% faster'},slow:{foeSpd:.8,text:'Slow, and it hurts.',tag:'Enemies are 20% slower and hit harder'},rally:{heroSpd:1.2,text:'Now’s the time. Go!',tag:'Your party is 20% faster'}}
const wave=(spec,total,minion,leader,boss,hard=1)=>(h,d)=>{const w=c=>c=='B'?5:c<'a'?2.4:1,sum=[...spec].reduce((a,c)=>a+(c=='/'?0:w(c)),0)
return spec.split('/').map(g=>[...g].map(c=>{const top=c<'a';return {e:c=='B'?num[boss[1]]:/w/i.test(c)?6:7,h:Math.round(h*total*w(c)/sum),d:Math.round(d*hard*(c=='B'?1:top?.66:g.length>2?.36:.42)),boss:top,name:c=='B'?boss[0]:top?leader:minion}}))}
function leg(i,k){if(i<8)return legs[i][k];const f=story[i][5].fights[k],sp=f[2].trim();return [f[0],f[1],/w/i.test(sp.split('/').pop()[0])?6:7,wave(sp,k?.62:.5,f[3],f[4])]}
const boss=t=>{const solo=t.boss[2].trim()=='B';return wave(t.boss[2].trim(),solo?.78:1,t.boss[3],t.boss[4]||t.boss[3],t.boss,(t.twist=='slow'?1.2:1)*(solo?.78:1))}
const spot=[[9,56],[24,34],[39,50],[52,26],[63,50],[73,28],[84,46],[93,22]]
const chests=[[14,22,1,70,2],[33,84,3,110,3],[56,56,4,140,4],[90,72,7,220,6]]// x, y, stages needed, gold, crystals

/* ---------- map ---------- */
// Each region has its own paper color and scenery until painted maps exist.
const looks=[['#ecd7a6','#d9bb82','#93703f','hills trees'],['#efe0a0','#d8c170','#8a7436','fields trees'],['#bfe0e2','#8fc0cb','#3f6f80','waves isles'],['#b9b0d6','#8f86b8','#3d3560','spires trees'],['#d6c0ac','#b0917b','#5a4036','hills chimneys'],['#eef4f8','#cddbe6','#7d93a8','peaks trees'],['#e0b59c','#b9806a','#5b2e2a','houses fires'],['#a9b0c4','#757d98','#2c3149','stairs bits'],['#8c7ea0','#5f5278','#1f1730','bits spires'],['#e9dcae','#c9b06a','#6d5526','houses spires']]
const art={hills:'M-34 14L-8-26 4-10 14-20 36 14z',peaks:'M-30 16L-4-32 10-8 18-18 34 16z',trees:'M0-22L9-4H4L12 9H2V16H-2V9H-12L-4-4H-9z',fields:'M-26 10H26M-26 2H26M-26-6H26M-26-14H26M-26-14V10M26-14V10',waves:'M-24 0q6-8 12 0t12 0 12 0 12 0M-14 9q6-8 12 0t12 0 12 0',isles:'M-26 8q4-16 24-18 22 0 28 18zM2-10q-2-12 8-16M2-12q-10-6-14 0',spires:'M-10 16V-10L0-30 10-10V16z M-3 16V6h6v10',chimneys:'M-22 16V-2H-8V-26H0V-2H22V16z M-4-30q8-6 2-12',houses:'M-18 16V-4L0-20 18-4V16z M-4 16V4h8v12',fires:'M0 16c-14-4-10-18-2-28 2 8 10 8 8 18 4-2 4-6 4-8 6 10 0 18-10 18z',stairs:'M-24 16H24V-16H12V-8H0V0H-12V8H-24z',bits:'M-10 0L0-12 10 0 0 12z M14 10l4-5 4 5-4 5z'}
const count=n=>Math.min(BOOK[n],TOTAL)-BOOK[n-1],at=(n,k)=>n==1?spot[k]:[6+k*88/(BOOK[n]-BOOK[n-1]-1),[28,64,40,76,32,58][(k+n)%6]]
const svgs={}
function paint(n=1){if(svgs[n])return svgs[n];if(n>1)return svgs[n]=sheet(n)
let svg,r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647,xy=(x,y)=>[x*12,y*5.6],P=spot.map(p=>xy(...p)),busy=[...spot,...sides.map(q=>q.at),...chests].map(p=>xy(p[0],p[1]))
const clear=(x,y,d)=>busy.every(([a,c])=>Math.hypot((a-x)*.8,c+22-y)>d)
let path='M'+P[0];for(let i=1;i<P.length;i++){const [a,c]=P[i-1],[x,y]=P[i],m=(a+x)/2;path+=' C'+[m,c,m,y,x,y]}
let hills='',trees='',dots=''
for(let i=0;i<70;i++){const x=rnd()*1200,y=30+rnd()*520,k=.7+rnd()*.7;if(!clear(x,y,64))continue
if(x>390&&x<560||x>780&&y<250)hills+='<path transform="translate('+x.toFixed()+' '+y.toFixed()+') scale('+k.toFixed(2)+')" d="M-34 14L-8-26 4-10 14-20 36 14z"/>'
else trees+='<path transform="translate('+x.toFixed()+' '+y.toFixed()+') scale('+k.toFixed(2)+')" d="M0-22L9-4H4L12 9H2V16H-2V9H-12L-4-4H-9z"/>'}
for(let i=0;i<90;i++)dots+='<circle cx="'+(rnd()*1200).toFixed()+'" cy="'+(rnd()*560).toFixed()+'" r="'+(rnd()*1.6+.4).toFixed(1)+'"/>'
return svgs[1]='<svg class="land" viewBox="0 0 1200 560" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="pg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#ecd7a6"/><stop offset=".7" stop-color="#d9bb82"/><stop offset="1" stop-color="#93703f"/></radialGradient></defs><rect width="1200" height="560" fill="url(#pg)"/><g fill="#7a5a30" opacity=".35">'+dots+'</g><path d="M225-10C250 90 330 130 285 200S205 330 250 420 210 520 225 570" fill="none" stroke="#7fa3a6" stroke-width="26" opacity=".75"/><path d="M225-10C250 90 330 130 285 200S205 330 250 420 210 520 225 570" fill="none" stroke="#4f7a80" stroke-width="2" stroke-dasharray="14 10"/><g fill="#c9a56b" stroke="#6b4a24" stroke-width="2.500" stroke-linejoin="round">'+hills+'</g><g fill="#6f8150" stroke="#3d4a2a" stroke-width="1.800" stroke-linejoin="round">'+trees+'</g><path d="'+path+'" fill="none" stroke="#8a5f30" stroke-width="13" opacity=".4"/><path d="'+path+'" fill="none" stroke="#5a3517" stroke-width="4" stroke-dasharray="12 9" stroke-linecap="round"/></svg>'}
function sheet(n){let r=n*97;const rnd=()=>(r=r*16807%2147483647)/2147483647,[c0,c1,c2,kinds]=looks[n-1],[k1,k2]=kinds.split(' '),W=1200,P=Array.from({length:BOOK[n]-BOOK[n-1]},(_,k)=>at(n,k)).map(([x,y])=>[x*12,y*5.6]);for(let i=0;i<9;i++)rnd()
let path='M'+P[0];for(let i=1;i<P.length;i++){const [a,c]=P[i-1],[x,y]=P[i],m=(a+x)/2;path+=' C'+[m,c,m,y,x,y]}
let deco='';for(let i=0;i<90;i++){const x=rnd()*W,y=25+rnd()*520;if(P.some(([a,c])=>Math.hypot((a-x)*.9,c+20-y)<62))continue;deco+='<path transform="translate('+x.toFixed()+' '+y.toFixed()+') scale('+(.6+rnd()*.7).toFixed(2)+')" d="'+art[rnd()<.5?k1:k2]+'"/>'}
return '<svg class="land" viewBox="0 0 1200 560" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="pg'+n+'" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="'+c0+'"/><stop offset=".7" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></radialGradient></defs><rect width="1200" height="560" fill="url(#pg'+n+')"/><g fill="'+c1+'" stroke="'+c2+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" opacity=".85">'+deco+'</g><path d="'+path+'" fill="none" stroke="'+c2+'" stroke-width="13" opacity=".35"/><path d="'+path+'" fill="none" stroke="#3a2414" stroke-width="4" stroke-dasharray="12 9" stroke-linecap="round"/></svg>'}
const open=k=>s.n>=sides[k].n
function any(){return sides.some((q,k)=>open(k)&&!s.side.includes(k))}
const regions=['The Wolf Road','The Quiet Villages','The Salt Islands','Starless Keep','The Iron Duchy','The Frozen North','The City Under Siege','The Long Stair','The Deep','The First King’s City']
let page=0
function map(n){
const top=bookOf(Math.min(s.n,TOTAL-1));n=page=Math.min(top,Math.max(1,n||(root.querySelector('.overlay')&&page)||top));const lo=BOOK[n-1],len=count(n),now=Math.min(Math.max(0,s.n-lo),len-1)
const pins=story.slice(lo,lo+len).map(([name],k)=>{const i=lo+k,p=at(n,k),st=i<s.n?'done':i==s.n?'here':'shut';return '<button class="pin '+st+'" style="left:'+p[0]+'%;top:'+p[1]+'%" onclick="brief('+i+')" '+(i>s.n?'disabled':'')+'><span>'+(i+1)+'</span><b>'+(i>s.n?'???':name)+'</b>'+(i==s.n?'<s>'+[0,1,2].map(k=>'<i class="'+(k<s.p?'on':'')+'"></i>').join('')+'</s>':'')+'</button>'}).join('')
const jobs=n>1?'':sides.map((q,k)=>open(k)?'<button class="pin job '+(s.side.includes(k)?'done':'')+'" style="left:'+q.at[0]+'%;top:'+q.at[1]+'%" onclick="Road.job('+k+')"><span><u>'+(s.side.includes(k)?'✓':'!')+'</u></span><b>'+q.name+'</b></button>':'').join('')
const boxes=n>1?'':chests.map(([x,y,c],k)=>s.n>=c&&!s.chests.includes(k)?'<button class="pin chest" aria-label="Hidden chest" style="left:'+x+'%;top:'+y+'%" onclick="Road.chest('+k+')"><svg viewBox="0 0 24 24"><path d="M3 11V8a5 5 0 015-4h8a5 5 0 015 4v3z M3 11h18v9H3z M10 10h4v5h-4z"/></svg></button>':'').join('')
root.querySelector('.overlay')?.remove()
root.insertAdjacentHTML('beforeend','<section class="overlay mapview"><div class="maptop">'+(top>1?'<button class="ghost turn" aria-label="Previous book" onclick="Road.map('+(n-1)+')" '+(n<2?'disabled':'')+'>‹</button><button class="ghost turn" aria-label="Next book" onclick="Road.map('+(n+1)+')" '+(n>=top?'disabled':'')+'>›</button>':'')+'<h2>'+regions[n-1]+'</h2><small>'+(top>1?'Book '+n+' · ':'')+'Stages '+Math.min(len,Math.max(0,s.n-lo))+'/'+len+(n>1?'':' · Jobs '+s.side.length+'/6 · Chests '+s.chests.length+'/4')+'</small>'+(globalThis.Story?btn('Journal','Story.journal()'):'')+btn('✕','home()','round')+'</div><div class="mapscroll"><div class="sheet">'+paint(n)+boxes+jobs+pins+'</div></div></section>')
const box=root.querySelector('.mapscroll');if(box)box.scrollLeft=box.scrollWidth*at(n,now)[0]/100-box.clientWidth/2}
// The three fights of a stage, shown on its briefing.
function steps(i,cur){const last=i<s.n?2:s.p;return '<div class="steps">'+[leg(i,0)[0],leg(i,1)[0],story[i][5]?.boss[0]||names[story[i][1]+1]].map((t,k)=>'<button class="'+(k==cur?'on':'')+(i<s.n||k<s.p?' won':'')+'" onclick="brief('+i+','+k+')" '+(k>last?'disabled':'')+'><small>'+(k==2?'Boss':'Fight '+(k+1))+'</small>'+(k>last?'???':t)+'</button>').join('')+'</div>'}
function chest(k){const c=chests[k];if(!c||s.chests.includes(k)||s.n<c[2])return;s.chests.push(k);s.g+=c[3];s.c+=c[4];save();if(typeof Moves=='object')Moves.sfx('heal')
modal('A hidden chest','<p>'+['Somebody buried this under a flat stone and never came back for it.','Inside, under the coins, is a child’s drawing of a very large goat.','A tax box from the old city. The seal is older than the road.','Forty-three silver bells, no bigger than a thumbnail. You leave those.'][k]+'</p><p>+'+c[3]+' gold · +'+c[4]+' crystals</p>'+btn('Back to the map',"openTab('Map')",'action'),"openTab('Map')")}
function job(k){const q=sides[k],first=!s.side.includes(k);if(!open(k))return;const g=first?60+q.n*25:30
b={i:-2,side:k,title:q.name,e:q.e,h:q.h[0],d:q.h[1],g,c:first?4:1,plan:q.plan,rule:q.rule,fresh:false,r:-1}
const wv=waves(b)
modal(q.name,'<p>'+q.text+'</p><p class="twist">'+q.tag+'</p><p>'+wv.length+' waves · '+wv.flat().length+' enemies<br>'+g+' gold · '+b.c+(b.c>1?' crystals':' crystal')+(first?' · 1 piece of gear · Bond with '+q.pal.map(i=>names[i]).join(' and '):'')+'</p>'+btn(first?'Take the job':'Play again','globalThis.Story?Story.before():start()','action'),"openTab('Map')")}
function finish(win){const {side:k,g,c,pts,title}=b,q=sides[k],first=win&&!s.side.includes(k);auto=false;let item
if(win){s.g+=g;s.c+=c;s.wins++;if(first){s.side.push(k);item=roll(q.n>=6?1:0);q.pal.forEach((i,n)=>{if(s.n>=unlock[i])s.pts[i]=Math.min(9999,s.pts[i]+10+(n?0:pts||0))})}}
const show=()=>{home();modal(win?'Job done':'Job failed',win?'<p>'+title+' · +'+g+' gold · +'+c+(c>1?' crystals':' crystal')+'</p>'+(item?btn('<small>'+quality[item.rar]+'</small>'+desc(item),'detail('+item.id+')','card'):'')+'<div class="filters">'+btn('Back to the map',"openTab('Map')",'action')+'</div>':'<p>Nothing lost. Read the twist on the job and bring heroes who answer it.</p>'+btn('Try again','Road.job('+k+')','action')+' '+btn('Map',"openTab('Map')"),"openTab('Map')")}
const id='Q'+(k+1)+'b';if(first&&globalThis.Story?.scenes[id]){b=null;save();Story.play(id,show)}else show()}
return {leg,boss,twists,legs,sides,chests,map,steps,chest,job,finish,any}
})()
