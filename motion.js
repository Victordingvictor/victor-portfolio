const hero = document.querySelector('.hero');
const canvas = document.querySelector('#motion');
const ctx = canvas.getContext('2d');
const copy = document.querySelector('.hero-copy');
const heading = copy.querySelector('h1');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let w,h,lines=[],last=0;
const colors=['#FF2424','#009DFF','#FFCC00'];
function resize(){
  w=hero.clientWidth; h=hero.clientHeight;
  const dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  lines=Array.from({length:w<600?13:25},(_,i)=>{
    const a=[0,Math.PI/4,Math.PI/2,Math.PI*3/4][i%4];
    const l=Math.min(w*.32, h*.48, 85+Math.random()*210);
    return {x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.9,vy:(Math.random()-.5)*.9,a,l,c:colors[i%3],weight:i%5===0?3:1.8};
  });
}
function draw(now=0){
  const dt=last?Math.min((now-last)/16.67,2):1; last=now;
  ctx.clearRect(0,0,w,h);
  ctx.save();
  const bounds=hero.getBoundingClientRect();
  ctx.beginPath();ctx.rect(0,0,w,h);
  for(const el of copy.children){
    const b=el.getBoundingClientRect();
    if(el===heading||el.classList.contains('intro')){
      const range=document.createRange();range.selectNodeContents(el);
      for(const q of range.getClientRects())ctx.rect(q.left-bounds.left-15,q.top-bounds.top-12,q.width+30,q.height+24);
    }else ctx.rect(b.left-bounds.left-12,b.top-bounds.top-8,b.width+24,b.height+16);
  }
  ctx.clip('evenodd');
  for(const p of lines){
    const dx=Math.cos(p.a)*p.l/2,dy=Math.sin(p.a)*p.l/2;
    if(!reduced.matches){p.x+=p.vx*dt;p.y+=p.vy*dt;}
    if(p.x<Math.abs(dx)||p.x>w-Math.abs(dx)){p.vx=-p.vx;p.x=Math.max(Math.abs(dx),Math.min(w-Math.abs(dx),p.x));}
    if(p.y<Math.abs(dy)||p.y>h-Math.abs(dy)){p.vy=-p.vy;p.y=Math.max(Math.abs(dy),Math.min(h-Math.abs(dy),p.y));}
    ctx.beginPath();ctx.moveTo(p.x-dx,p.y-dy);ctx.lineTo(p.x+dx,p.y+dy);ctx.strokeStyle=p.c;ctx.globalAlpha=1;ctx.lineWidth=p.weight;ctx.stroke();
  }
  ctx.restore();
  if(!reduced.matches)requestAnimationFrame(draw);
}
resize();window.addEventListener('resize',()=>{resize();if(reduced.matches)draw();});draw();
if(!reduced.matches){
  const name=heading.textContent;
  heading.setAttribute('aria-label',name);
  heading.style.animation='none';
  const letters=Array.from(name).map(ch=>{const s=document.createElement('span');s.textContent=ch;s.style.visibility='hidden';s.setAttribute('aria-hidden','true');return s;});
  heading.replaceChildren(...letters);
  letters.forEach((s,i)=>setTimeout(()=>{s.style.visibility='visible';},120+i*115));
}
