// art.js — paints every scene of "The Last Light of Gull Rock" on one canvas.
// All art is drawn in code (gradients, shapes, silhouettes): no image files,
// no network. Each room has one painter; paintScene(state, time) picks it.
// Canvas space is 1280 x 720. Hotspot buttons sit over it in the DOM.

export const SCENE_W = 1280;
export const SCENE_H = 720;

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function moon(ctx, x, y) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, 90);
  g.addColorStop(0, 'rgba(255,244,200,0.95)');
  g.addColorStop(0.25, 'rgba(255,240,180,0.45)');
  g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6cf';
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
}

function clouds(ctx, time) {
  ctx.fillStyle = 'rgba(20,28,48,0.85)';
  for (let i = 0; i < 6; i += 1) {
    const x = ((i * 271 + time * 12) % 1500) - 120;
    const y = 36 + i * 26;
    ctx.beginPath();
    ctx.ellipse(x, y, 150, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 90, y + 10, 110, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function rain(ctx, time, count) {
  ctx.strokeStyle = 'rgba(180,200,235,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const x = (i * 137.5 + time * 320) % 1360 - 40;
    const y = (i * 89.3 + time * 620) % 760 - 40;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 26);
  }
  ctx.stroke();
}

function sea(ctx, y, time, dark) {
  const g = ctx.createLinearGradient(0, y, 0, SCENE_H);
  g.addColorStop(0, dark ? '#16283e' : '#1d3a55');
  g.addColorStop(1, '#0a1524');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, SCENE_W, SCENE_H - y);
  ctx.strokeStyle = 'rgba(200,225,255,0.28)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r += 1) {
    const yy = y + 18 + r * 26;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 32) {
      const wave = Math.sin(x / 90 + time * 2 + r * 1.7) * 6;
      if (x === 0) ctx.moveTo(x, yy + wave);
      else ctx.lineTo(x, yy + wave);
    }
    ctx.stroke();
  }
}

function gull(ctx, x, y, flap) {
  ctx.strokeStyle = '#e8eef7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + flap);
  ctx.quadraticCurveTo(x - 4, y - 8, x, y);
  ctx.quadraticCurveTo(x + 4, y - 8, x + 14, y + flap);
  ctx.stroke();
}

/** Mira, the lighthouse keeper: yellow oilskin coat, red hair, lantern. */
export function drawMira(ctx, x, y, scale, withLantern) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // coat
  ctx.fillStyle = '#e8b73a';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -78, -14, -92);
  ctx.lineTo(14, -92);
  ctx.quadraticCurveTo(30, -78, 26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98f1b';
  ctx.fillRect(-26, -46, 52, 6);
  // hood + face
  ctx.fillStyle = '#e8b73a';
  ctx.beginPath();
  ctx.arc(0, -104, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -102, 15, 0, Math.PI * 2);
  ctx.fill();
  // red hair: side locks escaping the hood, not balls on top
  ctx.fillStyle = '#b3402a';
  ctx.beginPath();
  ctx.ellipse(-17, -96, 6, 12, 0.25, 0, Math.PI * 2);
  ctx.ellipse(17, -96, 6, 12, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // boots
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-22, -4, 16, 12);
  ctx.fillRect(6, -4, 16, 12);
  if (withLantern) {
    ctx.strokeStyle = '#2c2114';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(26, -58);
    ctx.lineTo(44, -58);
    ctx.stroke();
    ctx.fillStyle = '#2c2114';
    ctx.fillRect(40, -58, 16, 26);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(43, -52, 10, 14);
  }
  ctx.restore();
}

/** Barnaby, the ginger tabby cat who guards the cushion. */
export function drawBarnaby(ctx, x, y, scale, awake) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d98a3d';
  // curled body
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.arc(30, -14, 16, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(20, -26);
  ctx.lineTo(24, -40);
  ctx.lineTo(30, -28);
  ctx.closePath();
  ctx.moveTo(32, -28);
  ctx.lineTo(38, -40);
  ctx.lineTo(42, -26);
  ctx.closePath();
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#a8641f';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 12 - 6, -16);
    ctx.lineTo(i * 12 - 6, 6);
    ctx.stroke();
  }
  // tail
  ctx.beginPath();
  ctx.arc(-28, -6, 14, Math.PI * 0.6, Math.PI * 1.7);
  ctx.stroke();
  // eye: a slit when awake, closed when asleep
  ctx.fillStyle = '#2c2114';
  if (awake) {
    ctx.beginPath();
    ctx.ellipse(34, -16, 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2c2114';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, -16);
    ctx.quadraticCurveTo(34, -13, 38, -16);
    ctx.stroke();
  }
  ctx.restore();
}

function paintCottage(ctx, state, time) {
  // warm interior wall + wooden floor
  const wall = ctx.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, '#7a5a3c');
  wall.addColorStop(1, '#5d4229');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, 520);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, 520, SCENE_W, 200);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 540; y < SCENE_H; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  // window: storm outside (sea clipped to the window pane)
  ctx.fillStyle = '#101c30';
  ctx.fillRect(520, 90, 240, 210);
  ctx.fillStyle = '#22395c';
  ctx.fillRect(532, 102, 216, 186);
  moon(ctx, 700, 150, 1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(532, 102, 216, 186);
  ctx.clip();
  sea(ctx, 220, time, true);
  ctx.restore();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 10;
  ctx.strokeRect(520, 90, 240, 210);
  ctx.beginPath();
  ctx.moveTo(640, 90);
  ctx.lineTo(640, 300);
  ctx.moveTo(520, 195);
  ctx.lineTo(760, 195);
  ctx.stroke();
  // fireplace (left): embers glow when the room is "warm"
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(90, 180, 220, 340);
  ctx.fillStyle = '#241610';
  ctx.fillRect(130, 300, 140, 150);
  const ember = 0.55 + Math.sin(time * 3) * 0.15;
  const glow = ctx.createRadialGradient(200, 400, 6, 200, 400, 130);
  glow.addColorStop(0, `rgba(255,140,40,${ember})`);
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(60, 260, 280, 260);
  ctx.fillStyle = '#ff8c2a';
  ctx.beginPath();
  ctx.moveTo(170, 440);
  ctx.quadraticCurveTo(185, 380, 200, 410);
  ctx.quadraticCurveTo(215, 380, 230, 440);
  ctx.closePath();
  ctx.fill();
  // mantel + matches box on it
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(80, 160, 240, 20);
  // desk (right) with drawer + logbook
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(900, 330, 300, 24);
  ctx.fillRect(920, 354, 16, 166);
  ctx.fillRect(1160, 354, 16, 166);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(940, 380, 220, 90);
  ctx.strokeStyle = '#2c1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(940, 380, 220, 90);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1050, 425, 9, 0, Math.PI * 2);
  ctx.fill();
  // logbook open on the desk: two pages
  ctx.fillStyle = '#efe3c2';
  ctx.fillRect(962, 306, 76, 24);
  ctx.fillRect(1042, 306, 76, 24);
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(968, 312 + i * 6);
    ctx.lineTo(1032, 312 + i * 6);
    ctx.moveTo(1048, 312 + i * 6);
    ctx.lineTo(1112, 312 + i * 6);
    ctx.stroke();
  }
  // shelf with pantry jars + a dried fish (top left of desk wall)
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(880, 120, 320, 14);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(900, 92, 26, 28);
  ctx.fillRect(936, 86, 30, 34);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(900, 92, 26, 6);
  ctx.fillRect(936, 86, 30, 6);
  ctx.fillStyle = '#d98a3d';
  ctx.beginPath();
  ctx.ellipse(1000, 106, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1026, 106);
  ctx.lineTo(1040, 98);
  ctx.lineTo(1040, 114);
  ctx.closePath();
  ctx.fill();
  // rug
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.ellipse(640, 620, 260, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 620, 220, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  // cushion where Barnaby sleeps (centre)
  ctx.fillStyle = '#3f6b4f';
  ctx.beginPath();
  ctx.ellipse(640, 560, 120, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 560, 100, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.catFed) drawBarnaby(ctx, 640, 536, 1.1, false);
  else drawBarnaby(ctx, 760, 560, 1.0, true);
  // Mira, the keeper, by the rug
  drawMira(ctx, 420, 620, 1.15, true);
  // warm lamp glow
  const lampGlow = ctx.createRadialGradient(640, 120, 10, 640, 120, 320);
  lampGlow.addColorStop(0, 'rgba(255,190,90,0.20)');
  lampGlow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function paintCliff(ctx, state, time) {
  sky(ctx, '#0b1226', '#1a2c4a', '#2c4258');
  moon(ctx, 1080, 110);
  clouds(ctx, time);
  gull(ctx, 300 + Math.sin(time * 0.7) * 30, 150, Math.sin(time * 5) * 5);
  gull(ctx, 420 - Math.sin(time * 0.5) * 24, 110, Math.cos(time * 4) * 5);
  gull(ctx, 520, 190, Math.sin(time * 6) * 4);
  // sea + rocks
  sea(ctx, 470, time, false);
  ctx.fillStyle = '#232a33';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 560);
  ctx.lineTo(180, 500);
  ctx.lineTo(420, 560);
  ctx.lineTo(640, 520);
  ctx.lineTo(900, 580);
  ctx.lineTo(1120, 520);
  ctx.lineTo(1280, 580);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f3944';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 620);
  ctx.lineTo(240, 570);
  ctx.lineTo(520, 630);
  ctx.lineTo(1280, 600);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  // lighthouse tower (right)
  const tower = ctx.createLinearGradient(880, 0, 1080, 0);
  tower.addColorStop(0, '#cfc4ae');
  tower.addColorStop(0.5, '#efe6d2');
  tower.addColorStop(1, '#b3a78e');
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(900, 560);
  ctx.lineTo(930, 130);
  ctx.lineTo(1050, 130);
  ctx.lineTo(1080, 560);
  ctx.closePath();
  ctx.fill();
  // red bands
  ctx.fillStyle = '#a83a2e';
  ctx.fillRect(918, 260, 144, 44);
  ctx.fillRect(908, 420, 164, 44);
  // lamp gallery on top (dark while the light is out)
  ctx.fillStyle = '#22242c';
  ctx.fillRect(905, 96, 170, 40);
  if (state.flags.lampLit) {
    const beamGlow = ctx.createRadialGradient(990, 112, 4, 990, 112, 120);
    beamGlow.addColorStop(0, 'rgba(255,230,140,0.95)');
    beamGlow.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.fillStyle = beamGlow;
    ctx.beginPath();
    ctx.arc(990, 112, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = state.flags.lampLit ? '#ffe98a' : '#3a3f4a';
  ctx.fillRect(935, 104, 110, 26);
  // door at the tower base
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.moveTo(940, 560);
  ctx.lineTo(940, 430);
  ctx.quadraticCurveTo(990, 400, 1040, 430);
  ctx.lineTo(1040, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1024, 500, 6, 0, Math.PI * 2);
  ctx.fill();
  // brass plaque beside the door: EST. 1847
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(856, 440, 66, 84);
  ctx.fillStyle = '#241a08';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EST.', 889, 470);
  ctx.fillText('1847', 889, 492);
  ctx.fillText('GULL', 889, 510);
  // cottage roof peeking at the far left (the way back)
  ctx.fillStyle = '#5d4229';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(120, 470);
  ctx.lineTo(250, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(96, 520, 44, 40);
  // Mira on the path, lantern in hand
  drawMira(ctx, 560, 640, 1.25, true);
  rain(ctx, time, 90);
}

function paintLampRoom(ctx, state, time) {
  // round lamp room: dark iron walls, tall windows, the great lens
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#2c3140');
  wall.addColorStop(1, '#171a24');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  // windows with the storm sea + the ship
  const windows = [[80, 120, 220, 260], [980, 120, 220, 260]];
  for (const [x, y, w, h] of windows) {
    ctx.fillStyle = '#0e1a2c';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1d3a55';
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 8, y + 8, w - 16, h - 16);
    ctx.clip();
    sea(ctx, y + 150, time, true);
    ctx.restore();
    ctx.strokeStyle = '#0c0f16';
    ctx.lineWidth = 8;
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.stroke();
  }
  // the ship SS Petrel in the right window, rocking
  const shipY = 300 + Math.sin(time * 1.4) * 5;
  ctx.fillStyle = '#0a0f16';
  ctx.beginPath();
  ctx.moveTo(1000, shipY);
  ctx.lineTo(1180, shipY);
  ctx.lineTo(1150, shipY + 22);
  ctx.lineTo(1030, shipY + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1070, shipY - 34, 10, 34);
  ctx.fillStyle = state.flags.lampLit ? '#ffe98a' : '#5a6a7a';
  ctx.fillRect(1000, shipY - 40, 180, 6);
  // floor
  ctx.fillStyle = '#3a2f24';
  ctx.fillRect(0, 560, SCENE_W, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < SCENE_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
  // the great Fresnel lens: concentric glass prisms around the lamp
  const cx = 640;
  const cy = 300;
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = 150; r > 30; r -= 24) {
    ctx.strokeStyle = state.flags.lensClean
      ? 'rgba(190,225,255,0.85)'
      : 'rgba(140,150,140,0.55)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // lamp flame
  if (state.flags.lampLit) {
    const flame = ctx.createRadialGradient(0, 0, 2, 0, 0, 70);
    flame.addColorStop(0, 'rgba(255,240,160,0.98)');
    flame.addColorStop(0.4, 'rgba(255,170,60,0.75)');
    flame.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.arc(0, 0, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(0, -6, 14, 26 + Math.sin(time * 6) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // lamp pedestal + crank mechanism
  ctx.fillStyle = '#22242c';
  ctx.fillRect(600, 440, 80, 120);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(560, 540, 160, 20);
  if (state.flags.crankOn) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(720, 500, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(720, 500);
    ctx.lineTo(720 + Math.cos(time * 2) * 34, 500 + Math.sin(time * 2) * 34);
    ctx.stroke();
  }
  // rotating beam when everything works
  if (state.flags.lampLit && state.flags.crankOn && state.flags.lensClean) {
    const angle = time * 0.9;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255,240,160,0.55)');
    beam.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(640, -110);
    ctx.lineTo(640, 110);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // toolbox (left) and cupboard (right)
  ctx.fillStyle = '#7a2f22';
  ctx.fillRect(120, 470, 170, 90);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(120, 470, 170, 10);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(1010, 380, 150, 180);
  ctx.strokeStyle = '#2c1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(1010, 380, 150, 180);
  ctx.beginPath();
  ctx.moveTo(1085, 380);
  ctx.lineTo(1085, 560);
  ctx.stroke();
  // Mira, watching the lens
  drawMira(ctx, 340, 640, 1.15, false);
  // grime on the lens while it is dirty: soft grey veil
  if (!state.flags.lensClean) {
    ctx.fillStyle = 'rgba(120,120,105,0.16)';
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paint the current room. `state` is the game state, `time` seconds since load. */
export function paintScene(ctx, state, time) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  if (state.room === 'cottage') paintCottage(ctx, state, time);
  else if (state.room === 'cliff') paintCliff(ctx, state, time);
  else paintLampRoom(ctx, state, time);
}
