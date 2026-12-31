"use strict";
(function(){
 const zone="Europe/Moscow";
 const dayFmt=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 const dateFmt=new Intl.DateTimeFormat("ru-RU",{timeZone:"UTC",day:"numeric",month:"long"});
 const rangeFmt=new Intl.DateTimeFormat("ru-RU",{timeZone:"UTC",day:"numeric",month:"short"});
 const names=["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"];
 const scheduleFor=(idx)=>idx===6?{start:9,end:20}:{start:7,end:21};
 const pad=n=>String(n).padStart(2,"0");
 const time=n=>pad(n)+":00";
 function getHours(now=new Date()){
  const items=Object.fromEntries(dayFmt.formatToParts(now).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
  const idx=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].indexOf(items.weekday);
  const day=new Date(Date.UTC(+items.year,+items.month-1,+items.day,12));
  const open=scheduleFor(idx), next=scheduleFor((idx+1)%7);
  const minutes=+items.hour*60 + +items.minute;
  const isOpen=minutes>=open.start*60&&minutes<open.end*60;
  const status=isOpen?"Сейчас открыто":minutes<open.start*60?"Откроемся сегодня в "+time(open.start):"Сегодня закрыто · завтра с "+time(next.start);
  const monday=new Date(day);monday.setUTCDate(day.getUTCDate()-idx);
  const rows=names.map((name,i)=>{const d=new Date(monday);d.setUTCDate(monday.getUTCDate()+i);const h=scheduleFor(i);return {name,day:dateFmt.format(d),range:time(h.start)+"–"+time(h.end),today:i===idx};});
  const sunday=new Date(monday);sunday.setUTCDate(monday.getUTCDate()+6);
  return {today:"Сегодня работаем до "+time(open.end),status,isOpen,week:rangeFmt.format(monday)+" — "+rangeFmt.format(sunday),rows};
 }
 if(typeof module!=="undefined"&&module.exports){module.exports={getHours};return;}
 function render(){
  const data=getHours();
  document.querySelectorAll("[data-today-hours]").forEach(el=>{el.textContent=data.today});
  document.querySelectorAll("[data-open-status]").forEach(el=>{el.textContent=data.status});
  document.querySelectorAll(".hours-dot").forEach(el=>el.classList.toggle("is-open",data.isOpen));
  const title=document.querySelector("[data-week-title]");if(title)title.textContent=data.week;
  const list=document.querySelector("#week-schedule");if(!list)return;
  list.replaceChildren();
  data.rows.forEach(row=>{
    const item=document.createElement("div");item.className="week-row";
    if(row.today)item.classList.add("current-day");
    const a=document.createElement("span"),name=document.createElement("b"),dt=document.createElement("small"),hours=document.createElement("strong");
    name.textContent=row.name;dt.textContent=row.day+(row.today?" · сегодня":"");hours.textContent=row.range;
    a.append(name,dt);item.append(a,hours);list.append(item);
  });
 }
 render();setInterval(render,30000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
})();
