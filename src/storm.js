import {rng,clamp,wrap,distance} from './math.js';
export class Storm {
  constructor(track){this.track=track;this.random=rng(track.level.seed);this.hazards=[];this.time=0;this.blackout=0;this.lap=0;this.relocate(0);}
  relocate(lap){
    this.lap=lap;this.hazards=[];
    const {level,index}=this.track;
    const count=index===0?Math.min(3,lap+1):level.hazards+(lap===level.laps-1?1:0);
    const base=this.random()*.15;
    for(let i=0;i<count;i++){
      const progress=wrap(.18+base+i/count,1);
      this.hazards.push({progress,side:this.random()<.5?-1:1,offset:0,cycle:-i*.52-(index===0&&lap===0?1.5:0),radius:18+(index===2?2:0),stage:'idle',nearest:Infinity,resolved:false,kind:i===count-1&&index===2&&lap>1?'debris':'lightning',seed:this.random()*1000});
    }
  }
  update(dt,car,carProgress){
    this.time+=dt;this.blackout=Math.max(0,this.blackout-dt);
    const {index,level}=this.track, events=[];
    const final=this.lap===level.laps-1;
    const period=level.period-(final&&index===2?.6:0);
    for(const h of this.hazards){
      h.cycle+=dt;
      // Lane-space envelope leaves a continuous opposite lane at every point.
      h.offset=h.side*(24+(index>0?6*Math.sin(this.time*1.2+h.seed):0));
      const p=this.track.at(h.progress,h.offset);Object.assign(h,p);
      if(h.cycle>=period){
        h.cycle-=period;h.resolved=false;h.nearest=Infinity;h.hit=false;
      }
      const previous=h.stage;
      h.stage=h.cycle<0?'idle':h.cycle<period-2.1?'idle':h.cycle<period-1.05?'warning':h.cycle<period-.36?'charging':'strike';
      const d=distance(car,h);
      if(h.stage==='warning'||h.stage==='charging')h.nearest=Math.min(h.nearest,d);
      if(h.stage==='strike'){
        if(previous!=='strike'){
          events.push({type:'strike',hazard:h});
          if(index===2&&this.random()<.15)this.blackout=.75;
        }
        if(!h.hit&&d<h.radius+10){h.hit=true;if(car.damage(index===2?22:18))events.push({type:'hit',hazard:h});}
        if(!h.resolved&&h.cycle>period-.075){h.resolved=true;if(!h.hit&&h.nearest<105){events.push({type:h.nearest<h.radius+30?'perfect':'dodge',hazard:h});}}
      }
    }
    return events;
  }
}
