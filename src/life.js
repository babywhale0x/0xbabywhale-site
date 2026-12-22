import * as THREE from 'three';import {curve} from './whale.js';
// Sea animals that carry the service names around the whale. All face +X, Y up, about 1 unit long.
const PI=Math.PI,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const col=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]},mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],clamp(t)));
class G{constructor(){this.p=[];this.c=[];this.f=[];this.i=[]}
  grid(nu,nv,fn){const b=this.p.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const [p,c,f]=fn(i/nu,j/nv);this.p.push(...p);this.c.push(...c);this.f.push(...(f||[0,0]))}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j;this.i.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}}
  // body from nose x0 to tail x1. top, bot, wid are curves over 0..1. c(u, v) gives colour, v = 0 back .. 1 belly
  body(x0,x1,top,bot,wid,c,nu=60,nv=22){this.grid(nu,nv,(u,v)=>{const a=v*2*PI,k=Math.cos(a),m=(top(u)+bot(u))/2,h=(top(u)-bot(u))/2;return [[lerp(x0,x1,u),m-k*h,wid(u)*Math.sin(a)],c(u,(1+k)/2)]})}
  ball(x,y,z,r,c,sx=1,sy=1,sz=1,f){this.grid(8,12,(u,v)=>{const t=u*PI,a=v*2*PI;return [[x+r*sx*Math.sin(t)*Math.cos(a),y+r*sy*Math.cos(t),z+r*sz*Math.sin(t)*Math.sin(a)],c,f]})}
  eyes(x,y,z,r,ring){for(const s of [1,-1]){if(ring)this.ball(x,y,s*(z-r*.45),r*1.45,ring,1,1,.7);this.ball(x+r*.12,y,s*z,r,[.008,.01,.016],1,1,.75);this.ball(x+r*.5,y+r*.45,s*(z+r*.6),r*.3,[1,1,1])}}
  geo(){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('aC',F(this.c,3));g.setAttribute('aF',F(this.f,2));g.setIndex(this.i);g.computeVertexNormals();return g}}

function fish(o){
  const g=new G(),x0=.5,x1=o.x1??-.3,top=curve(o.top),bot=curve(o.bot),wid=curve(o.wid),X=u=>lerp(x0,x1,u);
  g.body(x0,x1,top,bot,wid,o.c);
  const fin=(a,b,h,sweep,sgn,c)=>g.grid(18,5,(u,v)=>{const q=lerp(a,b,u),r=(sgn>0?top:bot)(q);return [[X(q)-sweep*v*(1-.35*u),r-sgn*.012+sgn*h(u)*v,0],mix(c,mix(c,[0,0,0],.35),(.5+.5*Math.sin(u*60))*.45*v)]});
  if(o.dorsal)for(const d of [o.dorsal].flat())fin(d.a,d.b,d.h,d.s||0,1,d.c||o.fin);
  if(o.anal)fin(o.anal.a,o.anal.b,o.anal.h,o.anal.s||0,-1,o.anal.c||o.fin);
  const T=o.tail,ty=(top(1)+bot(1))/2,rt=(top(1)-bot(1))/2;
  g.grid(20,6,(u,v)=>{const k=u*2-1,l=T.l*(1-T.fork*(1-Math.pow(Math.abs(k),1.2))),sp=k*(rt*.9+(T.w-rt)*Math.pow(v,.8));return [[x1+.03-v*l-(T.sweep||0)*Math.abs(k)*v,T.flat?ty:ty+sp,T.flat?sp:0],mix(T.c||o.fin,T.edge||T.c||o.fin,ss(.75,1,Math.abs(k)))]});
  const P=o.pec;for(const s of [1,-1])g.grid(6,6,(u,v)=>{const c=P.w*(1-.45*v)*(u-.5);return [[X(P.u)-c-P.s*v,lerp(top(P.u),bot(P.u),P.y??.62)-P.d*v-c*.25,s*(wid(P.u)*.9+P.l*v)],P.c||o.fin,[v*.5*P.l,s*.4]]});
  if(o.extra)o.extra(g,{top,bot,wid,X});
  const e=o.eye;g.eyes(X(e.u),lerp(top(e.u),bot(e.u),e.y),wid(e.u)*(e.z||.86),e.r,e.ring&&col(e.ring));return g.geo()}
const hump=(H,p=1)=>u=>H*Math.pow(Math.sin(PI*clamp(.06+.94*u)),p),blade=H=>u=>H*Math.pow(1-u,.55)*ss(0,.12,u);

const K={
  dolphin(){const A=col('#5d7f99'),B=col('#eaf3f7'),M=col('#9db9c9');return fish({top:[[0,.012],[.06,.03],[.13,.035],[.18,.09],[.3,.125],[.45,.13],[.65,.09],[.85,.04],[1,.018]],bot:[[0,-.012],[.08,-.022],[.16,-.05],[.3,-.10],[.45,-.105],[.65,-.07],[.85,-.03],[1,-.014]],wid:[[0,.012],[.1,.026],[.18,.07],[.32,.105],[.5,.1],[.75,.05],[1,.014]],
    c:(u,v)=>mix(mix(A,M,ss(.42,.52,v+.08*Math.sin(u*5))),B,ss(.6,.7,v)),fin:mix(A,[0,0,0],.2),dorsal:{a:.42,b:.62,h:u=>.13*Math.pow(1-u,.5)*ss(0,.3,u),s:.13},tail:{l:.13,w:.17,fork:.35,flat:1,sweep:.06},pec:{u:.32,y:.75,w:.09,l:.09,d:.09,s:.09},eye:{u:.2,y:.52,r:.011}})},
  sailfish(){const A=col('#1d4f9c'),B=col('#dbe9f2'),S=col('#3a78e0');return fish({x1:-.36,top:[[0,.004],[.2,.012],[.26,.045],[.4,.072],[.6,.06],[.85,.022],[1,.012]],bot:[[0,-.004],[.2,-.012],[.28,-.05],[.42,-.075],[.62,-.055],[.85,-.018],[1,-.01]],wid:[[0,.004],[.2,.012],[.3,.04],[.45,.05],[.7,.032],[1,.008]],
    c:(u,v)=>mix(A,B,ss(.42,.6,v)).map(q=>q*(1-.25*ss(.6,1,Math.sin(u*46))*ss(.35,.55,v)*ss(.3,.4,u))),fin:A,dorsal:{a:.29,b:.78,h:u=>.21*Math.pow(Math.sin(PI*clamp(.12+.86*u)),.7),s:.05,c:S},anal:{a:.72,b:.84,h:blade(.06),s:.05},tail:{l:.13,w:.17,fork:.72,sweep:.03},pec:{u:.36,y:.7,w:.03,l:.04,d:.09,s:.08},eye:{u:.265,y:.42,r:.011,ring:'#cfe3ee'}})},
  shark(){const A=col('#6f8794'),B=col('#eef5f7');return fish({top:[[0,.01],[.06,.045],[.2,.085],[.38,.1],[.6,.07],[.85,.03],[1,.018]],bot:[[0,-.004],[.08,-.035],[.22,-.065],[.4,-.075],[.62,-.05],[.85,-.022],[1,-.014]],wid:[[0,.01],[.08,.05],[.25,.085],[.42,.085],[.7,.045],[1,.012]],
    c:(u,v)=>{const gill=ss(.8,1,Math.sin(u*150))*ss(.24,.25,u)*(1-ss(.32,.33,u))*ss(.3,.4,v)*(1-ss(.62,.7,v));return mix(mix(A,B,ss(.52,.6,v)),[.05,.08,.1],gill*.8)},fin:mix(A,[0,0,0],.12),dorsal:[{a:.38,b:.56,h:u=>.15*Math.pow(1-u,.6)*ss(0,.35,u),s:.11},{a:.82,b:.88,h:blade(.03),s:.03}],anal:{a:.8,b:.87,h:blade(.03),s:.03},tail:{l:.15,w:.17,fork:.6,sweep:.05},pec:{u:.36,y:.75,w:.11,l:.15,d:.05,s:.13},eye:{u:.13,y:.42,r:.011}})},
  tuna(){const A=col('#173f78'),B=col('#dfe9ee'),Y=col('#ffd24a');return fish({top:[[0,.01],[.1,.075],[.3,.125],[.5,.12],[.78,.045],[1,.012]],bot:[[0,-.01],[.1,-.065],[.3,-.12],[.5,-.115],[.78,-.045],[1,-.012]],wid:[[0,.01],[.12,.05],[.35,.09],[.6,.065],[1,.01]],
    c:(u,v)=>mix(A,B,ss(.3,.55,v)),fin:Y,dorsal:[{a:.34,b:.5,h:blade(.09),s:.05,c:A},{a:.55,b:.64,h:blade(.12),s:.09}],anal:{a:.58,b:.67,h:blade(.12),s:.09},tail:{l:.17,w:.19,fork:.75,sweep:.02,c:A},pec:{u:.33,w:.05,l:.05,d:.03,s:.14},eye:{u:.1,y:.42,r:.02,ring:'#e9f2f5'}})},
  clown(){const A=col('#ff7417'),W=col('#fffaf2'),N=col('#1a1416'),band=u=>Math.min(...[[.27,.045],[.56,.05],[.9,.035]].map(([c,w])=>Math.abs(u-c)-w));return fish({top:[[0,.02],[.1,.12],[.32,.2],[.55,.18],[.82,.085],[1,.06]],bot:[[0,-.02],[.1,-.1],[.34,-.18],[.58,-.165],[.82,-.08],[1,-.06]],wid:[[0,.02],[.15,.08],[.38,.11],[.7,.065],[1,.02]],
    c:(u,v)=>{const b=band(u+.03*Math.sin(v*PI));return b<0?W:b<.017?N:A},fin:A,dorsal:{a:.26,b:.84,h:hump(.09,.5),s:.05},anal:{a:.58,b:.84,h:hump(.09,.6),s:.05},tail:{l:.18,w:.13,fork:-.1,edge:N},pec:{u:.4,w:.12,l:.1,d:.03,s:.1},eye:{u:.12,y:.36,r:.027,ring:'#ffb36b'}})},
  blueTang(){const A=col('#1e63f0'),N=col('#0a1030'),Y=col('#ffd400');return fish({top:[[0,.02],[.1,.13],[.35,.235],[.6,.2],[.88,.06],[1,.04]],bot:[[0,-.03],[.12,-.13],[.38,-.22],[.62,-.19],[.88,-.055],[1,-.04]],wid:[[0,.015],[.2,.06],[.45,.075],[.8,.035],[1,.014]],
    c:(u,v)=>{const m=Math.abs(v-(.32+.1*Math.sin(u*4)))<.085&&u>.2||(u>.55&&Math.abs(v-.52)<.05&&u<.85);return u>.93?Y:m?N:A},fin:mix(A,N,.35),dorsal:{a:.2,b:.9,h:hump(.07,.4),s:.04},anal:{a:.45,b:.9,h:hump(.07,.4),s:.04},tail:{l:.17,w:.15,fork:.15,c:Y},pec:{u:.38,w:.09,l:.07,d:.02,s:.1,c:Y},eye:{u:.13,y:.34,r:.022,ring:'#9cc2ff'}})},
  yellowTang(){const A=col('#ffd51f'),B=col('#ffb703');return fish({top:[[0,.012],[.08,.05],[.2,.18],[.42,.235],[.66,.18],[.9,.05],[1,.035]],bot:[[0,-.025],[.1,-.06],[.22,-.165],[.45,-.225],[.68,-.17],[.9,-.05],[1,-.035]],wid:[[0,.012],[.2,.05],[.45,.066],[.8,.03],[1,.012]],
    c:(u,v)=>mix(A,B,.6*v+.1),fin:B,dorsal:{a:.24,b:.92,h:hump(.12,.5),s:.05},anal:{a:.42,b:.92,h:hump(.11,.5),s:.05},tail:{l:.15,w:.13,fork:.12},pec:{u:.4,w:.09,l:.07,d:.02,s:.1},eye:{u:.18,y:.34,r:.022,ring:'#fff3b0'}})},
  angel(){const A=col('#fff4d8'),N=col('#171a26'),Y=col('#ffb01f');return fish({x1:-.28,top:[[0,.01],[.1,.045],[.25,.2],[.48,.28],[.7,.23],[.92,.06],[1,.045]],bot:[[0,-.02],[.1,-.05],[.28,-.19],[.5,-.27],[.72,-.22],[.92,-.055],[1,-.045]],wid:[[0,.012],[.2,.045],[.45,.06],[.8,.03],[1,.012]],
    c:(u,v)=>{const q=u+.06*(v-.5);return Math.abs(q-.2)<.05||Math.abs(q-.5)<.07||Math.abs(q-.83)<.05?N:u<.12?Y:A},fin:Y,dorsal:{a:.32,b:.92,h:u=>.09+.26*Math.pow(clamp(1-Math.abs(u-.45)*2.2),2),s:.2,c:A},anal:{a:.42,b:.92,h:u=>.08+.16*Math.pow(clamp(1-Math.abs(u-.45)*2.2),2),s:.15,c:Y},tail:{l:.15,w:.13,fork:.05,c:A},pec:{u:.38,w:.08,l:.06,d:.03,s:.09},eye:{u:.19,y:.36,r:.022,ring:'#fff'}})},
  puffer(){const A=col('#e8b04a'),B=col('#fff8e6'),N=col('#6b4316');return fish({x1:-.34,top:[[0,.03],[.08,.11],[.25,.215],[.45,.24],[.65,.18],[.85,.07],[1,.045]],bot:[[0,-.03],[.08,-.1],[.25,-.23],[.45,-.27],[.65,-.19],[.85,-.06],[1,-.04]],wid:[[0,.035],[.1,.12],[.3,.22],[.48,.23],[.7,.13],[1,.025]],
    c:(u,v)=>{const s=Math.sin(u*34+v*6)*Math.sin(v*30+u*9);return mix(mix(A,N,ss(.45,.7,s)),B,ss(.5,.62,v))},fin:col('#f5c86b'),dorsal:{a:.68,b:.84,h:hump(.1,.6),s:.07},anal:{a:.7,b:.84,h:hump(.08,.6),s:.06},tail:{l:.15,w:.1,fork:-.1},pec:{u:.42,y:.5,w:.13,l:.11,d:0,s:.08},eye:{u:.17,y:.3,r:.036,z:.95,ring:'#fff'},
    extra:(g,q)=>{for(let i=0;i<70;i++){const u=.16+.6*((i*.618)%1),v=(i*.7548)%1,a=v*2*PI,k=Math.cos(a),y=(q.top(u)+q.bot(u))/2-k*(q.top(u)-q.bot(u))/2,z=q.wid(u)*Math.sin(a),n=Math.hypot(k,Math.sin(a));g.ball(q.X(u),y-k*.012,z+Math.sin(a)*.012,.009,k>0?B:A,1,1+1.6*Math.abs(k),1+1.6*Math.abs(Math.sin(a)))}}})},
  parrot(){const A=col('#12b8a6'),B=col('#ff6f91'),Y=col('#ffd166');return fish({top:[[0,.05],[.08,.115],[.3,.17],[.55,.155],[.85,.07],[1,.06]],bot:[[0,-.03],[.1,-.11],[.3,-.165],[.55,-.15],[.85,-.07],[1,-.06]],wid:[[0,.03],[.12,.08],[.35,.105],[.7,.065],[1,.018]],
    c:(u,v)=>{const s=.5+.5*Math.sin(u*70)*Math.sin(v*34+(Math.floor(u*22)%2)*1.6);return u<.035?Y:mix(mix(A,B,ss(.55,.95,v)*.9),[.02,.25,.42],ss(.6,.95,s)*.45*ss(.18,.26,u))},fin:B,dorsal:{a:.24,b:.88,h:hump(.065,.35),s:.03},anal:{a:.55,b:.88,h:hump(.06,.4),s:.03},tail:{l:.17,w:.14,fork:.3,c:A,edge:B},pec:{u:.34,w:.09,l:.08,d:.02,s:.12},eye:{u:.13,y:.3,r:.02,ring:'#ffe3a8'}})},
  turtle(sh='#7a5a2c',sk='#5d8f55'){const g=new G(),S=col(sh),E=col('#e9cf94'),Q=col(sk),D=mix(Q,[0,0,0],.55),P=col('#f3e7b8');
    const skin=(u,v)=>mix(P,D,.35+.65*ss(.25,.6,.5+.5*Math.sin(u*38)*Math.sin(v*30)))
    ;g.grid(40,26,(u,v)=>{const r=Math.pow(u,.9),a=v*2*PI,x=r*Math.cos(a),z=r*Math.sin(a),w=1-.16*x;const hx=x*3.2,hz=Math.abs(z)*2.6,cx=Math.abs(hx+(hz>.75?.5:0)-Math.round(hx+(hz>.75?.5:0))),line=Math.min(.5-cx,Math.abs(hz-.75),Math.abs(r-.86)*3);return [[x*.31-.02,.115*Math.pow(Math.max(0,1-r*r),.6)+.012,z*.25*w],mix(E,mix(S,E,.18*Math.sin(x*40+z*50)+.12),ss(.02,.12,line))]});
    g.grid(12,26,(u,v)=>{const a=v*2*PI,x=Math.cos(a)*u,z=Math.sin(a)*u;return [[x*.31-.02,.012-.05*Math.pow(1-u*u,.5),z*.25*(1-.16*x)],P]});
    g.body(.5,.24,curve([[0,.02],[.2,.055],[.5,.062],[1,.04]]),curve([[0,-.015],[.2,-.03],[.5,-.036],[1,-.03]]),curve([[0,.012],[.25,.045],[.55,.05],[1,.04]]),(u,v)=>v>.7?P:skin(u*1.4,v),20,14);
    for(const s of [1,-1]){g.grid(16,8,(u,v)=>{const w=.13*(1-.55*u)*Math.sqrt(1-Math.pow(u,6)*.98);return [[.19-.17*u*u*1.4-(v-.45)*w+.06*Math.sin(u*2.4),-.005,s*(.16+.33*u)],skin(u*1.5,v*1.2),[.2*Math.pow(u,1.3),0]]});
      g.grid(10,6,(u,v)=>{const w=.1*(1-.3*u)*Math.sqrt(1-Math.pow(u,5)*.98);return [[-.22-.16*u-(v-.5)*w*.6,-.005,s*(.13+.12*u+(v-.5)*w)],skin(u,v),[.05*u,1.6]]})}
    g.eyes(.43,.026,.042,.012);return g.geo()},
  ray(A='#24364a',spots=0){const g=new G(),T=col(A),W=col('#f2f8fa'),L=mix(T,W,.3);
    for(const f of [1,-1])g.grid(56,24,(u,v)=>{const k=u*2-1,a=Math.abs(k),lead=.27-.05*a-.27*Math.pow(a,2.4)-.05*ss(.12,0,a),tr=-.2+.06*Math.sin(a*PI)-.02*a,x=lerp(lead,Math.min(tr,lead-.004),v),th=.06*Math.pow(1-a,1.5)*Math.pow(Math.sin(PI*Math.pow(clamp(v,.001,.999),.6)),.8);
      const sp=Math.sin(x*62+a*8)*Math.sin(a*52+v*5),c=f<0?W:spots?mix(T,W,ss(.62,.8,sp)):mix(T,L,ss(.55,.95,Math.sin(a*7.5+.2)*(1-Math.abs(v-.3)*2.6)));return [[x,th*f,k*.55],c,[.2*Math.pow(a,1.7),-a*1.1]]});
    for(const s of [1,-1])g.grid(6,4,(u,v)=>[[.22+.13*u,-.01-.04*u*u,s*(.085+.012*u+(v-.5)*.035*(1-.4*u))],T]);
    g.body(-.17,-.6,curve([[0,.012],[1,.001]]),curve([[0,-.008],[1,-.001]]),curve([[0,.01],[1,.001]]),()=>T,24,8);g.eyes(.2,.012,.1,.012);return g.geo()},
  squid(){const g=new G(),A=col('#ff8f7a'),B=col('#ffe0d2'),D=col('#b8324a');
    g.body(.5,-.06,curve([[0,.006],[.2,.055],[.6,.085],[1,.072]]),curve([[0,-.006],[.2,-.055],[.6,-.085],[1,-.072]]),curve([[0,.006],[.2,.055],[.6,.085],[1,.072]]),(u,v)=>mix(mix(B,A,.4+.6*(1-v)),D,ss(.5,.9,Math.sin(u*62)*Math.sin(v*44+u*20))*.8));
    g.ball(-.09,0,0,.066,A,1.15,.95,1);
    for(const s of [1,-1])g.grid(10,4,(u,v)=>[[.46-.3*u,0,s*(.02+.055*u+v*.13*Math.sin(PI*clamp(u*.95+.03)))],mix(A,B,v),[.05*v,u*4]]);
    for(let i=0;i<10;i++){const a=i/10*2*PI,l=i%5==2?.36:.24,r=.045;g.grid(14,3,(u,v)=>{const w=(v-.5)*.03*(1-u*.75);return [[-.13-l*u,r*Math.cos(a)*(1+.5*Math.sin(u*2.6))-w*Math.sin(a),r*Math.sin(a)*(1+.5*Math.sin(u*2.6))+w*Math.cos(a)],mix(A,D,u*.7),[.03*u,-u*4+i]]})}
    g.eyes(-.09,.008,.062,.021,B);return g.geo()},
  jelly(){const g=new G(),A=col('#ff7eb0'),B=col('#ffe1ef');
    g.grid(16,40,(u,v)=>{const q=u*1.72,a=v*2*PI,r=.27*Math.sin(q)*(1+.05*Math.cos(a*10)*u*u);return [[r*Math.cos(a),.2+.24*Math.cos(q),r*Math.sin(a)],mix(mix(B,A,u),B,ss(.75,1,Math.cos(a*10))*.8*u),[u*u,0]]});
    for(let k=0;k<12;k++){const a=k/12*2*PI;g.grid(22,2,(u,v)=>{const w=(v-.5)*.018*(1-u*.6),r=.235;return [[r*Math.cos(a)-w*Math.sin(a),.17-u*(.5+.14*(k%3)),r*Math.sin(a)+w*Math.cos(a)],mix(A,B,u),[1-u,.055*u]]})}
    for(let k=0;k<4;k++){const a=k/4*2*PI+.4;g.grid(22,4,(u,v)=>{const w=(v-.5)*.11*(1-u*.8);return [[.05*Math.cos(a)-w*Math.sin(a)+.014*Math.sin(u*34),.24-u*.5,.05*Math.sin(a)+w*Math.cos(a)],B,[0,.045*u]]})}
    return g.geo()},
  seahorse(){const g=new G(),A=col('#ffb42e'),D=col('#d4661a'),P=[[.27,.30,.017],[.19,.325,.024],[.125,.37,.06],[.04,.385,.072],[-.02,.29,.058],[-.015,.16,.085],[.015,.02,.115],[.0,-.12,.085],[-.035,-.25,.05],[-.005,-.37,.036],[.08,-.42,.028],[.135,-.36,.02],[.09,-.31,.01]],n=P.length-1,c=[0,1,2].map(k=>curve(P.map((q,i)=>[i/n,q[k]])));
    g.grid(110,16,(u,v)=>{const e=.004,dx=c[0](u+e)-c[0](u-e),dy=c[1](u+e)-c[1](u-e),l=Math.hypot(dx,dy)||1,a=v*2*PI,rg=u>.32?.5+.5*Math.cos(u*150):0,r=c[2](u)*(1+.09*rg);return [[c[0](u)-dy/l*r*Math.cos(a),c[1](u)+dx/l*r*Math.cos(a),r*.72*Math.sin(a)],mix(A,D,.15+.55*(1-rg)*ss(.3,.4,u)+.2*Math.cos(a))]});
    g.grid(10,5,(u,v)=>[[-.085-.12*v*Math.sin(PI*clamp(.1+.8*u)),.1-.17*u-.02*v,0],mix(A,[1,.95,.7],v*.6),[.0,.02*v]]);for(let i=0;i<5;i++)g.ball(.09-i*.035,.445-Math.abs(i-2)*.008,0,.014,D,1,2.2,1);
    g.eyes(.115,.385,.05,.017,col('#fff2c9'));return g.geo()}
};
// name, model, length in px on a 1440 wide screen, height as share of length, look: t = tilt to camera, l = side sway, v = up and down sway, f = flap, r = beat, u = stays upright, q = speed
const SW={t:.1,l:.13,v:0,f:1,r:7,q:34};
export const CAST=[
  ['dolphin',{len:200,h:.36,v:.17,l:0,r:3.6,q:50}],['sailfish',{len:215,h:.42,l:.07,r:6,q:52}],['ray',{len:180,h:.9,sh:.25,t:.75,l:0,f:1,r:2,q:34,args:['#22384f']}],['turtle',{len:150,h:.74,t:.8,l:0,f:1,r:2.1,q:27}],
  ['blueTang',{len:88,h:.62}],['parrot',{len:98,h:.5}],['clown',{len:86,h:.52}],['jelly',{len:92,h:1,l:0,r:2.4,q:13,u:1}],['tuna',{len:112,h:.42,l:.07,r:9,q:46}],['squid',{len:112,h:.32,t:.45,l:.02,r:3.4,q:28}],['angel',{len:92,h:.86,q:26}],
  ['shark',{len:138,h:.4,r:4.2,q:40}],['ray',{len:104,h:.9,sh:.25,t:.75,l:0,r:2.8,q:32,args:['#1f5b7a',1]}],['yellowTang',{len:86,h:.72}],['puffer',{len:84,h:.62,l:.06,q:20}],['seahorse',{len:96,h:.98,l:0,r:3,q:12,u:1}],['turtle',{len:92,h:.74,t:.8,l:0,r:2.8,q:24,args:['#3f7a5a','#4f9b8a']}],['clown2',{len:80,h:.52}]
].map(([k,o])=>({k,...SW,...o}));
K.clown2=()=>K.clown();

export function makeLife(){
  const S={uWater:{value:new THREE.Color()},uTop:{value:new THREE.Color()}},grp=new THREE.Group();
  const list=[],make=o=>{const jelly=o.k==='jelly',U={...S,uP:{value:0},uL:{value:o.l},uV:{value:o.v},uF:{value:o.f},uJ:{value:jelly?1:0},uB:{value:0},uSh:{value:o.sh??1},uFog:{value:.1}};
    const m=new THREE.Mesh(K[o.k](...(o.args||[])),new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,transparent:jelly,
      vertexShader:`attribute vec3 aC;attribute vec2 aF;uniform float uP,uL,uV,uF,uJ,uB;varying vec3 vC,vN,vV;void main(){vec3 p=position;float w=clamp(.42-p.x,0.,1.);w=w*sqrt(w);
        p.z+=uL*sin(uP+p.x*4.6)*w+uB*p.x*p.x;p.y+=uV*sin(uP+p.x*3.4)*w;
        if(uJ>.5){p.xz*=1.+.13*sin(uP)*aF.x;p.x+=aF.y*sin(uP*.6-p.y*7.);p.z+=aF.y*cos(uP*.5-p.y*6.);}else{p.y+=uF*aF.x*sin(uP+aF.y);}
        vec4 q=modelMatrix*vec4(p,1.);vC=aC;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}`,
      fragmentShader:`precision highp float;uniform vec3 uWater,uTop;uniform float uFog,uJ,uSh;varying vec3 vC,vN,vV;void main(){vec3 n=normalize(vN);if(dot(n,vV)<0.)n=-n;float f=1.-max(dot(n,vV),0.);
        vec3 c=vC*(.50+.62*max(dot(n,normalize(vec3(.15,.9,.45))),0.)+.16*n.z)+vC*uTop*.22*max(n.y,0.);c+=pow(max(dot(n,normalize(vec3(-.1,.75,.7))),0.),26.)*.28*uSh;c+=uTop*pow(f,3.)*.22;c=mix(c,uWater,uFog);
        gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),uJ>.5?.62+.36*f:1.);}`}));
    m.frustumCulled=false;if(jelly)m.renderOrder=4;grp.add(m);const p=m.geometry.attributes.position,pts=[],st=Math.ceil(p.count/80);for(let i=0;i<p.count;i+=st)pts.push(new THREE.Vector3().fromBufferAttribute(p,i));return {m,U,pts}};
  // built one at a time after the page is up, so a slow phone never freezes
  grp.visible=false;return {grp,list,S,todo:CAST.map((o,i)=>()=>{list[i]=make(o)})}}

// ---------- how they swim. Every animal keeps choosing a random point in the water (left or right, up or down, near or far) and
// turns towards it at its own pace. x and y are screen pixels so names stay on the page; z is depth, towards you when positive.
export function makeSwim(els){
  const R=Math.random,rr=(a,b)=>lerp(a,b,R());
  const A=els.map((el,i)=>{const a=R()*2*PI;return {el,i,main:i<4,...CAST[i],hr:CAST[i].h,x:0,y:0,z:rr(-3,3),u:[Math.cos(a),0,Math.sin(a)],up:!!CAST[i].u,w:null,wt:0,sx:0,sy:0,ph:R()*9,beat:R()*9,roll:0,turn:0,boost:0,foc:0,k:0,on:-1,P:1}});
  A.forEach(a=>{a.el.addEventListener('focus',()=>a.foc=a.el.matches(':focus-visible')?1:0);a.el.addEventListener('blur',()=>a.foc=0)});
  let E=null,W=0,H=0,blocks=[],placed=false;const ptr={x:-1e4,y:-1e4,t:0};
  const size=a=>{a.P=14/(14-a.z);a.ls=1;a.ch=a.L*a.hr*a.P;a.hw=Math.max(a.L*(a.up?.6:1)*a.P,a.lw*a.ls)/2;a.hh=(a.ch+a.lh*a.ls+4)/2;a.y0=E.top+a.hh;a.y1=H-a.hh-12};
  const aim=a=>{if(E&&!E.still&&R()<.36){const far=!a.main&&R()<.6;a.w=[a.x<W/2?rr(W*.68,a.x1):rr(a.x0,W*.32),clamp(H*E.cy+rr(-.1,.1)*H,a.y0,a.y1),far?rr(-4.6,-3.2):rr(2.4,3.4)];a.wt=rr(14,22);return}for(let i=0;i<8;i++){a.w=[rr(a.x0,a.x1),rr(a.y0,a.y1),rr(a.main?-2:-5,3.4)];if(Math.abs(a.w[0]-a.x)>W*.22||Math.abs(a.w[2]-a.z)>3)break}a.wt=rr(6,15)};
  function layout(e){E=e;W=e.W;H=e.H;const u=e.mob?.6:clamp(Math.min(W/1440,H/860),.7,1.3);blocks=e.blocks;
    for(const a of A){a.L=a.len*u;a.lw=a.el.offsetWidth;a.lh=a.el.offsetHeight;if(e.still){a.z=1.6;a.u=[a.i%2?1:-1,0,0]}size(a);const o=e.mob&&!e.still&&!a.main?W*.42:0,m=Math.max(a.L,a.lw)*.55;a.x0=m+10-o;a.x1=W-m-(e.mob?6:54)+o}
    if(!placed){placed=true;for(const a of A){let best=-1;for(let t=0;t<70;t++){const x=rr(a.x0,a.x1),y=rr(a.y0,a.y1),gap=b=>Math.max(Math.abs(x-b.x)/(a.hw+b.hw),Math.abs(y-b.y)/(a.hh+b.hh));let d=1.6;for(const b of A){if(b===a)break;d=Math.min(d,gap(b))}for(const b of blocks)d=Math.min(d,gap(b));d-=.12*clamp(1-e.over(x,y));if(d>best){best=d;a.x=x;a.y=y}}if(!e.still&&e.over(a.x,a.y)<1.3){a.z=a.main||R()<.5?3:-3.6;size(a)}}}
    for(let i=0;i<(e.still?500:90);i++)step(.04,i*.04)}
  function step(dt,t){if(!E)return;const {still,over,mob,px}=E,mid=H*E.cy,wsc=over.sc||.6,stir=E.stir?E.stir():0;let front=0;
    for(const a of A){over.wide=1;a.d=over(a.x,a.y);over.wide=0;a.wz=over.z||0;a.ext=over.ext||0;a.fin=over.fin;if(a.d<.2&&a.z>a.wz)front++}
    for(const a of A){let fx=0,fy=0;a.wt-=dt;if(!a.w||a.wt<0||Math.hypot(a.w[0]-a.x,a.w[1]-a.y)<50)aim(a);
      // startled by the pointer: dart away, then ease back to cruising
      const qx=a.x-ptr.x,qy=a.y-ptr.y,near=ptr.t>0&&Math.abs(qx)<a.hw+45&&Math.abs(qy)<a.hh+40;a.boost+=((near?1:0)-a.boost)*(1-Math.exp(-dt*(near?9:.9)));
      let dx=a.w[0]-a.x,dy=(a.w[1]-a.y)*.7,dz=(a.w[2]-a.z)/px*1.5;if(near){const l=Math.hypot(qx,qy)||1;dx=qx/l*300+a.u[0]*220;dy=qy/l*160;dz=a.u[2]*200}
      // the visitor swings the whale: whoever is close gets out of its way
      else if(stir>.05&&a.d<1.6){const rx=a.x-W/2,ry=a.y-mid,l=Math.hypot(rx,ry)||1;a.boost+=(stir-a.boost)*(1-Math.exp(-dt*7));fx+=rx/l*90*stir;fy+=ry/l*70*stir}
      // the whale is solid: go past in front, behind, over or under, never through
      const rel=a.z-a.wz,side=a.main||rel>0?1:-1,need=(a.fin?3.8:1.7)*wsc+a.ext+.4*a.L*px,free=rel*side>need;
      if(a.d<1.2){if(!free){dz=side*400;if(a.d>-.2||a.fin)fy+=(a.y<mid?-1:1)*70*(1.3-Math.max(a.d,0));if(a.d<.35)a.z+=side*dt*(rel*side<need*.5?9:2.4)*(1-clamp((rel*side)/need,0,.75))}else if((dz<0)===(side>0))dz=0}
      // seen end on, the whale is too deep to pass in front of or behind, so go round it
      if(a.ext>.8&&a.d<.6&&!free){const rx=a.x-W/2,ry=a.y-mid,l=Math.hypot(rx,ry)||1;fx+=rx/l*150*(.8-Math.max(a.d,-.4));fy+=ry/l*150*(.8-Math.max(a.d,-.4))}
      if(front>(mob?3:4)&&side>0&&a.d>.1&&a.d<1.4)fy+=(a.y<mid?-1:1)*50;if(still&&a.d<.5)fy+=(a.y<mid?-1:1)*60;
      for(const b of A)if(b!==a){const ex=a.x-b.x,ey=a.y-b.y||(a.i-b.i)*.1,sx=a.hw+b.hw,sy=a.hh+b.hh,gx=sx+(mob?16:50)-Math.abs(ex),gy=sy+(mob?12:36)-Math.abs(ey);if(gx>0&&gy>0){const q=Math.min(1,gx/40)*Math.min(1,gy/30);fy+=Math.sign(ey)*q*(mob?44:58);fx+=Math.sign(ex)*q*22;
        const ox=sx+5-Math.abs(ex),oy=sy+3-Math.abs(ey);if(ox>0&&oy>0){if(ox<oy*.8)a.x+=Math.sign(ex)*Math.min(ox*.5,dt*75);else a.y+=Math.sign(ey)*Math.min(oy*.5,dt*75)}}}
      for(const b of blocks){const ex=a.x-b.x,ey=a.y-b.y,ox=a.hw+b.hw+14-Math.abs(ex),oy=a.hh+b.hh+10-Math.abs(ey);if(ox>0&&oy>0){if(oy<ox||b.v){const v=b.v||Math.sign(ey);fy+=v*90;a.y+=v*Math.min(oy,dt*110)}else{fx+=Math.sign(ex)*60;a.x+=Math.sign(ex)*Math.min(ox,dt*110)}}}
      if(a.y<a.y0+20)fy+=(a.y0+20-a.y)*2.2;if(a.y>a.y1-20)fy-=(a.y-a.y1+20)*2.2;
      if(a.x<a.x0)dx=300;if(a.x>a.x1)dx=-300;if(a.z>3.6)dz=-300;if(a.z<-5.2)dz=300;
      // turn the body towards where it wants to go, no faster than an animal could
      const cruise=a.q*(mob?.62:1),l=Math.hypot(dx,dy,dz)||1;let vx=dx/l+fx/90,vy=clamp(dy/l+fy/110,-.75,.75),vz=dz/l;const n=Math.hypot(vx,vy,vz)||1;vx/=n;vy/=n;vz/=n;
      const U=a.u,rate=(a.up?.7:.95)*(1+1.8*a.boost)*dt,yaw=Math.atan2(U[2],U[0]);let dyaw=Math.atan2(vz,vx)-yaw;dyaw=Math.atan2(Math.sin(dyaw),Math.cos(dyaw));const ty=clamp(dyaw,-rate,rate)*Math.min(1,Math.abs(dyaw)*1.6+.05),ny=yaw+(still?0:ty),el=Math.asin(clamp(U[1],-1,1)),nel=el+clamp(Math.asin(vy)-el,-rate*.7,rate*.7);
      U[0]=Math.cos(ny)*Math.cos(nel);U[1]=Math.sin(nel);U[2]=Math.sin(ny)*Math.cos(nel);a.turn+=((dt?ty/dt:0)-a.turn)*(1-Math.exp(-dt*3));
      const sp=still?0:cruise*(.72+.38*Math.sin(t*.37+a.ph)+.15*Math.sin(t*.9+a.ph*2))*(1+2.6*a.boost)*(1-.9*a.foc),e=1-Math.exp(-dt*2.2);a.sx+=(fx*.45-a.sx)*e;a.sy+=(fy*.8-a.sy)*e;
      const Q=a.P;a.x+=(U[0]*sp*Q+a.sx*(1-a.foc))*dt;a.y+=(U[1]*sp*Q+a.sy*(1-a.foc))*dt;a.z=clamp(a.z+U[2]*sp*px*dt,-5.6,4);
      size(a);a.y=clamp(a.y,a.y0-4,a.y1+4);if(still)a.x=clamp(a.x,a.x0,a.x1);a.sp=sp;a.beat+=dt*a.r*(.5+.5*Math.min(3.4,sp/cruise))}}
  // write the names. Each one hangs just under its own animal, keeps one size, and only ever fades slowly
  function names(p,ease,dt=0){const near=ptr.t>10&&p>5.8?hit():null,E1=1-Math.exp(-dt*3.2);
    for(const a of A){const k=E.still?1:ease(5.5+.012*a.i,5.74+.012*a.i,p);a.k=k;a.ox=(1-k)*(a.x<W/2?-1:1)*W*.6;
      const want=clamp(a.bot??a.ch/2,a.ch*.18,a.ch*.5+12);a.drop=a.drop===undefined||!dt?want:a.drop+(want-a.drop)*(1-Math.exp(-dt*2.5));
      const x=a.x+a.ox,y=a.y-a.hh+a.ch/2+a.drop+(a.main?7:2)+a.lh/2,o=E.over,back=a.z<a.wz,w=a.lw*.45,e=Math.min(o(x,y),o(x-w,y),o(x+w,y));
      // behind the whale the name leaves with its animal; the gap between the two limits stops it flickering
      if(back?e<.12:false)a.gone=1;else if(!back||e>.4)a.gone=0;
      const far=a.main?1:clamp(1+a.z*.03,.88,1),vis=a.gone?0:near&&near!==a?far*.4:far;a.vis=a.vis===undefined||!dt?vis:a.vis+(vis-a.vis)*E1;a.lx=x;a.ly=y;
      const st=a.el.style;st.transform=`translate3d(${(x-a.lw/2).toFixed(1)}px,${(y-a.lh/2).toFixed(1)}px,0)`;st.opacity=(k*a.vis).toFixed(2);st.pointerEvents=a.gone||k<.5?'none':'auto';a.el.classList.toggle('hot',near===a);
      const on=!back&&(a.on===1?e<.3:e<.02)?1:0;if(on!==a.on){a.on=on;a.el.classList.toggle('on',!!on)}}}
  // the name under or right beside the pointer, so a darting animal can still be clicked
  const hit=()=>{let m=null,best=1;for(const a of A){if(a.k<.9||a.gone)continue;const d=Math.max(Math.abs(a.x-ptr.x)/(a.hw+40),Math.abs(a.y-ptr.y)/(a.hh+36));if(d<best){best=d;m=a}}return m};
  return {A,layout,step,names,ptr,hit}}
