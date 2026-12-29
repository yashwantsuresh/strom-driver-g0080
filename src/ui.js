import {LEVELS} from './tracks.js';
import {timeText} from './math.js';
import {Input} from './input.js';
const menu=document.getElementById('menu'),race=document.getElementById('race'),overlay=document.getElementById('overlay'),dialog=document.getElementById('dialog');
const btn=(a,t,primary=false)=>'<button data-action="'+a+'" class="'+(primary?'primary':'')+'">'+t+'</button>';
const header=(label,title)=>'<div class="eyebrow">'+label+'</div><h2>'+title+'</h2>';
const row=(...buttons)=>'<div class="row">'+buttons.join('')+'</div>';
export class UI {
  constructor(storage,action){this.storage=storage;this.action=action;this.panel=null;
    document.addEventListener('click',e=>{const button=e.target.closest('button[data-action]');if(button&&!button.disabled)this.action(button.dataset.action);});
    dialog.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const controls=[...dialog.querySelectorAll('button:not(:disabled),input')];if(!controls.length)return;
      const first=controls[0],last=controls.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    });
    dialog.addEventListener('input',e=>{if(e.target.dataset.setting){const value=e.target.type==='checkbox'?e.target.checked:Number(e.target.value);storage.settings({[e.target.dataset.setting]:value});if(e.target.type==='range')e.target.nextElementSibling.textContent=Math.round(value*100)+'%';}});
  }
  showMenu(){menu.classList.remove('hidden');race.classList.add('hidden');this.close();menu.querySelector('[data-action="start"]').focus({preventScroll:true});}
  showRace(index){menu.classList.add('hidden');race.classList.remove('hidden');document.getElementById('race-title').textContent=String(index+1).padStart(2,'0')+' / '+LEVELS[index].name;this.close();document.activeElement?.blur();}
  open(name,html){this.panel=name;menu.inert=true;race.inert=true;dialog.innerHTML=html;dialog.setAttribute('aria-label',name);overlay.classList.remove('hidden');dialog.querySelector('.primary,button:not(:disabled)')?.focus({preventScroll:true});}
  close(){this.panel=null;menu.inert=false;race.inert=false;overlay.classList.add('hidden');}
  navigate(dir){Input.navigate(dir,this.panel?dialog:menu);}
  levels(){this.open('levels',header('CHAMPIONSHIP / COURSE SELECT','SELECT CIRCUIT')+LEVELS.map((l,i)=>'<button class="level-card" data-action="level-'+i+'" '+(i>this.storage.data.unlocked?'disabled':'')+'><span class="num">0'+(i+1)+'</span><span><strong>'+l.name+'</strong><small>'+l.sub+' · '+l.laps+' LAPS</small></span><span class="difficulty">'+(i>this.storage.data.unlocked?'LOCKED':l.difficulty)+'</span></button>').join('')+row(btn('close','BACK')));}
  help(){this.open('help',header('DRIVER BRIEFING','HOW TO PLAY')+'<div class="help-grid">'+[['W / ↑','Accelerate'],['S / ↓','Brake / reverse'],['A D / ← →','Steer'],['SPACE','Drift'],['SHIFT','Nitro'],['ESC','Pause / resume'],['R','Restart'],['M','Mute'],['ENTER','Confirm']].map(([k,v])=>'<div><span class="key">'+k+'</span> '+v+'</div>').join('')+'</div><p>Pass four checkpoints in order and complete every lap. Orange signals a ground warning, blue means charging. Drive around the strike zone using the open lane. Drift and dodge to recharge nitro.</p><p>Dodges +100 · perfect +250 · lap +500 · clean lap +1,000 · drift +35. Combos amplify skill rewards.</p>'+row(btn('close','BACK',true)));}
  settings(){const s=this.storage.data.settings;this.open('settings',header('DRIVER PREFERENCES','SETTINGS')+'<label class="settings-row">Sound volume <input data-setting="volume" type="range" min="0" max="1" step=".05" value="'+s.volume+'"><output>'+Math.round(s.volume*100)+'%</output></label><label class="settings-row">Weather intensity <input data-setting="weather" type="range" min=".2" max="1" step=".1" value="'+s.weather+'"><output>'+Math.round(s.weather*100)+'%</output></label><label class="settings-row">Reduced flashes & shake <input data-setting="reducedFlash" type="checkbox" '+(s.reducedFlash?'checked':'')+'></label><label class="settings-row">Mute all sound <input data-setting="muted" type="checkbox" '+(s.muted?'checked':'')+'></label>'+row(btn('close','SAVE & BACK',true)));}
  records(){const r=this.storage.data.records;this.open('records',header('LOCAL DRIVER RECORDS','BEST SCORES')+'<table class="records"><thead><tr><th>CIRCUIT</th><th>SCORE</th><th>BEST LAP</th><th>STARS</th></tr></thead><tbody>'+LEVELS.map((l,i)=>'<tr><td>'+l.name+'</td><td>'+(r[i]?.score??'—')+'</td><td>'+timeText(r[i]?.bestLap??Infinity)+'</td><td>'+(r[i]?r[i].stars+'/3':'—')+'</td></tr>').join('')+'</tbody></table>'+row(btn('close','BACK',true)));}
  pause(){this.open('pause',header('RACE CONTROL / ON HOLD','PAUSED')+'<p>Your run is frozen. Resume when ready.</p>'+row(btn('resume','RESUME',true),btn('restart','RESTART'),btn('settings','SETTINGS'))+row(btn('menu','MAIN MENU')));}
  results(game,won,stars){const {stats,car,index}=game,title=won?(index===2?'CHAMPIONSHIP COMPLETE':'CIRCUIT CONQUERED'):'RUN TERMINATED';
    const metrics=[['SCORE',stats.score],['RACE TIME',timeText(stats.elapsed)],['BEST LAP',timeText(stats.best)],['CLEAN LAPS',stats.cleanLaps],['DODGES',stats.dodges+' / '+stats.perfect+' P'],['INTEGRITY',Math.ceil(car.health)+'%'],['DRIFT REWARDS',stats.drifts],['COLLISIONS',car.collisions],['LAPS',stats.lap+'/'+game.track.level.laps]];
    this.open('results',header(won?'RACE COMPLETE / RESULTS':'DEFEAT / VEHICLE OFFLINE',title)+'<div class="stars" aria-label="'+stars+' of 3 stars">'+[1,2,3].map(n=>'<span class="'+(n>stars?'dim':'')+'">★</span>').join('')+'</div><div class="stat-grid">'+metrics.map(([l,v])=>'<div><label>'+l+'</label><strong>'+v+'</strong></div>').join('')+'</div>'+row(won&&index<2?btn('next','NEXT LEVEL',true):btn('restart','RETRY',true),won&&index<2?btn('restart','RETRY'):'',btn('menu','MAIN MENU')));
  }
}

