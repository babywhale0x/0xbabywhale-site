import * as THREE from 'three';
// Original procedural humpback. Faces +X, Y up. Rest length ~ 9.7 units.
export const LEN = 8.27, HINGE = 0.225;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function curve(pts){ // monotone cubic
  const n=pts.length,m=[];const d=[];
  for(let i=0;i<n-1;i++)d.push((pts[i+1][1]-pts[i][1])/(pts[i+1][0]-pts[i][0]));
  for(let i=0;i<n;i++)m.push(i==0?d[0]:i==n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return x=>{x=clamp(x,pts[0][0],pts[n-1][0]);let i=0;while(i<n-2&&x>pts[i+1][0])i++;
    const h=pts[i+1][0]-pts[i][0],t=(x-pts[i][0])/h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*pts[i][1]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*pts[i+1][1]+(t3-t2)*h*m[i+1]}}
const Y=p=>p.map(([s,y])=>[s,(232-y)/73.5]);
const top=curve(Y([[0,197],[.02,189],[.05,184],[.1,177],[.16,168],[.22,164.5],[.32,163],[.44,165],[.56,170],[.64,174],[.7,181],[.8,188],[.9,189],[1,188]]));
const bot=curve(Y([[0,203],[.02,212],[.05,219],[.1,228],[.16,242],[.25,267],[.35,291],[.45,303],[.55,301],[.65,288],[.75,268],[.85,243],[.93,220],[1,206]]));
const mid=curve(Y([[0,199],[.046,197],[.1,200],[.15,207],[.19,219],[.225,233],[.3,240],[.45,236],[.65,229],[.85,212],[1,197]]));
const wid=curve([[0,.1],[.015,.24],[.05,.43],[.1,.56],[.16,.67],[.25,.83],[.35,.95],[.45,.97],[.55,.88],[.65,.7],[.75,.49],[.85,.29],[.93,.18],[1,.13]]);
const X=s=>5-s*LEN;
export {top as backAt,bot as bellyAt};
function ring(s,phi,low){ // phi 0 top .. PI bottom, side +z
  const yT=top(s),yB=bot(s),yM=mid(s),w=wid(s),c=Math.cos(phi),sn=Math.sin(phi);
  const head=1-ss(.16,.36,s);
  const e=low?.92:lerp(.94,.78,head);
  const lipOut=low?1+.06*(1-ss(.17,.25,s))*Math.pow(Math.max(0,1-Math.abs(c)*2.2),1):1-.03*head;
  const y=low?yM-(yM-yB)*Math.pow(Math.abs(c),e):yM+(yT-yM)*Math.pow(Math.max(0,c),e);
  return [X(s),y,w*Math.pow(Math.max(0,sn),low?.95:.92)*lipOut];
}
function surf(s,y){const yM=mid(s);let phi;
  if(y>=yM){const e=lerp(.94,.78,1-ss(.16,.36,s));phi=Math.acos(clamp(Math.pow((y-yM)/(top(s)-yM),1/e)))}
  else phi=Math.PI-Math.acos(clamp(Math.pow((yM-y)/(yM-bot(s)),1/.92)));
  return ring(s,phi,y<yM)}

class B{constructor(){this.p=[];this.a=[];this.b=[];this.c=[];this.col=[];this.i=[]}
  v(p,a,b=[0,0],c=[0,0,0],col=[1,1,1]){this.p.push(...p);this.a.push(...a);this.b.push(...b);this.c.push(...c);this.col.push(...col);return this.p.length/3-1}
  grid(nu,nv,f,flip=false){const base=this.p.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)this.v(...f(i/nu,j/nv,i,j));
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=base+i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;flip?this.i.push(a,c,b,b,c,d):this.i.push(a,b,c,b,d,c)}}
  sphere(c,r,a,b,col,seg=10,sq=[1,1,1]){const q=[r*sq[0],r*sq[1],r*sq[2]];
    this.grid(seg,seg*2|0,(u,v)=>{const t=u*Math.PI,f=v*2*Math.PI,n=[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)];
      return [[c[0]+n[0]*q[0],c[1]+n[1]*q[1],c[2]+n[2]*q[2]],typeof a=='function'?a(n):a,b,c,col]})}
  geo(){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('aA',new THREE.Float32BufferAttribute(this.a,4));
    g.setAttribute('aB',new THREE.Float32BufferAttribute(this.b,2));g.setAttribute('aC',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aCol',new THREE.Float32BufferAttribute(this.col,3));
    g.setIndex(this.i);g.computeVertexNormals();weld(g);return g}}
function weld(g){ // average normals at coincident verts of same part
  const p=g.attributes.position,n=g.attributes.normal,a=g.attributes.aA,b=g.attributes.aB,m=new Map();
  // number keys and one lookup per vertex: this used to be the slowest part of loading on a phone
  const N=p.count,P=p.array,Q=n.array,id=new Int32Array(N),sum=[],q=v=>Math.round(v*2e3)+16384;
  for(let i=0;i<N;i++){const w=a.getW(i),k=w*1000+((a.getX(i)<HINGE&&w==0)?b.getX(i):0);let u=m.get(k);if(!u)m.set(k,u=new Map());const h=q(P[i*3])+q(P[i*3+1])*32768+q(P[i*3+2])*1073741824;let g=u.get(h);if(g===undefined){g=sum.length;u.set(h,g);sum.push(0,0,0)}
    id[i]=g;sum[g]+=Q[i*3];sum[g+1]+=Q[i*3+1];sum[g+2]+=Q[i*3+2]}
  for(let i=0;i<N;i++){const g=id[i],x=sum[g],y=sum[g+1],z=sum[g+2],l=Math.sqrt(x*x+y*y+z*z)||1;Q[i*3]=x/l;Q[i*3+1]=y/l;Q[i*3+2]=z/l}}
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);

export function buildWhale(){
  const g=new B(),NS=150,NP=26;
  const sOf=q=>q<.45?HINGE*Math.pow(q/.45,1.5):HINGE+(q-.45)/.55*(1-HINGE);
  const NS1=Math.round(NS*.45); 
  for(const side of [1,-1]){
    for(const low of [0,1])
      g.grid(NS,NP,(u,v,i)=>{const s=i<=NS1?HINGE*Math.pow(i/NS1,1.5):HINGE+(i-NS1)/(NS-NS1)*(1-HINGE);
        const phi=low?Math.PI/2+v*Math.PI/2:v*Math.PI/2,p=ring(s,phi,low);
        const vv=(top(s)-p[1])/(top(s)-bot(s));
        return [[p[0],p[1],p[2]*side],[s,vv,phi/Math.PI,0],[low,low?v:0]]},side>0);
    // baleen curtain
    g.grid(40,4,(u,v)=>{const s=.02+u*(HINGE-.03),z=wid(s)*(.86-.1*v)*side;
      return [[X(s),mid(s)+.05-v*.34*ss(0,.08,s)*(1-.7*ss(.17,.225,s)),z],[s,v,u,8],[0,v]]});
    // pectoral fin, local space: chord x, thickness y, span z
    const span=3.05;
    for(const face of [1,-1]) g.grid(60,18,(u,v)=>{
      const knob=.045*Math.pow(Math.max(0,Math.sin(u*31)),1.5)*ss(.12,.3,u)*(1-.4*u);
      const chord=lerp(.48,.74,ss(0,.3,u))*(1-.42*ss(.45,1,u))*Math.sqrt(Math.max(0,1-Math.pow(u,14)))*(1-.18*Math.pow(u,5));
      const lead=.3+.1*Math.sin(u*3.1)-.32*u*u+knob, sc=.022*Math.sin(u*46+1)*ss(.3,.6,u);
      const x=lead-v*(chord+sc),th=(.15-.095*u)*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(v,.62))),.8)*Math.sqrt(Math.max(0,1-Math.pow(u,10)));
      return [[x,th*face,(u*span-.12)*side],[.34,v,u,side>0?1:2],[face,0]]},side*face>0);
    // eye
    const es=.247,ep=surf(es,.075);
    g.sphere([ep[0],ep[1],(ep[2]-.052)*side],.088,n=>[es,n[0],n[1],6],[0,0],[1,1,1],12);
    // cartoon eye
    const ts=.2,tp=surf(ts,.36);
    g.sphere([tp[0],tp[1],(tp[2]-.12)*side],.43,n=>[ts,n[0],n[1],10],[side,0],[1,1,1],20,[.92,1.1,.62]);
    // tubercles
    const tb=[];
    for(let i=0;i<13;i++){const s=.012+i*.0148;tb.push([s,lerp(mid(s),top(s),.34+.08*Math.sin(i*2.3)),.029+.012*rnd(),0])}
    for(let i=0;i<9;i++){const s=.02+i*.017;tb.push([s,lerp(mid(s),top(s),.72+.08*rnd()),.026+.012*rnd(),0])}
    for(let i=0;i<14;i++){const s=.012+i*.0115+.004*rnd();tb.push([s,lerp(mid(s),bot(s),.22+.3*rnd()),.022+.012*rnd(),1])}
    for(const [s,y,r,low] of tb){const p=surf(s,y);g.sphere([p[0],p[1],p[2]*side],r,[s,(top(s)-y)/(top(s)-bot(s)),0,5],[low,.4],[1,1,1],6,[1.15,.8,.8])}
  }
  for(let i=0;i<9;i++){const s=.012+i*.0175;g.sphere([X(s),top(s)-.004,0],.036+.01*rnd(),[s,0,0,5],[0,0],[1,1,1],6,[1.2,.75,1])}
  // palate and mouth floor
  g.grid(40,12,(u,v)=>{const s=.006+u*(HINGE-.006),k=v*2-1;return [[X(s),mid(s)+.16*(1-k*k)*ss(0,.06,s),wid(s)*.96*k*ss(.004,.04,s)],[s,v,u,7],[0,0]]},false);
  g.grid(40,12,(u,v)=>{const s=.006+u*(HINGE-.006),k=v*2-1;return [[X(s),mid(s)-(mid(s)-bot(s))*.62*ss(.0,.05,s)*(1-Math.pow(Math.abs(k),2.5)),wid(s)*.97*k*ss(.004,.04,s)],[s,v,u,7],[1,1-2/Math.PI*Math.asin(Math.min(1,Math.abs(k)))]]},true);
  // dorsal fin
  for(const f of [1,-1]) g.grid(24,14,(u,v)=>{ // u base front->back, v up
    const s0=.60,h=.37*v,fr=.98*Math.pow(v,.85),tr=1.25-.32*Math.sin(v*Math.PI*.9)+.02*v,x=X(s0)-lerp(fr,Math.max(fr+.05*Math.sqrt(Math.max(0,1-v)),tr),u);
    const s=(5-x)/LEN,base=top(s)-.1;
    const th=.15*Math.pow(1-v*.97,.8)*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,.7))),.8);
    return [[x,base+h*1.15*Math.min(1,1.0)+.0,th*f],[s,.02,v,4],[0,0]]},f<0);
  // flukes
  const x0=X(1)+.42;
  for(const side of [1,-1]) for(const f of [1,-1]) g.grid(56,16,(a,v)=>{
    const lead=-(.02+1.18*Math.pow(a,1.25)-.12*Math.sin(a*Math.PI)), 
      tr=-(.86+.36*ss(0,.22,a)+.13*Math.sin(a*2.6)-.0*a)-.03*Math.sin(a*47)*ss(.05,.2,a)-.02*Math.sin(a*83);
    const tip=ss(.86,1,a),x=lerp(lead,lerp(tr,-1.24,tip),v),z=1.78*a*(1-.03*a);
    const th=lerp(.13,.018,Math.pow(a,.55))*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(clamp(v),.6))),.8);
    const s=(5-(x0+x))/LEN; return [[x0+x,top(1)-.12+th*f+.03*a,z*side],[s,v,a,3],[f,0]]},side*f<0?false:true);
  return g.geo();
}
// the crown, pearls and stars, as a list of small jobs so no single one holds up the page
export function decorJobs(){
  const jobs=[],job=f=>jobs.push(()=>{const g=new B();f(g);return g.geo()});const GOLD=[1,.72,.26],SAND=[.95,.84,.65],CORAL=[1,.3,.22],AQ=[.1,.8,.78],PEARL=[.95,.93,.9];
  // crown
  job(g=>{
  const cs=.135,cx=X(cs),cy=top(cs)-.1,R=.42,H=.62,tilt=-.17;
  const tr=(x,y,z)=>{const c=Math.cos(tilt),s=Math.sin(tilt);return [cx+x*c-y*s,cy+x*s+y*c,z]};
  const C=[cx,cy,0];
  for(const f of [0,1]) g.grid(100,8,(u,v)=>{const t=u*2*Math.PI,pk=Math.pow(Math.abs(Math.cos(t*3.5)),1.3),r=R*(1+.24*v*pk)+(f?-.035:0);
    const h=v*(.24+(H-.24)*pk);return [tr(r*Math.cos(t),h,r*Math.sin(t)),[cs,v,u,9],[0,0],C,GOLD]},f==0);
  for(const h of [.03,.2]) g.grid(60,8,(u,v)=>{const t=u*2*Math.PI,q=v*2*Math.PI,r=R*1.02+.035*Math.cos(q);return [tr(r*Math.cos(t),h+.035*Math.sin(q),r*Math.sin(t)),[cs,0,0,9],[0,0],C,GOLD]});
  for(let i=0;i<7;i++){const t=i/7*2*Math.PI;g.sphere(tr(R*1.25*Math.cos(t),H+.03,R*1.25*Math.sin(t)),.065,[cs,0,0,9],[0,0],PEARL,8);
    g.sphere(tr(R*1.08*Math.cos(t),.33,R*1.08*Math.sin(t)),.062,[cs,0,1,9],[0,0],i%2?CORAL:AQ,8,[1,1.3,1]);}
  });
  // pearl strands and gold collars around the body
  const strand=(s,r,n,col,sag=0,a0=0,a1=Math.PI)=>{for(const side of [1,-1])job(g=>{for(let i=0;i<=n;i++){const phi=lerp(a0,a1,i/n),low=phi>Math.PI/2,sx=s+sag*Math.sin(phi),p=ring(sx,phi,low);
    const k=1.03;g.sphere([p[0],p[1]*1+(p[1]-mid(sx))*.03,p[2]*k*side],r,[sx,low?1:0,0,9],[low?1:0,low?(phi/Math.PI-.5)*2:0],col,7)}})};
  strand(.4,.062,24,GOLD,.03);strand(.425,.05,30,PEARL,.045);strand(.45,.062,24,GOLD,.06);
  strand(.56,.05,26,PEARL,-.03);strand(.575,.05,26,AQ,-.03);strand(.59,.05,26,PEARL,-.03);
  strand(.8,.06,12,GOLD);strand(.82,.06,12,CORAL);strand(.84,.06,11,GOLD);
  // swags between collars
  for(const side of [1,-1])job(g=>{for(let k=0;k<2;k++)for(let i=1;i<18;i++){const t=i/18,s=lerp(.455,.545,t),y=lerp(.55,-.05,k)-.26*Math.sin(t*Math.PI),p=surf(s,y);g.sphere([p[0],p[1],p[2]*1.03*side],.04,[s,0,0,9],[0,0],k?SAND:PEARL,6)}});
  // starfish ornaments
  const star=(g,s,y,r,col,side)=>{const p=surf(s,y),q=surf(s+.01,y+.05);for(let a=0;a<5;a++)for(let k=0;k<5;k++){const t=a/5*2*Math.PI+.3,d=r*k/5;const yy=y+Math.sin(t)*d,ss2=s-Math.cos(t)*d/LEN,pp=surf(ss2,yy);g.sphere([pp[0],pp[1],pp[2]*1.01*side],r*.3*(1-k*.15),[ss2,0,0,9],[0,0],col,6)}};
  for(const side of [1,-1])for(const q of [[.5,.62,.2,CORAL],[.69,.35,.17,SAND],[.33,.62,.17,AQ]])job(g=>star(g,...q,side));
  // fin bangles (fin-local space)
  for(const side of [1,-1])for(const [u,col] of [[.3,GOLD],[.345,PEARL],[.39,GOLD]])job(g=>{for(let i=0;i<26;i++){const t=i/26*2*Math.PI,ch=.7;
    g.sphere([.33-ch/2+Math.cos(t)*(ch/2+.02),Math.sin(t)*.15,(u*3.05-.12)*side],.045,[.34,0,u,side>0?1.5:2.5],[1,0],col,6)}});
  return jobs;
}

export const NOISE=`
float h31(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float caus(vec2 p,float t){vec2 i=p;float c=0.;for(int n=0;n<3;n++){float q=t*(1.-.3/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)*200.+.001),p.y/(cos(i.y+q)*200.+.001)));}
 c/=3.;c=1.17-pow(max(c,0.),1.4)*0.;return pow(abs(sin(i.x*.9)*cos(i.y*.9)),6.);}
`;
const VERT=`
attribute vec4 aA;attribute vec2 aB;attribute vec3 aC;attribute vec3 aCol;
uniform float uPhase,uAmp,uJaw,uPouch,uToon,uDecor,uOutline,uTurn,uFin;
varying vec3 vR,vN,vW,vCol,vV;varying vec4 vA;varying vec2 vB;varying float vT;
const float L=${LEN.toFixed(3)};
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float wy(float q){float a=.045*(1.-q)*(1.-q)+.6*pow(max(q,0.),2.3);return uAmp*a*sin(uPhase-2.5*q);}
vec3 deform(vec3 p){
  float s=aA.x,part=aA.w,tl=vT;
  bool fin=(part>.9&&part<2.9);
  if(fin){
    float sd=part<1.9&&part>.9?1.:-1.; if(part>1.4&&part<1.6)sd=1.;
    float sp=abs(p.z)/3.05;p.z=abs(p.z);
    float fl=sin(uPhase*.5+(sd>0.?0.:.5));
    p.xy=rot(-.28-.12*cos(uPhase*.5)-.25*sp)*p.xy;           // twist
    float a=.62+uFin+.2*fl+(.32*sin(uPhase*.5-1.-.0*sd)-.28)*sp;        // droop + flex
    p.yz=rot(a)*vec2(p.y,p.z);
    p.xz=rot(-.72+.1*fl)*p.xz;                             // sweep back
    p*=mix(1.,.86,tl);
    p+=vec3(${(5-.335*LEN).toFixed(3)},-.22,.44+.2*tl);p.z*=sd;
  }else{
    float low=aB.x,d=aB.y;bool flk=part>2.9&&part<3.1;
    if(!flk){
    vec2 pv=vec2(${(5-HINGE*LEN).toFixed(3)},${mid(HINGE).toFixed(3)});
    float w=(1.-smoothstep(.15,.4,s))*mix(1.,smoothstep(0.,.6,d),smoothstep(.215,.26,s));
    if(part>7.5&&part<8.5)p.y+=(1.-min(1.,uJaw*1.6))*d*.33*smoothstep(0.,.08,s)*(1.-.7*smoothstep(.17,.225,s));
    if(low>.5)p.xy=pv+rot(-uJaw*.78*w)*(p.xy-pv);
    else if(s<.3)p.xy=pv+rot(uJaw*.16*(1.-smoothstep(.1,.3,s)))*(p.xy-pv);
    float bl=smoothstep(.02,.2,s)*(1.-smoothstep(.36,.6,s));
    if(low>.5&&part<8.5){p.y-=uPouch*.55*smoothstep(0.,1.,d)*bl;p.z*=1.+.3*uPouch*bl*sin(d*2.6);}
    }
    // cartoon morph
    float hd=1.-smoothstep(.2,.75,s);
    vec3 c=p;c.y=(p.y-.1)*(1.+.3*hd)+.1;c.z*=1.+.3*hd;
    c.x=mix(p.x,p.x*.88-.2,1.);
    if(flk){c.y=p.y;c.xz=vec2(p.x*.88-.2,p.z*1.12);}
    p=mix(p,c,tl);
  }
  // lateral turn + dorsoventral swimming wave
  float q=(5.-p.x)/L,e=.02;
  float y=wy(q),dy=(wy(q-e)-wy(q+e))/(2.*e*L);
  float an=atan(dy),ca=cos(an),sa=sin(an);
  bool fk=part>2.9&&part<3.1;
  float yy=p.y;
  if(fk)yy-=uAmp*.13*p.z*p.z*cos(uPhase-2.9);
  vec3 r=vec3(p.x-yy*sa,y+yy*ca,p.z);
  float b=uTurn*.035;r.z+=b*(q-.35)*(q-.35)*L*L*.6;
  return r;
}
void main(){
  float s=aA.x;vT=smoothstep(0.,1.,(uToon*1.35-clamp(s,0.,1.))/.35);
  vec3 p=position;float pop=1.;
  if(aA.w>9.5&&aA.w<10.5){pop=vT;p=aC+(p-aC)*pop;}
  if(aCol.x<.999||aCol.y<.999){pop=smoothstep(0.,1.,(uDecor*1.4-clamp(s,0.,1.))/.4);p=aC+(p-aC)*pop;}
  vec3 n=normal,t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),b=cross(n,t);
  float e=.01;vec3 d0=deform(p),d1=deform(p+t*e),d2=deform(p+b*e);
  vec3 N=cross(d1-d0,d2-d0);
  float flip=(aA.w>1.9&&aA.w<2.9)?-1.:1.;                    // right fin is mirrored: z handled by abs
  N=normalize(N);if((aA.w>.9&&aA.w<2.9)){ if(position.z<0.)N=N; }
  d0+=N*uOutline*vT;
  vR=p;vA=aA;vB=aB;vCol=aCol;
  vec4 w=modelMatrix*vec4(d0,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*N);
  vec4 mv=viewMatrix*w;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*mv;
}`;
const FRAG=`
precision highp float;
uniform float uTime,uToon,uWire,uOutline,uFog,uDecorMat,uScale,uSun;uniform vec3 uWater,uKey,uAmb;
varying vec3 vR,vN,vW,vCol,vV;varying vec4 vA;varying vec2 vB;varying float vT;
${NOISE}
vec3 bump(vec3 P,vec3 N,float h){vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);
 vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-g);}
float ln(float x,float w){float f=abs(fract(x-.5)-.5),a=fwidth(x);return (1.-smoothstep(w*a,(w+1.)*a,f));}
void main(){
  vec3 N=normalize(vN),V=normalize(vV);if(!gl_FrontFacing&&uOutline<=0.)N=-N;
  float part=floor(vA.w+.01),s=vA.x,v=vA.y,u=vA.z;vec3 R=vR;
  if(uOutline>0.){if(vT<.02||part>4.5&&part<9.)discard;gl_FragColor=vec4(.02,.13,.27,1.);return;}
  bool fin=part>.5&&part<2.5&&vA.w<2.4&&abs(vA.w-1.5)>.2;
  vec3 col;float gloss=.35,h=0.,ao=1.;
  float n1=fbm(R*2.2),n2=fbm(R*7.+3.),n3=vn(R*34.);
  vec3 dark=mix(vec3(.013,.020,.028),vec3(.066,.087,.104),smoothstep(.3,.75,n1*.55+n2*.45));
  // fine scars and scratches
  float sc=smoothstep(.80,.9,vn(vec3(R.x*3.+R.y*9.,R.y*46.-R.x*11.,R.z*3.)))*smoothstep(.45,.7,n1);
  dark+=sc*.09;dark+=smoothstep(.72,.9,n3)*.03;
  vec3 pale=mix(vec3(.62,.68,.7),vec3(.86,.88,.87),n2)*mix(.9,1.,n3);
  col=dark;
  if(uDecorMat<.5&&!gl_FrontFacing&&part<.5&&s<.5)part=7.;
  if(uDecorMat>.5){
    col=vCol;gloss=1.;
  }else if(part<.5||part==5.){
    float edge=(n2-.5)*.42+(n1-.5)*.22;
    float bel=smoothstep(-.02,.05,v-(.8-.1*smoothstep(.1,.45,s)+.32*smoothstep(.6,.86,s)+.1*(1.-smoothstep(0.,.1,s)))+edge);
    float spk=smoothstep(.62,.7,n2+.35*(v-.8)*3.)*step(.55,v)*(1.-smoothstep(.5,.75,s));
    col=mix(dark,pale,clamp(bel+spk*.6,0.,1.));
    // throat pleats
    float pr=smoothstep(.02,.06,s)*(1.-smoothstep(.46,.6,s))*smoothstep(.55,.62,u+.05*smoothstep(.1,.3,s));
    float g=abs(sin(u*3.14159*30.+.25*sin(R.x*2.)));float gr=1.-smoothstep(0.,.42,g);
    float aa=clamp(1.-fwidth(u*30.)*1.4,0.,1.);
    col=mix(col,mix(col*.32,vec3(.05,.06,.07),.35),gr*pr*aa*.8);col=mix(col,col+vec3(.10,.115,.12),(1.-gr)*pr*(1.-bel)*.7);
    
    // mouth line, lip and eye folds
    if(s<.245){float m=abs(u-.5);float ml=1.-smoothstep(.0,.02,m);col*=1.-.8*ml*(1.-smoothstep(.22,.245,s));
      float lip=smoothstep(.02,.035,m)*(1.-smoothstep(.05,.09,m))*step(.5,u);col+=lip*.05;}
    vec2 ed=(R.xy-vec2(${(5-.247*LEN).toFixed(3)},.075))*vec2(1.,1.35);float er=length(ed);
    float fold=exp(-er*er*26.);float fw=sin(er*48.+ed.y*9.+n1*3.);h+=.006*fw*fold;col=mix(col,col*.35,fold*.6*(.65+.35*fw));
    // barnacle blotches near chin and lips
    float bn=smoothstep(.6,.75,vn(R*19.+11.))*smoothstep(.5,.62,n1)*(1.-smoothstep(.04,.2,s));col=mix(col,vec3(.5,.5,.46)*(.6+.6*n3),bn*.65);h+=bn*.012;
    if(part==5.){col=mix(col*1.5+.012,vec3(.42,.43,.41),smoothstep(.5,.66,n2)*.5);}
    ao*=mix(1.,.55,exp(-dot(R.xy-vec2(2.25,-.45),R.xy-vec2(2.25,-.45))*3.5)*step(part,.5));
  }else if(fin){
    float mott=n2*.62+n1*.38;float up=step(0.,vB.x);
    float th=mix(.80,.36,smoothstep(.25,1.,u))-.16*smoothstep(.62,1.,v)-.1*(1.-smoothstep(.0,.12,v));
    float wh=mix(1.-smoothstep(.25,.3,mott-.05*u)*.12,smoothstep(th-.03,th+.03,mott+.05)*smoothstep(.22,.4,u),up);
    col=mix(dark,pale,wh);h+=.01*sin(u*60.)*smoothstep(.3,.0,v)*.2;gloss=.28;
    if(vB.x<0.)gloss=.2;
  }else if(part==3.){
    float mott=n2*.6+n1*.4;float wh=vB.x<0.?smoothstep(.40,.47,mott+.12*sin(v*3.1)-.06*(1.-u)):smoothstep(.66,.7,mott+.14*smoothstep(.8,1.,v)*u);
    col=mix(dark,pale*.92,wh);
  }else if(part==6.){float r=length(vA.yz);col=mix(vec3(.10,.065,.04),vec3(.004),1.-smoothstep(.32,.42,r));col=mix(col,vec3(.03,.035,.04),smoothstep(.68,.78,r));gloss=2.5;}
  else if(part==7.){col=vB.x>.5?vec3(.34,.15,.15):vec3(.28,.12,.13);col*=.55+.5*n2;gloss=.6;ao=.55+.45*smoothstep(.22,.05,s);}
  else if(part==8.){col=mix(vec3(.06,.05,.04),vec3(.42,.36,.27),.5+.5*sin(s*900.))*(.5+.5*v);gloss=.1;}
  else if(part==10.){col=vec3(1.);}
  h+=.006*n2+.0025*n3;
  if(part!=10.&&part!=6.&&uDecorMat<.5)N=bump(vW/uScale,N,h);
  // ---- realistic underwater light
  vec3 Ld=normalize(vec3(-.25,1.,.45));float nl=dot(N,Ld),dif=smoothstep(-.35,1.,nl);dif*=dif;
  float ca=caus(vW.xz*(.9/uScale)*.9+vW.y*.25,uTime*.55)*smoothstep(.1,.9,N.y);
  vec3 H=normalize(Ld+V);float sp=pow(max(dot(N,H),0.),28.)*gloss*(.5+n2);
  float fr=pow(1.-max(dot(N,V),0.),3.5);
  vec3 amb=mix(uAmb*.35,uAmb,N.y*.5+.5);float fill=pow(max(dot(N,normalize(vec3(.0,.12,1.))),0.),1.2);
  vec3 lit=col*(amb*1.15+uKey*(dif*1.75+ca*2.2)*uSun+vec3(.62,.8,.9)*fill*.36)*ao;
  lit+=uKey*sp*.55*uSun+uWater*fr*.85;
  if(uDecorMat>.5){vec3 rf=reflect(-V,N);float e1=smoothstep(.0,.9,rf.y),e2=pow(max(dot(rf,Ld),0.),24.),e3=smoothstep(.25,.0,abs(rf.y+.1));
    float metal=vCol.y>.7&&vCol.z<.4?1.:.25;lit=col*(.22+.75*dif+.5*fill)*mix(1.,.8,metal)+mix(vec3(1.),col,metal)*(e1*.35*metal+e2*1.6+e3*.12);lit+=fr*.25*vec3(.6,.9,1.);}
  float dz=clamp((-vW.z)*.055/uScale+.0,0.,1.);
  lit=mix(lit,uWater,clamp(uFog*(.75+.9*dz)+dz*.4,0.,.92));
  // ---- cartoon / generated look
  if(vT>.001&&uDecorMat<.5&&part<11.){
    float b=nl*.5+.5;float bd=.62+.2*step(.38,b)+.18*step(.7,b);
    vec3 a1=mix(vec3(.06,.62,.86),vec3(.36,.30,.95),smoothstep(.1,1.,s+.12*sin(R.y*2.+uTime)));
    vec3 tc=a1;
    if(part<.5){float w=smoothstep(.695,.705,v+.03*sin(R.x*1.5));tc=mix(tc,vec3(.86,.97,1.),w);float gg=step(.86,abs(sin(u*3.14159*12.)));tc=mix(tc,vec3(.5,.8,.95),(gg*w*step(s,.5)));
      vec2 ck=(R.xy-vec2(3.05,-.12))*vec2(1.,1.4);tc=mix(tc,vec3(1.,.42,.55),(1.-smoothstep(.17,.19,length(ck)))*.85);
      if(s<.235)tc=mix(tc,vec3(.02,.13,.27),1.-smoothstep(.012,.018,abs(u-.5)));}
    if(fin||part==3.)tc=mix(a1,vec3(.62,.93,1.),step(.72,u+.12*sin(v*9.)));
    if(part==7.)tc=vec3(.95,.35,.45);if(part==8.)tc=vec3(.95);
    // pixel tiles shimmer: "generated" texture
    vec3 cell=floor(R*vec3(5.5));float tw=h31(cell+floor(uTime*1.6+h31(cell)*5.));
    if(part<.5||part==3.)tc=mix(tc,mix(vec3(.75,1.,1.),vec3(1.,.6,.95),h31(cell+4.)),step(.86,tw)*.5*step(v,.66));
    tc*=bd;tc+=step(.955,dot(N,H))*.6*step(part,5.);tc+=pow(fr,1.)*vec3(.35,.5,1.)*.5;
    if(part==10.){vec2 e=vA.yz-vec2(.16,-.02);float r=length(e);tc=vec3(1.);tc=mix(tc,vec3(.1,.5,.95),1.-smoothstep(.56,.58,r));tc=mix(tc,vec3(.01,.04,.1),1.-smoothstep(.38,.4,r));
      tc=mix(tc,vec3(1.),1.-smoothstep(.13,.15,length(e-vec2(.16,.2))));tc=mix(tc,vec3(1.),1.-smoothstep(.06,.08,length(e+vec2(.14,.18))));tc*=.9+.1*bd;}
    if(part==5.||part==6.)tc=a1*bd;
    lit=mix(lit,tc*tc*1.15,smoothstep(.35,.65,vT));
    float ed=smoothstep(.0,.5,vT)*(1.-smoothstep(.5,1.,vT));lit+=ed*vec3(.5,1.6,1.8)*step(.45,h31(floor(R*9.)));
  }
  // ---- code / blueprint look
  if(uWire>.001){
    float w=smoothstep(0.,1.,(uWire*1.35-clamp(s,0.,1.))/.35);
    float g=part<.5?max(ln(s*46.,.35),ln(u*18.,.35)):max(ln(u*16.,.35),ln(v*6.,.3));
    vec3 bc=vec3(.004,.035,.06)+vec3(.0,.07,.09)*max(dot(N,V),0.);
    float scan=pow(.5+.5*sin(s*7.-uTime*1.4),10.);
    vec3 cell=floor(R*4.);float bit=step(.8,h31(cell+floor(uTime*.8+h31(cell)*3.)));
    vec3 wc=bc+vec3(.045,.68,.64)*g*(.5+1.1*scan)+vec3(.95,.62,.3)*bit*g*.7+vec3(.05,.7,.72)*fr*1.2;
    if(part==6.)wc=vec3(1.,.7,.35);if(part==7.||part==8.)wc=vec3(.0,.12,.13);
    if(uDecorMat<.5)lit=mix(lit,wc,smoothstep(.4,.6,w));lit+=smoothstep(.0,.5,w)*(1.-smoothstep(.5,1.,w))*vec3(.1,1.4,1.3)*step(.5,h31(floor(R*9.)));
  }
  lit=lit/(1.+lit*.22);gl_FragColor=vec4(pow(max(lit,0.),vec3(1./2.2)),1.);
}`;
export function makeWhale(){
  const U={uPhase:{value:0},uAmp:{value:1},uJaw:{value:0},uPouch:{value:0},uToon:{value:0},uWire:{value:0},uDecor:{value:0},uTurn:{value:0},uFin:{value:0},
    uTime:{value:0},uFog:{value:.1},uScale:{value:1},uSun:{value:1},uWater:{value:new THREE.Color()},uKey:{value:new THREE.Color(.85,1,1.05)},uAmb:{value:new THREE.Color(.2,.42,.6)}};
  const mk=(o={},dm=0,out=0)=>new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,uniforms:{...U,uDecorMat:{value:dm},uOutline:{value:out}},side:THREE.DoubleSide,...o});
  const g=buildWhale(),grp=new THREE.Group();
  const body=new THREE.Mesh(g,mk());const out=new THREE.Mesh(g,mk({side:THREE.BackSide},0,.055));const decMat=mk({},1),dec=new THREE.Group(),pearl=new THREE.Mesh(new THREE.BufferGeometry(),decMat);dec.add(pearl);pearl.frustumCulled=false;
  for(const m of [body,out,dec]){m.frustumCulled=false;grp.add(m)}
  return {grp,U,body,out,dec,sync(){out.visible=U.uToon.value>.01;dec.visible=U.uDecor.value>.01},dress:decorJobs().map(f=>()=>{const m=new THREE.Mesh(f(),decMat);m.frustumCulled=false;dec.add(m)})};
}
