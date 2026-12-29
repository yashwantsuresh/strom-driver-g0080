import test from 'node:test';
import assert from 'node:assert/strict';
import {Track,LEVELS} from '../src/tracks.js';
import {Car} from '../src/car.js';
import {RaceState} from '../src/race-state.js';
import {Storm} from '../src/storm.js';
import {Storage} from '../src/storage.js';
import {angleDiff,distance} from '../src/math.js';
const DT=1/120;
for(let index=0;index<3;index++){
  test(LEVELS[index].name+' completes every lap with simulated driving inputs',()=>{
    const track=new Track(LEVELS[index],index),car=new Car(track),stats=new RaceState(track),storm=new Storm(track);
    let elapsed=0;
    while(elapsed<420&&!stats.finished&&car.health>0){
      const near=track.nearest(car.x,car.y),ahead=near.progress+(45+car.speed*.15)/track.length;
      const h=storm.hazards.find(h=>Math.abs(((h.progress-near.progress+1.5)%1)-.5)<.05);
      const target=track.at(ahead,h?-h.side*13:0),angle=angleDiff(Math.atan2(target.y-car.y,target.x-car.x),car.angle);
      const keys=new Set();if(car.speed<155||Math.abs(angle)<.14)keys.add('KeyW');if(car.speed>130&&Math.abs(angle)>.45)keys.add('KeyS');if(angle>.035)keys.add('KeyD');if(angle<-.035)keys.add('KeyA');
      const info=car.update(DT,keys,track);if(info.collision)stats.reward('collision',car);
      for(const e of storm.update(DT,car,info.near.progress))if(e.type!=='strike')stats.reward(e.type,car);
      for(const e of stats.update(DT,car,info))if(e.type==='lap')storm.relocate(stats.lap);
      elapsed+=DT;
    }
    assert.equal(stats.finished,true);assert.equal(stats.lap,LEVELS[index].laps);assert.equal(stats.lapTimes.length,LEVELS[index].laps);assert.ok(car.health>0);assert.ok(stats.score>0);assert.ok(Number.isFinite(stats.best));
    console.log('Completed',index+1,'laps',stats.lap,'seconds',elapsed.toFixed(2),'health',car.health,'score',stats.score);
  });
  test(LEVELS[index].name+' preserves an opposite hazard lane',()=>{
    const track=new Track(LEVELS[index],index),storm=new Storm(track),car=new Car(track);car.x=-500;car.y=-500;
    for(let lap=0;lap<LEVELS[index].laps;lap++){
      storm.relocate(lap);
      for(let frame=0;frame<100;frame++){
        storm.update(.1,car,0);
        for(const h of storm.hazards){
          const opposite=track.at(h.progress,-h.side*18);
          assert.ok(distance(opposite,h)>h.radius+10);
          if(h.secondary)assert.ok(distance(track.at(h.progress+.018,-h.side*18),h.secondary)>h.radius+10);
        }
      }
    }
  });
}
test('damage, invulnerability and scoring respect cooldown and multiplier',()=>{
 const track=new Track(LEVELS[0],0),car=new Car(track),stats=new RaceState(track);
 assert.equal(car.damage(18),true);assert.equal(car.damage(18),false);assert.equal(car.health,82);
 stats.reward('dodge',car);stats.reward('dodge',car);stats.reward('perfect',car);assert.equal(stats.score,450);assert.equal(stats.combo,1.5);
 stats.reward('hit',car);assert.equal(stats.score,300);assert.equal(stats.combo,1);
 for(let i=0;i<180;i++)car.update(DT,new Set(),track);
 assert.equal(car.damage(7),true);assert.equal(car.health,75);
});
test('checkpoints reject finish-line shortcut and wrong-way crossing',()=>{
 const track=new Track(LEVELS[0],0),car=new Car(track),stats=new RaceState(track);
 stats.progress=.98;stats.update(.1,car,{near:{progress:.01},slip:0});assert.equal(stats.lap,0);
 stats.progress=.24;car.wrong=true;stats.update(.1,car,{near:{progress:.26},slip:0});assert.equal(stats.checkpoint,1);
 car.wrong=false;stats.progress=.24;stats.update(.1,car,{near:{progress:.26},slip:0});assert.equal(stats.checkpoint,2);
});
test('storage unlocks next circuit, keeps personal records and saves settings',()=>{
 const data=new Map(),memory={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const storage=new Storage(memory);assert.equal(storage.data.unlocked,0);
 storage.complete(0,{score:1200,bestLap:12,time:40,stars:2});storage.complete(0,{score:1000,bestLap:10,time:35,stars:3});storage.settings({muted:true,reducedFlash:true});
 const saved=new Storage(memory);assert.equal(saved.data.unlocked,1);assert.deepEqual(saved.data.records[0],{score:1200,bestLap:10,time:35,stars:3});assert.equal(saved.data.settings.muted,true);assert.equal(saved.data.settings.reducedFlash,true);
});
test('acceleration, braking, reverse and nitro consume or restore resources',()=>{
 const track=new Track(LEVELS[0],0),car=new Car(track);for(let i=0;i<45;i++)car.update(DT,new Set(['KeyW','ShiftLeft']),track);assert.ok(car.speed>20);assert.ok(car.nitro<65);
 for(let i=0;i<140;i++)car.update(DT,new Set(['KeyS']),track);assert.equal(car.gear,'R');car.recharge(100);assert.equal(car.nitro,100);
});
