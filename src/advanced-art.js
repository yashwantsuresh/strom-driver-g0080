import {drawHazard} from './storm-art.js';
import {rng} from './math.js';
export function drawAdvancedHazard(ctx,h,time,reduced){
  drawHazard(ctx,h,time,reduced);
  if(h.stage==='idle')return;
  if(h.secondary){drawHazard(ctx,{...h,...h.secondary,secondary:null},time,reduced);
    if(h.stage==='strike'||h.stage==='charging'){
      const r=rng(Math.floor(time*18)+25);ctx.save();ctx.strokeStyle='#abdfff';ctx.shadowColor='#48a9ff';ctx.shadowBlur=reduced?0:14;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(h.x,h.y);
      for(let i=1;i<=7;i++){const t=i/7;ctx.lineTo(h.x+(h.secondary.x-h.x)*t+(r()-.5)*9,h.y+(h.secondary.y-h.y)*t+(r()-.5)*9);}ctx.stroke();ctx.restore();
    }
  }
  if(h.kind==='barrier'){ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.angle);ctx.fillStyle='#0d1424';ctx.strokeStyle='#ffbf61';ctx.lineWidth=1.8;ctx.shadowColor='#ff8a3c';ctx.shadowBlur=7;
    ctx.beginPath();ctx.moveTo(-10,-14);ctx.lineTo(10,-14);ctx.lineTo(14,-7);ctx.lineTo(14,7);ctx.lineTo(10,14);ctx.lineTo(-10,14);ctx.lineTo(-14,7);ctx.lineTo(-14,-7);ctx.closePath();ctx.fill();ctx.stroke();ctx.clip();
    ctx.strokeStyle='#ff9d40';ctx.lineWidth=5;for(let x=-30;x<30;x+=9){ctx.beginPath();ctx.moveTo(x,-17);ctx.lineTo(x+23,17);ctx.stroke();}ctx.restore();
  }
  if(h.kind==='debris'){ctx.save();ctx.translate(h.x,h.y);const height=h.stage==='warning'?55:h.stage==='charging'?55*(1-h.phase):0;
    ctx.fillStyle='#03070bb0';ctx.beginPath();ctx.ellipse(1,1,15,10,0,0,Math.PI*2);ctx.fill();ctx.translate(-height*.18,-height);ctx.rotate(time*2);ctx.fillStyle='#374559';ctx.strokeStyle='#a1b5c9';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-11,-5);ctx.lineTo(-4,-13);ctx.lineTo(9,-10);ctx.lineTo(12,6);ctx.lineTo(-2,12);ctx.lineTo(-12,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#ffda7d';ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(7,-4);ctx.stroke();ctx.restore();
  }
}
