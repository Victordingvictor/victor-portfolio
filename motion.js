const hero=document.querySelector('.hero'),canvas=document.querySelector('#motion'),ctx=canvas.getContext('2d'),copy=document.querySelector('.hero-copy'),heading=copy.querySelector('h1');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const colors=['#FF2424','#009DFF','#FFCC00'];
let w,h,rays=[],obstacles=[],last=0;
function layout(){
 const b=hero.getBoundingClientRect();
 obstacles=[...copy.children,...hero.querySelectorAll('.scroll-cue')].map(el=>{
 const range=document.createRange();range.selectNodeContents(el);
 const q=el.classList.contains('scroll-cue')?el.getBoundingClientRect():range.getBoundingClientRect();
 return {l:q.left-b.left-18,r:q.right-b.left+18,t:q.top-b.top-15,b:q.bottom-b.top+15};
 });
}
function inside(x,y){return obstacles.some(o=>x>o.l&&x<o.r&&y>o.t&&y<o.b);}
function resize(){
 document.documentElement.style.setProperty('--home-header-height',document.querySelector('header').offsetHeight+'px');
 w=hero.clientWidth;h=hero.clientHeight;
 const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
 layout();rays=[];
 for(let i=0;i<(w<600?7:13);i++){
 let x,y;for(let j=0;j<100;j++){x=2+Math.random()*(w-4);y=2+Math.random()*(h-4);if(!inside(x,y))break;}
 if(inside(x,y))continue;
 const a=Math.random()*Math.PI*2;
 rays.push({x,y,vx:Math.cos(a),vy:Math.sin(a),c:colors[Math.floor(Math.random()*colors.length)],trail:[{x,y}],length:45+Math.random()*355});
 }
 for(let i=0;i<300;i++)for(const p of rays)advance(p,1.4);
}
function advance(p,dist){
 for(let k=0;k<8&&dist>0.0001;k++){
 let t=dist,axis='';
 function hit(v,a){if(v>=-0.000001&&v<=t){if(Math.abs(v-t)<0.000001&&axis&&axis!==a)axis='xy';else axis=a;t=Math.max(0,v);}}
 if(p.vx>0)hit((w-1-p.x)/p.vx,'x');else if(p.vx<0)hit((1-p.x)/p.vx,'x');
 if(p.vy>0)hit((h-1-p.y)/p.vy,'y');else if(p.vy<0)hit((1-p.y)/p.vy,'y');
 for(const o of obstacles){
 const x=p.vx>0?o.l:o.r,y=p.vy>0?o.t:o.b;
 if(p.vx){const s=(x-p.x)/p.vx,yy=p.y+s*p.vy;if(s>=-0.000001&&yy>=o.t&&yy<=o.b)hit(s,'x');}
 if(p.vy){const s=(y-p.y)/p.vy,xx=p.x+s*p.vx;if(s>=-0.000001&&xx>=o.l&&xx<=o.r)hit(s,'y');}
 }
 p.x+=p.vx*t;p.y+=p.vy*t;dist-=t;
 if(axis){p.trail.push({x:p.x,y:p.y});if(axis.includes('x'))p.vx=-p.vx;if(axis.includes('y'))p.vy=-p.vy;const angle=Math.atan2(p.vy,p.vx)+(Math.random()-.5)*.65;const nx=Math.cos(angle),ny=Math.sin(angle);if((!axis.includes('x')||nx*p.vx>0)&&(!axis.includes('y')||ny*p.vy>0)){p.vx=nx;p.vy=ny;}p.x+=p.vx*.001;p.y+=p.vy*.001;}else break;
 }
 let remain=p.length,prev={x:p.x,y:p.y};
 for(let i=p.trail.length-1;i>=0;i--){const q=p.trail[i],d=Math.hypot(q.x-prev.x,q.y-prev.y);if(d>remain){const s=remain/d;p.trail[i]={x:prev.x+(q.x-prev.x)*s,y:prev.y+(q.y-prev.y)*s};p.trail.splice(0,i);break;}remain-=d;prev=q;}
}
function draw(now=0){
 const dt=last?Math.min((now-last)/16.67,2):1;last=now;
 ctx.clearRect(0,0,w,h);
 for(const p of rays){if(!reduced.matches)advance(p,1.5*dt);ctx.beginPath();ctx.moveTo(p.trail[0].x,p.trail[0].y);for(const q of p.trail.slice(1))ctx.lineTo(q.x,q.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle=p.c;ctx.lineWidth=2;ctx.stroke();}
 if(!reduced.matches)requestAnimationFrame(draw);
}
resize();window.addEventListener('resize',()=>{resize();if(reduced.matches)draw();});document.fonts.ready.then(()=>{resize();if(reduced.matches)draw();});draw();
if(!reduced.matches){
  const name=heading.textContent;
  heading.setAttribute('aria-label',name);
  heading.style.animation='none';
  const letters=Array.from(name).map(ch=>{const s=document.createElement('span');s.textContent=ch;s.style.visibility='hidden';s.setAttribute('aria-hidden','true');return s;});
  heading.replaceChildren(...letters);
  letters.forEach((s,i)=>setTimeout(()=>{s.style.visibility='visible';},120+i*115));
}
