import {rng} from './math.js';
export const WORLD_W=1200,WORLD_H=720;
export function loadImage(path){const image=new Image();image.src=path;return image;}
export const terrains=['coast','industry','city'].map(id=>loadImage('./assets/'+id+'.webp'));
function glow(ctx,x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);}
function pine(ctx,x,y,s){ctx.save();ctx.translate(x,y);ctx.fillStyle='#040b14a0';ctx.beginPath();ctx.ellipse(6,9,s*1.1,s*.65,.8,0,Math.PI*2);ctx.fill();for(let i=0;i<5;i++){ctx.fillStyle=['#102832','#162f3f','#1a3944'][i%3];ctx.beginPath();ctx.moveTo(0,-s*1.25+i*s*.25);ctx.lineTo(s*.65+i*1.5,i*s*.2);ctx.lineTo(-s*.65-i*1.5,i*s*.2);ctx.closePath();ctx.fill();}ctx.restore();}
function warehouse(ctx,x,y,s,index,random){ctx.save();ctx.translate(x,y);ctx.rotate(index%2?-.07:.1);
  ctx.fillStyle='#030711b0';ctx.fillRect(7,12,s*1.6,s);
  const roof=ctx.createLinearGradient(-s*.8,-s*.5,s*.8,s*.5);roof.addColorStop(0,'#294052');roof.addColorStop(.5,'#101b2a');roof.addColorStop(1,'#324155');ctx.fillStyle=roof;ctx.strokeStyle='#46677f';ctx.lineWidth=1.2;ctx.fillRect(-s*.8,-s*.5,s*1.6,s);ctx.strokeRect(-s*.8,-s*.5,s*1.6,s);
  ctx.strokeStyle='#54667955';for(let v=-s*.72;v<s*.72;v+=7){ctx.beginPath();ctx.moveTo(v,-s*.45);ctx.lineTo(v,s*.45);ctx.stroke();}
  ctx.fillStyle='#071323';ctx.fillRect(-s*.42,-s*.2,s*.84,s*.4);ctx.strokeStyle='#5f8496';ctx.strokeRect(-s*.42,-s*.2,s*.84,s*.4);
  ctx.fillStyle=index===2?'#8e52ff':'#ffbd64';for(let i=0;i<5;i++)if(random()>.2)ctx.fillRect(-s*.65+i*s*.29,s*.52,6,2.8);
  if(index===2){ctx.strokeStyle='#7de9ff';ctx.lineWidth=1.8;ctx.strokeRect(-s*.72,-s*.42,s*1.44,s*.84);ctx.fillStyle='#123753';ctx.fillRect(-s*.24,-s*.33,s*.48,s*.66);ctx.fillStyle='#f6d5ff';ctx.fillRect(-3,-s*.35,6,3);}
  ctx.restore();glow(ctx,x,y,s*1.8,index===2?'#b14cff12':'#ffab3a0d');
}
export function drawTerrain(ctx,track){
  const r=rng(track.level.seed),idx=track.index;
  const g=ctx.createLinearGradient(0,0,WORLD_W,WORLD_H);g.addColorStop(0,idx===0?'#182f39':'#202837');g.addColorStop(.5,'#080e1a');g.addColorStop(1,idx===2?'#181333':'#111d28');ctx.fillStyle=g;ctx.fillRect(0,0,WORLD_W,WORLD_H);
  const img=terrains[idx];if(img.complete&&img.naturalWidth){ctx.globalAlpha=.92;ctx.drawImage(img,0,0,WORLD_W,WORLD_H);ctx.globalAlpha=1;}
  for(let i=0;i<1600;i++){const x=r()*WORLD_W,y=r()*WORLD_H;if(track.nearest(x,y).dist<track.width/2+18)continue;ctx.strokeStyle=r()>.5?'#7693ac0e':'#00000038';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+r()*9,y+r()*4);ctx.stroke();}
  for(let i=0;i<(img.complete&&img.naturalWidth?34:160);i++){const x=r()*1160+20,y=r()*680+20,s=8+r()*17;if(track.nearest(x,y).dist<track.width/2+s*2.1)continue;if(idx===0||idx===1&&r()<.55)pine(ctx,x,y,s);else warehouse(ctx,x,y,s*(idx===2?1.35:1.1),idx,r);}
  if(idx===0){for(let i=0;i<11;i++){const y=70+i*57,x=21+9*Math.sin(i);ctx.strokeStyle='#8fd9e628';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,13,27,-.25,Math.PI*.4,Math.PI*1.55);ctx.stroke();}}
  if(idx===1){for(let i=0;i<6;i++){const x=410+i*35,y=655;ctx.fillStyle='#2a4054';ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#7895a5';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#121d2b';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();}}
  for(let i=0;i<15;i++){const x=r()*1200,y=r()*720;if(track.nearest(x,y).dist>85)glow(ctx,x,y,75,idx===2?'#9b39fa18':idx===1?'#fa9a3014':'#41beff12');}
}
export function animateScenery(ctx,track,time,blackout){if(track.index!==2||blackout)return;
  for(let i=0;i<6;i++){const p=track.at((i+.22)/6,i%2?95:-95),pulse=.55+.45*Math.sin(time*2+i);if(track.nearest(p.x,p.y).dist<75)continue;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.shadowColor='#f15bff';ctx.shadowBlur=15;ctx.fillStyle='#301c50';ctx.fillRect(-25,-8,50,16);ctx.strokeStyle='#cd8dff';ctx.strokeRect(-25,-8,50,16);ctx.globalAlpha=pulse;ctx.fillStyle='#ffd6ff';ctx.font='700 9px monospace';ctx.textAlign='center';ctx.fillText(['VOLT','NIGHT','ION','RUSH','NOVA','GO70'][i],0,3);ctx.restore();}
} 

