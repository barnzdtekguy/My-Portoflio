// All portfolio content is accessible without this enhancement.
(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  const portrait = hero.querySelector('.portrait');
  const toggle = document.getElementById('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  const canvas = document.getElementById('tide');
  const ctx = canvas.getContext('2d');
  const query = selector => [...document.querySelectorAll(selector)];
  const ease = 'cubic-bezier(.18,.83,.25,1)';
  let enabled = false, visible = true, frame = 0, lastFrame = 0, time = 0;
  let width, height, phone, fade, px = 0, py = 0, aimX = 0, aimY = 0;
  let introPlayed = false;
  const actions = new Set();
  const play = (node, from, duration, delay = 0) => {
    if (!enabled || !node.animate || node.matches(':focus-within')) return;
    const animation = node.animate([from, {opacity:1, transform:'none'}],
      {duration, delay, easing:ease, fill:'backwards'});
    actions.add(animation);
    animation.onfinish = animation.oncancel = () => actions.delete(animation);
  };
  function entrance(){
    if (introPlayed || scrollY > 24 || location.hash) return;
    introPlayed = true;
    query('.copy > *').forEach((node,i) => {
      const title = node.matches('h1');
      play(node,{transform:title?'translateY(22px) scale(.96)':'translateY(16px)', opacity:title ? .4 : .05}, 670+i*35, 62*i);
    });
    play(portrait,{opacity:.32,transform:'scale(.87)'}, 1080);
  }
  // Draw two braided fields of light. Hide the central section behind the portrait.
  // The canvas uses a bounded pixel density and runs only while the hero is visible.
  function size(){
    if (!ctx || !enabled) return;
    width = hero.clientWidth; height = hero.clientHeight;
    if (!width || !height) return;
    phone = innerWidth <= 800;
    const ratio = Math.min(devicePixelRatio || 1,1.5);
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    fade = ctx.createLinearGradient(0,0,width,0);
    const stops = phone
      ? [[0,'#45c3ff'],[.36,'#185bff'],[.7,'#1a63f6'],[1,'#48dfff']]
      : [[0,'#226fff88'],[.19,'#165cff00'],[.43,'#165cff00'],[.58,'#338effcf'],[.76,'#1957f5'],[.94,'#46cfff'],[1,'#2456ec']];
    stops.forEach(([at,colour])=>fade.addColorStop(at,colour));
    draw();
  }
  function draw(){
    if (!ctx || !width || !height) return;
    const tau = 2*Math.PI, t=time;
    const span = phone ? Math.min(height*.49,500) : height;
    const centre = phone ? height - span*.5 : height*.53;
    const power = phone ? .82 : 1;
    const count = phone ? 23 : 35;
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    ctx.strokeStyle=fade;
    const point=(x,u)=>{
      const h = phone ? (x-.5)*.52 : x-.74;
      const base = -h*1.21 + .083*Math.sin(10*x-t*.93)+ .054*Math.cos(15*x+t*.74);
      const spread = .22*Math.sin(x*10+t*.78+1.1) + .045*Math.cos(x*16-t);
      return centre+span*(power*(base+spread*u+.025*Math.sin(9*x+t*.94+u*3.5))+.052*py+.024*px*u);
    };
    for (let j=0;j<count;j++){
      const u=j/(count-1)*2-1;
      ctx.beginPath();
      const steps=phone?56:100;
      for (let s=0;s<=steps;s++){
        const x=s/steps;
        const y=point(x,u);
        if (!s) ctx.moveTo(0,y);
        else ctx.lineTo(width*x,y);
      }
      ctx.globalAlpha=.27+.16*Math.cos(3*u+t*.4);
      ctx.lineWidth=j%8===0?1.45:.86;
      ctx.stroke();
    }
    // Short moving light trails travel along individual curves.
    for (let j=0;j<(phone?8:13);j++){
      const u=Math.sin(j*8.32), x=(j*.382+t*(.054+.011*(j%4)))%1;
      if (!phone && x<.48) continue;
      const tail=phone ? .089 : .049;
      ctx.globalAlpha=.86*Math.min(1,(phone?x:x-.48)*12);
      const glow=ctx.createLinearGradient(width*(x-tail),0,width*x,0);
      glow.addColorStop(0,'#39acff00'); glow.addColorStop(1,'#83eeff');
      ctx.strokeStyle=glow;ctx.lineWidth=1.65;ctx.beginPath();
      for(let k=0;k<=10;k++){
        const a=x-tail+k*tail/10;
        ctx.lineTo(a*width,point(a,u));
      }
      ctx.stroke();ctx.beginPath();ctx.fillStyle='#8ee9ff';
      ctx.arc(x*width,point(x,u),1.8,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  function tick(now){
    if(now-lastFrame >= 1000/32){
      time+=Math.min(64,now-lastFrame)/1000;
      px+=(aimX-px)*.1;py+=(aimY-py)*.1;
      draw();lastFrame=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function syncFrame(){
    const active=enabled && visible && !document.hidden;
    hero.classList.toggle('asleep',!active);
    if(active && ctx && !frame){
      lastFrame=performance.now();frame=requestAnimationFrame(tick);
    } else if(!active && frame){cancelAnimationFrame(frame);frame=0}
  }
  function pointer(x,y){
    aimX=x;aimY=y;
    portrait.style.setProperty('--mx',x*18+'px');
    portrait.style.setProperty('--my',y*14+'px');
  }
  hero.addEventListener('pointermove',e=>{
    if(!enabled || !fine.matches || phone) return;
    const r=hero.getBoundingClientRect();
    pointer(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>pointer(0,0));
  if(window.ResizeObserver) new ResizeObserver(size).observe(hero);
  else window.addEventListener('resize',size);
  document.addEventListener('visibilitychange',syncFrame);

  // Never hide text while waiting for scrolling, a script or an observer.
  const blocks=query('#work .heading, #work article, .two > div:first-child, .list details, #about .opening, #skills, #contact form');
  const previews=query('.art');
  const visited=new WeakSet();
  const animatePreview=art=>{
    if(!enabled) return;
    const target=art.querySelector('.mini-site,.board') || art;
    target.classList.remove('travelling');
    void target.offsetWidth;
    target.classList.add('travelling');
  };
  if(window.IntersectionObserver){
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(target===hero){visible=isIntersecting;syncFrame();continue}
        if(target.matches('.art')){
          target.classList.toggle('asleep',!isIntersecting);
          if(isIntersecting) animatePreview(target);
        }else if(isIntersecting && !visited.has(target)){
          visited.add(target);
          const delay=target.matches('article:nth-child(even)') && innerWidth>800 ? 95:0;
          play(target,{opacity:.24,transform:'translateY(29px)'},660,delay);
          observer.unobserve(target);
        }
      }
    }, {rootMargin:'0px 0px -3% 0px'});
    [hero,...blocks,...previews].forEach(n=>observer.observe(n));
  }
  query('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
    if(!enabled) return;
    query('article:not([hidden])').forEach((article,i)=>{
      visited.add(article);
      play(article,{opacity:.37,transform:'translateY(18px) scale(.985)'},430,Math.min(i*65,150));
      if (!article.querySelector('.art').classList.contains('asleep')) animatePreview(article.querySelector('.art'));
    });
    progress();
  }));
  query('.chat,.attendance').forEach(n=>{
    n.addEventListener('pointerenter',()=>{
      if(!fine.matches || n.querySelectorAll('.bubble,.progress i').length===0) return;
      const alreadyPlaying=[...n.querySelectorAll('.bubble,.progress i')].some(e=>e.getAnimations().length);
      if(!alreadyPlaying) animatePreview(n);
    });
  });
  function progress(){
    if(!enabled) return;
    const max=root.scrollHeight-innerHeight;
    root.style.setProperty('--read',String(max>0?Math.min(1,Math.max(0,scrollY/max)):0));
  }
  window.addEventListener('scroll',progress,{passive:true});
  if(window.ResizeObserver) new ResizeObserver(progress).observe(document.body);
  function setMotion(on){
    enabled=on;root.classList.toggle('motion',on);
    hero.classList.toggle('has-tide',Boolean(ctx));
    toggle.title=on?'Pause animations':'Play animations';
    toggle.setAttribute('aria-label',toggle.title);
    if(!on){
      actions.forEach(a=>a.cancel());
      query('.travelling').forEach(n=>n.classList.remove('travelling'));
      pointer(0,0);
      introPlayed=true;
    }else{size();progress();entrance()}
    syncFrame();
  }
  let saved;
  try{saved=localStorage.getItem('barnz-motion')}catch{}
  setMotion(!reduced.matches && saved!=='off');
  toggle.hidden=false;
  toggle.onclick=()=>{
    setMotion(!enabled);
    try{localStorage.setItem('barnz-motion',enabled?'on':'off')}catch{}
  };
  reduced.addEventListener('change',e=>{
    if(e.matches) setMotion(false);
    else{
      try{saved=localStorage.getItem('barnz-motion')}catch{}
      setMotion(saved!=='off');
    }
  });
})();
