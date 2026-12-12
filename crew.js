(()=>{
/* ---- EDIT HERE: one object per crew member. Add photo:'img/name.jpg' to use a real photo. ---- */
const CREW=[
 {name:'Name Surname',role:'Conference chair',bio:'Sets the course for the whole conference and speaks for the crew.'},
 {name:'Name Surname',role:'Vice chair',bio:'Keeps every team on schedule and steps in wherever the crew needs a hand.'},
 {name:'Name Surname',role:'Head of workshops',bio:'Plans the prep workshops and finds the instructors.'},
 {name:'Name Surname',role:'Head of events',bio:'Runs the six events inside the conference.'},
 {name:'Name Surname',role:'Head of sponsors',bio:'Talks to companies and keeps partners on board.'},
 {name:'Name Surname',role:'Head of media',bio:'Designs, posts and films everything the crew does.'},
 {name:'Name Surname',role:'Head of logistics',bio:'Halls, schedules and the registration desk.'},
 {name:'Name Surname',role:'Head of volunteers',bio:'Recruits and trains the students who make the days run.'}
];

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=t=>t*t*(3-2*t);
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(c,r)=>(B[(r&3)*4+(c&3)]+.5)/16;
const rgb=(r,g,b)=>(255<<24)|(b<<16)|(g<<8)|r,BONE=rgb(233,216,172),BLOOD=rgb(194,69,44),NIGHT=rgb(18,33,35);
const main=document.getElementById('crew'),intro=document.querySelector('.intro'),end=document.getElementById('end');
const cv=document.getElementById('chain'),ctx=cv.getContext('2d');
let W,H,img,buf,raf=0;

/* ---- pointer: dots scatter around it, then spring home (same physics as the home page) ---- */
const m={x:-1e4,y:-1e4,vx:0,vy:0};
function point(x,y){if(m.x>-1e3){m.vx=clamp(x-m.x,-60,60);m.vy=clamp(y-m.y,-60,60)}m.x=x;m.y=y;req()}
addEventListener('pointermove',e=>point(e.clientX,e.clientY),{passive:true});
addEventListener('pointerdown',e=>point(e.clientX,e.clientY),{passive:true});
addEventListener('touchmove',e=>point(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
const leave=()=>{m.x=m.y=-1e4;req()};
addEventListener('touchend',leave);document.addEventListener('mouseleave',leave);
let n=0;
function mk(){const a=Math.sin(++n*12.9898)*43758.5453,r=a-Math.floor(a),t=r*6283;return{r,nx:Math.cos(t),ny:Math.sin(t),ox:0,oy:0,vx:0,vy:0}}
function push(q,x,y,px,py,R,spd){
 const dx=x+q.ox-px,dy=y+q.oy-py,d2=dx*dx+dy*dy;
 if(d2<R*R){const d=Math.sqrt(d2)||1,f=1-d/R,p=f*(1.1+spd*2.2);
  q.vx+=dx/d*p*q.r+q.nx*f*2.6+m.vx*f*.09*q.r;q.vy+=dy/d*p*q.r+q.ny*f*2.6+m.vy*f*.09*q.r}
 q.vx=(q.vx-q.ox*.035)*.84;q.vy=(q.vy-q.oy*.035)*.84;q.ox+=q.vx;q.oy+=q.vy;
 return Math.abs(q.ox)+Math.abs(q.oy)+Math.abs(q.vx)+Math.abs(q.vy);
}
const speed=()=>Math.min(1,Math.hypot(m.vx,m.vy)/30);

/* ---- crew cards: every portrait is a cloud of dots ---- */
function portrait(i){
 const w=292,h=150,hy=62+(i%3)*3,rx=32+(i%4)*2,out=[];
 for(let y=0,r=0;y<h;y+=4,r++)for(let x=0,q=0;x<w;x+=4,q++){
  const a=(x-w/2)/rx,b=(y-hy)/42,s=(x-w/2)/82,t=(y-h-4)/62,hd=a*a+b*b,bd=s*s+t*t;
  if(hd>1&&bd>1)continue;
  if(1-Math.sqrt(hd<=1?hd:bd)*.7+(w/2-x)*.0016<=bay(q,r))continue;
  out.push({x,y,s:4,col:hd<=1&&y<hy-14+Math.sin(x/9)*2?BLOOD:BONE});
 }
 return out;
}
/* a real photo becomes dots too, keeping its own colours */
function fromPhoto(src,done,fail){
 const im=new Image();
 im.onload=()=>{try{
  const t=document.createElement('canvas');t.width=292;t.height=150;const g=t.getContext('2d');
  const k=Math.max(292/im.width,150/im.height),w=im.width*k,h=im.height*k;
  g.drawImage(im,(292-w)/2,(150-h)*.3,w,h);
  const d=g.getImageData(0,0,292,150).data,out=[];
  for(let y=0,r=0;y<150;y+=3,r++)for(let x=0,q=0;x<292;x+=3,q++){
   const i=((y+1)*292+x+1)*4,R=d[i],G=d[i+1],Bl=d[i+2];
   if(clamp((.3*R+.59*G+.11*Bl)/255*1.6,0,1)>bay(q,r))out.push({x,y,s:3,col:rgb(R,G,Bl)});
  }
  done(out);
 }catch(e){fail()}};
 im.onerror=fail;im.src=src;
}
const cards=[];
CREW.forEach((p,i)=>{
 const a=document.createElement('article');a.className='card '+(i%2?'r':'l');
 a.innerHTML='<div class="sheet"><h2></h2><p class="role"></p><p class="bio"></p></div>';
 const sh=a.firstChild,pic=Object.assign(document.createElement('canvas'),{width:292,height:150,className:'pt'});
 pic.setAttribute('role','img');pic.setAttribute('aria-label','Portrait of '+p.name);
 const g=pic.getContext('2d'),im=g.createImageData(292,150),c={cv:pic,g,im,buf:new Uint32Array(im.data.buffer),dots:[],t0:0,en:0,drawn:false,dead:false};
 const set=d=>{c.dots=d.map(o=>Object.assign(o,mk()));req()};
 /* if a photo can't be read as dots (e.g. page opened straight from disk), show it as a normal picture */
 if(p.photo)fromPhoto(p.photo,set,()=>{c.dead=true;pic.replaceWith(Object.assign(new Image(),{src:p.photo,alt:p.name,className:'pt'}))});
 else set(portrait(i));
 sh.prepend(pic);
 sh.querySelector('h2').textContent=p.name;sh.querySelector('.role').textContent=p.role;sh.querySelector('.bio').textContent=p.bio;
 main.appendChild(a);cards.push(c);
});
function card(c,now){
 if(c.dead||!c.dots.length)return false;
 const r=c.cv.getBoundingClientRect();
 if(r.bottom<0||r.top>H)return false;
 if(!c.t0){if(r.top>H*.92)return false;c.t0=now}
 const it=reduce?1:clamp((now-c.t0)/1100,0,1),sc=292/(r.width-8);
 const near=!reduce&&m.x>r.left-40&&m.x<r.right+40&&m.y>r.top-40&&m.y<r.bottom+40;
 if(it>=1&&!near&&c.en<.15&&c.drawn)return false;
 const px=(m.x-r.left-4)*sc,py=(m.y-r.top-4)*sc,spd=speed();let en=0;
 c.buf.fill(NIGHT);
 for(const q of c.dots){
  let x=q.x,y=q.y;
  if(it<1){const e=smooth(clamp((it-q.r*.45)/.55,0,1)),far=(1-e)*(60+q.r*160);x+=q.nx*far;y+=q.ny*far}
  if(!reduce&&(near||c.en>=.15))en=Math.max(en,push(q,x,y,px,py,46,spd));
  const X=Math.floor(x+q.ox+.5),Y=Math.floor(y+q.oy+.5),s=q.s;
  if(X<0||Y<0||X>292-s||Y>150-s)continue;
  for(let a=0;a<s;a++){const o=(Y+a)*292+X;for(let b=0;b<s;b++)c.buf[o+b]=q.col}
 }
 c.g.putImageData(c.im,0,0);c.en=en;c.drawn=true;
 return it<1||en>.15||near;
}

/* ---- chain: the home page's dotted links, hanging down the page and reacting to the pointer ---- */
let pitch,cs,cx,span,CH=[],t0=0,lastSy=-1,ax,aH,ANC=[],SEA,TW;
function tpl(face){
 const hw=face?.9:.3,L=1.42,w=Math.ceil(hw*pitch/cs),h=Math.ceil(L*pitch/cs),out=[];
 for(let r=0;r<h;r++)for(let q=0;q<w;q++){
  const u=(r+.5)/h*L-L/2,v=(q+.5)/w*hw-hw/2,d=Math.hypot(Math.max(Math.abs(u)-(L-hw)/2,0),v);
  const k=face?(d-(hw/2-.105))/.105:d/(hw/2)*.98;
  if(Math.abs(k)>1)continue;
  const nz=Math.sqrt(1-k*k),lit=clamp(1-Math.abs(k+(v<0?.35:-.35)*(face&&Math.abs(v)<.2?-1:1))*1.1,0,1);
  if(clamp(1.05-lit*.8*nz,.2,1)>bay(q,r))out.push({du:(r-h/2)*cs,dv:(q-w/2)*cs});
 }
 return out;
}
/* ---- footer: the home page's anchor and night sea ---- */
const B8=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
const bay8=(c,r)=>(B8[(r&7)*8+(c&7)]+.5)/64;
const seg=(x,y,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,h=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(x-ax-dx*h,y-ay-dy*h)};
/* the anchor in its own space: ring at 0,0 and one unit tall */
function anchorDots(cell){
 const out=[];
 for(let r=0,v=-.1;v<=1.06;v+=cell,r++)for(let c=0,u=-.56;u<=.56;u+=cell,c++){
  const au=Math.abs(u);
  let d=Math.abs(Math.hypot(u,v)-.07)-.027;                                   /* ring */
  d=Math.min(d,seg(u,v,0,.08,0,.92)-.042);                                    /* shank */
  d=Math.min(d,seg(au,v,0,.21,.27,.21)-.028,Math.hypot(au-.29,v-.21)-.047);   /* stock */
  const ang=Math.atan2(v-.55,au),R=Math.hypot(u,v-.55);
  if(ang>.42)d=Math.min(d,Math.abs(R-.4)-(.028+.03*clamp(ang-.42,0,1)));      /* arms */
  const tx=.4*Math.cos(.42),ty=.55+.4*Math.sin(.42);                          /* flukes */
  const a=[tx+.1,ty-.17],b=[tx-.11,ty+.02],e=[tx+.09,ty+.08];
  const side=(p,q)=>((q[0]-p[0])*(v-p[1])-(q[1]-p[1])*(au-p[0]))/Math.hypot(q[0]-p[0],q[1]-p[1]);
  const s1=side(a,b),s2=side(b,e),s3=side(e,a);
  if((s1<0&&s2<0&&s3<0)||(s1>0&&s2>0&&s3>0))d=Math.min(d,-Math.min(Math.abs(s1),Math.abs(s2),Math.abs(s3)));
  if(d>0)continue;
  if(clamp(.68-d*14+(u>0?.14:-.14),.3,1)>bay8(c,r))out.push({u,v});
 }
 return out;
}
/* night sea: soft blotches, scale pattern, vignette, grain (same recipe as the home page) */
function sea(){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
 let k=7;const rnd=()=>(k=(k*16807)%2147483647)/2147483647;
 g.fillStyle='#122123';g.fillRect(0,0,W,H);
 for(let i=0;i<70;i++){const x=rnd()*W,y=rnd()*H,r=30+rnd()*220,q=g.createRadialGradient(x,y,0,x,y,r),tone=rnd()<.5?'40,74,72':'4,10,12';
  q.addColorStop(0,`rgba(${tone},.16)`);q.addColorStop(1,`rgba(${tone},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
 g.lineWidth=1;g.strokeStyle='rgba(233,216,172,.09)';
 for(let y=H*.62,row=0;y<H+20;y+=22,row++)for(let x=(row%2)*30-30;x<W+30;x+=60){g.beginPath();g.arc(x,y,22,Math.PI*1.15,Math.PI*1.85);g.stroke()}
 const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.6);
 v.addColorStop(0,'rgba(20,8,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=v;g.fillRect(0,0,W,H);
 const d=g.getImageData(0,0,W,H);
 for(let i=0;i<d.data.length;i+=4){const n=(rnd()-.5)*10;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}
 return new Uint32Array(d.data.buffer);
}
function build(){
 W=cv.width=cv.clientWidth;H=cv.height=cv.clientHeight;img=ctx.createImageData(W,H);buf=new Uint32Array(img.data.buffer);
 pitch=W<700?64:88;cs=Math.max(3,Math.round(pitch*.034));cx=W<700?26:Math.round(W/2);
 const L=2*Math.ceil((H+4*pitch)/(2*pitch)),f=tpl(true),e=tpl(false);span=L*pitch;CH=[];
 for(let j=0;j<L;j++)for(const d of j&1?e:f)CH.push(Object.assign({j,du:d.du,dv:d.dv},mk()));
 ax=Math.round(W/2);aH=W>900?Math.min(H*.5,460):Math.min(H*.36,W*.62);
 ANC=anchorDots(cs/aH).map(d=>Object.assign(d,mk()));
 SEA=sea();TW=new Int32Array(W);
 end.style.height=(H-(W>900?H*.2:H*.12))+'px';
 t0=0;req();
}
function chain(now){
 if(!t0)t0=now;
 buf.fill(0);
 const sy=scrollY,top=Math.max(intro.getBoundingClientRect().bottom-20,0);
 /* the footer is deep water with a wavy surface; the chain ends in the anchor's ring, just under it */
 const fy=end.getBoundingClientRect().top,ringY=fy+(W>900?H*.11:H*.07),lastC=ringY-pitch*.6;
 /* phase the links so the last one is edge-on and hooks into the ring */
 const off=(((lastC+sy-pitch)%(2*pitch))+2*pitch)%(2*pitch);
 if(fy<H){
  let lo=H;
  for(let x=0;x<W;x++){const t=Math.round((fy+Math.sin(x/26)*7)/3)*3;TW[x]=t;if(t<lo)lo=t}
  for(let y=Math.max(0,lo);y<H;y++){const o=y*W;for(let x=0;x<W;x++){const t=TW[x];if(y>=t)buf[o+x]=y<t+6?BONE:SEA[o+x]}}
 }
 const it=reduce?1:clamp((now-t0)/1500,0,1),R=Math.min(170,Math.min(W,H)*.22),spd=speed();let en=0;
 for(const q of CH){
  const yc=(((q.j*pitch+off-sy)%span)+span)%span-2*pitch;
  let y=yc+q.du,x=cx+q.dv;
  if(yc>lastC+pitch*.5||y<top||y>H-cs){q.ox=q.oy=q.vx=q.vy=0;continue}
  /* on phones the chain hangs at the left edge, so it eases over to the anchor in the middle */
  if(!reduce)x+=Math.sin((q.j*pitch+q.du)*.006+now*.0016)*5*clamp((ringY-pitch-y)/(2*pitch),0,1);
  if(ax!==cx)x+=(ax-cx)*smooth(clamp((y-(ringY-7*pitch))/(6*pitch),0,1));
  if(it<1){const e=smooth(clamp((it-q.r*.45)/.55,0,1)),far=(1-e)*(160+q.r*420);x+=q.nx*far;y+=q.ny*far}
  if(!reduce)en=Math.max(en,push(q,x,y,m.x,m.y,R,spd));
  const px=Math.floor(x+q.ox+.5),py=Math.floor(y+q.oy+.5);
  if(px<0||py<0||px>W-cs||py>H-cs)continue;
  for(let a=0;a<cs;a++){const o=(py+a)*W+px;for(let b=0;b<cs;b++)buf[o+b]=BONE}
 }
 /* the anchor assembles out of loose dots as the footer comes into view, then sways gently */
 const made=reduce?(ringY<H?1:0):clamp((H-ringY)/(H*.5),0,1);
 if(made>0){
  const sw=reduce?0:Math.sin(now*.0011)*.04,ca=Math.cos(sw),sa=Math.sin(sw);
  for(const q of ANC){
   const k=smooth(clamp((made-q.r*.4)/.6,0,1));if(k<=0)continue;
   const far=(1-k)*(140+q.r*420),u=q.u*aH,v=q.v*aH;
   const x=ax+u*ca-v*sa+q.nx*far,y=ringY+u*sa+v*ca+q.ny*far;
   if(!reduce)en=Math.max(en,push(q,x,y,m.x,m.y,R,spd));
   const px=Math.floor(x+q.ox+.5),py=Math.floor(y+q.oy+.5);
   if(px<0||py<0||px>W-cs||py>H-cs)continue;
   for(let a=0;a<cs;a++){const o=(py+a)*W+px;for(let b=0;b<cs;b++)buf[o+b]=BONE}
  }
 }
 ctx.putImageData(img,0,0);
 return it<1||en>.15||sy!==lastSy||!reduce;
}

/* ---- one loop: runs only while something is moving ---- */
function tick(now){
 raf=0;let busy=chain(now);
 for(const c of cards)busy=card(c,now)||busy;
 lastSy=scrollY;m.vx*=.85;m.vy*=.85;
 if(busy)raf=requestAnimationFrame(tick);
}
function req(){if(!raf)raf=requestAnimationFrame(tick)}
addEventListener('scroll',req,{passive:true});
addEventListener('resize',()=>{clearTimeout(build.t);build.t=setTimeout(build,150)});
addEventListener('load',req);
if(document.fonts)document.fonts.ready.then(req);
build();

/* ---- footer: back to the top ---- */
document.getElementById('deck').onclick=()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'});

/* ---- navbar menu (phones) ---- */
const nav=document.querySelector('nav'),bg=document.querySelector('.burger');
bg.onclick=()=>bg.setAttribute('aria-expanded',nav.classList.toggle('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');bg.setAttribute('aria-expanded',false)}});
})();