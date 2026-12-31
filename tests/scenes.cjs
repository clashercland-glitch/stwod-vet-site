const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
let shift=0,reduced=false,frame=null,stamp=0;
const handlers={};
function element(dataset={},top=0,height=600){
 const values=new Set();
 return {dataset,values,classList:{add:x=>values.add(x),remove:x=>values.delete(x),toggle:(x,b)=>b?values.add(x):values.delete(x)},getBoundingClientRect:()=>({top:top-shift,height})};
}
const sections=[element({scene:"blue"},0),element({scene:"mint"},600),element({scene:"peach"},1200)];
const layers=["blue","mint","peach","lilac","aqua"].map(layer=>{const e=element({layer});e.anim={currentTime:0,pause(){}};e.animate=()=>e.anim;return e});
const backdrop=element();backdrop.querySelectorAll=()=>layers;
const page={dataset:{},querySelector:()=>backdrop,querySelectorAll:()=>sections};
vm.runInNewContext(fs.readFileSync("assets/scenes.js","utf8"),{
 document:{querySelector:()=>page},window:{addEventListener:(n,f)=>handlers[n]=f},matchMedia:()=>({get matches(){return reduced},addEventListener:(n,f)=>handlers[n]=f}),innerHeight:900,requestAnimationFrame:fn=>{frame=fn;return 1}
});
function step(dt=16){const f=frame;frame=null;stamp+=dt;f?.(stamp)}
function mix(){return backdrop.dataset.mix.split(",").map(Number)}
function close(a,b,t=.003){assert(Math.abs(a-b)<t,`${a} != ${b}`)}
assert.deepEqual(mix(),[1,0,0,0,0]);
shift=520;handlers.scroll();step();close(mix()[0],1);
step(725);assert(mix()[1]>0&&mix()[1]<.5);
step(725);close(mix()[0],.5);close(mix()[1],.5);
step(110);close(mix()[0],.5);close(mix()[1],.5);
step(110);step(725);assert(mix()[1]>.5&&mix()[1]<1);
step(725);close(mix()[1],1);assert.equal(frame,null);
shift=0;handlers.scroll();step();step(1560);close(mix()[0],.5);close(mix()[1],.5);
shift=1120;handlers.scroll();step();const snapshot=mix();assert(snapshot[0]>.4&&snapshot[1]>.4);step(3120);close(mix()[2],1);
reduced=true;shift=0;handlers.change();step();assert.deepEqual(mix(),[1,0,0,0,0]);assert.equal(frame,null);
assert(!fs.readFileSync("assets/scenes.js","utf8").includes("localStorage"));
console.log("PASS: staged 3.12-second dissolve; exact half/half midpoint; full destination; reverse and interrupted scrolling; reduced motion");
