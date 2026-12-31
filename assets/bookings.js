"use strict";
(function(root){
 const KEY="stwod-vet-demo-bookings-v1",MAX=100;
 const SERVICES=Object.freeze({exam:"Первичный приём",vaccination:"Вакцинация",diagnostics:"Обследования и анализы",dentistry:"Стоматология"});
 const STATUS=Object.freeze({new:"Новая",confirmed:"Подтверждена",completed:"Завершена",cancelled:"Отменена"});
 const TRANSITIONS={new:["confirmed","cancelled"],confirmed:["completed","cancelled"],completed:[],cancelled:[]};
 const has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 function today(now=new Date()){
  const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
  return [p.year,p.month,p.day].join("-");
 }
 function validDay(value){
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const d=new Date(value+"T00:00:00Z");
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
 }
 function isTime(value){
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))return false;
  const d=new Date(value);return Number.isFinite(d.getTime())&&d.toISOString()===value;
 }
 function clean(row){
  if(!row||typeof row!=="object"||typeof row.id!=="string"||!(/^[A-F0-9]{12}$/.test(row.id))||typeof row.service!=="string"||!has(SERVICES,row.service)||!validDay(row.date)||!["routine","urgent"].includes(row.priority)||typeof row.status!=="string"||!has(STATUS,row.status)||!isTime(row.created)||!isTime(row.updated))return null;
  // Explicit field allowlist: never read or persist names, contact details, notes or symptoms.
  return {id:row.id,service:row.service,date:row.date,priority:row.priority,status:row.status,created:row.created,updated:row.updated};
 }
 function createStore(storage,makeID,clock=()=>new Date()){
  function read(){
   let raw=storage.getItem(KEY);if(raw===null)return [];
   if(raw.length>150000)throw Error("Некорректный объём демозаписей.");
   let vals;try{vals=JSON.parse(raw);}catch(_){throw Error("Формат локальных записей повреждён.");}
   if(!Array.isArray(vals))throw Error("Формат локальных записей повреждён.");
   const seen=new Set(),out=[];
   for(const v of vals.slice(0,MAX)){const x=clean(v);if(x&&!seen.has(x.id)){seen.add(x.id);out.push(x);}}
   return out;
  }
  function write(rows){if(rows.length>MAX)throw Error("Журнал заполнен (100 демозаписей). Очистите его в панели.");storage.setItem(KEY,JSON.stringify(rows.map(clean).filter(Boolean)));}
  function create(service,date,priority){
   const now=clock(),day=today(now);
   if(typeof service!=="string"||!has(SERVICES,service)||!["routine","urgent"].includes(priority)||!validDay(date)||date<day)throw Error("Проверьте услугу и дату.");
   if(priority==="urgent"&&date!==day)throw Error("Для срочного сценария выберите сегодняшнюю дату.");
   const latest=new Date(day+"T12:00:00Z");latest.setUTCFullYear(latest.getUTCFullYear()+1);
   if(date>latest.toISOString().slice(0,10))throw Error("Можно выбрать дату в пределах года.");
   const rows=read();
   if(rows.length>=MAX)throw Error("Журнал заполнен (100 демозаписей).");
   const id=makeID();
   if(!/^[A-F0-9]{12}$/.test(id)||rows.some(r=>r.id===id))throw Error("Не удалось создать уникальную демозапись. Повторите.");
   const stamp=now.toISOString(),row={id,service,date,priority,status:"new",created:stamp,updated:stamp};
   write([...rows,row]);return clean(row);
  }
  function change(id,next){
   const rows=read(),row=rows.find(x=>x.id===id);
   if(!row||!TRANSITIONS[row.status].includes(next))throw Error("Переход между статусами недоступен.");
   row.status=next;row.updated=clock().toISOString();write(rows);return clean(row);
  }
  function filter(criteria={}){
   return read().filter(x=>(!criteria.status||x.status===criteria.status)&&(!criteria.priority||x.priority===criteria.priority)&&(!criteria.service||x.service===criteria.service)&&(!criteria.date||x.date===criteria.date)).sort((a,b)=>{
     const active=x=>["new","confirmed"].includes(x.status);
     return Number(active(b))-Number(active(a))||Number(b.priority==="urgent")-Number(a.priority==="urgent")||a.date.localeCompare(b.date)||a.created.localeCompare(b.created)||a.id.localeCompare(b.id);
   });
  }
  function seed(){
   const day=today(clock());const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);const next=d.toISOString().slice(0,10);
   if(read().length>MAX-3)throw Error("Недостаточно места для трёх примеров.");
   const a=create("exam",day,"urgent"), b=create("vaccination",next,"routine"), c=create("dentistry",next,"routine");
   change(c.id,"confirmed");return [a,b,c];
  }
  function reset(){storage.removeItem(KEY);}
  return Object.freeze({read,create,change,filter,seed,reset});
 }
 const api={KEY,MAX,SERVICES,STATUS,TRANSITIONS,today,validDay,clean,createStore};
 if(typeof module!=="undefined"&&module.exports){module.exports=api;return;}
 const makeID=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(16).padStart(2,"0")).join("").toUpperCase();
 try{root.STWODBookings=Object.freeze({...api,store:createStore(root.localStorage,makeID)});}
 catch(_){root.STWODBookings=Object.freeze({...api,store:null});}
})(typeof window==="undefined"?{}:window);
