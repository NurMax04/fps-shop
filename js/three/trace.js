// Фотозона: прогрессивті сәуле трассировкасы. Алғашқы бет растрланады (жазу мен текстура анық), ал көлеңке,
// шағылысу, шыны, RGB жарығының таралуы — бәрі нағыз сәулемен. Әр үлгі суретті тазарта түседі.
import * as T from '../../vendor/three.js';
import { geoOf, LITE } from './pack.js';
const RG = 1030 /* three-дегі RGFormat */, WZ = -3.4, GLSL = `precision highp float; precision highp int; precision highp sampler2D;`;
const V_Q = `${GLSL} in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }`;

// ── G-буфер ────────────────────────────────────────────────────────────
const gmat = (D, u = {}, o = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, defines: D, uniforms: { ...G, ...u }, ...o,
  vertexShader: `${GLSL} uniform mat4 projectionMatrix,viewMatrix,modelMatrix; uniform float uSpin; in vec3 position; in vec3 normal; out vec3 vN,vP; out vec4 vC; out vec3 vH; out vec2 vU;
    #ifdef COL
    in vec4 aCol,aRM;
    #endif
    #ifdef HUE
    in vec3 aH;
    #endif
    #ifdef UV
    in vec2 uv;
    #endif
    #ifdef DEC
    in float aEm;
    #endif
    #ifdef INST
    in mat4 instanceMatrix;
    #endif
    void main(){ vec3 p=position,n=normal; mat4 m=modelMatrix; vC=vec4(0); vH=vec3(0); vU=vec2(0);
    #ifdef INST
      float c=cos(uSpin),s=sin(uSpin); mat2 r=mat2(c,s,-s,c); p.xy=r*p.xy; n.xy=r*n.xy; m=m*instanceMatrix;
    #endif
    #ifdef COL
      vC=vec4(pow(aCol.rgb,vec3(2.2)),aRM.x); vH.x=aRM.y;
    #endif
    #ifdef HUE
      vH=aH;
    #endif
    #ifdef UV
      vU=uv;
    #endif
    #ifdef DEC
      vC.w=aEm;
    #endif
      vec4 w=m*vec4(p,1.); vP=w.xyz; vN=mat3(m)*n; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `${GLSL} in vec3 vN,vP; in vec4 vC; in vec3 vH; in vec2 vU; uniform vec3 uCam,uRgb,uBase; uniform float uMode,uFrame,uRough,uEmit; uniform sampler2D uMap; layout(location=0) out vec4 oA;
    #ifndef GLASS
    layout(location=1) out vec4 oN; layout(location=2) out vec4 oE;
    #endif
    float hash(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
    vec3 hsv(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
    void main(){ vec3 n=normalize(vN); if(dot(n,uCam-vP)<0.) n=-n; float d=length(uCam-vP), rnd=hash(vec3(gl_FragCoord.xy,uFrame*1.7+3.1));
    #if defined(GLASS)
      oA=vec4(n,d);
    #elif defined(HUE)
      vec3 c=mix(uRgb,mix(hsv(vH.x),vec3(1),.06),uMode); oA=vec4(0,0,0,1); oN=vec4(n,1); oE=vec4((c*vH.y*vH.z+smoothstep(.8,1.05,vH.y)*vH.z*.16)*uEmit,0);
    #elif defined(DEC)
      vec4 t=texture(uMap,vU); if(t.a<rnd) discard; vec3 c=pow(t.rgb,vec3(2.2)); oA=vec4(vC.w>0.?vec3(.02):c,1); oN=vec4(n,.4); oE=vec4(vC.w>0.?c*vC.w:vec3(0),0);
    #elif defined(NET)
      vec2 q=vec2(fract(vU.x),fract(vU.y)*1.734), h=vec2(abs(q.x-.5),abs(q.y-.867)); vec2 g=vec2(min(q.x,1.-q.x),min(q.y,1.734-q.y)); float r=min(max(h.x,dot(h,vec2(.5,.866))),max(g.x,dot(g,vec2(.5,.866)))); float w=fwidth(vU.x)*.7; if(smoothstep(.34-w,.34+w,r)<rnd) discard; oA=vec4(vC.rgb,1); oN=vec4(n,vC.w); oE=vec4(0,0,0,vH.x);
    #elif defined(WOOD)
      oA=vec4(mix(uBase,pow(texture(uMap,vU*vec2(5.,1.4)).rgb,vec3(2.2))*.78,uMode),1); oN=vec4(n,uRough); oE=vec4(0,0,0,1.-uMode);
    #elif defined(FLAT)
      oA=vec4(uBase,1); oN=vec4(n,uRough); oE=vec4(uRgb*uEmit,0);
    #else
      oA=vec4(vC.rgb,1); oN=vec4(n,max(.04,vC.w)); oE=vec4(0,0,0,vH.x);
    #endif
    }` });
const G = { uCam: { value: new T.Vector3() }, uRgb: { value: new T.Color() }, uMode: { value: 0 }, uFrame: { value: 0 }, uSpin: { value: 0 }, uEmit: { value: 1 }, uBase: { value: new T.Color() }, uRough: { value: 0.5 }, uMap: { value: null } };

// ── Сәулелер ───────────────────────────────────────────────────────────
const TRACE = `${GLSL}
uniform sampler2D gA,gN,gE,gD,gG,tN,tT,tL; uniform mat4 uInv; uniform vec3 uCam,uWall,uFloor,uKeyC,uSky,uStrip[2]; uniform vec4 uKey; uniform float uFrame,uPower,uBoost,uGlow,uNeon,uFloorR,uFloorM; uniform vec2 uRes; uniform int uBounce,uCand,uCand1,uRR; uniform sampler2D hA,hB; uniform float uTau; out vec4 o;
const float PI=3.14159265; const vec3 KU=vec3(2.6,0.,1.6), KV=vec3(0.,1.5,-1.35);
uint sd; float pcg(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u; return float((w>>22u)^w)/4294967296.; }
int dm=0; vec2 px; const float AL[12]=float[12](.7548776662,.5698402910,.8191725134,.6710436067,.5497004779,.8566748839,.7338918566,.6287067210,.5385972572,.8812714616,.7766393890,.6844301295);
float rnd(){ if(dm<12){ uint k=uint(px.x)*1664525u+uint(px.y)*22695477u+uint(dm)*2654435769u; k=(k^(k>>15u))*2246822519u; k=(k^(k>>13u))*3266489917u; float h=float((k^(k>>16u))&0xffffffu)/16777216.; float v=fract(h+uFrame*AL[dm]); dm++; return v; } return pcg(); }
vec4 N(int i){ return texelFetch(tN,ivec2(i&1023,i>>10),0); } vec4 R(int i){ return texelFetch(tT,ivec2(i&1023,i>>10),0); }
uniform vec3 uRgb; uniform float uMode; vec3 col(float c){ if(c<0.) return uMode<.5?uRgb:clamp(abs(mod((-c-1.)*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.)*.94+.06; int v=int(c); return pow(vec3(v>>16,(v>>8)&255,v&255)/255.,vec3(2.2)); }
float slab(vec3 a,vec3 b,vec3 ro,vec3 iv,float tm){ vec3 p=(a-ro)*iv,q=(b-ro)*iv,l=min(p,q),h=max(p,q); float s=max(max(l.x,l.y),max(l.z,0.)),e=min(min(h.x,h.y),min(h.z,tm)); return s<=e?s:1e9; }
int tri; vec3 trN;
float trace(vec3 ro,vec3 rd,float tm,bool any_){ // жақын үшбұрыш
  vec3 iv=1./(abs(rd)+1e-7)*(step(0.,rd)*2.-1.); int st[28]; int sp=0,cur=0; tri=-1; float best=tm; if(slab(N(0).xyz,N(1).xyz,ro,iv,tm)>1e8) return best;
  for(int g=0;g<420;g++){
    vec4 a=N(cur*2),b=N(cur*2+1); int c=int(b.w),f=int(a.w);
    if(c>0){ for(int i=0;i<c;i++){ int k=(f+i)*3; vec4 v=R(k),e1=R(k+1),e2=R(k+2); vec3 p=cross(rd,e2.xyz); float dt=dot(e1.xyz,p); if(abs(dt)<1e-12) continue; float id=1./dt; vec3 s=ro-v.xyz; float u=dot(s,p)*id; if(u<0.||u>1.) continue; vec3 q=cross(s,e1.xyz); float w=dot(rd,q)*id; if(w<0.||u+w>1.) continue; float t=dot(e2.xyz,q)*id; if(t>1e-4&&t<best){ if(v.w>=131072.&&pcg()<.45) continue; if(any_&&e2.w>0.) continue; best=t; tri=k; trN=cross(e1.xyz,e2.xyz); if(any_) return best; } } }
    else { vec4 la=N(f*2),lb=N(f*2+1),ra=N(f*2+2),rb=N(f*2+3); float tl=slab(la.xyz,lb.xyz,ro,iv,best),tr=slab(ra.xyz,rb.xyz,ro,iv,best); bool l=tl<1e8,r=tr<1e8; if(l&&r){ int nr=tl<tr?f:f+1; if(sp<28) st[sp++]=tl<tr?f+1:f; cur=nr; continue; } if(l){ cur=f; continue; } if(r){ cur=f+1; continue; } }
    if(sp==0) break; cur=st[--sp];
  } return best; }
struct S{ vec3 p,n,c,e; float r,m; };
vec3 keyN(){ return normalize(cross(KV,KU)); }
bool hit(vec3 ro,vec3 rd,out S s){ // үшбұрыштар + еден мен қабырға (формуламен)
  s.e=vec3(0); float t=trace(ro,rd,60.,false); int w=tri>=0?0:-1; float f=rd.y<0.?-ro.y/rd.y:1e9; vec3 q=ro+rd*f; if(f>1e-3&&f<t&&q.z<3.4&&abs(q.x)<28.){ t=f; w=1; } float b=rd.z<0.?(${WZ.toFixed(2)}-ro.z)/rd.z:1e9; if(b>1e-3&&b<t){ t=b; w=2; } if(w<0) return false;
  s.p=ro+rd*t; if(w==1){ s.n=vec3(0,1,0); s.c=uFloor; s.r=uFloorR; s.m=uFloorM; }
  else if(w==2){ s.n=vec3(0,0,1); s.c=uWall; s.r=.95; s.m=0.; for(int i=0;i<2;i++){ vec2 d=abs(s.p.xy-vec2(i==0?-3.7:3.7,3.6)); if(d.x<.11&&d.y<3.2) s.e=uStrip[i]; } }
  else { vec4 v=R(tri),e1=R(tri+1),e2=R(tri+2); s.n=normalize(trN); if(dot(s.n,rd)>0.) s.n=-s.n; s.c=col(e1.w); float k=mod(v.w,65536.); s.r=max(.04,mod(k,256.)/255.); s.m=floor(k/256.)/255.; if(e2.w>0.){ s.e=s.c*e2.w*(mod(v.w,256.)>.5?uNeon:uGlow); s.c=vec3(0); } } return true; }
vec3 sky(vec3 d){ // студия софтбокстары шағылысуда көрінеді
  vec3 c=uSky*(.35+.65*smoothstep(-.2,.9,d.y)); c+=uKeyC*.13*smoothstep(.90,.99,dot(d,normalize(vec3(-.9,.25,.55)))); c+=uKeyC*.12*smoothstep(.95,.985,dot(d,normalize(vec3(.75,.35,.85)))); return c; }
vec3 F0(S s){ return mix(vec3(.04),s.c,s.m); }
float D_(float h,float a){ float d=h*h*(a*a-1.)+1.; return a*a/(PI*d*d); } float V_(float l,float v,float a){ float k=a*a; return .5/(l*sqrt(v*v*(1.-k)+k)+v*sqrt(l*l*(1.-k)+k)+1e-5); }
vec3 brdf(S s,vec3 v,vec3 l){ float nl=max(dot(s.n,l),0.),nv=max(dot(s.n,v),1e-3); vec3 h=normalize(v+l); float a=max(s.r*s.r,.02),vh=max(dot(v,h),0.); vec3 f=F0(s); f+=(1.-f)*pow(1.-vh,5.); return (s.c*(1.-s.m)*(1.-f)/PI+(s.r>.28?f*D_(max(dot(s.n,h),0.),a)*V_(nl,nv,a):vec3(0)))*nl; }
vec3 cand(S s,vec3 v,vec3 o1,int j,float u,float a,float b,out vec3 q,out float w,float n){ // w — үміткердің салмағы
  vec3 d,f; float r,c; if(j==0){ q=uKey.xyz+KU*(a*2.-1.)+KV*(b*2.-1.); d=q-o1; r=length(d); d/=r; c=abs(dot(keyN(),d)); f=brdf(s,v,d)*uKeyC*c/(r*r); w=max(f.x,max(f.y,f.z))*length(cross(KU,KV))*4.; return f; }
  int k=int(texelFetch(tL,ivec2(int(min(.99999,u)*2048.),0),0).x)*3; vec4 v0=R(k),e1=R(k+1),e2=R(k+2); float x=sqrt(a); q=v0.xyz+e1.xyz*(1.-x)+e2.xyz*(b*x); d=q-o1; r=length(d); d/=r; w=0.; if(r<.02) return vec3(0);
  c=abs(dot(normalize(cross(e1.xyz,e2.xyz)),d)); vec3 L=col(e1.w)*e2.w; float lum=e1.w<0.?e2.w*.35:dot(L,vec3(.2126,.7152,.0722)); f=brdf(s,v,d)*L*uBoost*(mod(v0.w,256.)>.5?uNeon:uGlow)*c/(r*r); float m=max(f.x,max(f.y,f.z)); w=m*uPower/(lum*n); return f; }
vec3 direct(S s,vec3 v,int M){
  vec3 o1=s.p+s.n*3e-3,F=vec3(0),Q=vec3(0),q; float u=rnd(),a=rnd(),b=rnd(),z=rnd(),W=0.,w,n=float(M-1);
  for(int j=0;j<M;j++){ float g=float(j); vec3 f=cand(s,v,o1,j,fract(u+g/n),fract(a+g*.7548777),fract(b+g*.5698403),q,w,n); if(w<=0.) continue; W+=w; float p=w/W; if(z<p){ z/=p; F=f; Q=q; } else z=(z-p)/(1.-p); }
  if(W<=0.) return vec3(0); vec3 d=Q-o1; float r=length(d); if(trace(o1,d/r,r-.012,true)<r-.02) return vec3(0); return min(F/max(F.x,max(F.y,F.z))*W,vec3(12.)); }
void basis(vec3 n,out vec3 t,out vec3 b){ float s=n.z>=0.?1.:-1.,a=-1./(s+n.z),k=n.x*n.y*a; t=vec3(1.+s*n.x*n.x*a,s*k,-s*n.x); b=vec3(k,s+n.y*n.y*a,-n.y); }
void main(){
  ivec2 ij=ivec2(gl_FragCoord.xy); if(uTau>0.){ vec4 h=texelFetch(hA,ij,0); float e=sqrt(texelFetch(hB,ij,0).x/h.a)/(dot(h.rgb,vec3(.2126,.7152,.0722))+.08); if(e<uTau&&(ij.x+ij.y*2+int(uFrame))%5!=0){ o=vec4(0); return; } } px=gl_FragCoord.xy; sd=uint(ij.x)*1973u+uint(ij.y)*9277u+uint(uFrame)*26699u+1u; pcg();
  vec2 uv=gl_FragCoord.xy/uRes; float z=texelFetch(gD,ij,0).x; vec4 w=uInv*vec4(vec3(uv,z)*2.-1.,1.); vec3 P=w.xyz/w.w,rd=normalize(P-uCam),ro=uCam; float dist=z<1.?length(P-uCam):1e9;
  vec4 gl=texelFetch(gG,ij,0); S s; vec3 Tp=vec3(1),L=vec3(0); bool sp=true,have=z<1.;
  if(have){ vec4 a=texelFetch(gA,ij,0),n=texelFetch(gN,ij,0),e=texelFetch(gE,ij,0); s.p=P; s.n=normalize(n.xyz); s.c=a.rgb; s.r=n.w; s.m=e.w; s.e=e.rgb; } else { L=sky(rd); }
  if(gl.w>0.&&gl.w<dist){ float F=.04+.96*pow(1.-abs(dot(gl.xyz,rd)),5.); F=min(F*1.25,1.); float pg=clamp(F*2.4,.12,.8); if(rnd()<pg){ ro=uCam+rd*gl.w+gl.xyz*2e-3; rd=reflect(rd,gl.xyz); Tp*=F/pg; have=false; L=vec3(0); if(!hit(ro,rd,s)){ o=vec4(Tp*sky(rd),1); return; } have=true; } else Tp*=(1.-F)*.97/(1.-pg); }
  if(have) for(int b=0;b<=uBounce;b++){
    if(s.e.x+s.e.y+s.e.z>0.){ if(sp) L+=Tp*min(s.e,b==0?vec3(40):vec3(8)); if(s.c.x+s.c.y+s.c.z<.07) break; }
    vec3 v=-rd; L+=min(Tp*direct(s,v,b==0?uCand:uCand1),b==0?vec3(20):vec3(4)); if(b==uBounce) break;
    vec3 f0=F0(s); float nv=max(dot(s.n,v),1e-3); vec3 fr=f0+(max(vec3(1.-s.r),f0)-f0)*pow(1.-nv,5.); float ls=dot(fr,vec3(.333)),ld=dot(s.c,vec3(.333))*(1.-s.m),ps=clamp(ls/(ls+ld+1e-4),.08,1.); vec3 t,bt; basis(s.n,t,bt); float u=rnd(),a=rnd(),c=rnd()*2.*PI;
    if(u<ps){ float al=max(s.r*s.r,.0016),ct=sqrt((1.-a)/(1.+(al*al-1.)*a)),q=sqrt(1.-ct*ct); vec3 h=normalize(t*cos(c)*q+bt*sin(c)*q+s.n*ct); rd=reflect(-v,h); float nl=dot(s.n,rd); if(nl<=0.) break; float vh=max(dot(v,h),1e-4),nh=max(ct,1e-4); vec3 f=f0+(1.-f0)*pow(1.-vh,5.); Tp*=f*V_(nl,nv,al)*4.*nl*vh/nh/ps; sp=s.r<=.28; }
    else { float q=sqrt(a); rd=normalize(t*cos(c)*q+bt*sin(c)*q+s.n*sqrt(1.-a)); Tp*=s.c*(1.-s.m)*(1.-fr)/(1.-ps); sp=false; }
    Tp=min(Tp,vec3(6.)); float rr=max(Tp.x,max(Tp.y,Tp.z)); if(rr<.01) break; if(b>=uRR){ rr=clamp(rr*1.6,.2,1.); if(pcg()>rr) break; Tp/=rr; } ro=s.p+s.n*3e-3; if(!hit(ro,rd,s)){ L+=min(Tp*sky(rd),vec3(6.)); break; } }
  if(any(isnan(L))||any(isinf(L))) L=vec3(0); o=vec4(L,1); }`;
const ADD = `${GLSL} uniform sampler2D a,v,b; uniform float k; layout(location=0) out vec4 o; layout(location=1) out vec4 q; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 h=k>0.?texelFetch(a,p,0):vec4(0),c=texelFetch(b,p,0); float s=k>0.?texelFetch(v,p,0).x:0.; if(c.a>0.){ float n=h.a+1.; const vec3 Y=vec3(.2126,.7152,.0722); vec3 m=mix(h.rgb,c.rgb,1./n); float y=dot(c.rgb,Y); s=mix(s,(y-dot(h.rgb,Y))*(y-dot(m,Y)),1./n); h=vec4(m,n); } o=h; q=vec4(max(s,0.),0,0,1); }`;
const COPY = `${GLSL} uniform sampler2D a; out vec4 o; void main(){ o=texelFetch(a,ivec2(gl_FragCoord.xy),0); }`;
// Шуды басу: әр пиксельдің өз шуы (дисперсиясы) бойынша. Таза жер анық қалады, шулы жер ұқсас көршілерімен араласады
const CLEAN = `${GLSL} uniform sampler2D a,v,gA,gN; uniform float s; uniform int st; out vec4 o; const vec3 Y=vec3(.2126,.7152,.0722);
  float var(ivec2 q,vec4 c){ return st>1?c.a:(c.a<4.?pow(dot(c.rgb,Y)+.05,2.)*.5/c.a:texelFetch(v,q,0).x/c.a); }
  void main(){ ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(a,0)-1; vec4 c=texelFetch(a,p,0),n0=texelFetch(gN,p,0); vec3 a0=texelFetch(gA,p,0).rgb; float lc=dot(c.rgb,Y),V=0.,z=0.;
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 q=clamp(p+ivec2(x,y),ivec2(0),m); float g=(x==0?2.:1.)*(y==0?2.:1.); V+=var(q,texelFetch(a,q,0))*g; z+=g; }
    float sg=s*sqrt(V/z)+.004*(lc+.05); vec4 sum=vec4(0); float w=0.;
    for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ ivec2 q=clamp(p+ivec2(x,y)*st,ivec2(0),m); vec4 t=texelFetch(a,q,0),n=texelFetch(gN,q,0); vec3 al=texelFetch(gA,q,0).rgb;
      float g=exp(-float(x*x+y*y)*.3)*pow(max(dot(n.xyz,n0.xyz),0.),32.)*exp(-dot(abs(al-a0),vec3(12.))-abs(n.w-n0.w)*9.-abs(dot(t.rgb,Y)-lc)/sg); sum+=vec4(t.rgb*g,var(q,t)*g*g); w+=g; }
    w=max(w,1e-5); o=vec4(sum.rgb/w,sum.a/(w*w)); }`;
const BLUR = `${GLSL} uniform sampler2D a; uniform vec2 d; uniform float th; out vec4 o; void main(){ vec2 r=vec2(textureSize(a,0)),u=gl_FragCoord.xy*d.x+vec2(0); vec3 c=vec3(0); float w=0.; vec2 z=vec2(d.y>.5?1.:0.,d.y>.5?0.:1.); if(th>0.){ vec2 q=gl_FragCoord.xy*4./r; for(int y=0;y<2;y++) for(int x=0;x<2;x++){ vec3 v=min(texture(a,q+(vec2(x,y)*2.-1.)/r).rgb,vec3(12.)); c+=max(v-th,0.)*.25; } o=vec4(c,1); return; } vec2 q=gl_FragCoord.xy/r; for(int i=-15;i<=15;i++){ float g=exp(-float(i*i)*.02); c+=texture(a,q+z*(float(i)*1.35)/r).rgb*g; w+=g; } o=vec4(c/w,1); }`;
const SHOW = `${GLSL} uniform sampler2D a,bl; uniform float ex; out vec4 o; vec3 neutral(vec3 c){ const float S=.8-.04,D=.15; float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04; c-=f; float p=max(c.r,max(c.g,c.b)); if(p<S) return c; float d=1.-S,n=1.-d*d/(p+d-S); c*=n/p; float g=1.-1./(D*(p-n)+1.); return mix(c,vec3(n),g); }
  void main(){ vec2 r=vec2(textureSize(a,0)); vec2 u=gl_FragCoord.xy/r; vec3 c=texture(a,u).rgb+texture(bl,u).rgb*.3; vec2 q=u-.5; c*=1.-dot(q,q)*.42; c=neutral(c*ex); c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); o=vec4(c+(g-.5)/255.,1); }`;

// Сәулелер дайын болғанша: сол кадрдың қарапайым жарықпен боялған түрі
const PRE = `${GLSL} uniform sampler2D gA,gN,gE,gD,gG; uniform mat4 uInv; uniform vec3 uCam,uKeyC,uSky,uRgb; uniform vec4 uKey; uniform vec2 uRes; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); float z=texelFetch(gD,p,0).x; vec4 w=uInv*vec4(vec3(gl_FragCoord.xy/uRes,z)*2.-1.,1.); vec3 P=w.xyz/w.w; if(z>=1.){ o=vec4(uSky*.4,1); return; } vec4 n=texelFetch(gN,p,0),e=texelFetch(gE,p,0); vec3 a=texelFetch(gA,p,0).rgb,N=normalize(n.xyz),V=normalize(uCam-P),d=uKey.xyz-P; float r=length(d); d/=r; vec3 h=normalize(d+V);
  float g=exp(-max(P.y-1.,0.)*.5)*exp(-max(abs(P.x)-2.,0.)*.8); vec3 c=a*(uSky*(1.6+N.y*.7)+uKeyC*max(dot(N,d),0.)*7.8/(r*r)+uRgb*.1*g*(1.2+N.z*.4)); c+=uKeyC*pow(max(dot(N,h),0.),mix(90.,8.,n.w))*.05*(1.-n.w)*mix(vec3(.3),a,e.w); vec4 q=texelFetch(gG,p,0); if(q.w>0.&&q.w<length(uCam-P)) c=c*.93+uSky*.25*pow(1.-abs(dot(q.xyz,V)),3.); o=vec4(c+min(e.rgb,vec3(12)),1); }`;

export const SETS = {
  neon: { wall: 0x2a2b3a, floor: null, floorAvg: [0.2, 0.135, 0.083], rough: 0.42, key: [0.85, 0.8, 1], keyP: 8, sky: [0.06, 0.056, 0.085], neon: 9, strip: 0, ex: 1.35, pk: 0.35, boost: 4 },
  off: { wall: 0x2a2b3a, floor: null, floorAvg: [0.2, 0.135, 0.083], rough: 0.42, key: [0.8, 0.8, 1], keyP: 3.2, sky: [0.03, 0.03, 0.045], neon: 0.25, strip: 0, ex: 1.3, pk: 0.9, boost: 1, emit: 0.05 }, // жарығы сөнген студия (басты бет үшін)
  day: { wall: 0xb4b2c6, floor: null, floorAvg: [0.2, 0.135, 0.083], rough: 0.42, key: [1, 0.96, 0.9], keyP: 17, sky: [0.34, 0.34, 0.4], neon: 2.2, strip: 0, ex: 1.02, pk: 0.62, boost: 2.3 },
  gloss: { wall: 0x0d0d14, floor: [0.2, 0.19, 0.24], floorAvg: [0.2, 0.19, 0.24], rough: 0.1, key: [0.9, 0.86, 1], keyP: 8, sky: [0.05, 0.045, 0.075], neon: 7, strip: 9, ex: 1.3, pk: 0.3, boost: 3.4 },
};
export class Tracer {
  constructor(canvas) {
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })); r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false; r.setPixelRatio(1);
    this.scene = new T.Scene(); this.glass = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 1, 60); this.fl = !LITE && r.extensions.has('EXT_color_buffer_float') ? T.FloatType : T.HalfFloatType;
    const q = (f, u) => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_Q, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false })); m.frustumCulled = false; const s = new T.Scene(); s.add(m); s.u = m.material.uniforms; return s; };
    const n = null; this.P = q(TRACE, { gA: n, gN: n, gE: n, gD: n, gG: n, tN: n, tT: n, tL: n, uInv: new T.Matrix4(), uCam: new T.Vector3(), uWall: new T.Color(), uFloor: new T.Color(), uKeyC: new T.Color(), uSky: new T.Color(), uStrip: [new T.Vector3(), new T.Vector3()], uKey: new T.Vector4(-5.2, 8.6, 7.4, 0.5), uFrame: 0, uPower: 1, uBoost: 3, uGlow: 1, uNeon: 1, uFloorR: 0.4, uFloorM: 0, uRes: new T.Vector2(), uBounce: LITE ? 2 : 3, uCand: 10, uCand1: 4, uRR: 0, uRgb: new T.Color(), uMode: 0, hA: n, hB: n, uTau: 0 });
    this.A = q(ADD, { a: n, v: n, b: n, k: 1 }); this.Q = q(COPY, { a: n }); this.E = q(PRE, { gA: n, gN: n, gE: n, gD: n, gG: n, uInv: null, uCam: null, uKeyC: null, uSky: null, uRgb: null, uKey: null, uRes: null }); for (const k of ['gA', 'gN', 'gE', 'gD', 'gG', 'uInv', 'uCam', 'uKeyC', 'uSky', 'uRgb', 'uKey', 'uRes']) this.E.u[k] = this.P.u[k]; this.E.children[0].material.uniforms = this.E.u; this.C = q(CLEAN, { a: n, v: n, gA: n, gN: n, s: 0, st: 1 }); this.B = q(BLUR, { a: n, d: new T.Vector2(), th: 0 }); this.S = q(SHOW, { a: n, bl: n, ex: 1 }); this.sets = {}; this.n = 0; this.tau = LITE ? 0.05 : 0.03; this.view = { x: 0, y: 2, z: 0, yaw: 0, pitch: 0.1, dist: 15 }; this.lens = 0; this.set = 'neon'; this.rgb = { mode: 0, color: [1, 0, 1] };
  }
  mesh(g, m, mat, s = this.scene) { const o = new T.Mesh(g, mat); o.matrixAutoUpdate = false; o.matrix.fromArray(m); o.matrixWorldNeedsUpdate = true; o.frustumCulled = false; s.add(o); return o; }
  // Фон: еден, қабырға, үстел жиегі, екі жарық жолағы
  room(wood) {
    const E = (this.emit = { value: 2.4 }), rgb = { uRgb: (this.cRgb = { value: new T.Color() }), uMode: (this.cMode = { value: 0 }), uEmit: E }; this.M = { o: gmat({ COL: 1 }), net: gmat({ COL: 1, UV: 1, NET: 1 }), rgb: gmat({ HUE: 1 }, rgb), bl: gmat({ HUE: 1, INST: 1 }, rgb), bd: gmat({ COL: 1, INST: 1 }), glass: gmat({ GLASS: 1 }), sign: gmat({ FLAT: 1 }, { uRgb: { value: new T.Color(1, 0.9, 1) }, uEmit: (this.neon = { value: 1 }), uRough: { value: 1 }, uBase: { value: new T.Color(0) } }) };
    const t = new T.CanvasTexture(wood); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const id = new T.Matrix4().elements; this.fU = { uMap: { value: t }, uMode: { value: 1 }, uBase: { value: new T.Color() }, uRough: { value: 0.4 } }; this.mesh(new T.PlaneGeometry(56, 6.8).rotateX(-Math.PI / 2), id, gmat({ UV: 1, WOOD: 1 }, this.fU));
    this.wU = { uBase: { value: new T.Color() }, uRough: { value: 0.95 }, uEmit: { value: 0 }, uRgb: { value: new T.Color() } }; this.mesh(new T.PlaneGeometry(70, 34), id, gmat({ FLAT: 1 }, this.wU)).matrix.makeTranslation(0, 9, WZ); this.mesh(new T.BoxGeometry(56, 0.42, 0.06), id, gmat({ FLAT: 1 }, (this.eU = { uBase: { value: new T.Color(0x3a2a1d) }, uRough: { value: 0.6 }, uEmit: { value: 0 }, uRgb: { value: new T.Color() } }))).matrix.makeTranslation(0, -0.21, 3.4);
    this.strips = [-3.7, 3.7].map((x) => { const U = { uBase: { value: new T.Color(0) }, uRough: { value: 1 }, uEmit: { value: 1 }, uRgb: { value: new T.Color() } }, m = this.mesh(new T.PlaneGeometry(0.22, 6.4), id, gmat({ FLAT: 1 }, U)); m.matrix.makeTranslation(x, 3.6, WZ + 0.012); m.U = U; return m; }); this.look();
  }
  clear() { for (const s of [this.scene, this.glass]) for (const o of [...s.children]) if (o.userData.part) { o.removeFromParent(); o.geometry.dispose(); } }
  // Бір бөлшек сахнаға қосылады
  put(o) {
    const M = this.M, had = new Set([...this.scene.children, ...this.glass.children]);
    for (const p of o.packs) {
      for (const k of ['o', 'net', 'rgb']) if (p[k]) this.mesh(geoOf(p[k]), o.m, o.cat === 'sign' ? M.sign : M[k]); if (p.glass) this.mesh(geoOf(p.glass), o.m, M.glass, this.glass);
      if (p.dec) { const q = p.dec.map, t = q.data ? new T.DataTexture(q.data, q.width, q.height) : new T.Texture(q); t.flipY = false; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; this.mesh(geoOf(p.dec), o.m, gmat({ UV: 1, DEC: 1 }, { uMap: { value: t } }, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); }
      for (const b of p.blades) { const g = geoOf(b.g), n = b.g.p.length / 3, c = b.m.length / 16; if (!b.lit) { const a = new Uint8Array(n * 4), r = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { a.set([...b.c, 255], i * 4); r.set([b.r * 255, 20], i * 4); } g.setAttribute('aCol', new T.BufferAttribute(a, 4, true)); g.setAttribute('aRM', new T.BufferAttribute(r, 4, true)); } const q = new T.InstancedMesh(g, b.lit ? M.bl : M.bd, c); q.instanceMatrix.array.set(b.m); q.matrixAutoUpdate = false; q.matrix.fromArray(o.m); q.frustumCulled = false; this.scene.add(q); }
    }
    for (const s of [this.scene, this.glass]) for (const c of s.children) if (!had.has(c)) c.userData.part = true;
  }
  // Сәуле ағашы мен жарық кестесі
  tree(d) { const tex = (a, w, h) => { const t = new T.DataTexture(a, w, h, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t; }, u = this.P.u; u.tN.value = tex(d.nodes.a, 1024, d.nodes.h); u.tT.value = tex(d.tris.a, 1024, d.tris.h); u.tL.value = tex(d.lights, 2048, 1); u.uPower.value = d.power || 1; this.count = d.count; }
  look() { // фон мен жарық қалпы
    const s = SETS[this.set], u = this.P.u, c = this.rgb.color; u.uWall.value.set(s.wall); u.uFloor.value.setRGB(...s.floorAvg); u.uFloorR.value = s.rough; u.uFloorM.value = s.floor ? 1 : 0; u.uKeyC.value.setRGB(...s.key).multiplyScalar(s.keyP); u.uKey.value.w = s.pk; u.uSky.value.setRGB(...s.sky); this.emit.value = s.emit ?? 2.4; u.uGlow.value = this.emit.value; u.uBoost.value = s.boost; this.neon.value = u.uNeon.value = s.neon * 0.27; this.S.u.ex.value = s.ex * (this.gain || 1);
    this.wU.uBase.value.set(s.wall); this.fU.uMode.value = s.floor ? 0 : 1; if (s.floor) this.fU.uBase.value.setRGB(...s.floor); this.fU.uRough.value = s.rough; this.eU.uBase.value.set(s.floor ? 0x050508 : 0x3a2a1d); this.cRgb.value.setRGB(...c); this.cMode.value = u.uMode.value = this.rgb.mode; u.uRgb.value.setRGB(...c);
    [[0.34, 0.05, 1], this.rgb.mode ? [0.05, 0.6, 1] : c].forEach((k, i) => { u.uStrip.value[i].set(...k).multiplyScalar(s.strip); this.strips[i].U.uRgb.value.setRGB(...k.map((v) => v * s.strip)); this.strips[i].visible = s.strip > 0; }); this.reset();
  }
  buffers(w, h) {
    const k = w + 'x' + h; if (this.sets[k]) return this.sets[k]; const F = T.HalfFloatType, o = (type, x = {}) => ({ type, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, ...x }), dt = new T.DepthTexture(w, h, T.UnsignedIntType), L = { minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    return (this.sets[k] = { w, h, g: new T.WebGLRenderTarget(w, h, o(F, { count: 3, depthBuffer: true, depthTexture: dt })), gl: new T.WebGLRenderTarget(w, h, o(F, { depthBuffer: true })), cur: new T.WebGLRenderTarget(w, h, o(F)), acc: [0, 1].map(() => { const t = new T.WebGLRenderTarget(w, h, o(this.fl, { count: 2 })); t.textures[1].format = RG; t.textures[1].type = F; return t; }), cl: [0, 1].map(() => new T.WebGLRenderTarget(w, h, o(F, L))), bl: [0, 1].map(() => new T.WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), o(F, L))) });
  }
  // Екі буфер жинағы: толық сурет пен қозғалыс кезіндегі кішісі. Керексізі бірден босатылады
  size(w, h, small) { const a = Math.round(w * small), b = Math.round(h * small), keep = [w + 'x' + h, a + 'x' + b]; for (const [k, s] of Object.entries(this.sets)) if (!keep.includes(k)) { s.g.depthTexture.dispose(); [s.g, s.gl, s.cur, ...s.acc, ...s.cl, ...s.bl].forEach((x) => x.dispose()); delete this.sets[k]; } this.full = this.buffers(w, h); this.small = this.buffers(a, b); this.cam.aspect = w / h; this.reset(); }
  reset() { this.n = 0; this.row = 0; this.begun = false; }
  draw(s, t) { this.r.setRenderTarget(t); this.r.render(s, this.cam); }
  // Бір үлгінің басы: камера сәл ығысады (жиек тегістеледі, артқы фон бұлдырайды)
  begin(S) {
    const v = this.view, c = this.cam, i = this.n + 1, h = (b) => { let f = 1, r = 0, k = i; while (k) { f /= b; r += f * (k % b); k = Math.floor(k / b); } return r; }, a = h(5) * 6.283, l = Math.sqrt(h(7)) * this.lens; const tx = v.x, ty = v.y, tz = v.z, P = new T.Vector3(tx + Math.sin(v.yaw) * Math.cos(v.pitch) * v.dist, Math.max(0.2, ty + Math.sin(v.pitch) * v.dist), tz + Math.cos(v.yaw) * Math.cos(v.pitch) * v.dist);
    c.position.copy(P); c.lookAt(tx, ty, tz); c.updateMatrixWorld(); if (l > 0) { const X = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 0), Y = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 1), f = v.focus || v.dist, sh = [Math.cos(a) * l, Math.sin(a) * l]; c.position.addScaledVector(X, sh[0]).addScaledVector(Y, sh[1]); c.updateMatrixWorld(); this.skew = [sh[0] / f, sh[1] / f]; } else this.skew = [0, 0];
    const half = Math.tan((c.fov * Math.PI) / 360); c.clearViewOffset(); c.setViewOffset(S.w, S.h, h(2) - 0.5 - (this.skew[0] / (half * c.aspect)) * S.w * 0.5, h(3) - 0.5 + (this.skew[1] / half) * S.h * 0.5, S.w, S.h); c.updateProjectionMatrix(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    G.uCam.value.copy(c.position); G.uFrame.value = i; G.uSpin.value = (h(11) - 0.5) * 0.5; const r = this.r; r.setRenderTarget(S.g); r.setClearColor(0, 0); r.clear(); r.render(this.scene, c); r.setRenderTarget(S.gl); r.clear(); r.render(this.glass, c);
    const u = this.P.u; [u.gA.value, u.gN.value, u.gE.value] = S.g.textures; u.gD.value = S.g.depthTexture; u.gG.value = S.gl.texture; u.uInv.value.multiplyMatrices(c.matrixWorld, c.projectionMatrixInverse); u.uCam.value.copy(c.position); u.uFrame.value = i; u.uRes.value.set(S.w, S.h); u.uTau.value = this.n >= 8 ? this.tau : 0; [u.hA.value, u.hB.value] = S.acc[0].textures; this.begun = true; this.row = 0;
  }
  // rows жолдық жолақты есептейді; үлгі біткенде true қайтарады
  step(S, rows) {
    if (!this.begun) this.begin(S); const y = this.row, k = Math.min(rows, S.h - y); S.cur.scissorTest = true; S.cur.scissor.set(0, y, S.w, k); S.cur.viewport.set(0, 0, S.w, S.h); this.draw(this.P, S.cur); this.row += k; if (this.row < S.h) return false;
    const [a, b] = S.acc, A = this.A.u; [A.a.value, A.v.value] = a.textures; A.b.value = S.cur.texture; A.k.value = this.n; this.draw(this.A, b); S.acc.reverse(); this.n++; this.begun = false; return true;
  }
  show(S, noise) {
    let src = S.acc[0].textures[0]; if (noise > 0) { const u = this.C.u; [u.gA.value, u.gN.value] = S.g.textures; u.v.value = S.acc[0].textures[1]; u.s.value = noise; for (const [i, st] of (this.n < 100 ? [1, 2, 4, 8] : [1, 2, 4]).entries()) { u.a.value = src; u.st.value = st; this.draw(this.C, S.cl[i & 1]); src = S.cl[i & 1].texture; } } else { this.Q.u.a.value = src; this.draw(this.Q, S.cl[0]); src = S.cl[0].texture; }
    this.out(S, src);
  }
  preview(S) { this.n = 0; this.begin(S); this.draw(this.E, S.cl[0]); this.out(S, S.cl[0].texture); this.reset(); }
  out(S, src) {
    const B = this.B.u; B.a.value = src; B.th.value = 0.9; B.d.value.set(1, 0); this.draw(this.B, S.bl[0]); B.th.value = 0; B.a.value = S.bl[0].texture; B.d.value.set(1, 1); this.draw(this.B, S.bl[1]); B.a.value = S.bl[1].texture; B.d.value.set(1, 0); this.draw(this.B, S.bl[0]); this.S.u.bl.value = S.bl[0].texture; this.S.u.a.value = src;
    this.r.setRenderTarget(null); if (this.canvasW !== S.w || this.canvasH !== S.h) { this.r.setSize(S.w, S.h, false); this.canvasW = S.w; this.canvasH = S.h; } this.r.render(this.S, this.cam);
  }
  // GPU-дің бар жұмысты бітіргенін күту: уақыт өлшеуге керек
  sync() { const g = this.r.getContext(); this.r.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, (this.px ||= new Uint8Array(4))); }
  // Алдымен жеңіл шейдерлер, артынша сәуле шейдері: екеуі де фонда жиналады
  light() { return Promise.all([this.E, this.B, this.S, this.scene, this.glass].map((s) => this.r.compileAsync(s, this.cam))); }
  heavy() { return Promise.all([this.P, this.A, this.Q, this.C].map((s) => this.r.compileAsync(s, this.cam))); }
}
