(function(g){'use strict';
let installed=false;const releases=[];
// iOS long holds must cancel native touch defaults, not just Pointer Events.
function install({setInput,startAudio,blocked}){
 if(installed)return;installed=true;
 const buttons=[...document.querySelectorAll('[data-key]')],nativeTouch='ontouchstart' in g;
 const cancel=e=>{if(e.cancelable)e.preventDefault()};
 function clearControlSelection(){const s=g.getSelection?.();if(s&&!s.isCollapsed&&buttons.some(b=>b.contains(s.anchorNode)||b.contains(s.focusNode)))s.removeAllRanges()}
 document.addEventListener('selectionchange',clearControlSelection);
 for(const button of buttons){
  const k=button.dataset.key;let active=null;
  function begin(type,id){if(active||blocked())return false;active={type,id};setInput(k,true);button.classList.add('pressed');startAudio();return true}
  function end(){if(!active)return;const old=active;active=null;setInput(k,false);button.classList.remove('pressed');if(old.type==='pointer'&&button.hasPointerCapture?.(old.id)){try{button.releasePointerCapture(old.id)}catch{}}}
  releases.push(end);
  for(const type of ['contextmenu','selectstart','dragstart'])button.addEventListener(type,e=>{cancel(e);clearControlSelection()});
  button.addEventListener('touchstart',e=>{cancel(e);clearControlSelection();const t=e.changedTouches[0];if(t)begin('touch',t.identifier)},{passive:false});
  button.addEventListener('touchmove',e=>{cancel(e);clearControlSelection()},{passive:false});
  for(const type of ['touchend','touchcancel'])button.addEventListener(type,e=>{cancel(e);if(active?.type==='touch'&&Array.from(e.changedTouches).some(t=>t.identifier===active.id))end();clearControlSelection()},{passive:false});
  button.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&nativeTouch)return;cancel(e);if(begin('pointer',e.pointerId)){try{button.setPointerCapture(e.pointerId)}catch{}}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,e=>{if(active?.type==='pointer'&&e.pointerId===active.id)end()});
 }
}
g.TruckMobileDrive={install,release(){for(const end of releases)end()},diagnostics:()=>({installed})};
})(window);
