// Ember Clash — keyboard input for two players on one keyboard, plus the
// mouse for menus. Keys are read as a held set; edge detection (just pressed)
// lives here so the fighters see clean "pressed this frame" events.
const held = new Set();
const pressed = new Set();

const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', kick: 'KeyG', fireball: 'KeyH',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', kick: 'Period', fireball: 'Slash',
};

function keyFor(player, action) {
  return (player === 0 ? P1_KEYS : P2_KEYS)[action];
}

export const input = {
  attach() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) pressed.add(e.code);
      held.add(e.code);
    });
    window.addEventListener('keyup', (e) => held.delete(e.code));
    window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
  },
  isDown(player, action) { return held.has(keyFor(player, action)); },
  wasPressed(player, action) { return pressed.has(keyFor(player, action)); },
  anyKey() { return pressed.size > 0; },
  endFrame() { pressed.clear(); },
  describe(player) {
    const k = player === 0 ? P1_KEYS : P2_KEYS;
    const label = (code) => code.replace('Key', '').replace('Arrow', '').replace('Comma', ',').replace('Period', '.').replace('Slash', '/');
    return `Move ${label(k.left)}${label(k.right)} · Jump ${label(k.jump)} · Block ${label(k.block)} · Punch ${label(k.jab)} · Kick ${label(k.kick)} · Fireball ${label(k.fireball)}`;
  },
};
