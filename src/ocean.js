import * as THREE from 'three';import {NOISE} from './whale.js';
export function makeOcean(){
  const U={uTop:{value:new THREE.Color()},uMid:{value:new THREE.Color()},uBot:{value:new THREE.Color()},uTime:{value:0},uRay:{value:1},uGrid:{value:0},uX:{value:0},uAsp:{value:1},uFloor:{value:1}};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`precision highp float;varying vec2 q;uniform vec3 uTop,uMid,uBot;uniform float uTime,uRay,uGrid,uX,uAsp,uFloor;${NOISE}
    float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h31(vec3(i,1.3,2.)),h31(vec3(i+1.,1.3,2.)),f);}
    void main(){vec2 p=vec2(q.x*uAsp,q.y);
      vec3 c=q.y>0.?mix(uMid,uTop,smoothstep(0.,1.1,q.y)):mix(uMid,uBot,smoothstep(0.,1.05,-q.y));
      c*=1.-.28*smoothstep(.5,1.9,length(p-vec2(.25*uAsp,.35)));
      vec2 o=vec2(.35*uAsp,2.1),d=p-o;float a=atan(d.x,-d.y),l=length(d);
      float r=n1(a*13.+uTime*.10+uX*.2)*n1(a*29.-uTime*.13)*1.5+.35*n1(a*61.+uTime*.2)*n1(a*13.+uTime*.10+uX*.2);
      c+=uTop*r*uRay*.55*smoothstep(3.3,.7,l);
      // light through the surface
      float sf=smoothstep(.55,1.05,q.y);if(sf>0.){vec2 w=vec2(p.x,1.)/(1.55-q.y)*2.6;c+=(uTop+.12)*caus(w+vec2(uX*.4,0.),uTime*.5)*sf*.55*uRay;}
      // distant sea floor ridges
      for(int i=0;i<3;i++){float k=float(i);float x=p.x*(1.1+k*.35)+uX*(.10+.12*k)+k*7.;float h=-1.02+uFloor*(.30-.10*k)*(n1(x*1.3)*.75+n1(x*3.7)*.25+.02*n1(x*17.))+.0*k;
        float e=smoothstep(h+.012+.02*(2.-k),h-.004,q.y);c=mix(c,mix(uMid*.55,uBot*.55,.35+.3*k),e*(.55+.1*k)*uFloor);}
      if(uGrid>.001){float y=-(q.y+.12);if(y>0.){vec2 g=vec2(p.x/y*1.1,1.3/y+uTime*.25);vec2 f=abs(fract(g-.5)-.5)/max(fwidth(g),1e-4);float l2=1.-min(min(f.x,f.y),1.);c+=vec3(.02,.42,.40)*l2*uGrid*smoothstep(.0,.35,y)*.8;}
        c+=vec3(.0,.25,.25)*uGrid*exp(-abs(q.y+.12)*22.)*.35;}
      c+=(h31(vec3(gl_FragCoord.xy,uTime))-.5)*.008;
      gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`}));
  m.frustumCulled=false;m.renderOrder=-10;return {mesh:m,U};
}
export function makeParticles(N=420){ // marine snow + rising bubbles + feeding burst
  const s=new Float32Array(N*4),ty=new Float32Array(N);for(let i=0;i<N;i++){for(let k=0;k<4;k++)s[i*4+k]=Math.random();ty[i]=i<N*.45?0:i<N*.55?1:2}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('aS',new THREE.BufferAttribute(s,4));g.setAttribute('aT',new THREE.BufferAttribute(ty,1));
  const U={uTime:{value:0},uX:{value:0},uW:{value:7},uH:{value:4},uBurst:{value:0},uM:{value:new THREE.Vector3()},uPx:{value:800},uSc:{value:1},uTint:{value:new THREE.Color(.75,.95,1)}};
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
   vertexShader:`attribute vec4 aS;attribute float aT;uniform float uTime,uX,uW,uH,uBurst,uPx,uSc;uniform vec3 uM;varying float vA,vT;
   void main(){vec3 p;float sz;vT=aT;
    if(aT<.5){float z=mix(-9.,5.,aS.z);float w=uW*2.6;p=vec3(mod(aS.x*w-uX*(.5+aS.z*1.6)-uTime*.12*(.5+aS.w),w)-w*.5,mod(aS.y*uH*2.4-uTime*.05*(1.+aS.w),uH*2.4)-uH*1.2,z);p.xy+=.15*sin(uTime*.4+aS.wz*30.);sz=.018+.03*aS.w*aS.w;vA=.16+.3*aS.w;}
    else if(aT<1.5){float w=uW*2.;p=vec3(mod(aS.x*w-uX*1.2,w)-w*.5+.12*sin(uTime*1.3+aS.w*40.),mod(aS.y*uH*2.4+uTime*(.35+.4*aS.w),uH*2.4)-uH*1.2,mix(-5.,2.,aS.z));sz=.05+.10*aS.w*aS.w;vA=.6;}
    else{float a=aS.x*6.283,b=aS.y*2.-1.;float t=clamp(uBurst*1.25-aS.w*.25,0.,1.);float e=1.-pow(1.-t,2.6);vec3 d=vec3(cos(a)*sqrt(1.-b*b),b,sin(a)*sqrt(1.-b*b));
      p=uM+d*(.2+2.5*aS.z)*e*uSc+vec3(sin(t*9.+a)*.12,t*t*3.8*(.5+aS.z),0.)*uSc;sz=(.05+.17*aS.w*aS.z)*uSc;vA=smoothstep(0.,.06,t)*(1.-smoothstep(.62,1.,t));}
    vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(sz*uPx/-v.z,1.,90.);}`,
   fragmentShader:`precision highp float;uniform vec3 uTint;varying float vA,vT;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.||vA<.004)discard;
    if(vT<.5){gl_FragColor=vec4(uTint,vA*(1.-r)*(1.-r)*1.4);return;}
    float rim=smoothstep(.55,.95,r)*(1.-smoothstep(.95,1.,r));float hi=1.-smoothstep(.0,.26,length(p-vec2(-.35,-.42)));gl_FragColor=vec4(mix(uTint,vec3(1.),hi),vA*(rim*.75+hi*.95+.07));}`}));
  m.frustumCulled=false;m.renderOrder=5;return {mesh:m,U};
}
export function makeShoal(N,col,back,kr=0){
  const S=new THREE.SphereGeometry(1,10,7),p=S.attributes.position;const P=[],I=[...S.index.array];
  for(let i=0;i<p.count;i++){const x=p.getX(i);P.push(x*.5,p.getY(i)*.17*(1-.35*Math.max(0,-x)),p.getZ(i)*.075)}
  if(!kr){const b=P.length/3;P.push(-.42,0,0, -.74,.2,0, -.64,0,0, -.74,-.2,0, .05,.14,0,-.2,.27,0,-.25,.12,0);I.push(b,b+1,b+2,b,b+2,b+3,b+4,b+5,b+6)}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const s=new Float32Array(N*4);for(let i=0;i<N*4;i++)s[i]=Math.random();g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,4));g.instanceCount=N;
  const U={uTime:{value:0},uC:{value:new THREE.Vector3()},uM:{value:new THREE.Vector3()},uR:{value:1.2},uSize:{value:.2},uSuck:{value:0},uA:{value:1},uDir:{value:1},uCol:{value:new THREE.Color(col)},uBack:{value:new THREE.Color(back)},uWater:{value:new THREE.Color()},uFog:{value:.25},uStream:{value:0}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec4 aS;uniform float uTime,uR,uSize,uSuck,uDir,uStream,uA;uniform vec3 uC,uM;varying vec3 vN;varying float vY,vG;
   vec3 path(float t){float a=t*(.55+.5*aS.z)*uDir+aS.x*6.283;float r=uR*(.35+.75*aS.w);vec3 o=vec3(cos(a)*r*1.15,(aS.y-.5)*uR*1.35+sin(a*1.7+aS.z*9.)*.15*uR,sin(a)*r);
     vec3 st=vec3((aS.x-.5)*uR*5.+uDir*.25*sin(t*.5+aS.z*20.)*uR,(aS.y-.5)*uR*1.6+.1*uR*sin(t*.8+aS.w*20.),(aS.w-.5)*uR*2.);return mix(o,st,uStream);}
   void main(){float k=smoothstep(0.,1.,clamp(uSuck*1.6-aS.z*.6,0.,1.));vec3 c=uC+path(uTime),d=mix(path(uTime+.06)-path(uTime),vec3(uDir,0.,0.),max(uStream,.0));
     c=mix(c,uM,k);d=normalize(mix(normalize(d),normalize(uM-uC+1e-4),k*.8));vec3 u=normalize(vec3(0.,1.,0.)-d*d.y),w=cross(d,u);
     vec3 p=position;p.z+=.13*sin(uTime*14.+aS.x*40.+p.x*5.)*(.35-p.x);float sz=uSize*(.7+.6*aS.w)*(1.-k*.75)*uA*step(k,.985);
     vec3 q=c+(d*p.x+u*p.y+w*p.z)*sz;vN=d*normal.x+u*normal.y+w*normal.z;vY=position.y/.17;vG=aS.z;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
   fragmentShader:`precision highp float;uniform vec3 uCol,uBack,uWater;uniform float uFog;varying vec3 vN;varying float vY,vG;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=mix(uCol,uBack,smoothstep(.0,.55,vY));
    float l=.45+.75*max(n.y,0.)+.4*max(n.z,0.);c=c*l+pow(max(dot(n,normalize(vec3(-.2,.7,.7))),0.),18.)*.7;c=mix(c,uWater,uFog*(.5+vG));gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`}));
  m.frustumCulled=false;return {mesh:m,U};
}
export function makeJelly(){
  const P=[],A=[],I=[];const grid=(nu,nv,f)=>{const b=P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const [p,a]=f(i/nu,j/nv);P.push(...p);A.push(...a)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j;I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}};
  grid(48,18,(u,v)=>{const t=u*6.2832,q=v*1.75,r=Math.sin(q)*(1+.05*Math.cos(t*8)*v*v),y=Math.cos(q)*.85;return [[r*Math.cos(t),y,r*Math.sin(t)],[v,0,u,0]]});
  for(let k=0;k<14;k++)grid(2,26,(u,v)=>{const t=k/14*6.2832,r=.88,w=(u-.5)*.07*(1-v*.7);return [[r*Math.cos(t)+w*Math.sin(t),-.1-v*2.6,r*Math.sin(t)-w*Math.cos(t)],[v,1,k/14,0]]});
  for(let k=0;k<4;k++)grid(5,26,(u,v)=>{const t=k/4*6.2832+.4,r=.2,w=(u-.5)*.42*(1-v*.8);return [[r*Math.cos(t)+w*Math.sin(t)+.05*Math.sin(v*40),.3-v*2.,r*Math.sin(t)-w*Math.cos(t)],[v,2,k/4,0]]});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aA',new THREE.Float32BufferAttribute(A,4));g.setIndex(I);g.computeVertexNormals();
  const U={uTime:{value:0},uSuck:{value:0}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 aA;uniform float uTime,uSuck;varying vec3 vN,vV;varying vec4 vA;void main(){vec3 p=position;float pl=sin(uTime*2.2);
    if(aA.y<.5){p.xz*=1.+.13*pl*aA.x*aA.x;p.y*=1.-.08*pl;}else{float v=aA.x;p.xz*=1.+.1*pl*(1.-v);p.x+=.28*v*sin(uTime*1.7-v*4.+aA.z*9.);p.z+=.28*v*cos(uTime*1.4-v*4.+aA.z*13.);p.y-=.12*pl;}
    vec4 w=modelMatrix*vec4(p,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);vA=aA;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`precision highp float;varying vec3 vN,vV;varying vec4 vA;void main(){float f=1.-abs(dot(normalize(vN),vV));vec3 c=mix(vec3(1.,.35,.45),vec3(1.,.75,.95),f);float a;
    if(vA.y<.5){a=.30+.6*f*f;float r=abs(sin(vA.z*3.1416*16.));a+=(1.-smoothstep(0.,.18,r))*.3*vA.x;c+=smoothstep(.93,.98,vA.x)*.4;}else a=(vA.y<1.5?.75:.42)*(1.-vA.x*.85);gl_FragColor=vec4(c,a);}`}));
  m.frustumCulled=false;m.renderOrder=4;return {mesh:m,U};
}
