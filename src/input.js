export class Input {
  constructor(action){
    this.keys=new Set();this.action=action;
    const drive=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space','ShiftLeft','ShiftRight']);
    window.addEventListener('keydown',e=>{
      if(e.target instanceof HTMLInputElement&&e.code!=='Escape')return;
      if(drive.has(e.code)||['Escape','Enter','KeyR','KeyM'].includes(e.code)){if(!(e.target instanceof HTMLButtonElement&&e.code==='Enter'))e.preventDefault();}
      this.keys.add(e.code);
      if(!e.repeat)this.action(e.code,e);
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    window.addEventListener('blur',()=>this.keys.clear());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.keys.clear();});
  }
  clear(){this.keys.clear();}
  static navigate(direction,scope=document){const buttons=[...scope.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent!==null);if(!buttons.length)return;const at=buttons.indexOf(document.activeElement);buttons[(at+direction+buttons.length)%buttons.length]?.focus();}
}
