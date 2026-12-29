import {rng} from './math.js';
function stroke(ctx,track,width,color,dash=[]){track.trace(ctx);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();ctx.setLineDash([]);}
export function drawRoad(ctx,track){
  const w=track.width,r=rng(track.level.seed+300);
  stroke(ctx,track,w+27,'#03071099');stroke(ctx,track,w+18,'#405068');stroke(ctx,track,w+13,'#111e2e');stroke(ctx,track,w+7,'#8090a0');stroke(ctx,track,w+3,'#0a101a');stroke(ctx,track,w,'#253342');
  const wet=ctx.createLinearGradient(0,0,1200,720);wet.addColorStop(0,'#364961');wet.addColorStop(.35,'#151d32');wet.addColorStop(.7,'#33405a');wet.addColorStop(1,'#1a2641');stroke(ctx,track,w-7,wet);
  ctx.save();track.trace(ctx);ctx.globalCompositeOperation='source-over';ctx.lineWidth=w-8;
  for(let i=0;i<4200;i++){const s=r(),off=(r()-.5)*(w-10),p=track.at(s,off);ctx.strokeStyle=i%4?'#adc7e913':'#03081342';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.6+r()*2.8,p.y+.5*r());ctx.stroke();}
  ctx.restore();
  for(let side of [-1,1]){
    for(let i=0;i<230;i++){const p=track.at(i/230,side*(w/2-2)),q=track.at((i+.72)/230,side*(w/2-2));ctx.strokeStyle=i%2?'#b3d1e4bb':track.index===1?'#e08a46':'#57d9ec';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
    for(let i=0;i<45;i++){const p=track.at(i/45,side*(w/2+11));
      ctx.fillStyle='#030711';ctx.beginPath();ctx.arc(p.x+2,p.y+3,4,0,Math.PI*2);ctx.fill();
      const l=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,34);l.addColorStop(0,track.index===2?'#b46aff55':'#5ceaff50');l.addColorStop(1,'transparent');ctx.fillStyle=l;ctx.fillRect(p.x-34,p.y-34,68,68);
      ctx.fillStyle=track.index===2?'#e8b3ff':'#8df0ff';ctx.fillRect(p.x-2,p.y-2,4,4);
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);const refl=ctx.createLinearGradient(0,0,0,-side*39);refl.addColorStop(0,track.index===2?'#ce80ff75':'#69d8ff66');refl.addColorStop(1,'transparent');ctx.fillStyle=refl;ctx.fillRect(-6,side===1?-39:0,12,39);ctx.restore();
    }
  }
    for(let i=0;i<80;i++){
    const p=track.at(i/80,(r()-.5)*w*.7);
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
    const shimmer=ctx.createLinearGradient(-26,0,26,0);
    shimmer.addColorStop(0,'transparent');shimmer.addColorStop(.5,track.index===2?'#b78afc20':track.index===1?'#ffd4aa13':'#9be7ff19');shimmer.addColorStop(1,'transparent');
    ctx.fillStyle=shimmer;ctx.fillRect(-26,-2,52,4+r()*9);ctx.restore();
  }
  stroke(ctx,track,1.65,'#cedcf16b',[14,18]);
  for(const p of track.puddles){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle='#071625a0';ctx.strokeStyle='#7dbeff55';ctx.beginPath();ctx.ellipse(0,0,p.rx,p.ry,.1,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#b5efff33';ctx.beginPath();ctx.ellipse(2,-2,p.rx*.72,p.ry*.44,.1,0,Math.PI);ctx.stroke();ctx.restore();}
  const start=track.at(0);ctx.save();ctx.translate(start.x,start.y);ctx.rotate(start.angle);
  for(let j=0;j<10;j++)for(let i=0;i<2;i++){ctx.fillStyle=(i+j)%2?'#c5eafb':'#17202e';ctx.fillRect(i*6-6,-w/2+2+j*(w-4)/10,6,(w-4)/10);}
  ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillStyle='#83eafc';ctx.fillText('START / FINISH',0,-w/2-17);ctx.restore();
}
export function drawCheckpoint(ctx,track,state,time){
  const p=track.at(state.checkpoint/4),w=track.width;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
  ctx.strokeStyle='#50eaff99';ctx.setLineDash([3,8]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-w/2);ctx.lineTo(0,w/2);ctx.stroke();ctx.setLineDash([]);
  const t=.55+.45*Math.sin(time*3);ctx.fillStyle='#4cecff';ctx.globalAlpha=t;
  for(const y of [-w/2+1,w/2-1]){ctx.beginPath();ctx.moveTo(-7,y-5);ctx.lineTo(3,y);ctx.lineTo(-7,y+5);ctx.lineTo(-3,y);ctx.fill();}
  ctx.restore();
}

