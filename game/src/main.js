// Ember Clash — the match. Owns the canvas loop, the best-of-three rounds,
// the 60-second timer, hit resolution between attack hitboxes and bodies,
// projectiles, and the title / intro / fight / round-end / match-end flow.
// Screenshot scenes live in shots.js and drive this same loop deterministically.
import { FIGHTERS, GROUND_Y, H, ROUND_TIME, ROUNDS_TO_WIN, W } from './config.js';
import { Fighter, Projectile, boxesOverlap } from './fighter.js';
import { input } from './input.js';
import { sfx } from './audio.js';
import { drawArena, drawBanner, drawFighterShape, drawHUD, drawMatchEnd, drawProjectile, drawTitle } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

let frame = 0;
let phase = shotName ? 'shot' : 'title'; // title | intro | fight | roundEnd | matchEnd | shot
let phaseT = 0;
let roundNo = 1;
let timeLeft = ROUND_TIME;
let banner = null;
let winner = null;
let loser = null;
let roundWinner = null;
let projectiles = [];

const p1 = new Fighter(FIGHTERS.ember, 0, 420);
const p2 = new Fighter(FIGHTERS.gale, 1, 860);

function resetRound() {
  p1.reset(420);
  p2.reset(860);
  projectiles = [];
  timeLeft = ROUND_TIME;
  banner = { text: `ROUND ${roundNo}`, sub: '', color: '#fff', until: 90 };
}

function startMatch() {
  p1.wins = 0; p2.wins = 0;
  roundNo = 1;
  winner = null; loser = null;
  resetRound();
  phase = 'intro'; phaseT = 0;
  banner = { text: `ROUND ${roundNo}`, sub: 'Ember vs Gale', color: '#fff', until: 90 };
  sfx.round();
}

function endRound(byTimeout) {
  if (p1.hp <= 0 && p2.hp <= 0) {
    roundWinner = null; // double KO: replay the round
  } else if (p1.hp <= 0) {
    roundWinner = p2; p2.wins += 1;
  } else if (p2.hp <= 0) {
    roundWinner = p1; p1.wins += 1;
  } else if (byTimeout) {
    roundWinner = p1.hp === p2.hp ? null : (p1.hp > p2.hp ? p1 : p2);
    if (roundWinner) roundWinner.wins += 1;
  }
  const loserF = roundWinner === p1 ? p2 : p1;
  if (roundWinner) loserF.state = 'down';
  phase = 'roundEnd'; phaseT = 0;
  if (roundWinner && roundWinner.wins >= ROUNDS_TO_WIN) {
    winner = roundWinner;
    loser = loserF;
    phase = 'matchEnd'; phaseT = 0;
    sfx.win();
  } else {
    sfx.ko();
  }
}

function resolveHits(attacker, defender) {
  const box = attacker.attackBox();
  if (!box || attacker.hasHit) return;
  if (boxesOverlap(box, defender.bodyBox())) {
    attacker.hasHit = true;
    const dmg = defender.takeHit(
      { damage: { jab: 6, kick: 11, fireball: 13 }[attacker.move], knockback: { jab: 2, kick: 5, fireball: 7 }[attacker.move] },
      attacker.facing,
    );
    attacker.addMeter(dmg);
    if (defender.hp <= 0) endRound(false);
  }
}

function resolveProjectiles() {
  for (const p of projectiles) {
    if (!p.alive) continue;
    p.update();
    const foe = p.owner === p1 ? p2 : p1;
    if (p.alive && boxesOverlap({ x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 }, foe.bodyBox())) {
      p.alive = false;
      foe.takeHit({ damage: 13, knockback: 7 }, p.dir);
      p.owner.addMeter(13);
      if (foe.hp <= 0) endRound(false);
    }
  }
  projectiles = projectiles.filter((p) => p.alive);
}

function step() {
  frame += 1;
  phaseT += 1;
  if (banner && phaseT > banner.until) banner = null;

  if (phase === 'title') {
    if (input.anyKey()) startMatch();
  } else if (phase === 'intro') {
    if (phaseT > 110) { phase = 'fight'; phaseT = 0; banner = { text: 'FIGHT!', sub: '', color: '#ffb347', until: 45 }; }
  } else if (phase === 'fight') {
    timeLeft = ROUND_TIME - Math.floor(phaseT / 60);
    if (timeLeft <= 0) { endRound(true); }
    else {
      const spawned1 = p1.update(input, p2, projectiles);
      const spawned2 = p2.update(input, p1, projectiles);
      if (spawned1) projectiles.push(spawned1);
      if (spawned2) projectiles.push(spawned2);
      // Keep fighters from walking through each other.
      const minGap = 64;
      if (Math.abs(p1.x - p2.x) < minGap && p1.onGround && p2.onGround) {
        const mid = (p1.x + p2.x) / 2;
        p1.x = mid - minGap / 2 * Math.sign(p1.x - p2.x || -1);
        p2.x = mid + minGap / 2 * Math.sign(p1.x - p2.x || -1);
      }
      resolveHits(p1, p2);
      resolveHits(p2, p1);
      resolveProjectiles();
    }
  } else if (phase === 'roundEnd') {
    if (phaseT > 150) {
      if (roundWinner === null) { resetRound(); phase = 'intro'; phaseT = 0; }
      else { roundNo += 1; resetRound(); phase = 'intro'; phaseT = 0; }
    }
  } else if (phase === 'matchEnd') {
    if (input.wasPressed(0, 'jab') || input.wasPressed(1, 'jab')) startMatch();
  } else if (phase === 'shot') {
    applyShot(shotName, { p1, p2, projectiles, setPhase: (ph) => { phase = ph; }, setBanner: (b) => { banner = b; }, setTime: (t) => { timeLeft = t; }, setRound: (r) => { roundNo = r; }, setWinner: (w) => { winner = w; }, setLoser: (l) => { loser = l; } });
  }

  input.endFrame();
}

function draw() {
  drawArena(ctx, frame);
  for (const p of projectiles) drawProjectile(ctx, p);
  drawFighterShape(ctx, p1, frame);
  drawFighterShape(ctx, p2, frame);
  if (phase !== 'title') drawHUD(ctx, p1, p2, timeLeft, roundNo);
  if (phase === 'title') drawTitle(ctx, frame);
  if (banner) drawBanner(ctx, banner.text, banner.sub, banner.color);
  if (phase === 'roundEnd' && roundWinner) {
    drawBanner(ctx, 'K.O.', `${roundWinner.def.name} takes round ${roundNo}`, '#e83a3a');
  } else if (phase === 'roundEnd') {
    drawBanner(ctx, 'DRAW', 'Double K.O. — the round is replayed', '#fff');
  }
  if (phase === 'matchEnd' && winner) drawMatchEnd(ctx, winner, loser);
}

// R restarts the match from anywhere; M toggles mute; click starts too.
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR' && phase !== 'title' && !shotName) startMatch();
  if (e.code === 'KeyM') sfx.toggleMute();
});
canvas.addEventListener('mousedown', () => {
  sfx.unlock();
  if (phase === 'title') startMatch();
  else if (phase === 'matchEnd') startMatch();
});

input.attach();
sfx.unlock();

function loop() {
  step();
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Exposed for the screenshot scenes and the smoke test.
window.__emberClash = { get phase() { return phase; }, get p1() { return p1; }, get p2() { return p2; }, seed };
