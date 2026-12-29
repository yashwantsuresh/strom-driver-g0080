const KEY='strom-driver-g0080-v1';
const fallback=()=>({unlocked:0,records:[null,null,null],settings:{volume:.65,weather:1,reducedFlash:false,muted:false}});
export class Storage {
  constructor(store=globalThis.localStorage){this.store=store;this.data=fallback();try{const raw=JSON.parse(store?.getItem(KEY)||'null');if(raw){this.data={...this.data,...raw,settings:{...this.data.settings,...raw.settings}};if(!Array.isArray(this.data.records))this.data.records=[null,null,null];}}catch{}}
  save(){try{this.store?.setItem(KEY,JSON.stringify(this.data));}catch{}}
  settings(patch){Object.assign(this.data.settings,patch);this.save();}
  complete(index,stats){const old=this.data.records[index];this.data.records[index]={score:Math.max(old?.score||0,stats.score),bestLap:Math.min(old?.bestLap??Infinity,stats.bestLap),time:Math.min(old?.time??Infinity,stats.time),stars:Math.max(old?.stars||0,stats.stars)};this.data.unlocked=Math.max(this.data.unlocked,Math.min(2,index+1));this.save();}
}
