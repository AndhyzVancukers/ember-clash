// Ember Clash — the fighter. One class drives both players: a small state
// machine (idle, walk, jump, crouch, block, attack, hurt, down) with
// frame-based attacks from the move table, hitboxes with real ranges, block
// that halves damage, a meter that fills when you land hits and pays for the
// fireball projectile, and knockback on every clean hit.
import { GRAVITY, GROUND_Y, JUMP_VELOCITY, MAX_HP, MAX_METER, MOVES, WALK_SPEED, W } from './config.js';
import { sfx } from './audio.js';

export const BODY_W = 64;
export const BODY_H = 132;
export const CROUCH_H = 92;

export class Projectile {
  constructor(x, y, dir, owner) {
    this.x = x; this.y = y; this.dir = dir; this.owner = owner;
    this.vx = 9 * dir; this.r = 16; this.alive = true;
  }
  update() {
    this.x += this.vx;
    if (this.x < -40 || this.x > W + 40) this.alive = false;
  }
}

export class Fighter {
  constructor(def, index, x) {
    this.def = def;
    this.index = index;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = index === 0 ? 1 : -1;
    this.hp = MAX_HP;
    this.meter = 20;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null;
    this.moveT = 0;
    this.hasHit = false;
    this.wins = 0;
    this.onGround = true;
    this.walkPhase = 0;
  }

  get width() { return BODY_W; }
  get height() { return this.state === 'block' && this.onGround ? CROUCH_H : BODY_H; }
  get blocking() { return this.state === 'block'; }
  get busy() { return ['attack', 'hurt', 'down'].includes(this.state); }
  get top() { return this.y - this.height; }

  reset(x) {
    this.x = x; this.y = GROUND_Y; this.vx = 0; this.vy = 0;
    this.hp = MAX_HP; this.meter = 20;
    this.state = 'idle'; this.stateT = 0; this.move = null; this.moveT = 0;
    this.hasHit = false; this.onGround = true;
    this.facing = this.index === 0 ? 1 : -1;
  }

  startAttack(name) {
    if (name === 'fireball' && this.meter < 40) return false;
    this.move = name;
    this.moveT = 0;
    this.state = 'attack';
    this.stateT = 0;
    this.hasHit = false;
    if (name === 'fireball') this.meter -= 40;
    return true;
  }

  // Returns a projectile when a fireball leaves the hands, else null.
  update(inp, foe, projectiles) {
    this.stateT += 1;
    if (this.state === 'down') return null;

    // Face the opponent, always.
    this.facing = foe.x >= this.x ? 1 : -1;

    // Vertical physics.
    if (!this.onGround) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y; this.vy = 0; this.onGround = true;
        if (this.state === 'jump') { this.state = 'idle'; this.stateT = 0; }
      }
    }

    if (this.state === 'hurt') {
      this.x += this.vx;
      this.vx *= 0.82;
      if (this.stateT > 14) { this.state = 'idle'; this.stateT = 0; this.vx = 0; }
      this.clampX();
      return null;
    }

    if (this.state === 'attack') {
      const mv = MOVES[this.move];
      this.moveT += 1;
      let spawned = null;
      if (this.move === 'fireball' && this.moveT === mv.startup + mv.active && !this.hasHit) {
        this.hasHit = true;
        spawned = new Projectile(this.x + this.facing * 60, this.y - 84, this.facing, this);
        sfx.fireball();
      }
      if (this.moveT >= mv.startup + mv.active + mv.recovery) {
        this.state = 'idle'; this.stateT = 0; this.move = null;
      }
      this.clampX();
      return spawned;
    }

    // Free to act: walk, jump, crouch, block, attack.
    const left = inp.isDown(this.index, 'left');
    const right = inp.isDown(this.index, 'right');
    const dir = (right ? 1 : 0) - (left ? 1 : 0);
    if (dir !== 0 && this.onGround) {
      this.x += dir * WALK_SPEED;
      this.state = 'walk';
      this.walkPhase += 0.25;
    } else if (this.onGround) {
      this.state = 'idle';
    }
    if (inp.isDown(this.index, 'block') && this.onGround) {
      this.state = 'block';
    }
    if (inp.wasPressed(this.index, 'jump') && this.onGround) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.state = 'jump';
      sfx.jump();
    }
    if (inp.wasPressed(this.index, 'jab')) this.startAttack('jab');
    else if (inp.wasPressed(this.index, 'kick')) this.startAttack('kick');
    else if (inp.wasPressed(this.index, 'fireball')) this.startAttack('fireball');

    this.clampX();
    return null;
  }

  clampX() {
    const half = BODY_W / 2;
    this.x = Math.max(70 + half, Math.min(W - 70 - half, this.x));
  }

  // The live hitbox of the current attack, or null when it cannot connect.
  attackBox() {
    if (this.state !== 'attack' || !this.move) return null;
    const mv = MOVES[this.move];
    if (this.moveT < mv.startup || this.moveT >= mv.startup + mv.active) return null;
    const reach = this.x + this.facing * (BODY_W / 2 + mv.range);
    return {
      x: Math.min(this.x + this.facing * BODY_W / 2, reach),
      w: mv.range,
      y: this.y - 118,
      h: 76,
    };
  }

  bodyBox() {
    return { x: this.x - BODY_W / 2, w: BODY_W, y: this.top, h: this.height };
  }

  takeHit(mv, fromDir) {
    let dmg = mv.damage;
    if (this.blocking && this.onGround) {
      dmg = Math.ceil(dmg / 2);
      sfx.block();
    } else {
      sfx.punch();
    }
    this.hp = Math.max(0, this.hp - dmg);
    if (!this.blocking) {
      this.state = 'hurt';
      this.stateT = 0;
      this.vx = fromDir * mv.knockback;
    }
    return dmg;
  }

  addMeter(n) { this.meter = Math.min(MAX_METER, this.meter + n); }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
