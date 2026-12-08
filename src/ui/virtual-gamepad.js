// Pointer actions belong to their starting panel and gameplay context.
// Clicks with no pointer (keyboard and assistive technology) remain native.
export function bindVirtualGamepad(panels, {context, press, release, perform}) {
  const pointers = new Map();

  function finish(id, event) {
    const entry = pointers.get(id);
    if (!entry) return;
    pointers.delete(id);
    const {button, direction, action, scope} = entry;
    if (![...pointers.values()].some(pointer => pointer.button === button)) delete button.dataset.held;
    if (direction) release(id, !event);
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    if (!event || !action || scope !== context()) return;
    const rect = button.getBoundingClientRect();
    if (event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom) perform(action);
  }

  for (const panel of panels) {
    for (const type of ['contextmenu', 'selectstart', 'dragstart']) {
      panel.addEventListener(type, event => event.preventDefault());
    }
    panel.addEventListener('pointerdown', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled || event.button !== 0) return;
      event.preventDefault();
      if (pointers.has(event.pointerId) || [...pointers.values()].some(entry => entry.button === button)) return;
      try { button.setPointerCapture(event.pointerId); }
      catch { return; } // A canceled pointer can disappear before capture.
      const {dir: direction, action} = button.dataset;
      pointers.set(event.pointerId, {button, direction, action, scope: context()});
      button.dataset.held = '';
      if (direction) press(event.pointerId, direction);
    });
    panel.addEventListener('pointerup', event => {
      event.preventDefault();
      finish(event.pointerId, event);
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      panel.addEventListener(type, event => finish(event.pointerId));
    }
    panel.addEventListener('click', event => {
      event.preventDefault();
      if (event.detail !== 0 || event.pointerType) return;
      const button = event.target.closest('button:not(:disabled)');
      if (button?.dataset.dir) {
        const id = Symbol('virtual direction');
        press(id, button.dataset.dir);
        release(id);
      } else if (button?.dataset.action) perform(button.dataset.action);
    });
  }
  return {reset() { for (const id of pointers.keys()) finish(id); }};
}
