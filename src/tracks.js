import { catmull, clamp, wrap } from './math.js';
export const LEVELS = [
 {name:'STROM INITIATION',sub:'COASTAL CIRCUIT',difficulty:'EASY',laps:3,width:113,rain:.48,period:5.6,hazards:1,seed:80,color:'#43d7ff',points:[[210,220],[385,145],[760,145],[978,215],[1030,390],[875,548],[610,575],[354,535],[197,420]]},
 {name:'TEMPEST CIRCUIT',sub:'INDUSTRIAL MOUNTAIN',difficulty:'MEDIUM',laps:5,width:102,rain:.78,period:4.4,hazards:2,seed:72,color:'#ffb760',points:[[170,225],[330,135],[560,185],[730,110],[990,175],[1043,360],[858,394],[887,566],[595,587],[500,365],[310,560],[160,440]]},
 {name:'THUNDER APOCALYPSE',sub:'NEON MEGACITY',difficulty:'EXTREME',laps:7,width:105,rain:1,period:3.8,hazards:3,seed:44,color:'#cf8bff',points:[[170,240],[245,123],[520,125],[590,263],[790,263],[830,127],[1010,160],[1038,402],[943,555],[715,568],[620,452],[480,575],[250,570],[140,430]]}
];
export class Track {
  constructor(level,index){
    this.level=level;this.index=index;this.points=catmull(level.points);this.width=level.width;this.length=0;this.segments=[];
    for(let i=0;i<this.points.length;i++){
      const a=this.points[i],b=this.points[(i+1)%this.points.length],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
      this.segments.push({a,b,dx,dy,len,start:this.length,angle:Math.atan2(dy,dx)});this.length+=len;
    }
  }
  at(progress,offset=0){
    const s=wrap(progress,1)*this.length;const seg=this.segments.find(x=>x.start+x.len>s)||this.segments.at(-1);
    const t=(s-seg.start)/seg.len;
    return {x:seg.a.x+seg.dx*t-Math.sin(seg.angle)*offset,y:seg.a.y+seg.dy*t+Math.cos(seg.angle)*offset,angle:seg.angle};
  }
  nearest(x,y){
    let best={dist:Infinity};
    for(const s of this.segments){
      const t=clamp(((x-s.a.x)*s.dx+(y-s.a.y)*s.dy)/(s.len*s.len),0,1);
      const px=s.a.x+s.dx*t,py=s.a.y+s.dy*t,dist=Math.hypot(x-px,y-py);
      if(dist<best.dist)best={x:px,y:py,dist,angle:s.angle,progress:(s.start+t*s.len)/this.length,offset:(x-px)*-Math.sin(s.angle)+(y-py)*Math.cos(s.angle)};
    }return best;
  }
  trace(ctx){ctx.beginPath();this.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();}
  get puddles(){return this.index===0?[]:[.16,.39,.64,.83].map((p,i)=>({...this.at(p,(i%2?1:-1)*22),rx:25+i*3,ry:13}));}
}
