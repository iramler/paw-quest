// W3C standard mapping. Prefer the D-pad and ignore small stick drift.
export function readGamepad(pads) {
  const pad = Array.from(pads ?? []).find(device => device?.connected && device.mapping === 'standard');
  if (!pad) return null;
  const pressed = index => pad.buttons[index]?.pressed ?? false;
  const [x = 0, y = 0] = pad.axes;
  const dx = Number(pressed(15)) - Number(pressed(14));
  const dy = Number(pressed(13)) - Number(pressed(12));
  let direction = null;
  if (dx || dy) direction = dy ? (dy < 0 ? 'up' : 'down') : (dx < 0 ? 'left' : 'right');
  else if (Math.max(Math.abs(x), Math.abs(y)) >= .45) {
    direction = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down');
  }
  return {index:pad.index,direction,confirm:pressed(0),cancel:pressed(1),menu:pressed(9)};
}
