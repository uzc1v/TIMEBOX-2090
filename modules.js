Object.assign(I18N.en,{cal:'Calendar',rem:'Reminders',stats:'Statistics',month:'Month',week:'Week',dayv:'Day',today:'Today',evTitle:'Event title',time:'Time',addEv:'Add event',noEv:'No events.',remMe:'Remind 10 min before',at:'When',addRem:'Add reminder',notif:'Enable notifications',notifOk:'Notifications enabled',notifNo:'Notifications blocked by browser',fired:'Sent',pending:'Pending',tDone:'Tasks completed',fMin:'Focus minutes',d7:'7 days',d30:'30 days',events:'Events',wdays:'Mon Tue Wed Thu Fri Sat Sun'});
Object.assign(I18N.ru,{cal:'Календарь',rem:'Напоминания',stats:'Статистика',month:'Месяц',week:'Неделя',dayv:'День',today:'Сегодня',evTitle:'Название события',time:'Время',addEv:'Добавить событие',noEv:'Нет событий.',remMe:'Напомнить за 10 мин',at:'Когда',addRem:'Добавить напоминание',notif:'Включить уведомления',notifOk:'Уведомления включены',notifNo:'Уведомления заблокированы браузером',fired:'Отправлено',pending:'Ожидает',tDone:'Выполнено задач',fMin:'Минут фокуса',d7:'7 дней',d30:'30 дней',events:'События',wdays:'Пн Вт Ср Чт Пт Сб Вс'});
Object.assign(I18N.uz,{cal:'Kalendar',rem:'Eslatmalar',stats:'Statistika',month:'Oy',week:'Hafta',dayv:'Kun',today:'Bugun',evTitle:'Voqea nomi',time:'Vaqt',addEv:"Voqea qo'shish",noEv:"Voqealar yo'q.",remMe:'10 daqiqa oldin eslat',at:'Qachon',addRem:"Eslatma qo'shish",notif:'Bildirishnomalarni yoqish',notifOk:'Bildirishnomalar yoqildi',notifNo:'Brauzer bildirishnomani bloklagan',fired:'Yuborildi',pending:'Kutilmoqda',tDone:'Bajarilgan vazifalar',fMin:'Fokus daqiqalari',d7:'7 kun',d30:'30 kun',events:'Voqealar',wdays:'Du Se Ch Pa Ju Sh Ya'});
for(const c of ['tr','de','ko','ar'])Object.assign(I18N[c],{cal:I18N.en.cal,rem:I18N.en.rem,stats:I18N.en.stats,month:I18N.en.month,week:I18N.en.week,dayv:I18N.en.dayv,today:I18N.en.today,evTitle:I18N.en.evTitle,time:I18N.en.time,addEv:I18N.en.addEv,noEv:I18N.en.noEv,remMe:I18N.en.remMe,at:I18N.en.at,addRem:I18N.en.addRem,notif:I18N.en.notif,notifOk:I18N.en.notifOk,notifNo:I18N.en.notifNo,fired:I18N.en.fired,pending:I18N.en.pending,tDone:I18N.en.tDone,fMin:I18N.en.fMin,d7:I18N.en.d7,d30:I18N.en.d30,events:I18N.en.events,wdays:I18N.en.wdays});

NAV.splice(4,0,'cal','rem','stats');
S.events=Store.get('events',[]);S.rems=Store.get('rems',[]);
const saveEv=()=>Store.set('events',S.events),saveRem=()=>Store.set('rems',S.rems);
const pd=s=>new Date(s+'T00:00');
function notify(m){toast(m);Sound.alert();try{if('Notification' in window&&Notification.permission==='granted')new Notification('TIMEBOX 2090',{body:m})}catch(e){}}
function checkRem(){const now=Date.now();let ch=0;
 S.rems.forEach(r=>{if(!r.fired&&new Date(r.at).getTime()<=now){r.fired=1;ch=1;notify(r.title)}});
 S.events.forEach(e=>{if(e.rem&&!e.fired&&e.time&&new Date(e.date+'T'+e.time).getTime()-6e5<=now){e.fired=1;ch=1;notify(e.title+' · '+e.time)}});
 if(ch){saveRem();saveEv();if(S.view==='rem'&&window.__rl&&document.querySelector('#rl'))window.__rl()}}
setInterval(checkRem,10000);setTimeout(checkRem,1500);
const CAL={mode:'month',sel:day()};
views.cal=function(v){
 const evs=d=>S.events.filter(e=>e.date===d).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 const shift=n=>{const d=pd(CAL.sel);if(CAL.mode==='month'){d.setDate(1);d.setMonth(d.getMonth()+n)}else d.setDate(d.getDate()+n*(CAL.mode==='week'?7:1));CAL.sel=iso(d);render()};
 const item=e=>`<div class="task"><b class="mono">${esc(e.time||'--:--')}</b><span class="t">${esc(e.title)}</span><button class="btn sm" data-ee="${e.id}">${rawIcon('edit')}</button><button class="btn sm" data-ed="${e.id}">${rawIcon('trash')}</button></div>`;
 const block=d=>`<div><small style="color:var(--mu)">${pd(d).toLocaleDateString(S.lang==='uz'?'uz-UZ':S.lang,{weekday:'long',day:'numeric',month:'long'})}</small>${evs(d).map(item).join('')||`<div class="empty" style="padding:8px">${T().noEv}</div>`}</div>`;
 const sd=pd(CAL.sel);let body='';
 if(CAL.mode==='month'){const f=new Date(sd.getFullYear(),sd.getMonth(),1),off=(f.getDay()+6)%7,start=new Date(f);start.setDate(1-off);
  body=`<div class="cal">${T().wdays.split(' ').map(w=>`<div class="wd">${w}</div>`).join('')}${Array.from({length:42},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const k=iso(d),n=evs(k).length;
   return `<button class="cd ${k===CAL.sel?'sel':''} ${k===day()?'today':''} ${d.getMonth()!==sd.getMonth()?'mute':''}" data-k="${k}"><b>${d.getDate()}</b>${n?'<i></i>':''}</button>`}).join('')}</div><div style="margin-top:14px">${block(CAL.sel)}</div>`}
 else if(CAL.mode==='week'){const d=new Date(sd);d.setDate(d.getDate()-(d.getDay()+6)%7);body=Array.from({length:7},(_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return block(iso(x))}).join('')}
 else body=block(CAL.sel);
 v.innerHTML=`<div class="card"><div class="row"><button class="btn" id="cp">‹</button><b class="mono" style="flex:1;text-align:center">${sd.toLocaleDateString(S.lang==='uz'?'uz-UZ':S.lang,CAL.mode==='month'?{month:'long',year:'numeric'}:{dateStyle:'medium'})}</b><button class="btn" id="cn">›</button>
 <button class="btn" id="ct">${T().today}</button><select id="cm">${['month','week','dayv'].map(k=>`<option value="${k==='dayv'?'day':k}" ${CAL.mode===(k==='dayv'?'day':k)?'selected':''}>${T()[k]}</option>`).join('')}</select></div>${body}</div>
 <div class="card" style="margin-top:16px"><div class="row"><input id="et" placeholder="${T().evTitle}" maxlength="80"><input id="ed" type="date" value="${CAL.sel}" style="flex:0"><input id="eh" type="time" style="flex:0" aria-label="${T().time}"></div>
 <div class="row" style="margin-top:8px"><label><input type="checkbox" id="er"> ${T().remMe}</label><button class="btn pri" id="ea">${T().addEv}</button></div></div>`;
 $('#cp').onclick=()=>shift(-1);$('#cn').onclick=()=>shift(1);$('#ct').onclick=()=>{CAL.sel=day();render()};$('#cm').onchange=e=>{CAL.mode=e.target.value;render()};
 v.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{CAL.sel=b.dataset.k;Sound.beep(560);render()});
 $('#ea').onclick=()=>{const t=$('#et').value.trim();if(!t||!$('#ed').value)return;S.events.push({id:Date.now(),title:t,date:$('#ed').value,time:$('#eh').value,rem:$('#er').checked&&!!$('#eh').value});saveEv();CAL.sel=$('#ed').value;Sound.beep(700);render()};
 v.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{S.events=S.events.filter(e=>e.id!=b.dataset.ed);saveEv();render()});
 v.querySelectorAll('[data-ee]').forEach(b=>b.onclick=async()=>{const e=S.events.find(x=>x.id==b.dataset.ee),r=await modal(T().edit,[{k:'title',label:T().evTitle,value:e.title},{k:'date',label:T().dl,type:'date',value:e.date},{k:'time',label:T().time,type:'time',value:e.time}]);if(r&&r.title.trim()&&r.date){Object.assign(e,{title:r.title.trim().slice(0,80),date:r.date,time:r.time,fired:0});saveEv();CAL.sel=r.date;render()}})};
views.rem=function(v){
 v.innerHTML=`<div class="card"><div class="row"><input id="rt" placeholder="${T().ph}" maxlength="80"><input id="ra" type="datetime-local" style="flex:0" aria-label="${T().at}"><button class="btn pri" id="rb">${T().addRem}</button></div>
 <div class="row" style="margin-top:8px"><button class="btn sm" id="rn">${T().notif}</button></div><div id="rl"></div></div>`;
 const list=window.__rl=()=>{const L=[...S.rems].sort((a,b)=>a.at.localeCompare(b.at));
  $('#rl').innerHTML=L.map(r=>`<div class="task ${r.fired?'done':''}"><span class="t">${esc(r.title)}<br><small>${esc(r.at.replace('T',' '))}</small></span><span class="tag ${r.fired?'p-low':'p-med'}">${r.fired?T().fired:T().pending}</span><button class="btn sm" data-e="${r.id}">${rawIcon('edit')}</button><button class="btn sm" data-d="${r.id}">${rawIcon('trash')}</button></div>`).join('')||`<div class="empty">${T().empty}</div>`;
  $('#rl').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.rems=S.rems.filter(r=>r.id!=b.dataset.d);saveRem();list()});
  $('#rl').querySelectorAll('[data-e]').forEach(b=>b.onclick=async()=>{const r=S.rems.find(x=>x.id==b.dataset.e),n=await ask(T().editPrompt,r.title);if(n&&n.trim()){r.title=n.trim().slice(0,80);saveRem();list()}})};
 $('#rb').onclick=()=>{const t=$('#rt').value.trim(),a=$('#ra').value;if(!t||!a)return;S.rems.push({id:Date.now(),title:t,at:a,fired:0});saveRem();$('#rt').value='';Sound.beep(700);list()};
 $('#rn').onclick=async()=>{try{const p=await Notification.requestPermission();toast(p==='granted'?T().notifOk:T().notifNo)}catch(e){toast(T().notifNo)}};list()};
let STM=7;
views.stats=function(v){const days=Array.from({length:STM},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(STM-1-i));return d}).map(d=>{const k=iso(d);return{k,l:d.getDate(),f:(S.focus[k]||{}).min||0,t:S.tasks.filter(x=>x.doneAt===k).length}});
 const sum=a=>a.reduce((x,y)=>x+y,0),mx=a=>Math.max(1,...a);
 const chart=(key,title)=>`<div class="card"><h3>${title}</h3><div class="chart">${days.map((d,i)=>`<div class="col" title="${d.k}: ${d[key]}"><i style="height:${d[key]/mx(days.map(x=>x[key]))*100}%"></i><small>${STM===7||i%5===0?d.l:''}</small></div>`).join('')}</div></div>`;
 v.innerHTML=`<div class="row" style="margin-bottom:14px"><button class="btn ${STM===7?'pri':''}" data-n="7">${T().d7}</button><button class="btn ${STM===30?'pri':''}" data-n="30">${T().d30}</button></div>
 <div class="grid"><div class="card"><div class="card-title">${iconBadge('tasks',true)}<span>${T().tDone}</span></div><div class="big">${sum(days.map(d=>d.t))}</div></div><div class="card"><div class="card-title">${iconBadge('focus',true)}<span>${T().fMin}</span></div><div class="big">${sum(days.map(d=>d.f))}</div></div>
 <div class="card"><div class="card-title">${iconBadge('cal',true)}<span>${T().events}</span></div><div class="big">${S.events.filter(e=>e.date>=days[0].k&&e.date<=days[days.length-1].k).length}</div></div></div>
 <div class="grid" style="margin-top:16px">${chart('f',T().fMin)}${chart('t',T().tDone)}</div>`;
 v.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{STM=+b.dataset.n;render()})};
