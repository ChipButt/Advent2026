/* Brief room activity sounds. Never autoplay; playback starts only
   in an explicit player gesture, and follows the village's sound setting. */
(() => {
  let current = null, observer = null, water = null;
  const files = {'water-fill':'audio/water-fill-v2.m4a','sauna-steam':'audio/sauna-steam.m4a','kitchen-chops':'audio/kitchen-board-chops.m4a'};
  const allowed = kind => {
    try {
      return !document.hidden && localStorage.getItem('elflympics-sound-muted') !== '1' &&
        (kind !== 'sauna-steam' || localStorage.getItem('elf-gym-sauna-sound') !== 'off');
    } catch (_) { return false; }
  };
  function stop() {
    if (observer) { observer.disconnect(); observer = null; }
    if (!current) return;
    const audio = current; current = null;
    audio.pause();
  }
  // Load the tiny water clip while the player picks up the glass, not
  // for the first time on the fill gesture (especially important on iOS).
  function prepareWater() {
    if(water || !allowed('water-fill'))return;
    try { water = new Audio(); water.preload = 'auto'; water.src = files['water-fill']; water.load(); } catch (_) { water = null; }
  }
  function play(kind, scope) {
    stop();
    if (!allowed(kind) || !scope?.isConnected) return;
    try {
      const audio = kind === 'water-fill' && water ? water : new Audio(files[kind]);
      if(kind === 'water-fill') { water = null; try { if(audio.currentTime>0)audio.currentTime = 0; } catch (_) {} }
      current = audio;
      audio.volume = kind === 'water-fill' ? .40 : kind === 'sauna-steam' ? .25 : .36;
      const finish = () => { if (current === audio) stop(); };
      audio.addEventListener('ended',finish,{once:true});
      audio.addEventListener('error',finish,{once:true});
      // Watch only briefly, while this one sound is active. Navigation,
      // cancellation and reconstruction remove the exact activity scope.
      observer = new MutationObserver(() => {
        if (!scope.isConnected || !allowed(kind)) finish();
      });
      observer.observe(document.body,{childList:true,subtree:true});
      audio.play().catch(finish);
    } catch (_) { stop(); }
  }
  // Use the same trusted fill click, before the first visual animation frame.
  document.addEventListener('click',event => {
    if(!event.isTrusted)return;
    const button=event.target.closest?.('button');
    if(button?.matches('[data-hydration-cooler],[data-hydration-pickup]'))prepareWater();
    if(button?.matches('.hydration-action')&&button.textContent==='Tap to fill'&&
       document.querySelector('.hydration-glass')?.dataset.phase==='ready')play('water-fill',button.closest('.hydration-shell'));
  },true);
  // Bubble after the original click handler has rendered the new room or
  // started the filling animation; the same trusted click unlocks audio.
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;
    const button = event.target.closest?.('button');
    if (!button) return;
    const entry = button.matches('.wellness-entry') && button.dataset.entry;
    if (entry === 'sauna') {
      play('sauna-steam',document.querySelector('.sauna-shell'));
    } else if (entry === 'kitchen') {
      play('kitchen-chops',document.querySelector('.kitchen-shell'));
    } else if (button.matches('.hydration-action') && button.textContent === 'Tap to fill' &&
               document.querySelector('.hydration-glass')?.dataset.phase === 'ready') {
      // The capture listener already started this prepared audio.
    } else if (current) {
      stop();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide',stop);
  window.addEventListener('message',event => {
    if (event.source === parent && event.origin === location.origin &&
        ((event.data?.type === 'elf-village-visibility' && event.data.active !== true) ||
         (event.data?.type === 'elf-village-navigation' && ['map','cottage','gym'].includes(event.data.action)))) stop();
  });
  window.addEventListener('storage',event => {
    if (event.key === 'elflympics-sound-muted' && event.newValue === '1') stop();
  });
})();
