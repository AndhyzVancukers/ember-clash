// Ember Clash — everything the eye sees: the dusk arena, two original
// fighters drawn from shapes (Ember the foxfire brawler, Gale the crane
// striker), health bars, timer, round pips, meter bars, and the big
// ROUND / FIGHT / K.O. / winner banners. No images: all canvas vector art.
import { GROUND_Y, H, W } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawArena(ctx, t) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2b1a4d');
  sky.addColorStop(0.55, '#7a2d4d');
  sky.addColorStop(0.8, '#c65a33');
  sky.addColorStop(1, '#1b1426');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Low sun and drifting clouds.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(640, 430, 64, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 200, 140, 0.25)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 0.12 + i * 430) % (W + 300)) - 150;
    ctx.beginPath(); ctx.ellipse(cx, 120 + i * 46, 120, 22, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Distant torii silhouette and rooftops.
  ctx.fillStyle = '#241534';
  ctx.fillRect(0, 470, W, 150);
  ctx.fillStyle = '#1a0f28';
  for (let i = 0; i < 7; i++) {
    const bx = i * 190 + 20;
    ctx.beginPath();
    ctx.moveTo(bx, 470); ctx.lineTo(bx + 60, 420); ctx.lineTo(bx + 120, 470);
    ctx.closePath(); ctx.fill();
  }
  // Torii gate centre.
  ctx.fillStyle = '#120a1e';
  ctx.fillRect(596, 380, 88, 12);
  ctx.fillRect(584, 396, 112, 10);
  ctx.fillRect(610, 408, 14, 62);
  ctx.fillRect(656, 408, 14, 62);

  // Ground: stone slabs with a warm centre strip.
  ctx.fillStyle = '#3a2b4d';
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = '#4a3760';
  for (let x = 0; x < W; x += 96) ctx.fillRect(x, GROUND_Y, 2, H - GROUND_Y);
  ctx.fillStyle = '#c65a33';
  ctx.fillRect(0, GROUND_Y, W, 6);
  ctx.fillStyle = 'rgba(255, 179, 71, 0.15)';
  ctx.fillRect(0, GROUND_Y + 6, W, 10);
}

function drawFighterShape(ctx, f, t) {
  const d = f.def;
  const x = f.x;
  const feet = f.y;
  const dir = f.facing;

  // A knocked-out fighter lies flat on the ground: draw only that.
  if (f.state === 'down') {
    ctx.save();
    ctx.translate(x, feet);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 4, 60, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.skin;
    roundRect(ctx, -58, -26, 116, 26, 10);
    ctx.fill();
    ctx.fillStyle = d.dark;
    ctx.fillRect(-58, -26, 22, 26);
    ctx.fillStyle = d.trim;
    ctx.fillRect(-58, -26, 116, 5);
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(66 * dir, -14, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(66 * dir + 6, -16, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  const h = f.height;
  const flash = f.state === 'hurt' && (f.stateT % 4 < 2);

  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 46, 8, 0, 0, Math.PI * 2); ctx.fill();

  const skin = flash ? '#ffffff' : d.skin;
  const bob = f.state === 'walk' ? Math.sin(f.walkPhase) * 3 : Math.sin(t * 0.05) * 2;
  const lean = f.state === 'attack' ? 8 : f.state === 'hurt' ? -10 : 0;

  // Legs.
  ctx.fillStyle = d.dark;
  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
  ctx.fillRect(-16 + legSwing, -44, 13, 44);
  ctx.fillRect(4 - legSwing, -44, 13, 44);
  // Torso.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-20, -44 + bob * 0.3);
  ctx.lineTo(20, -44 + bob * 0.3);
  ctx.lineTo(16, -92 + bob * 0.3 + lean * 0.2);
  ctx.lineTo(-16, -92 + bob * 0.3 + lean * 0.2);
  ctx.closePath(); ctx.fill();
  // Belt.
  ctx.fillStyle = d.trim;
  ctx.fillRect(-20, -52 + bob * 0.3, 40, 7);
  // Head with fighter-specific crest.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(4 + lean, -108 + bob * 0.3, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = d.trim;
  if (f.index === 0) {
    // Ember: fox ears.
    ctx.beginPath(); ctx.moveTo(-8, -118); ctx.lineTo(-2, -138); ctx.lineTo(4, -120); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -120); ctx.lineTo(18, -136); ctx.lineTo(22, -116); ctx.closePath(); ctx.fill();
  } else {
    // Gale: crane crest.
    ctx.beginPath(); ctx.moveTo(-6, -120); ctx.quadraticCurveTo(4, -146, 20, -126); ctx.lineTo(8, -118); ctx.closePath(); ctx.fill();
  }
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(12 + lean * 0.3, -110 + bob * 0.3, 3.5, 0, Math.PI * 2); ctx.fill();

  // Arms by state.
  ctx.strokeStyle = skin;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const armY = -84 + bob * 0.3;
  if (f.state === 'block') {
    ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(26, armY - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, armY + 10); ctx.lineTo(24, armY + 16); ctx.stroke();
  } else if (f.state === 'attack' && f.move === 'jab') {
    const ext = Math.min(1, f.moveT / 5) * 52;
    ctx.beginPath(); ctx.moveTo(6, armY); ctx.lineTo(14 + ext, armY + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, armY + 12); ctx.lineTo(18, armY + 22); ctx.stroke();
  } else if (f.state === 'attack' && f.move === 'kick') {
    const ext = Math.min(1, f.moveT / 9) * 58;
    ctx.beginPath(); ctx.moveTo(6, armY); ctx.lineTo(20, armY + 4); ctx.stroke();
    // Extended leg.
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(4, -40); ctx.lineTo(20 + ext, -58); ctx.stroke();
  } else if (f.state === 'attack' && f.move === 'fireball') {
    ctx.beginPath(); ctx.moveTo(4, armY); ctx.lineTo(30, armY - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, armY + 10); ctx.lineTo(28, armY + 12); ctx.stroke();
    if (f.moveT >= 10 && f.moveT < 18) {
      ctx.fillStyle = d.trim;
      ctx.beginPath(); ctx.arc(52, armY, 14 + Math.sin(t * 0.4) * 3, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 8 : Math.sin(t * 0.05) * 3;
    ctx.beginPath(); ctx.moveTo(0, armY); ctx.lineTo(16 + swing, armY + 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, armY + 6); ctx.lineTo(-14 - swing, armY + 24); ctx.stroke();
  }

  ctx.restore();

  // Guard shimmer while blocking.
  if (f.state === 'block') {
    ctx.strokeStyle = 'rgba(143, 208, 255, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + dir * 34, feet - 70, 44, -1.2, 1.2); ctx.stroke();
  }
}

export function drawProjectile(ctx, p) {
  const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r + 10);
  g.addColorStop(0, '#fff2c0');
  g.addColorStop(0.4, p.owner.index === 0 ? '#ff7a2f' : '#4fa8ff');
  g.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
}

function drawBar(ctx, x, y, w, h, frac, color, flip) {
  ctx.fillStyle = '#120a1e';
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * (w - 6);
  ctx.fillStyle = color;
  if (flip) roundRect(ctx, x + 3 + (w - 6 - fw), y + 3, fw, h - 6, 4);
  else roundRect(ctx, x + 3, y + 3, fw, h - 6, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 6); ctx.stroke();
}

export function drawHUD(ctx, a, b, timeLeft, roundNo) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('P1 · EMBER', 40, 44);
  ctx.textAlign = 'right';
  ctx.fillText('GALE · P2', W - 40, 44);
  // Health bars.
  drawBar(ctx, 40, 56, 500, 26, a.hp / 100, a.hp > 30 ? '#ffb347' : '#e83a3a', false);
  drawBar(ctx, W - 540, 56, 500, 26, b.hp / 100, b.hp > 30 ? '#8fd0ff' : '#e83a3a', true);
  // Timer.
  ctx.fillStyle = '#120a1e';
  ctx.beginPath(); ctx.arc(W / 2, 72, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timeLeft))), W / 2, 83);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = a.wins > i ? '#ffb347' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(60 + i * 26, 100, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.wins > i ? '#8fd0ff' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(W - 60 - i * 26, 100, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.textAlign = 'center';
  ctx.fillText(`ROUND ${roundNo}`, W / 2, 128);
  // Meter bars.
  drawBar(ctx, 40, 92, 220, 10, a.meter / 100, '#ff7a2f', false);
  drawBar(ctx, W - 260, 92, 220, 10, b.meter / 100, '#4fa8ff', true);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb347';
  ctx.fillText('METER — fireball costs 40', 40, 118);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fd0ff';
  ctx.fillText('METER — fireball costs 40', W - 40, 118);
}

export function drawBanner(ctx, text, sub, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10, 6, 18, 0.55)';
  ctx.fillRect(0, 250, W, 150);
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 24;
  ctx.fillText(text, W / 2, 340);
  ctx.shadowBlur = 0;
  if (sub) {
    ctx.font = '28px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(sub, W / 2, 384);
  }
  ctx.restore();
}

export function drawTitle(ctx, t) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10, 6, 18, 0.62)';
  ctx.fillRect(0, 150, W, 260);
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillStyle = '#ffb347';
  ctx.shadowColor = '#e8542f';
  ctx.shadowBlur = 30;
  ctx.fillText('EMBER CLASH', W / 2, 250);
  ctx.shadowBlur = 0;
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('Two fighters. One arena. Best of three rounds.', W / 2, 300);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('P1 — A/D move · W jump · S block · F punch · G kick · H fireball', W / 2, 344);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · , punch · . kick · / fireball', W / 2, 372);
  if (Math.floor(t / 30) % 2 === 0) {
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = '#8fd0ff';
    ctx.fillText('Press any key or click to fight', W / 2, 470);
  }
  ctx.restore();
}

export function drawMatchEnd(ctx, winner, loser) {
  drawBanner(ctx, `${winner.def.name.toUpperCase()} WINS`, `${winner.def.title} takes the match — press R for a rematch`, '#ffb347');
}

export { drawFighterShape };
