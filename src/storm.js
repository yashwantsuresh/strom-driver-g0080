import {rng,wrap,distance} from './math.js';
export class Storm {
  constructor(track){this.track=track;this.random=rng(track.level.seed);this.hazards=[];this.time=0;this.blackout=0;this.lap=0;this.relocate(0);}
  relocate(lap){
    this.lap=lap;this.hazards=[];const {level,index}=this.track;
    const count=index===0?Math.min(3,lap+1):level.hazards+(lap===level.laps-1?1:0),base=this.random()*.15;
    for(let i=0;i<count;i++){
      const progress=wrap(.18+base+i/count,1);
      const kind=index===2?(i===0?'chain':i===1?'barrier':i===2&&lap>0?'debris':'lightning'):'lightning';
      this.hazards.push({progress,baseProgress:progress,side:this.random()<.5?-1:1,offset:0,cycle:-i*.52-(index===0&&lap===0?1.5:0),radius:18+(index===2?2:0),stage:'idle',nearest:Infinity,approachSpeed:0,resolved:false,kind,seed:this.random()*1000,secondary:null});
    }
  }
  update(dt,car,carProgress){
    this.time+=dt;this.blackout=Math.max(0,this.blackout-dt);
    const {index,level}=this.track,events=[],final=this.lap===level.laps-1;
    const period=level.period-(final&&index===2?.6:0);
    for(const h of this.hazards){
      h.cycle+=dt;
      // All emitters remain in one side lane. Spacing leaves room to switch lanes.
      h.progress=wrap(h.baseProgress+(h.kind==='barrier'?.013*Math.sin(this.time*1.45):0),1);
      h.offset=h.side*(26+(index>0?5*Math.sin(this.time*1.2+h.seed):0));
      Object.assign(h,this.track.at(h.progress,h.offset));
      h.secondary=h.kind==='chain'?this.track.at(h.progress+.018,h.offset):null;
      if(h.cycle>=period){h.cycle-=period;h.resolved=false;h.nearest=Infinity;h.approachSpeed=0;h.hit=false;}
      const previous=h.stage;
      h.stage=h.cycle<0?'idle':h.cycle<period-2.1?'idle':h.cycle<period-1.05?'warning':h.cycle<period-.36?'charging':'strike';
      h.phase=h.stage==='warning'?(h.cycle-period+2.1)/1.05:h.stage==='charging'?(h.cycle-period+1.05)/.69:h.stage==='strike'?(h.cycle-period+.36)/.36:0;
      const d=Math.min(distance(car,h),h.secondary?distance(car,h.secondary):Infinity);
      if(h.stage==='warning'||h.stage==='charging'){h.nearest=Math.min(h.nearest,d);if(d<105)h.approachSpeed=Math.max(h.approachSpeed,car.speed);}
      if(h.stage==='strike'){
        if(previous!=='strike'){events.push({type:'strike',hazard:h});if(index===2&&this.random()<.15)this.blackout=.75;}
        if(!h.hit&&d<h.radius+10){h.hit=true;if(car.damage(index===2?22:18))events.push({type:'hit',hazard:h});}
        if(!h.resolved&&h.cycle>period-.075){h.resolved=true;if(!h.hit&&h.nearest<105&&h.approachSpeed>35&&car.speed>20)events.push({type:h.nearest<h.radius+30?'perfect':'dodge',hazard:h});}
      }
    }return events;
  }
}

