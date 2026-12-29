import {drawTerrain,animateScenery,terrains,WORLD_W,WORLD_H} from './scenery.js';
import {drawRoad,drawCheckpoint} from './road.js';
import {drawCar} from './car-art.js';
import {drawAdvancedHazard} from './advanced-art.js';
import {Effects} from './effects.js';
export class Renderer {
  constructor(canvas,track,settings){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.track=track;this.settings=settings;this.effects=new Effects();this.base=document.createElement('canvas');this.base.width=WORLD_W;this.base.height=WORLD_H;this.build();terrains[track.index].addEventListener('load',()=>this.build(),{once:true});}
  build(){const ctx=this.base.getContext('2d');drawTerrain(ctx,this.track);drawRoad(ctx,this.track);}
  render(game,dt){const {ctx,track,effects,settings}=this;const car=game.car,time=game.time;const rain=track.level.rain*settings.weather;
    effects.update(dt,game.mode==='running'?car:null,rain);
    ctx.save();ctx.fillStyle='#070b15';ctx.fillRect(0,0,WORLD_W,WORLD_H);
    const shake=settings.reducedFlash?0:effects.shake;ctx.translate(Math.sin(time*76)*shake,Math.cos(time*94)*shake);
    ctx.drawImage(this.base,0,0);animateScenery(ctx,track,time,game.storm.blackout);drawCheckpoint(ctx,track,game.stats,time);effects.under(ctx);
    for(const hazard of game.storm.hazards)drawAdvancedHazard(ctx,hazard,time,settings.reducedFlash);
    if(game.storm.blackout){ctx.fillStyle='#03051270';ctx.fillRect(0,0,WORLD_W,WORLD_H);}
    drawCar(ctx,car,time);effects.weather(ctx,rain,time,settings.reducedFlash);ctx.restore();
    ctx.fillStyle='#bed8ea';ctx.font='600 11px monospace';ctx.textAlign='left';ctx.fillText('NIGHT TELEMETRY / '+track.level.sub,16,20);ctx.textAlign='right';ctx.fillText('CP '+game.stats.checkpoint+'/4',1184,20);
  }
}
