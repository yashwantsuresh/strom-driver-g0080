import {Storage} from './storage.js';
import {Input} from './input.js';
import {Audio} from './audio.js';
import {Game} from './game.js';
import {UI} from './ui.js';
import {mountHud,notify,updateHud} from './hud.js';
const storage=new Storage(),audio=new Audio(storage.data.settings);
let game=null,index=0,settingsFromPause=false;
const input=new Input((code,e)=>{
  if(code==='KeyM'){audio.start();storage.settings({muted:!storage.data.settings.muted});notify(storage.data.settings.muted?'AUDIO MUTED':'AUDIO UNMUTED');return;}
  if(code==='Escape'){if(ui.panel==='pause')act('resume');else if(ui.panel)act('close');else if(game)act('pause');return;}
  if(code==='KeyR'&&game){act('restart');return;}
  if(!game||ui.panel){if(['ArrowDown','KeyS'].includes(code))ui.navigate(1);else if(['ArrowUp','KeyW'].includes(code))ui.navigate(-1);else if(code==='Enter'){if(!(document.activeElement instanceof HTMLButtonElement))document.querySelector('#dialog .primary:not(:disabled),#menu .primary:not(:disabled)')?.click();}}
});
const ui=new UI(storage,act),canvas=document.getElementById('track');
mountHud();ui.showMenu();
function start(level){
  if(level>storage.data.unlocked)return;index=level;input.clear();notify('');audio.start();
  game=new Game(index,canvas,storage.data.settings,audio,input,won=>{
    const stars=won?game.stats.stars(game.car):0;
    if(won)storage.complete(index,{score:game.stats.score,bestLap:game.stats.best,time:game.stats.elapsed,stars});
    ui.results(game,won,stars);
  },notify);
  ui.showRace(index);updateHud(game);
}
function act(action){
  audio.start();audio.pulse('ui');if(action.startsWith('level-'))return start(Number(action.split('-')[1]));
  switch(action){
    case 'start':start(storage.data.unlocked);break;
    case 'levels':ui.levels();break;
    case 'help':ui.help();break;
    case 'records':ui.records();break;
    case 'settings':settingsFromPause=game?.mode==='paused';ui.settings();break;
    case 'close':if(settingsFromPause){settingsFromPause=false;ui.pause();}else if(game?.mode==='finished')act('menu');else{ui.close();if(!game)document.querySelector('[data-action="start"]').focus();}break;
    case 'pause':if(game&&['running','countdown'].includes(game.mode)){game.pause();ui.pause();}break;
    case 'resume':game?.resume();ui.close();input.clear();document.activeElement?.blur();break;
    case 'restart':start(index);break;
    case 'next':start(Math.min(index+1,2));break;
    case 'menu':game=null;settingsFromPause=false;input.clear();audio.update();ui.showMenu();break;
  }
}
window.addEventListener('blur',()=>{if(game&&['running','countdown'].includes(game.mode))act('pause');});
let previous=performance.now(),accumulator=0;const STEP=1/120;
function frame(now){
  const dt=Math.min((now-previous)/1000,.05);previous=now;
  if(game){accumulator+=dt;while(accumulator>=STEP){game.update(STEP);accumulator-=STEP;}game.render(dt);updateHud(game);}
  else audio.update(null,.06*storage.data.settings.weather);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
