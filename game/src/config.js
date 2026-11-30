// Ember Clash — shared constants and the move table. Every number the fight
// runs on lives here so balancing is one file: arena size, physics, health,
// and each attack's reach, damage, startup and recovery in frames (60 fps).
export const W = 1280;
export const H = 720;
export const GROUND_Y = 620;
export const GRAVITY = 0.9;
export const WALK_SPEED = 4.2;
export const JUMP_VELOCITY = -16;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const MAX_METER = 100;

// Frames are counted at 60 fps. startup: frames before the hitbox is live.
// active: frames the hitbox can connect. recovery: frames before the fighter
// can act again. range: how far in front of the fighter the hit reaches.
export const MOVES = {
  jab:      { damage: 6,  range: 78,  startup: 5,  active: 3,  recovery: 9,  meter: 8,  knockback: 2 },
  kick:     { damage: 11, range: 108, startup: 9,  active: 4,  recovery: 15, meter: 12, knockback: 5 },
  fireball: { damage: 13, range: 0,   startup: 14, active: 1,  recovery: 22, meter: -40, knockback: 7 },
};

export const FIGHTERS = {
  ember: {
    name: 'Ember',
    title: 'The Foxfire Brawler',
    skin: '#e8542f',
    trim: '#ffb347',
    dark: '#7a2410',
    hp: MAX_HP,
  },
  gale: {
    name: 'Gale',
    title: 'The Crane Striker',
    skin: '#2f7fe8',
    trim: '#8fd0ff',
    dark: '#123a6e',
    hp: MAX_HP,
  },
};
