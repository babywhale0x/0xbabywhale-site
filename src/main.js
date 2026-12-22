import * as THREE from 'three';import {makeWhale,backAt,bellyAt,LEN} from './whale.js';import {makeLife,makeSwim} from './life.js';import {makeSpin} from './spin.js';import {makeWake} from './wake.js';import {makeOcean,makeParticles,makeShoal,makeJelly} from './ocean.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const PI=Math.PI,story=$('#story'),stage=$('#stage'),cv=$('#sea');
const mq=matchMedia('(prefers-reduced-motion: reduce)');let still=mq.matches,force=true;
const LAST=6;

// ---------- page behaviour that must work without WebGL
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...n){this.textContent='';this.append(...n)};
const SITE=window.SITE||{};
if(SITE.email){const a=document.createElement('a');a.className='crow';a.href='mailto:'+SITE.email;a.innerHTML='Email<small></small>';$('small',a).textContent=SITE.email;$('.reach').append(a);a.classList.add('mail');$('#book').removeAttribute('target');$('#book').href='mailto:'+SITE.email+'?subject='+encodeURIComponent('Book a project')}
const toast=$('#toast');let tTimer;const say=m=>{toast.textContent=m;toast.classList.add('show');clearTimeout(tTimer);tTimer=setTimeout(()=>toast.classList.remove('show'),2200)};
$$('[data-tg]').forEach(a=>{if(SITE.telegram){a.href=SITE.telegram;a.target='_blank';a.rel='noopener'}else{a.setAttribute('role','button');a.tabIndex=0;a.onclick=()=>say('Telegram link coming soon');a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();a.click()}}}});
// light and dark mode
const root=document.documentElement,themeBtn=$('#theme');let light=0;
function setTheme(m){root.dataset.theme=m;light=m==='light'?1:0;themeBtn.setAttribute('aria-label',`Switch to ${light?'dark':'light'} mode`);$('meta[name=theme-color]').content=light?'#F3FBFF':'#04263F';force=true}
themeBtn.onclick=()=>{const m=light?'dark':'light';setTheme(m);try{localStorage.setItem('theme',m)}catch(e){}};
const menu=$('#menu');menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
const dlg=$('#player');$('#closePlayer').onclick=()=>dlg.close&&dlg.close();dlg.addEventListener('close',()=>$('#playerSlot').replaceChildren());
// ---------- posts and videos: one pop-up for the carousel and the phones
const PROFILE='https://x.com/0xBabywhale5',slot=$('#playerSlot'),openX=$('#openX'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const postId=u=>(/^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/\w+\/status\/(\d+)/.exec(u||'')||[])[1];
function who(){const w=el('div','who'),i=el('img'),b=el('div','','0xbabywhale');i.src=$('.role .me').src;i.alt='';w.append(i,b);return w}
function openItem(v,still2d){if(!dlg.showModal){window.open(v.post||v.src||PROFILE,'_blank');return}const id=postId(v.post);openX.href=id?v.post:PROFILE;openX.hidden=!id&&!!v.src;dlg.setAttribute('aria-label',v.title||v.type);
  if(id){const f=el('iframe');f.title='Post on X: '+(v.title||v.type);f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.src=`https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true&theme=light`;slot.replaceChildren(f)}
  else if(v.src){const m=el('video');m.src=v.src;m.controls=m.autoplay=m.playsInline=true;if(v.image)m.poster=v.image;m.onerror=()=>slot.replaceChildren(el('p','miss','This video could not load. Keep the "videos" folder next to index.html.'));slot.replaceChildren(m)}
  else{const b=el('div','big'),w=who(),m=el('div','media'),c=el('canvas');$('div',w).append(el('small','','@0xBabywhale5'));c.width=still2d.width;c.height=still2d.height;c.getContext('2d').drawImage(still2d,0,0);m.append(c);b.append(w,m,el('p','',v.type+' coming soon.'));slot.replaceChildren(b)}
  dlg.showModal()}
// X tells the page how tall the post is
addEventListener('message',e=>{if(e.origin!=='https://platform.twitter.com')return;const f=$('iframe',slot),d=e.data&&e.data['twttr.embed'];if(f&&e.source===f.contentWindow&&d&&d.method==='twttr.private.resize'){const h=d.params&&d.params[0]&&+d.params[0].height;if(h>100)f.style.height=Math.ceil(h)+'px'}});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
// a cover picture replaces the whale picture
function cover(v,c){if(!v.image)return;const m=el('img');m.src=v.image;m.alt='';m.draggable=false;m.loading='lazy';m.decoding='async';c.after(m);c.hidden=true;c.style.display='none'}
// silent looping clips: loaded when the reader gets close, played only while on screen. Until one is ready the whale picture stays
const loops=[];function loop(v,c,from,to){if(!v.loop)return;const m=el('video');m.muted=m.loop=m.playsInline=true;m.preload='none';m.src=v.loop;m.tabIndex=-1;m.setAttribute('aria-hidden','true');m.style.display='none';c.after(m);
  m.addEventListener('loadeddata',()=>{m.style.display='';c.hidden=true;c.style.display='none'},{once:true});loops.push({m,from,to})}
function loopTick(p){for(const l of loops){const m=l.m;if(!l.on&&p>l.from-1.2){l.on=1;m.preload='auto';m.load()}const go=!still&&p>l.from&&p<l.to&&!dlg.open&&scrollY<span()+stage.offsetHeight;if(go&&m.paused&&m.readyState>1)m.play().catch(()=>{});else if(!go&&!m.paused)m.pause()}}
const phoneItems=SITE.phones||[];$$('.phone').forEach((p,i)=>{const v=phoneItems[i]||{type:'AI video'},c=$('canvas',p),b=$('.play',p);$('.tag',p).textContent=v.type;b.setAttribute('aria-label','Play '+v.type);b.onclick=()=>openItem(v,c);cover(v,c);loop(v,c,2.4,3.6)});
$$('.shot').forEach((s,i)=>{const v=(SITE.strip||[])[i];if(!v)return;$('.tag',s).textContent=v.type;s.classList.add('real');loop(v,$('canvas',s),3.4,4.7)});

// water that follows the mouse or finger
const wake=makeWake(()=>still,y=>y<story.getBoundingClientRect().bottom);
// highlights carousel
const ring=$('#ring');let cur=0,tgt=0;
const cards=(SITE.works||[]).map((v,i)=>{const a=el('article','post'),m=el('div','media'),c=el('canvas'),b=el('button','play');c.width=300;c.height=380;c.setAttribute('aria-hidden','true');b.type='button';b.setAttribute('aria-label','Open '+(v.title||v.type));m.append(c,b);const l=el('p','lbl',v.title||v.type);if(v.title)l.append(el('small','',v.type));a.append(who(),m,l);ring.append(a);cover(v,c);
  a.onclick=()=>{if(moved)return;const d=off(i);if(Math.abs(d)>.5){tgt+=Math.round(d);return}openItem(v,c)};return a});
const n=cards.length,off=i=>{let d=((i-cur)%n+n)%n;return d>n/2?d-n:d};
function layRing(){const w=ring.clientWidth,step=Math.min(w*.21,212);cards.forEach((c,i)=>{const d=off(i),a=Math.abs(d);c.style.transform=`translate(-50%,0) translate3d(${d*step*(1-.06*a)}px,${a*a*16+a*6}px,${-a*130}px) rotateY(${-d*17}deg) rotate(${d*3.2}deg)`;c.style.zIndex=20-Math.round(a*4);c.style.opacity=clamp(3.1-a);c.style.visibility=a>2.95?'hidden':'visible';c.toggleAttribute('data-front',a<.5)})}
let down=null,moved=false,rest=0,hx=null;const stepW=()=>Math.min(ring.clientWidth*.21,212),settle=ms=>{clearTimeout(rest);rest=setTimeout(()=>{if(!down)tgt=Math.round(tgt)},ms)};
// mouse moving across the cards, no button held: the cards glide to meet it
ring.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||down||still)return;if(hx){const dx=e.clientX-hx.x,dy=e.clientY-hx.y;if(Math.abs(dx)>Math.abs(dy)){tgt+=dx/stepW()*.55;settle(220)}}hx={x:e.clientX,y:e.clientY}});
ring.addEventListener('pointerleave',()=>{hx=null;settle(60)});
// sideways swipe on a trackpad (or shift + wheel). Up and down still scrolls the page
ring.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();tgt+=e.deltaX*(e.deltaMode?16:1)/stepW()*.7;settle(140)},{passive:false});
ring.addEventListener('dragstart',e=>e.preventDefault());
ring.addEventListener('pointerdown',e=>{if(e.button)return;clearTimeout(rest);down={x:e.clientX,t:tgt};moved=false});
addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x;if(Math.abs(dx)>6)moved=true;if(moved)tgt=down.t-dx/stepW()});
// a short quick swipe still moves one card
const up=()=>{if(!down)return;const d=tgt-down.t,from=Math.round(down.t);down=null;hx=null;tgt=Math.round(tgt);if(moved&&tgt===from&&Math.abs(d)>.12)tgt+=Math.sign(d);setTimeout(()=>moved=false,30)};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('#prev').onclick=()=>tgt=Math.round(tgt)-1;$('#next').onclick=()=>tgt=Math.round(tgt)+1;
function ringTick(dt){if(Math.abs(tgt-cur)>.0005){cur=still?tgt:cur+(tgt-cur)*(1-Math.exp(-dt*8));layRing()}}
layRing();

// services: one quiet reveal. Rows are visible by default and only wait if they start below the screen.
const svcs=$('.svcs');if(!still&&'IntersectionObserver'in window&&svcs.getBoundingClientRect().top>innerHeight){svcs.classList.add('wait');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){svcs.classList.add('go');svcs.classList.remove('wait');o.disconnect()}},{threshold:.08}).observe(svcs)}

// ---------- journey scroll state
const panels=$$('.panel'),dots=$$('#rail button');let W=1,H=1,mob=false,pr=1;
const span=()=>story.offsetHeight-stage.offsetHeight;
const rawP=()=>clamp((scrollY-story.offsetTop)/span())*LAST;
const goTo=i=>scrollTo({top:story.offsetTop+span()*i/LAST,behavior:still?'auto':'smooth'});
dots.forEach((d,i)=>d.onclick=()=>goTo(i));
$$('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goTo(+a.dataset.go)}));
let ts=null;stage.addEventListener('touchstart',e=>{ts=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
stage.addEventListener('touchend',e=>{if(!ts||spin.dragged){ts=null;return}const dx=e.changedTouches[0].clientX-ts[0],dy=e.changedTouches[0].clientY-ts[1];if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)){const i=Math.round(rawP())-Math.sign(dx);if(i>=0&&i<=LAST)goTo(i)}ts=null},{passive:true});
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,dialog,#ring'))return;const p=rawP();if(scrollY<span()&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const i=clamp(Math.round(p)+(e.key==='ArrowRight'?1:-1),0,LAST);goTo(i)}});

const codeSrc=[['c','// what I build'],['','<k>const</k> whale = <s>"0xbabywhale"</s>;'],['','<k>const</k> builds = ['],['','  <s>"Websites & landing pages"</s>,'],['','  <s>"AI product builds"</s>,'],['','  <s>"Business automation"</s>,'],['','  <s>"Workflow setup"</s>,'],['','];'],['','<f>ship</f>(whale, builds);']];
const code=$('#code');code.innerHTML=codeSrc.map(([c,t])=>`<span class="ln ${c}">${t.replace(/&/g,'&amp;')}</span>`).join('');const lines=$$('.ln',code),blocks=$$('#mini i');
const badges=$$('.badge'),film=$('#film'),bars=$('#bars');
const links=$$('.links a'),secs=['#services','#highlights','#experience','#contact'].map(s=>$(s));
function navState(){const y=innerHeight*.4;let c=scrollY>innerHeight*.5?0:-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<y)c=i+1});links.forEach((a,i)=>i===c?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
addEventListener('scroll',navState,{passive:true});navState();
// sea animals around the whale, one per service
const swim=makeSwim(badges);let swimKey='';
const rectOf=(e,v)=>{const a=e.getBoundingClientRect(),s=stage.getBoundingClientRect();return {x:a.left-s.left+a.width/2,y:a.top-s.top+a.height/2,hw:a.width/2,hh:a.height/2,v}};
function swimLayout(){const key=[W,H,mob,still,document.fonts?document.fonts.status:1].join();if(key===swimKey)return;swimKey=key;const over=(x,y)=>api?api.over(x,y,over):9;
  // where the title settles, measured without its scroll offset
  const box=$('.p-end .top'),q=document.createRange();q.selectNodeContents($('h2',box));const tw=q.getBoundingClientRect().width;
  swim.layout({W,H,mob,still,over,stir:()=>spin.held||spin.stir()>.05?spin.stir():0,px:7.503/H,cy:mob?.47:.57,top:70,blocks:[{x:W/2,y:box.offsetTop+box.offsetHeight/2,hw:tw/2+10,hh:box.offsetHeight/2,v:tw>W*.6?1:0},rectOf($('#skipStory'),-1),rectOf(dots[LAST],0)].filter(b=>b.hw>1)})}
// a mouse near an animal, or a tap beside it, makes it dart off
const point=e=>{const s=stage.getBoundingClientRect();swim.ptr.x=e.clientX-s.left;swim.ptr.y=e.clientY-s.top;swim.ptr.t=e.pointerType==='mouse'?1e9:.7};
stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){point(e);stage.style.cursor=spin.held?'grabbing':sp>5.8&&swim.hit()?'pointer':canSpin()?'grab':''}},{passive:true});stage.addEventListener('pointerdown',point,{passive:true});stage.addEventListener('pointerleave',()=>swim.ptr.t=0);
stage.addEventListener('click',e=>{if(sp>5.8&&swim.ptr.t>10&&!e.target.closest('a,button')){const a=swim.hit();if(a)a.el.click()}});
// turn the whale by hand, in the hero and in the last scene
const canSpin=()=>{const p=rawP();return !!api&&(p<.3||p>LAST-.15)},spin=makeSpin(stage,canSpin,()=>document.body.classList.add('spun'));
function dom(p,t,dt){loopTick(p);document.body.classList.toggle('tone-dark',p>3.6&&p<5.6);
  panels.forEach((el,i)=>{const d=p-i,o=still?(Math.abs(d)<.5?1:0):clamp(1-(Math.abs(d)-.26)/.15)*(i==0&&d<0?1:1);el.style.opacity=o;el.style.visibility=o<.01?'hidden':'visible';if(!still)el.style.setProperty('--d',d.toFixed(3))});
  const c=Math.round(p);dots.forEach((d,i)=>d.setAttribute('aria-current',i===c?'step':'false'));$('#bar').style.transform=`scaleX(${p/LAST})`;
  document.body.classList.toggle('past-hero',scrollY>60);
  bars.style.setProperty('--b',still?(c===4?1:0):ss(3.6,3.9,p)*(1-ss(4.3,4.6,p)));
  film.style.setProperty('--fx',((p-4)*-46-Math.sin(t*.12)*3).toFixed(2)+'%');
  const cp=still?1:clamp((p-4.68)/.3);lines.forEach((l,i)=>l.style.clipPath=`inset(0 ${100-clamp(cp*lines.length-i)*100}% 0 0)`);blocks.forEach((b,i)=>{const k=clamp(cp*1.2*blocks.length-i);b.style.transform=`scaleX(${k})`});
  if(p>5.4||still&&p>5.4){swimLayout();swim.names(p,ss,dt)}
}

// ---------- 3D
let R;try{if(navigator.deviceMemory&&navigator.deviceMemory<1)throw 0;R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){R=null}
if(!R){document.body.classList.add('nogl')}
const V3=(...a)=>new THREE.Vector3(...a),C=h=>new THREE.Color(h);
let api=null;const breathe=()=>new Promise(r=>setTimeout(r,16));
async function init3D(){
  R.autoClear=false;R.debug.checkShaderErrors=!!SITE.debug;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.z=14;
  const whale=makeWhale(),U=whale.U;await breathe();const sea=makeOcean(),life=makeLife(),pt=makeParticles(innerWidth<760?300:520);await breathe();const jelly=makeJelly();
  const krill=makeShoal(150,'#d9e9ee','#2f6f8f'),amb=makeShoal(34,'#c9e2ec','#1c5478'),gold=makeShoal(130,'#ffcf87','#ff7a56'),glow=makeShoal(170,'#8ffff4','#3ed6d0',1);
  const prey=[null,krill,jelly,gold,glow,null];
  scene.add(life.grp,sea.mesh,whale.grp,pt.mesh,jelly.mesh,krill.mesh,amb.mesh,gold.mesh,glow.mesh);
  // water colour per chapter: top, middle, bottom, fog
  const pal=[['#2a9bd8','#0E6BA8','#052f50',.12],['#1B86C9','#0b5a90','#04263F',.26],['#33a7de','#0E6BA8','#063a60',.10],['#5b8df0','#2A6FD6','#1E2A70',.0],['#6d7f86','#23506b','#06131F',.16],['#0E6BA8','#063455','#021A2C',.06],['#39b4e0','#1277b5','#04263F',.08]].map(a=>[C(a[0]),C(a[1]),C(a[2]),a[3]]);
  const palD=pal,palL=[['#f2fcff','#bfe6f6','#5fb4da',.07],['#e9f9ff','#b4e0f3','#62b2d6',.16],['#f0fbff','#b9e4f4','#58aed6',.07],['#dfe9ff','#a9c4fb','#7f9fe8',.0],null,null,['#f2fcff','#b8e6f3','#5cb6d6',.06]].map((a,i)=>a?[C(a[0]),C(a[1]),C(a[2]),a[3]]:pal[i]);
  const tD=C('#dff6ff'),tL=C('#2f86b3');
  const keyc=[C('#e8fbff'),C('#d6f4ff'),C('#f0fcff'),C('#e6ecff'),C('#ffdcae'),C('#9ff5f0'),C('#fff0d4')];
  // whale placement: x,y in half-screens, w = length as share of width
  const L=PI,D=[{x:.42,y:.20,w:.64,yaw:L+.42,pitch:.13,roll:.05,turn:.6},{x:.64,y:.12,w:.27,yaw:L+.30,pitch:.10,roll:.0,turn:0},{x:.50,y:-.05,w:.63,yaw:L+.50,pitch:.12,roll:.04,turn:.5},
    {x:-.52,y:-.56,w:.39,yaw:2*L-.42,pitch:.10,roll:0,turn:-.4},{x:.37,y:.30,w:.52,yaw:2*L-.30,pitch:.12,roll:-.05,turn:0},{x:.12,y:-.46,w:.60,yaw:3*L+.52,pitch:.24,roll:.08,turn:.5},{x:0,y:-.14,w:.53,yaw:4*L-.42,pitch:.12,roll:.0,turn:-.3}];
  const M=[{x:.06,y:.50,w:1.02,yaw:L+.50,pitch:.13,roll:.05,turn:.6},{x:.1,y:.42,w:.56,yaw:L+.32,pitch:.1,roll:0,turn:0},{x:.06,y:.46,w:1.0,yaw:L+.52,pitch:.12,roll:.04,turn:.5},
    {x:-.1,y:-.02,w:.80,yaw:2*L-.42,pitch:.1,roll:0,turn:-.4},{x:.05,y:.52,w:.86,yaw:2*L-.3,pitch:.12,roll:-.05,turn:0},{x:.02,y:-.13,w:.96,yaw:3*L+.52,pitch:.24,roll:.08,turn:.5},{x:0,y:.06,w:.84,yaw:4*L-.42,pitch:.12,roll:0,turn:-.3}];
  let phase=1,X=0,VW=1,VH=1,pp=0,mx=0,my=0,smx=0,smy=0;
  if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  const AX=V3(1,0,0),AY=V3(0,1,0),AZ=V3(0,0,1),qq=new THREE.Quaternion(),h4=V3(),tmp=V3(),mouth=V3(),fwd=V3(),water=C('#000');
  function size(){R.setPixelRatio(pr);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();VH=2*14*Math.tan(PI/12);VW=VH*W/H}
  function setSea(a,b,t){sea.U.uTop.value.lerpColors(a[0],b[0],t);sea.U.uMid.value.lerpColors(a[1],b[1],t);sea.U.uBot.value.lerpColors(a[2],b[2],t);U.uFog.value=lerp(a[3],b[3],t);water.copy(sea.U.uMid.value);U.uWater.value.copy(water);U.uAmb.value.copy(sea.U.uTop.value).multiplyScalar(.55).addScalar(.09)}
  function draw(p,t,dt,vel){
    const i=Math.min(LAST-1,Math.floor(p)),k=p-i,K=mob?M:D,a=K[i],b=K[i+1],feed=i>=1&&i<=4;
    const mv=i==0?ss(.12,.9,k):ss(.53,.97,k),gr=i==1?ss(.5,.86,k):mv,cm=i==0?mv:ss(.5,.85,k);
    const jaw=feed?ss(.24,.44,k)*(1-ss(.5,.62,k)):0,pouch=feed?ss(.40,.54,k)*(1-ss(.6,.98,k)):0,lunge=feed?ss(.2,.5,k)*(1-ss(.52,.9,k)):0;
    const P=light?palL:palD,lt=light*(i>=4?ss(5.5,5.85,p):1-ss(3.5,3.85,p));pt.U.uTint.value.lerpColors(tD,tL,lt);setSea(P[i],P[i+1],cm);U.uKey.value.lerpColors(keyc[i],keyc[i+1],cm);
    phase+=dt*(1.35+Math.min(2.4,Math.hypot(spin.vx,spin.vy)*.5)+lunge*2.6+Math.min(3,Math.abs(vel)*2.2));X+=dt*.35+vel*dt*1.2;
    smx+=(mx-smx)*Math.min(1,dt*2.5);smy+=(my-smy)*Math.min(1,dt*2.5);
    const g=whale.grp,pop=i==1?1+.10*Math.sin(PI*ss(.55,1,k)):1,w=Math.min(lerp(i==0&&!mob?Math.min(a.w,1.15*VH/VW):a.w,b.w,gr),mob?9:1.19*VH/VW)*pop,sc=w*VW/9.7;
    let yaw=lerp(a.yaw,b.yaw,mv);g.scale.setScalar(sc);U.uScale.value=sc;
    g.rotation.set(lerp(a.pitch,b.pitch,mv)+Math.sin(t*.31)*.03+smy*.03,yaw+Math.sin(t*.23)*.05+smx*.05,lerp(a.roll,b.roll,mv)+Math.sin(t*.4)*.035+lunge*.10*(1));
    // the visitor's own turn, on the screen's axes. It fades out between the first and last scenes
    const hand=p<3?1-ss(.12,.5,p):ss(5.6,5.85,p);if(hand&&(spin.x||spin.y))g.quaternion.premultiply(qq.setFromAxisAngle(AY,spin.y*hand)).premultiply(qq.setFromAxisAngle(AX,spin.x*hand));
    fwd.set(1,0,0).applyQuaternion(g.quaternion);
    g.position.set(lerp(a.x,b.x,mv)*VW/2,lerp(a.y+(mob&&i===0?.16*ss(760,640,H):0),b.y,mv)*VH/2+Math.sin(t*.47)*.07,0).addScaledVector(fwd,lunge*1.5*sc);
    U.uTurn.value=lerp(a.turn,b.turn,mv)+Math.sin(mv*PI)*(i>=2?1.6:0);U.uPhase.value=phase;U.uAmp.value=still?.35:.72+lunge*.4;U.uFin.value=Math.sin(t*.27)*.1-lunge*.25;
    U.uJaw.value=jaw*.95+.015*Math.sin(t*.5);U.uPouch.value=pouch;U.uTime.value=t;
    U.uToon.value=p<3?ss(2.52,2.80,p):1-ss(3.50,3.72,p);U.uWire.value=p<5?ss(4.50,4.82,p):1-ss(5.48,5.76,p);U.uDecor.value=ss(5.56,5.92,p);
    U.uSun.value=lerp(1,1,0);whale.sync();g.updateMatrixWorld();
    mouth.set(4.1,-.15-.35*jaw,0);g.localToWorld(mouth);
    if(feed){const lim=(mob?.42:.60)*VW/2,sh=(clamp(mouth.x,-lim,lim)-mouth.x)*ss(.1,.42,k)*(1-ss(.6,.95,k));g.position.x+=sh;mouth.x+=sh;g.updateMatrixWorld()}
    // prey
    for(const q of [krill,jelly,gold,glow])q.mesh.visible=false;
    if(feed){const q=prey[i],near=ss(.06,.47,k),dist=lerp(mob?.42*VW:i===1?.115*VW:.26*VW,.02,near),vis=i==1?1:ss(.02,.16,k),suck=ss(.42,.53,k);const base=Math.min(VW*.06,VH*.13)*(mob?1.35:1);
      tmp.copy(mouth).addScaledVector(fwd,dist+base*.5*(1-near));tmp.y+=Math.sin(t*.8)*.08*(1-near);
      if(suck<.999&&vis>.01){q.mesh.visible=true;q.U.uTime.value=t;
        if(q===jelly){const s=base*1.25*vis*(1-suck*.95);jelly.mesh.position.copy(tmp).lerp(mouth,suck);jelly.mesh.scale.setScalar(s);jelly.mesh.rotation.z=.25*Math.sin(t*.6)}
        else{q.U.uC.value.copy(tmp);q.U.uM.value.copy(mouth);q.U.uR.value=base*(1.25-.45*near);q.U.uSize.value=base*(q===glow?.13:.3);q.U.uSuck.value=suck;q.U.uA.value=vis;q.U.uWater.value.copy(water);q.U.uFog.value=.12}}}
    // small companion fish keep one size, so the growth reads as growth
    const av=ss(.55,1,p)*(1-ss(2.5,2.75,p));amb.mesh.visible=av>.01;if(av>.01){amb.U.uTime.value=t;amb.U.uStream.value=1;amb.U.uDir.value=-1;amb.U.uA.value=av;amb.U.uR.value=VW*(mob?.2:.115);amb.U.uSize.value=(mob?.2:.24);amb.U.uC.value.set((mob?.1:.44)*VW/2,(mob?.13:-.64)*VH/2,-1);amb.U.uWater.value.copy(water);amb.U.uFog.value=.3}
    // sea animals that carry the service names
    const lv=p>5.45&&!!swimKey&&lifeOn;life.grp.visible=lv;if(lv){life.S.uWater.value.copy(water);life.S.uTop.value.copy(sea.U.uTop.value);const px=VH/H;swim.A.forEach((a,n)=>{if(!life.list[n])return;const {m,U:u,pts}=life.list[n];m.visible=a.k>.01&&!!a.L;if(!m.visible)return;
      const z=a.z,f=(14-z)/14,sx=a.x+a.ox,sy=a.y-a.hh+a.ch/2;m.position.set((sx-W/2)*px*f,(H/2-sy)*px*f,z);m.scale.setScalar(a.L*px);
      // lean towards the camera, then heading, climb and the roll into a turn
      m.quaternion.setFromAxisAngle(AX,a.t+.04*Math.sin(t*.5+a.ph)).multiply(qq.setFromAxisAngle(AY,-Math.atan2(a.u[2],a.u[0]))).multiply(qq.setFromAxisAngle(AZ,a.up?.08*Math.sin(t*.7+a.ph):clamp(-Math.asin(a.u[1]),-.6,.6))).multiply(qq.setFromAxisAngle(AX,clamp(a.turn*(a.up?.1:.55),-.6,.6)));
      let lo=0;for(const v of pts)lo=Math.min(lo,h4.copy(v).applyQuaternion(m.quaternion).y);a.bot=-lo*a.L*a.P;
      u.uP.value=a.beat;u.uB.value=clamp(a.turn*.35,-.5,.5);u.uFog.value=clamp(.10-z*.075,.03,.5)})}
    const s=sea.U;s.uTime.value=t;s.uX.value=X*.35;s.uAsp.value=W/H;s.uRay.value=(1-.62*lt)*(p<3?1:lerp(1,.45,ss(3.5,3.8,p)))*(1-.45*U.uWire.value);s.uGrid.value=U.uWire.value;s.uFloor.value=1-.7*U.uWire.value;
    const q=pt.U;q.uTime.value=t;q.uX.value=X;q.uW.value=VW*.6;q.uH.value=VH*.55;q.uPx.value=H*pr/(2*Math.tan(PI/12));q.uBurst.value=still?0:feed?clamp((k-.42)/.56):0;q.uM.value.copy(mouth);q.uSc.value=mob?.6:1;
    cam.position.set(smx*.25,-smy*.15,14);cam.lookAt(0,0,0);
    pt.mesh.visible=true;R.setScissorTest(false);R.setViewport(0,0,W,H);R.clear();R.render(scene,cam);
  }
  // render a single "take" of the whale into a small 2D canvas
  function take(cv2,o){
    const w=Math.min(cv2.width,cv.width),h=Math.min(cv2.height,cv.height);life.grp.visible=false;for(const q of [krill,jelly,gold,glow,amb])q.mesh.visible=false;
    const g=whale.grp,A=w/h,vw=VH*A;setSea(pal[o.pal||0],pal[o.pal||0],0);U.uKey.value.copy(keyc[o.pal||0]);
    const sc=o.w*vw/9.7;g.scale.setScalar(sc);U.uScale.value=sc;g.position.set((o.x||0)*vw/2,(o.y||0)*VH/2,0);g.rotation.set(o.pitch??.12,o.yaw,o.roll||0);
    U.uToon.value=o.toon||0;U.uWire.value=o.wire||0;U.uDecor.value=o.decor||0;U.uJaw.value=o.jaw||0;U.uPouch.value=(o.jaw||0)*.8;U.uTurn.value=o.turn||0;U.uAmp.value=.8;U.uPhase.value=phase*1+(o.ph||0);U.uFin.value=0;whale.sync();
    sea.U.uAsp.value=A;sea.U.uRay.value=1;sea.U.uGrid.value=o.wire||0;pt.mesh.visible=false;cam.position.set(0,0,14);cam.lookAt(0,0,0);cam.aspect=A;cam.updateProjectionMatrix();
    R.setScissorTest(true);R.setViewport(0,0,w/pr,h/pr);R.setScissor(0,0,w/pr,h/pr);R.clear();R.render(scene,cam);R.setScissorTest(false);
    cv2.getContext('2d').drawImage(cv,0,cv.height-h,w,h,0,0,cv2.width,cv2.height);cam.aspect=W/H;cam.updateProjectionMatrix();
  }
  // how far a screen point is from the whale's body, in whale units. Below 0 means it covers the whale
  const inv=new THREE.Matrix4(),o3=V3(),d3=V3(),h3=V3();
  // the same, for a whale turned by hand: balls along the body, flippers and tail, wherever they now are.
  // z is the middle of what covers the point and ext how far it reaches towards and away from the camera
  const balls=[...Array(15)].map((_,i)=>{const s=i/14;return {p:V3(5-s*LEN,(backAt(s)+bellyAt(s))/2,0),r:Math.max(.25,(backAt(s)-bellyAt(s))/2)}});
  for(const s of [1,-1]){for(const k of [.35,.7,1])balls.push({p:V3(2.23-.35*2.9*k,-.22-.55*2.9*k,s*(.44+.75*2.9*k)),r:.45,fin:1});balls.push({p:V3(-4,.45,s*1.2),r:.5})}
  function overTurned(x,y,out){const sc=whale.grp.scale.x,wx=(x/W-.5)*VW,wy=(.5-y/H)*VH;let b=9,z=0,lo=1e9,hi=-1e9,fin=false;
    for(const o of balls){if(o.fin&&out&&!out.wide)continue;h3.copy(o.p).applyMatrix4(whale.grp.matrixWorld);const f=(14-h3.z)/14,d=Math.hypot(wx*f-h3.x,wy*f-h3.y)/sc-o.r;if(d<b){b=d;z=h3.z}if(d<.35){lo=Math.min(lo,h3.z);hi=Math.max(hi,h3.z)}}
    if(out){out.sc=sc;out.fin=false;out.ext=hi>lo?(hi-lo)/2:0;out.z=hi>=lo?(hi+lo)/2:z}return b}
  function over(x,y,out){if(Math.hypot(spin.x,spin.y)>.12)return overTurned(x,y,out);if(out)out.ext=0;inv.copy(whale.grp.matrixWorld).invert();o3.set(0,0,14).applyMatrix4(inv);d3.set((x/W-.5)*VW,(.5-y/H)*VH,0).applyMatrix4(inv).sub(o3);const k=-o3.z/d3.z,lx=o3.x+d3.x*k,ly=o3.y+d3.y*k,s=clamp((5-lx)/LEN),dx=Math.max(lx-5,-4.4-lx,0),up=lx>3.1&&lx<4.7?.75:.05,dy=Math.max(ly-backAt(s)-up,bellyAt(s)-.05-ly);
    if(out){out.z=h3.set(clamp(lx,-4.4,5),clamp(ly,-3,2),0).applyMatrix4(whale.grp.matrixWorld).z;out.sc=whale.grp.scale.x;out.fin=lx>-.8&&lx<3.4&&ly<bellyAt(s)&&ly>-4.4}
    const b=dx>0?Math.hypot(dx,Math.max(dy,0)):dy;return out&&out.fin&&out.wide?Math.min(b,.3):b}
  // graphics code is prepared in the background where the phone allows it, and nothing is drawn until it is ready
  let lifeOn=false;const ready=()=>R.compileAsync?Promise.race([R.compileAsync(scene,cam).catch(()=>{}),new Promise(r=>setTimeout(r,15000))]):Promise.resolve();
  size();await breathe();await ready();
  const todo=[...life.todo,...whale.dress,()=>{ready().then(()=>{lifeOn=true;force=true})}];
  size();return {todo,draw,take,size,over,balls,whale:whale.grp};
}
const takes=[{yaw:PI+.4,w:.85,pal:4,pitch:.12},{yaw:PI+.72,w:2.2,x:1.0,y:.0,pal:4,ph:1},{yaw:-.5,w:2.3,x:1.35,y:-.12,pal:4,ph:2,pitch:.3},{yaw:-.55,w:1.35,x:-.25,y:.05,jaw:.95,pal:4,ph:3},{yaw:-PI/2-.45,w:1.5,x:.15,y:0,pal:4,ph:.5}];
const filmCv=$$('#film canvas');
const phoneTakes=[{yaw:-.6,w:2.2,x:-.5,y:-.05,toon:1,pal:3,ph:1},{yaw:-1.15,w:2.9,x:-.35,y:-.05,toon:1,pal:6,ph:2.2},{yaw:PI+.7,w:1.9,x:.35,y:.05,toon:1,pal:5,ph:3}];
const cardTakes=[{yaw:PI+.75,w:2.0,x:.45,toon:1,pal:3},{yaw:-.6,w:2.1,x:-.4,pal:2,ph:2},{yaw:-1.1,w:2.8,x:-.3,toon:1,pal:6,ph:1},{yaw:PI+.8,w:2.0,x:.4,jaw:.9,pal:4,ph:2},{yaw:PI+.6,w:3.0,x:1.5,y:.0,pal:1,ph:1},{yaw:-.7,w:2,x:-.4,decor:1,pal:6,ph:2}];
const phoneCv=$$('.phone canvas');const once=[];$$('.phone canvas').forEach((c,i)=>once.push([c,phoneTakes[i%3]]));cards.forEach((c,i)=>{const k=$('canvas',c);if(!k.hidden)once.push([k,cardTakes[i%6]])});

function resize(){const oh=H,ow=W;W=stage.clientWidth;H=stage.clientHeight;mob=W<=820||W<H*.9;document.body.classList.toggle('mob',mob);if(!api||ow!==W||oh!==H){if(!api||ow!==W)pr=Math.min(devicePixelRatio||1,mob?1.75:1.6,Math.sqrt(3.4e6/(W*H)));api&&api.size()}layRing();force=true}
let sp=null,last=0,t=4,slow=0,cnt=0,fi=0,lastC=-1;
if(R)api=null;
setTheme(root.dataset.theme);resize();
// the words and a picture of the whale come first. The live whale is built after they are on screen, and fades in
if(R)requestAnimationFrame(()=>setTimeout(()=>init3D().then(a=>{api=a;force=true;last=performance.now();document.body.classList.add('live')}).catch(()=>document.body.classList.add('nogl')),60));
addEventListener('resize',resize);mq.addEventListener('change',()=>{still=mq.matches;document.body.classList.toggle('still',still);sp=null;force=true});document.body.classList.toggle('still',still);
if(R)cv.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.add('nogl');api=null});
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000;last=now;const dt=Math.min(.05,raw||.016);ringTick(dt);
  document.body.classList.toggle('past-hero',scrollY>60);document.body.classList.toggle('past-story',scrollY>span()+stage.offsetHeight*.6);
  if(document.hidden)return;
  if(api&&api.todo.length)api.todo.shift()();
  else if(api&&once.length&&(still||rawP()>1.2)){const [c,o]=once.shift();api.take(c,o);force=true}
  if(scrollY>story.offsetTop+story.offsetHeight+50&&!force){for(const l of loops)if(!l.m.paused)l.m.pause();return}
  const target=rawP();
  if(still){const c=Math.round(target);if(c&&c!==LAST&&(spin.x||spin.y))spin.reset();if((c===0||c===LAST)&&spin.dirty&&api&&!force){spin.dirty=false;api.draw(c,4,0,0);return}if(c===lastC&&!force)return;lastC=c;force=false;if(api){filmCv.forEach((f,i)=>api.take(f,takes[i%5]));api.draw(c,4,0,0)}dom(c,4);if(api&&c===LAST)api.draw(c,4,0,0);stage.classList.remove('cut');void stage.offsetWidth;stage.classList.add('cut');return}
  force=false;t+=dt;if(sp===null)sp=target;const pv=sp;sp+=(target-sp)*(1-Math.exp(-dt*7));const vel=(sp-pv)/dt;spin.step(dt);
  if(sp>5.4){swimLayout();swim.step(dt,t);swim.ptr.t-=dt}
  if(api){if(!mob&&sp>2.6&&sp<3.45){const f=phoneCv[fi++%3];if(!f.hidden)api.take(f,phoneTakes[(fi-1)%3])}else if(sp>3.55&&sp<4.5){const f=filmCv[fi++%filmCv.length];if(!f.hidden)api.take(f,takes[(fi-1)%filmCv.length%5])}if(raw<.25&&!once.length){slow=slow*.95+raw*.05;if(++cnt>60&&slow>.030&&pr>.7){pr*=.8;api.size();cnt=0;slow=.016}}
    api.draw(sp,t,dt,vel)}
  dom(sp,t,dt);
}
requestAnimationFrame(frame);
window.__site={api:()=>api,wake,spin,jump:(p)=>{scrollTo({top:story.offsetTop+span()*p/LAST,behavior:'instant'});sp=p},take:(c,o)=>api.take(c,o),swim,info:()=>({pr,ms:Math.round(slow*1000),W,H})};
