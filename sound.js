const Sound={ctx:null,amb:null,on:Store.get('soundOn',true),vol:Store.get('vol',0.4),ui:Store.get('ui',true),ambOn:Store.get('ambOn',true),
 init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.ambience()}catch(e){}},
 ambience(){if(!this.ctx||!this.on||!this.ambOn)return;if(this.amb)return;const g=this.ctx.createGain();g.gain.value=this.vol*0.05;
  [55,82.4,110.3].forEach(f=>{const o=this.ctx.createOscillator();o.type='sine';o.frequency.value=f;o.connect(g);o.start()});
  g.connect(this.ctx.destination);this.amb=g},
 beep(f=660,d=.08){if(!this.on||!this.ui||!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(this.vol*.22,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,this.ctx.currentTime+d);o.connect(g);g.connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+d)},
 prefs(ui,amb){this.ui=ui;this.ambOn=amb;Store.set('ui',ui);Store.set('ambOn',amb);if(this.amb)this.amb.gain.value=amb&&this.on?this.vol*.05:0;else if(amb)this.ambience()},
 alert(){this.beep(880,.15);setTimeout(()=>this.beep(1175,.2),160)},
 set(on,vol){this.on=on;this.vol=vol;Store.set('soundOn',on);Store.set('vol',vol);if(this.amb)this.amb.gain.value=on&&this.ambOn?vol*.05:0;else if(on)this.ambience()}
};
