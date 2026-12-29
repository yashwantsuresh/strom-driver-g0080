import {Track,LEVELS} from './tracks.js';
import {Car} from './car.js';
import {Storm} from './storm.js';
import {RaceState} from './race-state.js';
import {Renderer} from './renderer.js';
export class Game {
  constructor(index,canvas,settings,audio,input,onFinish,onNotice){
    this.index=index;this.track=new Track(LEVELS[index],index);this.car=new Car(this.track);this.storm=new Storm(this.track);this.stats=new RaceState(this.track);this.renderer=new Renderer(canvas,this.track,settings);
    Object.assign(this,{settings,audio,input,onFinish,onNotice,mode:'countdown',countdown:3,time:0,noticeTime:0,lastCount:4,tutorial:new Set()});
  }
  notice(text,duration=2){this.onNotice(text);this.noticeTime=duration;}
  pause(){if(['running','countdown'].includes(this.mode)){this.previousMode=this.mode;this.mode='paused';this.input.clear();this.audio.update();}}
  resume(){if(this.mode==='paused'){this.mode=this.previousMode;this.input.clear();}}
  update(dt){
    if(['paused','finished'].includes(this.mode))return;
    this.time+=dt;if(this.noticeTime>0){this.noticeTime-=dt;if(this.noticeTime<=0)this.onNotice('');}
    if(this.mode==='countdown'){this.countdown-=dt;const n=Math.ceil(this.countdown);if(n!==this.lastCount){this.lastCount=n;this.audio.pulse('ui');}if(this.countdown<=0){this.mode='running';this.notice(this.index===0?'GO! · HOLD W · STEER WITH A / D':'GO! · FOLLOW THE CHECKPOINTS',3);}return;}
    const {car,stats,track,storm}=this,info=car.update(dt,this.input.keys,track);
    if(info.collision){this.notice(stats.reward('collision',car));this.renderer.effects.impact(car.x,car.y,false);this.audio.pulse('collision');}
    for(const event of storm.update(dt,car,info.near.progress)){
      if(event.type==='strike'){this.audio.pulse('strike');this.renderer.effects.burst(event.hazard.x,event.hazard.y,'spark',12);}
      else{this.notice(stats.reward(event.type,car));if(event.type==='hit'){this.renderer.effects.impact(car.x,car.y);this.audio.pulse('hit');}else this.audio.pulse('checkpoint');}
    }
    for(const event of stats.update(dt,car,info)){
      if(event.type==='checkpoint')this.audio.pulse('checkpoint');
      if(event.type==='drift'&&this.noticeTime<=0)this.notice('DRIFT +35 · NITRO RECHARGE',.8);
      if(event.type==='lap'){this.audio.pulse('checkpoint');storm.relocate(stats.lap);this.notice(event.clean?'CLEAN LAP +1500 · STORM RELOCATING':'LAP +500 · STORM RELOCATING',2.4);}
    }
    const tutorial=(key,condition,text)=>{if(condition&&!this.tutorial.has(key)){this.tutorial.add(key);this.notice(text,3);}};
    if(this.index===0){tutorial('warning',stats.elapsed>4,'ORANGE WARNING → BLUE CHARGE → STRIKE');tutorial('drift',stats.elapsed>9,'SPACE + STEER TO DRIFT · SHIFT FOR NITRO');tutorial('more',stats.lap===1,'MULTIPLE STRIKES · KEEP TO THE CLEAR LANE');}
    if(this.index===2)tutorial('final',stats.lap===track.level.laps-1,'FINAL LAP · SURVIVE THE CHAIN STORM');
    if(stats.finished||car.health<=0){this.mode='finished';this.input.clear();this.audio.update();this.onFinish(stats.finished&&car.health>0);}
    else this.audio.update(car,track.level.rain*this.settings.weather);
  }
  render(dt){this.renderer.render(this,['paused','finished'].includes(this.mode)?0:dt);}
}
