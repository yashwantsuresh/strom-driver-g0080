import {clamp} from './math.js';
export class RaceState {
  constructor(track){this.track=track;this.elapsed=0;this.lap=0;this.checkpoint=1;this.lapStart=0;this.best=Infinity;this.score=0;this.combo=1;this.streak=0;this.damageAtLap=0;this.dodges=0;this.perfect=0;this.drifts=0;this.cleanLaps=0;this.progress=.01;this.finished=false;this.lapTimes=[];this.driftBank=0;}
  award(points,combo=true){const total=Math.round(points*(combo?this.combo:1));this.score=Math.max(0,this.score+total);return total;}
  reward(type,car){
    if(type==='hit'||type==='collision'){this.combo=1;this.streak=0;this.award(type==='collision'?-100:-150,false);return type==='hit'?'LIGHTNING HIT −150':'COLLISION −100';}
    if(type==='perfect'||type==='dodge'){
      this.dodges++;if(type==='perfect')this.perfect++;
      const n=this.award(type==='perfect'?250:100);this.streak++;this.combo=clamp(1+Math.floor(this.streak/3)*.5,1,4);car.recharge(type==='perfect'?20:11);
      return (type==='perfect'?'PERFECT DODGE':'DODGE')+' +'+n;
    }
  }
  update(dt,car,info){
    this.elapsed+=dt;const events=[];const now=info.near.progress,delta=now-this.progress;
    const forward=delta>=0&&delta<.12||delta<-.88;
    if(forward&&!car.wrong&&!car.offroad){
      const threshold=this.checkpoint/4;
      const crossed=threshold===1?this.progress>.85&&now<.15:this.progress<threshold&&now>=threshold&&now< threshold+.12;
      if(crossed){
        if(this.checkpoint===4){
          const t=this.elapsed-this.lapStart;this.best=Math.min(this.best,t);this.lapTimes.push(t);this.lapStart=this.elapsed;this.lap++;this.checkpoint=1;this.award(500,false);let clean=car.hitCount===this.damageAtLap;
          if(clean){this.award(1000,false);this.cleanLaps++;car.recharge(25);}this.damageAtLap=car.hitCount;car.recharge(12);this.finished=this.lap>=this.track.level.laps;events.push({type:'lap',clean});
        }else{this.checkpoint++;events.push({type:'checkpoint'});}
      }
    }
    this.progress=now;
    if(car.drifting&&!car.offroad&&info.slip>10){
      this.driftBank+=dt;if(this.driftBank>=.65){this.driftBank-=.65;this.drifts++;this.award(35);car.recharge(5);events.push({type:'drift'});}
    }else this.driftBank=0;
    return events;
  }
  stars(car){return car.health>=75&&this.cleanLaps>=this.track.level.laps*.6?3:car.health>=35?2:1;}
}
