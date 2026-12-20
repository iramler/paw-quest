export function setupFullscreen(game, button, inform, {lockLandscape=true}={}) {
  const fullscreenElement=()=>document.fullscreenElement??document.webkitFullscreenElement;
  const isFullscreen=()=>fullscreenElement()===game;
  const sync=()=>{
    const active=isFullscreen()||game.classList.contains('viewport-fill');
    const label=active?'Exit fullscreen':'Enter fullscreen';
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',label);
    button.title=label;
  };
  function fullscreenChanged() {
    if (!isFullscreen()) {
      try {screen.orientation?.unlock?.();} catch { /* Browser owns orientation. */ }
    }
    sync();
  }
  document.addEventListener('fullscreenchange',fullscreenChanged);
  document.addEventListener('webkitfullscreenchange',fullscreenChanged);
  button.onclick=async()=>{
    if (game.classList.contains('viewport-fill')) {
      game.classList.remove('viewport-fill');
      inform('');
    } else if (isFullscreen()) {
      const exit=document.exitFullscreen??document.webkitExitFullscreen;
      try {await exit?.call(document);}
      catch {inform('Use your browser’s fullscreen control to exit.');}
    } else {
      const request=game.requestFullscreen??game.webkitRequestFullscreen;
      try {
        if (!request) throw new Error('Fullscreen unavailable');
        await request.call(game);
      } catch {
        game.classList.add('viewport-fill');
        inform('The game now fills the browser window.');
      }
      if (lockLandscape&&isFullscreen()&&matchMedia('(pointer:coarse)').matches) {
        try {await screen.orientation?.lock?.('landscape');} catch { /* Rotate prompt remains available. */ }
      }
    }
    sync();
  };
  sync();
}
