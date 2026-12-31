"use strict";
const menu = document.querySelector(".menu");
const nav = document.querySelector("#nav");
function setMenu(open){nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");}
menu.addEventListener("click",()=>setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){setMenu(false);menu.focus();}});
window.matchMedia("(min-width: 1101px)").addEventListener("change",e=>{if(e.matches)setMenu(false);});
const pawMessage=document.querySelector("#paw-message");
const paws=[...document.querySelectorAll("[data-paw]")];
paws.forEach(paw=>paw.addEventListener("click",()=>{
  paws.forEach(other=>{other.classList.remove("active");other.setAttribute("aria-pressed","false");});
  paw.classList.add("active");paw.setAttribute("aria-pressed","true");
  pawMessage.textContent=paw.dataset.paw;pawMessage.classList.add("changed");
}));
const form=document.querySelector("#form");
if(form){
  const service=form.elements.service,date=form.elements.date,result=document.querySelector("#result");
  const requested=new URLSearchParams(location.search).get("service");
  if(requested&&[...service.options].some(o=>o.value===requested))service.value=requested;
  const todayParts=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
  date.min=[todayParts.year,todayParts.month,todayParts.day].join("-");
  const maxDay=new Date(date.min+"T12:00:00Z");maxDay.setUTCFullYear(maxDay.getUTCFullYear()+1);date.max=maxDay.toISOString().slice(0,10);
  form.querySelector('button[type="submit"]').disabled=false;
  form.addEventListener("input",()=>{result.textContent="";document.querySelector("#booking-admin-link").hidden=true;});
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    if(!form.elements.pet.value.trim()||!form.elements.owner.value.trim()){result.textContent="Введите вымышленные непустые имена.";return;}
    const urgent=form.elements.priority.value==="urgent";
    try{
      if(!window.STWODBookings?.store)throw Error("Хранилище браузера недоступно.");
      const record=window.STWODBookings.store.create(service.value,date.value,form.elements.priority.value);
      result.textContent=urgent?"Демо № "+record.id+": высокий приоритет отмечен локально. Ничего не отправлено. При опасных симптомах немедленно обратитесь в действующую клинику.":"Демо № "+record.id+" сохранена в локальном журнале. Реальная заявка не отправлена.";
      document.querySelector("#booking-admin-link").hidden=false;
      form.elements.pet.value="";form.elements.owner.value="";date.value=urgent?date.min:"";
    }catch(error){result.textContent="Не удалось сохранить демозапись: "+(error.message||"проверьте настройки браузера.");}
  });
}

// Theme stores only a non-sensitive display preference, never any form fields.
const themeButton=document.querySelector(".theme-toggle");
const themeMeta=document.querySelector('meta[name="theme-color"]');
function applyTheme(theme,persist=false){
  document.documentElement.dataset.theme=theme;
  themeButton.setAttribute("aria-pressed",String(theme==="dark"));
  const label=theme==="dark"?"Включить светлую тему":"Включить тёмную тему";
  themeButton.setAttribute("aria-label",label);themeButton.title=label;
  themeButton.querySelector(".theme-label").textContent=theme==="dark"?"Светлая":"Тёмная";
  if(themeMeta)themeMeta.content=theme==="dark"?"#111b30":"#f0f5ff";
  if(persist){try{localStorage.setItem("stwod-vet-theme",theme);}catch(_){}}
}
applyTheme(document.documentElement.dataset.theme==="dark"?"dark":"light");
themeButton.addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark",true));
const systemTheme=matchMedia("(prefers-color-scheme: dark)");
systemTheme.addEventListener("change",e=>{let manual=null;try{manual=localStorage.getItem("stwod-vet-theme")}catch(_){}if(!manual)applyTheme(e.matches?"dark":"light");});
const pets=[...document.querySelectorAll(".pet-choice")],petNote=document.querySelector("#pet-note");
const petInfo={
 cat:["Для кошки","Подготовьте привычную переноску и заранее соберите документы питомца."],
 dog:["Для собаки","Возьмите привычный поводок, документы питомца и список вопросов к специалисту."]
};
pets.forEach(b=>b.addEventListener("click",()=>{
 pets.forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b))});
 const info=petInfo[b.dataset.pet];petNote.replaceChildren();
 const strong=document.createElement("strong"),span=document.createElement("span");
 strong.textContent=info[0];span.textContent=info[1];petNote.append(strong,span);
}));

// Visible paw cards: each has a real, accessible disclosure control.
document.querySelectorAll(".paw-value-toggle").forEach(btn=>{
  btn.addEventListener("click",()=>{
    const expanded=btn.getAttribute("aria-expanded")==="true";
    const panel=document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded",String(!expanded));panel.hidden=expanded;
    btn.closest(".paw-value").classList.toggle("expanded",!expanded);
  });
});

// Progressive-enhancement custom service selector. The native select remains the data source.
if(form){
  const native=form.elements.service, wrapper=form.querySelector(".custom-select");
  const trigger=wrapper.querySelector(".select-trigger"),selected=wrapper.querySelector("#service-selected"),list=wrapper.querySelector("#service-list");
  let activeIndex=0;
  const items=[...native.options].map((opt,i)=>{
    const row=document.createElement("div");
    row.setAttribute("role","option");row.setAttribute("tabindex","-1");row.dataset.value=opt.value;
    const label=document.createElement("span"),mark=document.createElement("span");
    label.textContent=opt.textContent;mark.className="option-mark";mark.textContent="✓";
    row.append(label,mark);row.addEventListener("click",()=>choose(i));
    list.append(row);return row;
  });
  function sync(){
    selected.textContent=native.options[native.selectedIndex].textContent;
    items.forEach((row,i)=>row.setAttribute("aria-selected",String(i===native.selectedIndex)));
  }
  function focusItem(i){activeIndex=(i+items.length)%items.length;items[activeIndex].focus();}
  function show(){list.hidden=false;trigger.setAttribute("aria-expanded","true");focusItem(native.selectedIndex);}
  function hide(focus=true){list.hidden=true;trigger.setAttribute("aria-expanded","false");if(focus)trigger.focus();}
  function choose(i){native.selectedIndex=i;native.dispatchEvent(new Event("input",{bubbles:true}));sync();hide();}
  trigger.addEventListener("click",()=>list.hidden?show():hide());
  trigger.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();show();}});
  list.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"){e.preventDefault();focusItem(activeIndex+1);}
    if(e.key==="ArrowUp"){e.preventDefault();focusItem(activeIndex-1);}
    if(e.key==="Home"){e.preventDefault();focusItem(0);}
    if(e.key==="End"){e.preventDefault();focusItem(items.length-1);}
    if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(activeIndex);}
    if(e.key==="Escape"){e.preventDefault();hide();}
    if(e.key==="Tab"){hide(false);}
  });
  document.addEventListener("pointerdown",e=>{if(!wrapper.contains(e.target)&&!list.hidden)hide(false);});
  native.addEventListener("change",sync);sync();native.hidden=true;wrapper.hidden=false;

}

// Animate each block once when it enters the viewport. No hidden content when JS is disabled.
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("arrived");observer.unobserve(entry.target);}});
  }, {threshold:.12});
  document.querySelectorAll(".service-card,.visit-grid article,.price-card,.about-photo,.pet-panel,.schedule-card,.form,.step,.faq details,.other-list a").forEach(el=>observer.observe(el));
}

// Vaccine panels: choose between dog and cat educational descriptions.
const vaccineTabs=[...document.querySelectorAll(".vaccine-tab")];
function activateVaccine(kind){
 vaccineTabs.forEach(button=>{
  const active=button.dataset.vaccine===kind;
  button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
  document.getElementById(button.getAttribute("aria-controls")).hidden=!active;
 });
}
if(vaccineTabs.length){
 activateVaccine("dog");
 vaccineTabs.forEach(button=>button.addEventListener("click",()=>activateVaccine(button.dataset.vaccine)));
}
// Priority is a local demonstration flag, never a medical triage decision.
if(form){
 const priorityNotice=document.querySelector("#priority-notice");
 const priorityParams=new URLSearchParams(location.search);
 if(priorityParams.get("priority")==="urgent")form.elements.priority.value="urgent";
 function renderPriority(){
  const urgent=form.elements.priority.value==="urgent";
  priorityNotice.hidden=!urgent;
  form.classList.toggle("urgent-mode",urgent);
  const date=form.elements.date;
  if(urgent){date.value=date.min;date.readOnly=true;date.setAttribute("aria-describedby","priority-notice");}
  else {date.readOnly=false;date.removeAttribute("aria-describedby");}
  form.querySelector('button[type="submit"]').firstChild.textContent=urgent?"Проверить срочный сценарий ":"Проверить запись ";
 }
 form.querySelectorAll('[name="priority"]').forEach(r=>r.addEventListener("change",renderPriority));
 renderPriority();
}
