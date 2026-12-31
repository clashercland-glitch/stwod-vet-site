"use strict";
const api=window.STWODBookings,store=api?.store;
const rows=document.getElementById("rows"),message=document.getElementById("admin-result"),storageStatus=document.getElementById("storage-status");
const controls={status:document.getElementById("filter-status"),priority:document.getElementById("filter-priority"),service:document.getElementById("filter-service"),date:document.getElementById("filter-date")};
function node(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
function dateText(date){return new Intl.DateTimeFormat("ru-RU",{timeZone:"UTC",day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date(date+"T12:00:00Z"));}
function statusMessage(text,error=false){message.textContent=text;message.classList.toggle("error",error);}
function cell(row,content){const td=node("td");if(typeof content==="string")td.textContent=content;else td.append(content);row.append(td);return td;}
function action(text,id,next,danger=false){const b=node("button",text,"row-action"+(danger?" danger":""));b.type="button";b.addEventListener("click",()=>{try{store.change(id,next);statusMessage("Статус записи обновлён.");render();}catch(e){statusMessage(e.message,true);}});return b;}
function render(){
 if(!store){storageStatus.textContent="Локальное хранилище недоступно.";statusMessage("Демозаписи не могут быть загружены.",true);return;}
 try{
  const all=store.read(),filtered=store.filter(Object.fromEntries(Object.entries(controls).map(([k,el])=>[k,el.value])));
  document.querySelector("#metric-total").textContent=String(all.length);
  document.querySelector("#metric-new").textContent=String(all.filter(r=>r.status==="new").length);
  document.querySelector("#metric-urgent").textContent=String(all.filter(r=>r.priority==="urgent"&&["new","confirmed"].includes(r.status)).length);
  document.querySelector("#metric-done").textContent=String(all.filter(r=>r.status==="completed").length);
  document.querySelector("#row-count").textContent="Записей: "+filtered.length+" из "+all.length;
  rows.replaceChildren();
  filtered.forEach(r=>{
   const tr=node("tr");tr.dataset.id=r.id;
   cell(tr,node("strong","#"+r.id,"booking-id"));cell(tr,api.SERVICES[r.service]);cell(tr,dateText(r.date));
   cell(tr,node("span",r.priority==="urgent"?"Срочный":"Плановый","priority-badge "+r.priority));
   cell(tr,node("span",api.STATUS[r.status],"status-badge "+r.status));
   const a=node("div",undefined,"row-actions");
   if(r.status==="new")a.append(action("Подтвердить",r.id,"confirmed"),action("Отменить",r.id,"cancelled",true));
   else if(r.status==="confirmed")a.append(action("Завершить",r.id,"completed"),action("Отменить",r.id,"cancelled",true));
   else a.append(node("span","Закрыто","closed-label"));
   cell(tr,a);rows.append(tr);
  });
  document.getElementById("empty").hidden=filtered.length>0;
  if(!filtered.length&&all.length){document.querySelector("#empty strong").textContent="Нет записей по фильтрам";document.querySelector("#empty p").textContent="Измените параметры поиска или сбросьте фильтры.";}
  else if(!filtered.length){document.querySelector("#empty strong").textContent="Пока нет записей";document.querySelector("#empty p").textContent="Создайте демозапись на сайте или добавьте три вымышленных примера.";}
  storageStatus.textContent="Локальное хранилище доступно. "+all.length+" из "+api.MAX+" демозаписей.";
 }catch(e){statusMessage(e.message,true);storageStatus.textContent="Проверьте локальное хранилище.";rows.replaceChildren();document.getElementById("empty").hidden=false;}
}
Object.values(controls).forEach(el=>el.addEventListener("change",()=>{statusMessage("");render()}));
document.getElementById("clear-filters").addEventListener("click",()=>{Object.values(controls).forEach(el=>el.value="");statusMessage("");render()});
document.getElementById("seed").addEventListener("click",()=>{try{if(!store)throw Error("Хранилище недоступно.");store.seed();statusMessage("Добавлены три вымышленных примера.");render()}catch(e){statusMessage(e.message,true)}});
document.getElementById("reset").addEventListener("click",()=>{if(!window.confirm("Удалить все локальные демозаписи в этом браузере?"))return;try{store.reset();statusMessage("Деможурнал очищен.");render()}catch(e){statusMessage(e.message,true)}});
window.addEventListener("storage",e=>{if(e.key===api?.KEY||e.key===null)render()});
window.addEventListener("pageshow",render);
const theme=document.getElementById("admin-theme");
function apply(mode,persist=false){document.documentElement.dataset.theme=mode;theme.textContent=mode==="dark"?"Светлая тема":"Тёмная тема";theme.setAttribute("aria-label",mode==="dark"?"Включить светлую тему":"Включить тёмную тему");theme.setAttribute("aria-pressed",String(mode==="dark"));if(persist){try{localStorage.setItem("stwod-vet-theme",mode)}catch(_){}}}
theme.addEventListener("click",()=>apply(document.documentElement.dataset.theme==="dark"?"light":"dark",true));apply(document.documentElement.dataset.theme==="dark"?"dark":"light");
render();
