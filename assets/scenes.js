"use strict";
// Deliberately slow, staged color dissolve. Old/new palettes are both fully
// represented at the midpoint. The user keeps native scrolling throughout.
(() => {
  const page=document.querySelector("#main");
  const backdrop=page?.querySelector(".scene-backdrop");
  if(!backdrop)return;
  const sections=[...page.querySelectorAll(":scope > section[data-scene]:not(.values):not(.urgent-home)")];
  const layers=[...backdrop.querySelectorAll("[data-layer]")];
  const palette=layers.map(layer=>layer.dataset.layer);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  if(!sections.length||!layers.length)return;
  const canBlend=layers.every(layer=>typeof layer.animate==="function");
  let animations=[],weights=null,from=null,target=null,start=0,current=null,frame=null,measure=true;
  const half=1450, pause=220, duration=half*2+pause;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  // Exactly half old / half new for a short visible beat, then full new.
  function progress(elapsed){
    if(elapsed<=half)return .5*ease(elapsed/half);
    if(elapsed<=half+pause)return .5;
    return .5+.5*ease((elapsed-half-pause)/half);
  }
  if(canBlend){
    backdrop.classList.add("scroll-blend");
    animations=layers.map(layer=>{
      const a=layer.animate([{opacity:0},{opacity:1}],{duration:1000,fill:"both",easing:"linear"});
      a.pause();a.currentTime=0;return a;
    });
  }
  function selected(){
    const line=Math.min(innerHeight*.42,400);
    let next=sections[0],distance=Infinity;
    for(const section of sections){
      const r=section.getBoundingClientRect();
      const d=Math.abs(r.top+r.height/2-line);
      if(d<distance){next=section;distance=d;}
    }
    // A small dead band prevents the target flipping at a boundary.
    if(current&&next!==current){
      const r=current.getBoundingClientRect();
      if(Math.abs(r.top+r.height/2-line)<distance+28)next=current;
    }
    if(next!==current){
      if(current)current.classList.remove("scene-current");
      current=next;current.classList.add("scene-current");
      page.dataset.activeScene=current.dataset.scene;
      layers.forEach(layer=>layer.classList.toggle("is-visible",layer.dataset.layer===current.dataset.scene));
    }
    return palette.map(name=>name===current.dataset.scene?1:0);
  }
  function paint(){
    let remaining=1;
    for(let i=animations.length-1;i>=0;i--){
      const alpha=remaining>.000001?clamp(weights[i]/remaining):0;
      animations[i].currentTime=alpha*1000;
      remaining=Math.max(0,remaining-weights[i]);
    }
    backdrop.dataset.mix=weights.map(w=>w.toFixed(3)).join(",");
  }
  function tick(time){
    frame=null;
    if(measure){
      const next=selected();measure=false;
      if(!weights||reduce.matches){weights=next.slice();target=next;from=next.slice();start=time-duration;}
      else if(next.some((w,i)=>w!==target[i])){
        from=weights.slice();target=next;start=time;
      }
    }
    if(!canBlend)return;
    const elapsed=reduce.matches?duration:Math.min(duration,Math.max(0,time-start));
    const t=progress(elapsed);
    weights=from.map((w,i)=>w+(target[i]-w)*t);
    paint();
    if(elapsed<duration)frame=requestAnimationFrame(tick);
  }
  function schedule(){
    measure=true;
    if(frame===null)frame=requestAnimationFrame(tick);
  }
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  window.addEventListener("pageshow",schedule);
  reduce.addEventListener?.("change",schedule);
  tick(0);
})();
