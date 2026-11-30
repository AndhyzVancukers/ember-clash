// Ember Clash — deterministic screenshot scenes. ?shot=start shows the
// versus pose at full health; ?shot=play freezes a mid-fight moment with a
// fireball in the air and health already traded; ?shot=end shows the K.O.
// with the loser down and the winner standing. Each scene sets the fighters'
// exact state once, then the loop only draws, so every render is identical.
// window.__shotReady tells the screenshot script the frame is complete.
import { Projectile } from './fighter.js';

let applied = false;

export function applyShot(name, api) {
  if (applied) return;
  applied = true;
  const { p1, p2 } = api;
  if (name === 'start') {
    p1.reset(420); p2.reset(860);
    p1.state = 'idle'; p2.state = 'idle';
    api.setTime(60); api.setRound(1);
    api.setBanner({ text: 'ROUND 1', sub: 'Ember vs Gale', color: '#fff', until: 100000 });
  } else if (name === 'play') {
    p1.reset(500); p2.reset(760);
    p1.hp = 72; p2.hp = 58;
    p1.meter = 64; p2.meter = 88;
    p1.state = 'attack'; p1.move = 'kick'; p1.moveT = 10;
    p2.state = 'attack'; p2.move = 'fireball'; p2.moveT = 15;
    api.setTime(41); api.setRound(2);
    p1.wins = 1; p2.wins = 0;
    api.projectiles.push(new Projectile(640, 536, -1, p2));
    api.setBanner(null);
  } else if (name === 'end') {
    p1.reset(520); p2.reset(760);
    p1.hp = 34; p2.hp = 0;
    p1.wins = 2; p2.wins = 1;
    p2.state = 'down';
    api.setTime(12); api.setRound(3);
    api.setWinner(p1); api.setLoser(p2);
    api.setBanner({ text: 'K.O.', sub: 'Ember takes round 3', color: '#e83a3a', until: 100000 });
  }
  requestAnimationFrame(() => { window.__shotReady = true; });
}
