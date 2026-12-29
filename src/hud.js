import {timeText,clamp} from './math.js';
const hud=document.querySelector('#hud'),notice=document.querySelector('#notice'),countdown=document.querySelector('#countdown');
const meter=(id,label)=>'<div class="metric meter"><label>'+label+'</label><div class="meter-line"><div id="'+id+'-bar"></div></div><strong id="'+id+'">100%</strong></div>';
export function mountHud(){hud.innerHTML='<div class="metric lap"><label>LAP / TOTAL</label><strong id="lap">01 <small>/ 03</small></strong></div><div class="metric"><label>RACE TIME</label><strong id="timer">00:00.00</strong></div><div class="metric"><label>BEST LAP</label><strong id="best">—</strong></div><div class="metric score"><label>SCORE <em id="combo">×1</em></label><strong id="score">000000</strong></div>'+meter('health','INTEGRITY')+meter('nitro','NITRO')+'<div class="metric speed"><div class="speed-ring"><div id="speed-arc"></div><span id="speed">0</span><small>KM/H</small></div><div class="gear"><label>GEAR</label><strong id="gear">N</strong></div></div>';}
const by=id=>document.getElementById(id);
export function notify(text){notice.textContent=text;notice.classList.toggle('shown',!!text);}
export function updateHud(game){
  const {car,stats,track,storm}=game;
  by('lap').innerHTML=String(Math.min(stats.lap+1,track.level.laps)).padStart(2,'0')+' <small>/ '+String(track.level.laps).padStart(2,'0')+'</small>';
  by('timer').textContent=timeText(stats.elapsed);by('best').textContent=timeText(stats.best);by('score').textContent=String(stats.score).padStart(6,'0');by('combo').textContent='×'+stats.combo;
  for(const k of ['health','nitro']){by(k).textContent=Math.ceil(car[k])+'%';by(k+'-bar').style.width=clamp(car[k],0,100)+'%';}
  by('speed').textContent=Math.round(car.speed*1.15);by('gear').textContent=car.gear||'N';by('speed-arc').style.setProperty('--speed',Math.min(car.speed/300,1)*270+'deg');
  countdown.textContent=game.mode==='countdown'?Math.max(1,Math.ceil(game.countdown)):'';countdown.classList.toggle('shown',game.mode==='countdown');
  const status=by('storm-status'),hazard=storm.hazards.some(h=>h.stage==='strike')?'STRIKE ACTIVE':storm.hazards.some(h=>h.stage==='charging')?'ELECTRICAL CHARGE':storm.hazards.some(h=>h.stage==='warning')?'GROUND WARNING':'STORM TRACKING ONLINE';
  status.textContent=car.wrong?'WRONG WAY — TURN AROUND':car.offroad?'OFF ROAD / LOW GRIP':hazard;status.classList.toggle('danger',car.wrong||car.offroad||hazard==='STRIKE ACTIVE');
}
