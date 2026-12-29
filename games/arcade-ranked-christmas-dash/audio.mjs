// Ranked Village Dash preserves its bundled native effects. The arcade
// controller owns the original, independent gameplay music preference.
// The historical Elflympics Dash audio and local mute key remain unchanged.
import {createElfAudio} from '../shared/elf-audio.mjs';
const jump='../../christmas-dash/audio/jump',duck='../../christmas-dash/audio/duck';
const effects={start:['bell',.16,.4],gift:['collect',.26,.38],jump:[jump,.22,.41],duck:[duck,.22,.30],dodge:['bell',.09,.18],crash:['error',.25,.55]};
export function createDashAudio({disabled=false}={}){
 const sfx=createElfAudio([...new Set(Object.values(effects).map(e=>e[0]))],{disabled,preferenceKey:null});
 const enabled=()=>!disabled&&(window.ElfArcadeSound?.enabled('sfx')??!sfx.muted());
 const sync=p=>{if(sfx.muted()===p.sfx)sfx.toggle();};
 window.ElfArcadeSound?.subscribe(sync);
 return {
  start(){if(enabled())sfx.unlock();},
  pause(){sfx.stopAll();},
  muted:()=>!enabled(),
  toggle(){const api=window.ElfArcadeSound;if(api){api.set('sfx',!enabled());return !enabled();}return sfx.toggle();},
  play(kind){const e=effects[kind];if(e&&enabled())sfx.play(e[0],{volume:e[1],duration:e[2]});}
 };
}
