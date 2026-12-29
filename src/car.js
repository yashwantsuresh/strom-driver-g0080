import {clamp,angleDiff,lerp} from './math.js';
export class Car {
  constructor(track){Object.assign(this,track.at(.01));this.vx=0;this.vy=0;this.speed=0;this.health=100;this.nitro=65;this.invuln=0;this.slow=0;this.drifting=false;this.boosting=false;this.offroad=false;this.wrong=false;this.collisions=0;this.hitCount=0;}
  damage(amount){if(this.invuln>0)return false;this.health=clamp(this.health-amount,0,100);this.invuln=1.35;this.slow=.8;this.vx*=.48;this.vy*=.48;this.hitCount++;return true;}
  recharge(amount){this.nitro=clamp(this.nitro+amount,0,100);}
  update(dt,keys,track){
    this.invuln=Math.max(0,this.invuln-dt);this.slow=Math.max(0,this.slow-dt);
    const near=track.nearest(this.x,this.y), half=track.width/2;
    this.offroad=near.dist>half-5;
    const puddle=track.puddles.some(p=>Math.hypot(p.x-this.x,p.y-this.y)<p.rx);
    let forward=this.vx*Math.cos(this.angle)+this.vy*Math.sin(this.angle);
    const steering=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    const accel=keys.has('KeyW')||keys.has('ArrowUp'),brake=keys.has('KeyS')||keys.has('ArrowDown');
    this.drifting=keys.has('Space')&&Math.abs(forward)>48&&!!steering;
    this.boosting=(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&accel&&this.nitro>0&&!this.offroad&&!this.slow;
    if(this.boosting)this.nitro=Math.max(0,this.nitro-31*dt);
    const max=this.slow?100:this.offroad?86:this.boosting?300:225;
    const direction=forward< -5?-1:1;
    this.angle+=steering*direction*(this.drifting?3.2:2.85)*clamp(Math.abs(forward)/58,.16,1)*dt;
    const power=accel?(this.boosting?220:155):brake?(forward>4?-310:-108):0;
    forward=clamp(forward+power*dt,-78,max);
    forward*=Math.pow(accel||brake?.993:.965,dt*60);
    const lateral=-this.vx*Math.sin(this.angle)+this.vy*Math.cos(this.angle);
    const slip=lateral*Math.pow(this.drifting?.963:puddle?.89:.77,dt*60);
    this.vx=forward*Math.cos(this.angle)-slip*Math.sin(this.angle);
    this.vy=forward*Math.sin(this.angle)+slip*Math.cos(this.angle);
    this.x+=this.vx*dt;this.y+=this.vy*dt;
    const after=track.nearest(this.x,this.y);
    let collision=false;
    if(after.dist>half+25){
      const ratio=(half+19)/after.dist;this.x=after.x+(this.x-after.x)*ratio;this.y=after.y+(this.y-after.y)*ratio;
      if(Math.abs(forward)>50&&this.damage(7)){this.collisions++;collision=true;}this.vx*=.5;this.vy*=.5;
    }
    this.speed=Math.hypot(this.vx,this.vy);this.wrong=Math.abs(angleDiff(this.angle,after.angle))>Math.PI*.65&&this.speed>32&&forward>0;
    this.gear=forward< -4?'R':this.speed<5?'N':String(clamp(Math.ceil(this.speed/48),1,6));
    return {collision,near:after,slip:Math.abs(slip),puddle};
  }
}
