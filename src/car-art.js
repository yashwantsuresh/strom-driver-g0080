import {loadImage} from './scenery.js';
const sprite=loadImage('./assets/car.webp');
export function drawCar(ctx,car,time){
  ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.angle);
  ctx.fillStyle='#000a';ctx.beginPath();ctx.ellipse(4,4,26,12,0,0,Math.PI*2);ctx.fill();
  const head=ctx.createLinearGradient(17,0,115,0);head.addColorStop(0,'#c6f9ff78');head.addColorStop(.35,'#90e8ff2e');head.addColorStop(1,'#2faaff00');ctx.fillStyle=head;
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(18,side*7);ctx.lineTo(111,side*39);ctx.lineTo(111,side*-7);ctx.closePath();ctx.fill();}
  const under=ctx.createRadialGradient(0,0,1,0,0,30);under.addColorStop(0,'#04bfff3a');under.addColorStop(1,'transparent');ctx.fillStyle=under;ctx.fillRect(-30,-30,60,60);
  if(car.invuln>0&&Math.floor(time*10)%2)ctx.globalAlpha=.65;
  if(sprite.complete&&sprite.naturalWidth)ctx.drawImage(sprite,-23,-12,46,24);
  else{
    const metal=ctx.createLinearGradient(0,-12,0,12);metal.addColorStop(0,'#c5eaff');metal.addColorStop(.4,'#5d8aa7');metal.addColorStop(.6,'#263a4c');metal.addColorStop(1,'#aed9f0');ctx.fillStyle=metal;ctx.strokeStyle='#091521';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-22,-9);ctx.lineTo(12,-11);ctx.quadraticCurveTo(24,-8,24,0);ctx.quadraticCurveTo(24,8,12,11);ctx.lineTo(-22,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#0e2638';ctx.beginPath();ctx.moveTo(-8,-7);ctx.lineTo(6,-7);ctx.lineTo(12,-4);ctx.lineTo(12,4);ctx.lineTo(6,7);ctx.lineTo(-8,7);ctx.closePath();ctx.fill();
  }
  ctx.globalAlpha=1;ctx.shadowBlur=9;ctx.shadowColor='#69dfff';ctx.fillStyle='#b9ffff';ctx.fillRect(17,-8,4,2);ctx.fillRect(17,6,4,2);ctx.shadowColor='#ff325d';ctx.fillStyle='#ff5876';ctx.fillRect(-21,-8,3,5);ctx.fillRect(-21,3,3,5);
  if(car.boosting){ctx.shadowColor='#47dbff';ctx.fillStyle='#9bffff';for(const y of [-5,5]){ctx.beginPath();ctx.moveTo(-19,y-2);ctx.lineTo(-43-Math.sin(time*52)*9,y);ctx.lineTo(-19,y+2);ctx.fill();}}
  ctx.restore();
}
