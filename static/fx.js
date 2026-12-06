(()=>{const root=document.documentElement,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const gv=n=>getComputedStyle(root).getPropertyValue(n).trim();let K={};const cols=()=>K={r1:gv('--r1'),r2:gv('--r2'),r3:gv('--r3')};cols();
/* theme toggle */
const tb=document.createElement('button');tb.className='ghost theme';tb.setAttribute('aria-label','Toggle light/dark theme');
const paint=()=>tb.textContent=root.dataset.theme==='light'?'🌙':'☀️';paint();
tb.onclick=()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('theme',root.dataset.theme)}catch(e){}cols();paint()};
($('header nav')||$('header')).append(tb);
/* greeting */
$$('[data-greet]').forEach(e=>{const h=new Date().getHours();e.textContent=h<5?'Burning the midnight oil':h<12?'Good morning':h<17?'Good afternoon':h<21?'Good evening':'Good night'});
/* particle network */
const cv=$('#bg');if(cv&&!RM){const x=cv.getContext('2d');let W,H,P=[];const m={x:-999,y:-999};
 const size=()=>{const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
  P=Array.from({length:Math.min(90,Math.round(W*H/15000))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.45,vy:(Math.random()-.5)*.45,r:Math.random()*1.7+.6}))};
 size();addEventListener('resize',size);addEventListener('pointermove',e=>{m.x=e.clientX;m.y=e.clientY});
 (function f(){requestAnimationFrame(f);if(document.hidden)return;const L=root.dataset.theme==='light',a=L?.35:.8;x.clearRect(0,0,W,H);
  for(const p of P){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
   const dx=m.x-p.x,dy=m.y-p.y,d=Math.hypot(dx,dy);if(d<170){p.x-=dx*.012;p.y-=dy*.012}
   x.fillStyle=`rgba(${K.r1},${a})`;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(d<125){x.strokeStyle=`rgba(${K.r1},${(1-d/125)*(L?.22:.4)})`;x.lineWidth=.8;x.beginPath();x.moveTo(P[i].x,P[i].y);x.lineTo(P[j].x,P[j].y);x.stroke()}}
  for(const p of P){const d=Math.hypot(m.x-p.x,m.y-p.y);if(d<150){x.strokeStyle=`rgba(${K.r2},${1-d/150})`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(m.x,m.y);x.stroke()}}})()}
/* cursor glow, spotlight, tilt */
const g=$('#glow');let gx=innerWidth/2,gy=innerHeight/2,tx=gx,ty=gy;
if(g&&!RM){addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY});(function f(){gx+=(tx-gx)*.12;gy+=(ty-gy)*.12;g.style.transform=`translate(${gx}px,${gy}px)`;requestAnimationFrame(f)})()}
$$('.hero,a>.card,#qr').forEach(e=>e.dataset.tilt=1);
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card,.hero');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}
 if(RM)return;$$('[data-tilt]').forEach(t=>{const r=t.getBoundingClientRect();if(t.id==='qr')return;if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom){const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;t.style.transform=`perspective(900px) rotateY(${px*7}deg) rotateX(${-py*7}deg) translateY(-3px)`}else t.style.transform=''})});
/* ripple */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,.btn');if(!b)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');d.className='rip';d.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.append(d);setTimeout(()=>d.remove(),650)});
/* percentage rings */
$$('.pct').forEach(p=>{const v=parseFloat(p.textContent)||0;requestAnimationFrame(()=>setTimeout(()=>p.style.setProperty('--v',Math.min(100,v)),120))});
/* animated QR art */
$$('[data-qrart]').forEach(a=>{const N=13,fin=(r,c)=>[[0,0],[0,N-7],[N-7,0]].some(([y,x])=>r>=y&&r<y+7&&c>=x&&c<x+7&&(r===y||r===y+6||c===x||c===x+6||(r>=y+2&&r<=y+4&&c>=x+2&&c<=x+4)));
 for(let i=0;i<N*N;i++){const e=document.createElement('i'),r=Math.floor(i/N),c=i%N;if(fin(r,c))e.className='on';a.append(e)}
 const cells=[...a.children].filter(e=>!e.classList.contains('on')||false),dyn=$$('i',a).filter((e,i)=>{const r=Math.floor(i/N),c=i%N;return !fin(r,c)});
 const flip=()=>dyn.forEach(e=>{const on=Math.random()<.45;e.classList.toggle('on',on);e.classList.toggle('c',on&&Math.random()<.25)});flip();setInterval(flip,500)});
/* confetti */
const fx=document.createElement('canvas');fx.id='fx';document.body.append(fx);const fc=fx.getContext('2d');let bits=[],run=false;
const fit=()=>{fx.width=innerWidth;fx.height=innerHeight};fit();addEventListener('resize',fit);
function burst(x,y,n=90){if(RM)return;const C=[K.r1,K.r2,K.r3,K.r2,K.r1].map(c=>'rgb('+c+')');for(let i=0;i<n;i++){const a=Math.random()*6.28,s=Math.random()*9+3;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-6,w:Math.random()*8+4,h:Math.random()*5+3,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:C[i%5],l:1})}
 if(!run){run=true;(function f(){fc.clearRect(0,0,fx.width,fx.height);bits=bits.filter(b=>b.l>0);for(const b of bits){b.vy+=.28;b.vx*=.99;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr;b.l-=.011;fc.save();fc.globalAlpha=Math.max(b.l,0);fc.translate(b.x,b.y);fc.rotate(b.r);fc.fillStyle=b.c;fc.fillRect(-b.w/2,-b.h/2,b.w,b.h);fc.restore()}
  if(bits.length)requestAnimationFrame(f);else{run=false;fc.clearRect(0,0,fx.width,fx.height)}})()}}
function toast(t){let h=$('#toasts');if(!h){h=document.createElement('div');h.id='toasts';document.body.append(h)}const e=document.createElement('div');e.className='toast';e.textContent=t;h.append(e);setTimeout(()=>e.remove(),3500)}
/* live session: pop counter, celebrate new arrivals */
const cnt=$('#cnt'),list=$('#list');
if(cnt){let last=cnt.textContent;new MutationObserver(()=>{if(cnt.textContent!==last){const up=+cnt.textContent>+last;last=cnt.textContent;cnt.classList.remove('pop');void cnt.offsetWidth;cnt.classList.add('pop');if(up){const r=cnt.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,70)}}}).observe(cnt,{childList:true,characterData:true,subtree:true})}
if(list){let first=null;new MutationObserver(()=>{const n=$('li.new b',list);if(!n)return;const t=n.textContent;if(first!==null&&t!==first)toast('✅ '+t+' is present');first=t}).observe(list,{childList:true})}
/* scanner result feedback */
const res=$('#res');if(res&&$('#v')){new MutationObserver(()=>{if($('.P',res)){document.body.append(Object.assign(document.createElement('div'),{className:'done',innerHTML:'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><path d="M28 52l16 16 30-34"/></svg>'}));setTimeout(()=>$('.done')&&$('.done').remove(),2500);burst(innerWidth/2,innerHeight/2,160)}else if($('.A',res)){res.classList.remove('shake');void res.offsetWidth;res.classList.add('shake')}}).observe(res,{childList:true,characterData:true,subtree:true})}
})();
