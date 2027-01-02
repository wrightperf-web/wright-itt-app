// Cutscene player, story journal and bonds. The words live in scenes.js.
var Story=(()=>{
const who={G:['Greta',-1],B:['Bram',-1],H:['Hilda',-1],O:['Odile',-1],M:['Marta',-1],J:['Joss',-1],K:['Kael',0],E:['Eira',1],T:['Tarin',2],V:['Vesper',3],A:['Aldric',4],P:['Pip',5],W:['Wren’s letter',-1],L:['Lucan',8],C:['The Crownless',9],D:['Dead soldier',7]}
const code=' ETVAP',curly=t=>t.replace(/'/g,'’').replace(/"([^"]*)"/g,'“$1”').replace(/\.\.\./g,'…')
const scenes={},loaded=new Set([0]),face=c=>who[c]||[c.replace(/_/g,' '),-1]
// Reads scene text. Books Two to Ten arrive later through add(), in the same format as scenes.js.
function read(text){let cur,n,pick,only=null
for(let row of text.split('\n')){row=row.trim();if(!row)continue
if(row[0]=='@'){let [id,bg]=row.slice(1).split(' ');scenes[id]=cur={id,bg,steps:[]};n=0;pick=null;only=null;continue}
const put=x=>{if(only)x.only=only;cur.steps.push(x);return x}
const say=t=>{let m=/^([A-Z][A-Za-z_]*): (.*?) \| (.*)$/.exec(t);if(!m||m[1].length==1&&!who[m[1]])throw Error('Bad line in scene '+cur.id+': '+t);return {t:'say',who:m[1],text:curly(m[2]),feel:m[3],id:cur.id+'-'+String(++n).padStart(2,'0')}}
if(row[0]=='%'){only=row=='%*'?null:row.slice(1);pick=null;continue}
if(row[0]=='>'){let m=/^> (.*) -> (\w+)$/.exec(row),last=cur.steps.at(-1);if(last?.t!='fork')last=put({t:'fork',opts:[]});last.opts.push({text:curly(m[1]),to:m[2]});continue}
if(row[0]=='?'){let m=/^\? (.*?) \| (\d+) \| (.*)$/.exec(row);if(!m)throw Error('Bad reply in scene '+cur.id+': '+row);if(!pick)pick=put({t:'pick',opts:[]});pick.opts.push({text:curly(m[1]),pts:+m[2],then:say(m[3])});continue}
pick=null
if(row=='# name')put({t:'name'});else if(row[0]=='*')put({t:'note',text:curly(row.slice(2))});else if(row[0]=='#')put({t:'fx',fx:row.slice(2)});else put(say(row))}}
read(SCENES)
const add=(n,text)=>{read(text);loaded.add(n)}
// Loads a book's scenes the first time they are needed.
function book(n,done){if(loaded.has(n)||!globalThis.Campaign?.books.includes(n))return done()
const el=document.createElement('script');el.src='books/b'+n+'.js';el.onload=()=>done();el.onerror=()=>{el.remove();modal('This part of the story didn’t load','<p>Check your connection, then try again. Your progress is safe.</p>'+btn('Try again','Story.retry()','action'))};again=()=>{root.querySelector('.overlay')?.remove();book(n,done)};document.head.append(el)}
let again=()=>{}
// The hero taken in Book Nine is the one with the most bond points.
const mark=()=>{if(!s.taken){let best=[1,2,3,4,5].reduce((a,i)=>s.pts[i]+s.rank[i]*100>s.pts[a]+s.rank[a]*100?i:a,1);s.taken=best}return s.taken}
function cast(sc){const k=parseInt(sc.id),x=k>=97&&k<=104?mark():0,c=x?code[x]:'',hush=k>=98&&k<=103
return {...sc,steps:sc.steps.filter(q=>!q.only||q.only==c).map(q=>q.t=='pick'&&hush?{...q,opts:q.opts.filter(o=>o.then.who!=c)}:q).filter(q=>!(hush&&!q.only&&q.t=='say'&&q.who==c)&&!(q.t=='pick'&&!q.opts.length)).map(q=>q.text&&x?{...q,text:q.text.replace(/\{X\}/g,names[x])}:q)}}

/* ---------- player ---------- */
const voiced=new Set(VOICED);let run=0,cur=null,audio=null
const actor=(c,side)=>{let k=face(c)[1],foe=k>5,flip=side=='R'&&!foe,hx=Stage.rigs['u'+k].top[0];return '<div class="actor '+side+(flip?' flip':'')+(k==9?' huge':'')+'" data-c="'+c+'" style="--hx:'+(flip?1-hx:hx)+'"><div class="body">'+model(k)+'</div></div>'}
function play(id,done){
if(!scenes[id])return done?.();const sc=cast(scenes[id])
clearTimeout(timer);globalThis.Lobby?.leave();run++;const me=run
cur={sc,at:-1,log:[],done,gained:0,me,full:'',typing:0,wait:0,auto:cur?.auto||false,picking:false}
root.innerHTML='<section class="scene" data-bg="'+sc.bg+'"><div class="far"></div><div class="near"></div><div class="cast"></div><div class="glow"></div><div class="scenebar">'+btn('Log','Story.log()')+btn('Auto','Story.auto()',cur.auto?'action':'ghost')+btn('Skip ▸▸','Story.skip()')+'</div><div class="replies"></div><div class="talkbox"><b class="name"></b><p class="words" aria-live="polite"></p><i class="more"></i></div><div class="logbox" hidden></div></section>'
root.querySelector('.scene').onclick=e=>{if(!e.target.closest('button,.logbox'))next()}
next()}
const q=x=>root.querySelector('.scene '+x)
function stop(){clearInterval(cur?.typing);clearTimeout(cur?.wait);audio?.pause();audio=null}
function next(){
if(!cur||cur.me!=run||!q('.words'))return
if(cur.picking||!q('.logbox').hidden)return
if(cur.typing){clearInterval(cur.typing);cur.typing=0;q('.words').textContent=cur.full;ready();return}
stop();advanceScene()}
function advanceScene(){const step=cur.queue?.shift()||cur.sc.steps[++cur.at];if(!step)return end()
if(step.t=='fx'){effect(step.fx);return advanceScene()}
if(step.t=='pick'){cur.picking=true;cur.opts=step.opts;q('.replies').innerHTML=step.opts.map((o,k)=>btn(o.text,'Story.pick('+k+')','reply')).join('');q('.scenebar').classList.add('off');q('.talkbox').classList.toggle('bare',!q('.words').textContent);return}
if(step.t=='fork'){cur.picking=true;cur.fork=step.opts;q('.replies').innerHTML=step.opts.map((o,k)=>btn(o.text,'Story.fork('+k+')','reply')).join('');q('.scenebar').classList.add('off');return}
if(step.t=='name'){cur.picking=true;cur.tries=0;q('.replies').innerHTML='<form class="reply namebox" onsubmit="Story.name(this);return false"><label for="nm">Say their name</label><input id="nm" autocomplete="off" autocapitalize="words" maxlength="20"><button class="action">Say it</button></form>';q('.scenebar').classList.add('off');q('#nm').focus?.();return}
speak(step)}
const reply=()=>{cur.picking=false;q('.replies').innerHTML='';q('.scenebar').classList.remove('off');q('.talkbox').classList.remove('bare')}
function fork(k){const o=cur?.picking&&cur.fork?.[k];if(!o)return;s.ending=o.to;if(!s.seen.includes(cur.sc.id))s.seen.push(cur.sc.id);save();const done=cur.done,g=cur.gained;stop();cur=null;play(o.to,()=>done?.(g))}
function name(f){const box=f.querySelector('input'),want=names[mark()];if(box.value.trim().toLowerCase()==want.toLowerCase()){cur.log.push(['You',want]);reply();advanceScene();return}cur.tries++;box.value='';box.placeholder=cur.tries>1?'Starts with '+want.slice(0,cur.tries-1):'Who is missing?'}
function effect(fx){const el=root.querySelector('.scene');if(fx.startsWith('bg '))el.dataset.bg=fx.slice(3);else if(fx=='black'){el.dataset.bg='black';q('.cast').innerHTML=''}else{el.classList.remove(fx);void el.offsetWidth;el.classList.add(fx);if(typeof Moves=='object')Moves.sfx(fx=='flash'?'magic':'heavy')}}
function speak(step){
const box=q('.talkbox'),cast=q('.cast'),note=step.t=='note';box.className='talkbox '+(note?'note':step.who=='W'?'letter':'')
q('.name').textContent=note?'':/^4[acm]/.test(cur.sc.id)&&step.who=='L'?'The Fallen Prince':face(step.who)[0]
if(!note&&face(step.who)[1]>=0&&root.querySelector('.scene').dataset.bg!='black'){const side=step.who=='K'?'L':'R',old=cast.querySelector('.'+side)
if(old?.dataset.c!=step.who){old?.remove();cast.insertAdjacentHTML('beforeend',actor(step.who,side))}}
cast.querySelectorAll('.actor').forEach(el=>{const on=!note&&el.dataset.c==step.who;el.classList.toggle('on',on);el.classList.remove('loud','glad','low');if(on){void el.offsetWidth;const f=step.feel;el.classList.add(/scream|shout|alarm|fierce|angry|venom/.test(f)?'loud':/laugh|grin|delight|cheer|happy|thrill|joy|excite|bright/.test(f)?'glad':/quiet|sad|break|cry|fad|grie|lost|hush|whisper|soft/.test(f)?'low':'plain')}})
cur.full=step.text;cur.log.push([q('.name').textContent,step.text]);const out=q('.words'),t0=performance.now();out.textContent='';q('.more').className='more'
cur.typing=setInterval(()=>{const n=Math.floor((performance.now()-t0)/22);if(!out.isConnected){stop();return}out.textContent=cur.full.slice(0,n);if(n>=cur.full.length){clearInterval(cur.typing);cur.typing=0;ready()}},30)
if(step.id&&voiced.has(step.id)&&s.sound){audio=new Audio('voice/'+step.id+'.mp3');audio.onended=()=>{audio=null;if(!cur.typing)ready()};audio.onerror=()=>{audio=null};audio.play().catch(()=>{audio=null})}}
function ready(){q('.more').className='more on';clearTimeout(cur.wait);if(cur.auto&&!audio){const me=cur;cur.wait=setTimeout(()=>{if(cur==me&&me.auto&&!me.typing&&!audio)next()},900+cur.full.length*28)}}
function pick(k){const o=cur?.picking&&cur.opts[k];if(!o)return;cur.picking=false;cur.gained+=o.pts;{const i=who[o.then.who]?.[1];if(/^\d/.test(cur.sc.id)&&i>0&&i<6&&!s.seen.includes(cur.sc.id))s.pts[i]=Math.min(9999,s.pts[i]+o.pts)}cur.log.push(['You',o.text]);q('.replies').innerHTML='';q('.scenebar').classList.remove('off');cur.queue=[o.then];advanceScene()}
function auto(){cur.auto=!cur.auto;const el=q('.scenebar').children[1];el.className=cur.auto?'action':'ghost';if(cur.auto&&!cur.typing&&!cur.picking)ready();else clearTimeout(cur.wait)}
function log(){const el=q('.logbox');clearTimeout(cur.wait);el.hidden=!el.hidden;if(el.hidden){if(cur.auto&&!cur.typing)ready();return}el.innerHTML='<div>'+cur.log.map(([n,t])=>'<p>'+(n?'<b>'+n+'</b> ':'')+t+'</p>').join('')+'</div>'+btn('Close','Story.log()','action');el.firstChild.scrollTop=1e6}
// Skip stops at a reply, so a bond talk always keeps its choice.
function skip(){if(!cur||cur.picking)return;stop();cur.typing=0;cur.queue=null;const rest=cur.sc.steps.slice(cur.at+1),k=rest.findIndex(x=>x.t=='pick'||x.t=='fork'||x.t=='name');if(k<0)return end();cur.at+=k;q('.words').textContent='';q('.name').textContent='';advanceScene()}
function end(){const c=cur;stop();cur=null;run++;if(!s.seen.includes(c.sc.id))s.seen.push(c.sc.id);const first=c.done;save();first?.(c.gained)}
globalThis.addEventListener?.('keydown',e=>{if(cur&&(e.key==' '||e.key=='Enter')&&!e.target.closest?.('button')){e.preventDefault();next()}})

/* ---------- story flow ---------- */
// a plays before the first fight, c before the second, m before the boss, b after it.
function before(){const me=b,id=me.side!=null?'Q'+(me.side+1)+'a':me.i+1+'acm'[me.leg??2],go=()=>{b=me;start()}
if(me.side==null&&!me.fresh)return go()
book(me.side!=null?0:bookOf(me.i),()=>!s.seen.includes(id)&&scenes[id]?play(id,g=>{me.pts=g;go()}):go())}
function after(i,show){const id=i+1+'b';b=null;save();book(bookOf(i),()=>!s.seen.includes(id)&&scenes[id]?play(id,show):show())}
function journal(n=bookOf(Math.min(s.n,TOTAL-1))){book(n,()=>{const top=bookOf(Math.min(s.n,TOTAL-1)),lo=BOOK[n-1],hi=Math.min(BOOK[n],s.n+1,TOTAL)
modal('Story journal','<div class="stack"><div class="row spread">'+btn('‹','Story.journal('+(n-1)+')','ghost',n<2)+'<h3>Book '+n+' · '+bookNames[n-1]+'</h3>'+btn('›','Story.journal('+(n+1)+')','ghost',n>=top)+'</div>'+story.slice(lo,hi).map(([name],k)=>{const i=lo+k,ids=[...'acmb'].map(x=>i+1+x).filter(id=>scenes[id]);if(i==119&&s.ending)ids.push(s.ending)
return '<div class="card"><small>Stage '+(i+1)+'</small>'+name+'<div class="row parts">'+ids.map((id,q)=>btn('Part '+(q+1),"Story.play('"+id+"',()=>{home();Story.journal("+n+")})",'ghost',!(i<s.n||s.seen.includes(id)))).join('')+'</div></div>'}).join('')+btn('Back to map',"openTab('Map')")+'</div>',"openTab('Map')")})}

/* ---------- bonds ---------- */
// Points fill up by fighting beside Kael. A full bar opens a talk, and the talk raises the rank. Book One stops at rank 5.
const need=[0,0,12,32,60,95],stageFor=[0,0,0,4,6,7],cap=5
const perk={2:'+2% attack and health',3:'New line in the city',4:'10% chance to join Kael’s basic attack',5:'+3% critical chance'}
const met=i=>i>0&&s.n>=unlock[i]
const open=i=>{const r=s.rank[i]+1;return met(i)&&r<=cap&&s.pts[i]>=need[r]&&s.n>=stageFor[r]}
const any=()=>[1,2,3,4,5].some(open)
function gain(n){if(s.team.includes(0))for(const i of s.team)if(met(i))s.pts[i]=Math.min(9999,s.pts[i]+n)}
function talk(i){if(!open(i))return;const r=s.rank[i]+1;play(code[i]+r,g=>{if(s.rank[i]<r){s.rank[i]=r;s.pts[i]+=g}home();if(s.sound&&typeof Moves=='object')Moves.sfx('heal');modal('Bond rank '+r,'<div class="profile"><div class="tile big h'+i+'">'+model(i)+'</div><div class="stack"><h3>'+names[i]+' and Kael</h3>'+hearts(r)+'<p>'+perk[r]+(r==2||r==4||r==5?' for '+names[i]:'')+'</p>'+btn('Continue','profile('+i+')','action')+'</div></div>')})}
const hearts=r=>'<div class="hearts" aria-label="Bond rank '+r+' of 10">'+Array.from({length:10},(_,k)=>'<i class="'+(k<r?'on':k>=cap?'shut':'')+'"></i>').join('')+'</div>'
function panel(i){if(!met(i))return '';const r=s.rank[i],nx=r+1,lo=need[r],hi=need[nx]
return '<div class="card bond"><div class="row spread"><small>Bond · Rank '+r+'</small>'+hearts(r)+'</div>'+(r>=cap?'<p class="desc">Your story with '+names[i]+' continues in Book Two.</p>':meter(Math.min(hi-lo,Math.max(0,s.pts[i]-lo)),hi-lo)+'<p class="desc">'+(open(i)?names[i]+' wants to talk.':s.pts[i]>=hi?'Clear stage '+stageFor[nx]+' to continue.':'Win battles with Kael and '+names[i]+' in the party.')+' Rank '+nx+' · '+perk[nx]+'</p>'+(open(i)?btn('Talk','Story.talk('+i+')','action'):''))+'<div class="row">'+Array.from({length:Math.max(0,r-1)},(_,k)=>btn('Scene '+(k+2),"Story.play('"+code[i]+(k+2)+"',()=>{home();profile("+i+")})")).join('')+'</div></div>'}
// City lines that change with the story.
const close=[0,'You’re in one piece. Good. Keep it that way.','Poured you a cup. Sit or don’t.','Other Gregory says hello. He’s back on the wall.','I had an apple today. Four coins. Worth it.','I’ve got an address now! Write to me!'],closer=[0,'I slept last night. All the way through.','Walk with me. You’re quieter than you used to be.','I’m not hiding the book from you. I’m just… holding it.','They greet me by name at the tavern. All of them.','The hook’s still there. I check every morning.']
function lines(i,base){if(!i)return s.seen.includes('8b')?[base[0],base[1],'Where did I get this scarf? It’s warm, though.']:base
const r=s.rank[i];return [...(r>=5?[closer[i]]:[]),...(r>=3?[close[i]]:[]),...base]}
return {scenes,who,add,book,cast,mark,fork,name,retry:()=>again(),play,pick,skip,auto,log,before,after,journal,gain,talk,open,any,panel,lines,need,cap}
})()
