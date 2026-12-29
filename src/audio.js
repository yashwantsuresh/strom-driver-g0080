export class Audio {
  constructor(settings){this.settings=settings;this.ctx=null;}
  start(){
    if(this.ctx){this.ctx.resume();return;}
    try{
      const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C();const c=this.ctx;
      this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination);
      this.engine=c.createOscillator();this.engine.type='sawtooth';this.engine.frequency.value=43;
      this.engineFilter=c.createBiquadFilter();this.engineFilter.type='lowpass';this.engineFilter.frequency.value=250;
      this.engineGain=c.createGain();this.engineGain.gain.value=0;this.engine.connect(this.engineFilter).connect(this.engineGain).connect(this.master);this.engine.start();
      const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=buffer.getChannelData(0);
      let last=0;for(let i=0;i<a.length;i++){last=(last+(Math.random()*2-1)*.12)/1.12;a[i]=last*4;}
      this.noiseBuffer=buffer;this.noise=c.createBufferSource();this.noise.buffer=buffer;this.noise.loop=true;
      this.rainFilter=c.createBiquadFilter();this.rainFilter.type='highpass';this.rainFilter.frequency.value=650;
      this.rainGain=c.createGain();this.rainGain.gain.value=0;this.noise.connect(this.rainFilter).connect(this.rainGain).connect(this.master);this.noise.start();
    }catch{}
  }
  update(car=null,rain=0){if(!this.ctx||!this.master)return;const t=this.ctx.currentTime;const set=(p,v)=>p.setTargetAtTime(v,t,.08);
    set(this.master.gain,this.settings.muted?0:this.settings.volume*.65);
    set(this.engine.frequency,car?40+car.speed*1.05:40);set(this.engineFilter.frequency,car?180+car.speed*3:180);
    set(this.engineGain.gain,car?.speed>2?.045+car.speed*.00018:car?.012:0);
    set(this.rainGain.gain,rain*.18+(car?.drifting?.13:0)+(car?.boosting?.1:0));
  }
  pulse(type='ui'){if(!this.ctx||!this.master)return;const c=this.ctx,t=c.currentTime,thunder=type==='strike'||type==='hit'||type==='collision',g=c.createGain();g.connect(this.master);
    g.gain.setValueAtTime(thunder?.33:.09,t);g.gain.exponentialRampToValueAtTime(.001,t+(thunder?.85:.22));
    if(thunder){const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=this.noiseBuffer;f.type='lowpass';f.frequency.setValueAtTime(type==='strike'?1100:450,t);f.frequency.exponentialRampToValueAtTime(75,t+.65);s.connect(f).connect(g);s.start();s.stop(t+.9);}
    else{const o=c.createOscillator();o.type='triangle';o.frequency.setValueAtTime(type==='checkpoint'?550:310,t);o.frequency.exponentialRampToValueAtTime(type==='ui'?460:900,t+.14);o.connect(g);o.start();o.stop(t+.25);}
  }
}
