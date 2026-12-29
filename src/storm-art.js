import {rng} from './math.js';
export function drawHazard(ctx,h,time,reduced){
  if(h.stage==='idle')return;
  ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.angle);
  const warning=h.stage==='warning',strike=h.stage==='strike',color=warning?'#ff9b37':'#72ceff',radius=h.radius;
  const ground=ctx.createRadialGradient(0,0,1,0,0,radius*2);ground.addColorStop(0,warning?'#ff8c3740':'#39aaff65');ground.addColorStop(.55,warning?'#ff5d2827':'#448aff42');ground.addColorStop(1,'transparent');ctx.fillStyle=ground;ctx.fillRect(-radius*2,-radius*2,radius*4,radius*4);
  ctx.strokeStyle=color;ctx.lineWidth=1.7;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(0,0,radius+7,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  ctx.globalAlpha=.9;ctx.rotate(time*(warning?1.5:3));for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.arc(0,0,radius+2,.05,.65);ctx.lineWidth=3;ctx.stroke();}ctx.rotate(-time*(warning?1.5:3)-Math.PI*2);
  if(warning){ctx.fillStyle='#ffe0ac';ctx.font='bold 17px monospace';ctx.textAlign='center';ctx.fillText('!',0,6);}
  else{
    const r=rng(Math.floor(time*16)+Math.floor(h.seed)),bolt=(x,y,n,size)=>{ctx.beginPath();ctx.moveTo(0,0);for(let i=1;i<=n;i++)ctx.lineTo(x*i/n+(r()-.5)*size,y*i/n+(r()-.5)*size);ctx.stroke();};
    ctx.shadowColor='#4ab9ff';ctx.shadowBlur=reduced?3:16;ctx.strokeStyle=strike?'#e4f9ff':'#82dfff';ctx.lineWidth=strike?2.6:1.1;
    const n=strike?7:4;
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+time*.1,len=strike?25+r()*24:12+r()*10;bolt(Math.cos(a)*len,Math.sin(a)*len,4,strike?15:7);}
    if(strike){ctx.lineWidth=3.8;bolt(-26,-125,8,26);ctx.lineWidth=1.3;bolt(34,-68,5,14);ctx.fillStyle='#e8ffff';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();}
  }ctx.restore();
}
