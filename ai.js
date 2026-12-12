const AI={provider:'local',providers:{
 local:{async ask(q,ctx){
  const s=q.toLowerCase(),o=ctx.tasks.filter(t=>!t.done);
  const am=q.match(/^(?:add|qo'?sh|добав\w*)[:\s]+(.+)/i);if(am){ctx.addTask(am[1]);return '✓ '+am[1]}
  if(/plan|reja|план|rejala/.test(s)){const top=[...o].sort((a,b)=>'hml'.indexOf(a.p[0])-'hml'.indexOf(b.p[0])).slice(0,4);
   return top.length?'09:00 Focus 25m\n'+top.map((t,i)=>`${9+i*1}:30 → ${t.title}`).join('\n')+'\n13:00 Break 15m':ctx.T.empty}
  if(/task|vazifa|задач/.test(s))return o.length?o.map(t=>'• '+t.title).join('\n'):ctx.T.empty;
  if(/tip|maslahat|совет|product|samara/.test(s))return ['Pomodoro: 25 / 5','Start with the hardest task.','One task at a time.'][Math.floor(Math.random()*3)];
  return `${o.length} · ${ctx.T.open}. ${ctx.T.focusToday}: ${ctx.focus}.`}}}

,async ask(q,ctx){const c=Store.get('aiCfg',{});if(c.url&&c.key&&!/^(add|qo'?sh|добав)/i.test(q)){try{return await this.providers.remote.ask(q,ctx,c)}catch(e){return '⚠ '+e.message+' — local demo:\n'+await this.providers.local.ask(q,ctx)}}return this.providers.local.ask(q,ctx)}};

AI.providers.remote={async ask(q,ctx,c){const sys='You are AI COMMANDER, a concise productivity assistant. Open tasks: '+ctx.tasks.filter(t=>!t.done).map(t=>t.title).join('; ')+'. Focus minutes today: '+ctx.focus+'.';
 const r=await fetch(c.url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+c.key},body:JSON.stringify({model:c.model,messages:[{role:'system',content:sys},{role:'user',content:q}]})});
 if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();return d.choices[0].message.content}};
