export const TAU = Math.PI * 2;
export const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
export const lerp = (a,b,t) => a+(b-a)*t;
export const wrap = (n,m) => ((n%m)+m)%m;
export const angleDiff = (a,b) => wrap(a-b+Math.PI,TAU)-Math.PI;
export const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export function rng(seed) {
  let n=seed>>>0;
  return () => { n=(Math.imul(n,1664525)+1013904223)>>>0; return n/4294967296; };
}
export function catmull(points,step=14) {
  const out=[];
  for(let i=0;i<points.length;i++){
    const [a,b,c,d]=[-1,0,1,2].map(j=>points[wrap(i+j,points.length)]);
    for(let k=0;k<step;k++){
      const t=k/step, t2=t*t, t3=t2*t;
      const curve=(q)=>.5*((2*b[q])+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3);
      out.push({x:curve(0),y:curve(1)});
    }
  }
  return out;
}
export const timeText = (seconds) => {
  if(!Number.isFinite(seconds))return '—';
  const ms=Math.floor(Math.max(0,seconds)*1000);
  return String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(Math.floor(ms/10)%100).padStart(2,'0');
};
