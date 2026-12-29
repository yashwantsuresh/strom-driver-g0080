import {rng} from './math.js';
export class Effects {
  constructor(){this.random=rng(4409);this.particles=[];this.rain=Array.from({length:390},()=>({x:this.random()*1200,y:this.random()*720,z:.35+this.random()*.7}));this.skids=[];this.shake=0;this.flash=0;this.lastSkid=null;}
  burst(x,y,type,n=24){for(let i=0;i<n;i++){const a=this.random()*Math.PI*2,v=20+this.random()*130;this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+this.random()*.65,max:1,size:1+this.random()*3,color:type==='spark'?'#a9f5ff':type==='nitro'?'#5ce8ff':'#b0b8cd'});}}
  impact(x,y,large=true){this.shake=large?13:6;this.flash=large?.22:.07;this.burst(x,y,'spark',large?38:16);}
  update(dt,car,rain){
    this.shake=Math.max(0,this.shake-dt*35);this.flash=Math.max(0,this.flash-dt);
    for(const r of this.rain){r.x-=dt*220*r.z;r.y+=dt*600*r.z;if(r.y>750){r.y=-30;r.x=this.random()*1250;}if(r.x< -40)r.x=1230;}
    if(car?.speed>20){
      for(let i=0;i<(car.boosting?3:2);i++){const a=car.angle,side=i%2===0?1:-1,x=car.x-Math.cos(a)*17-Math.sin(a)*side*7,y=car.y-Math.sin(a)*17+Math.cos(a)*side*7;this.particles.push({x,y,vx:-Math.cos(a)*(car.speed*.45+this.random()*20)+(this.random()-.5)*35,vy:-Math.sin(a)*(car.speed*.45+this.random()*20)+(this.random()-.5)*35,life:.17+this.random()*.38,max:1,size:car.drifting?5+this.random()*5:1+this.random()*2,color:car.boosting?'#55f4ff':car.drifting?'#929caf':'#91c7e9'});}
      if(car.drifting){if(this.lastSkid)this.skids.push({a:this.lastSkid,b:{x:car.x,y:car.y},life:4});this.lastSkid={x:car.x,y:car.y};}else this.lastSkid=null;
    }
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0).slice(-700);
    for(const s of this.skids)s.life-=dt;this.skids=this.skids.filter(s=>s.life>0).slice(-240);
  }
  under(ctx){for(const s of this.skids){ctx.strokeStyle='rgba(0,0,0,'+(s.life/4*.35)+')';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(s.a.x,s.a.y);ctx.lineTo(s.b.x,s.b.y);ctx.stroke();}for(const p of this.particles){ctx.globalAlpha=Math.min(p.life*1.3,.75);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  weather(ctx,intensity,time,reduced){const n=Math.floor(this.rain.length*intensity);ctx.lineWidth=.85;
    for(let i=0;i<n;i++){const r=this.rain[i];ctx.strokeStyle='rgba(160,203,240,'+(r.z*.22)+')';ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(r.x-8*r.z,r.y+22*r.z);ctx.stroke();}
    if(this.flash&&!reduced){ctx.fillStyle='rgba(167,198,255,'+this.flash*.43+')';ctx.fillRect(0,0,1200,720);}
    const v=ctx.createRadialGradient(600,360,220,600,360,700);v.addColorStop(0,'transparent');v.addColorStop(1,'#02040ca0');ctx.fillStyle=v;ctx.fillRect(0,0,1200,720);
  }
}
