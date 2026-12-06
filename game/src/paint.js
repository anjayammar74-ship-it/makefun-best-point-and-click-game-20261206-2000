// paint.js — paints all three scenes on one canvas, in code only.
// No image files: every wall, gear, lantern and character is drawn with
// canvas shapes, so the game ships zero external assets.

const W = 1280;
const H = 600;

/** Draw the current room. `state` carries room, flags and the win state. */
export function drawScene(canvas, state) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  if (state.room === 'workshop') drawWorkshop(ctx, state);
  else if (state.room === 'courtyard') drawCourtyard(ctx, state);
  else drawTower(ctx, state);
  if (state.flags.won) drawGoldenGlow(ctx);
}

function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function gear(ctx, x, y, r, teeth, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i += 1) {
    ctx.rotate((Math.PI * 2) / teeth);
    ctx.fillRect(-r * 0.12, -r * 1.25, r * 0.24, r * 0.35);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Tilda, the apprentice clockmaker: teal apron, brown bun, brass goggles. */
function drawTilda(ctx, x, y, scale, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  // Dress / apron
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-22, 10);
  ctx.quadraticCurveTo(-30, 90, -34, 128);
  ctx.lineTo(34, 128);
  ctx.quadraticCurveTo(30, 90, 22, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e3c2';
  ctx.fillRect(-20, 8, 40, 26);
  // Head
  ctx.fillStyle = '#f6cfa5';
  ctx.beginPath();
  ctx.arc(0, -28, 24, 0, Math.PI * 2);
  ctx.fill();
  // Hair bun
  ctx.fillStyle = '#6b4226';
  ctx.beginPath();
  ctx.arc(0, -44, 24, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -52, 10, 0, Math.PI * 2);
  ctx.fill();
  // Goggles on forehead
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-10, -40, 8, 0, Math.PI * 2);
  ctx.arc(10, -40, 8, 0, Math.PI * 2);
  ctx.stroke();
  // Eyes + smile
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(-8, -26, 2.5, 0, Math.PI * 2);
  ctx.arc(8, -26, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -18, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Arms
  ctx.strokeStyle = '#2e7f7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, 22);
  ctx.lineTo(-34, 58);
  ctx.moveTo(18, 22);
  ctx.lineTo(34, 58);
  ctx.stroke();
  // Boots
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-26, 126, 20, 12);
  ctx.fillRect(6, 126, 20, 12);
  ctx.restore();
}

/** Corvus the crow, perched and proud. */
function drawCrow(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1d1d26';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(20, -18, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(30, -20);
  ctx.lineTo(44, -14);
  ctx.lineTo(30, -10);
  ctx.closePath();
  ctx.fill();
  // Eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(23, -21, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d26';
  ctx.beginPath();
  ctx.arc(24, -21, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Tail + wing
  ctx.fillStyle = '#14141c';
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.lineTo(-44, 18);
  ctx.lineTo(-18, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a3a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-4, 2, 16, 9, -0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function windowPane(ctx, x, y, w, h, outside) {
  ctx.save();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = outside;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

function drawWorkshop(ctx, state) {
  sky(ctx, '#7a5a3c', '#4a3423');
  // Back wall + floor
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(0, 0, W, 420);
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(0, 420, W, 180);
  ctx.fillStyle = '#6d4e2e';
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 420, 4, 180);
  // Window with rain + lanterns
  windowPane(ctx, 1050, 70, 170, 190, '#2c3a5e');
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1100, 140, 7, 0, Math.PI * 2);
  ctx.arc(1180, 200, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const rx = 1060 + ((i * 53) % 150);
    const ry = 80 + ((i * 37) % 170);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }
  // Practice clock, stopped at 11:47
  ctx.fillStyle = '#f3e3c2';
  ctx.beginPath();
  ctx.arc(870, 130, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4226';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  // Also stopped, at 11:47 like the big one.
  ctx.moveTo(870, 130);
  ctx.lineTo(862, 92);
  ctx.moveTo(870, 130);
  ctx.lineTo(819, 119);
  ctx.stroke();
  // Shelf with the shiny button (until Tilda takes it)
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(360, 210, 220, 14);
  if (!state.taken.button) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(430, 196, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(500, 170, 40, 40);
  ctx.fillRect(540, 180, 26, 30);
  // Tool rack with screwdriver (until Tilda takes it)
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(560, 330, 120, 10);
  if (!state.taken.screwdriver) {
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(600, 330);
    ctx.lineTo(600, 380);
    ctx.stroke();
    ctx.fillStyle = '#d8d8d8';
    ctx.fillRect(596, 380, 8, 26);
  }
  // Workbench
  ctx.fillStyle = '#6d4e2e';
  ctx.fillRect(60, 380, 640, 26);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(80, 406, 20, 120);
  ctx.fillRect(660, 406, 20, 120);
  // Oil can on the bench
  if (!state.taken['oil-can']) {
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(90, 330, 54, 50);
    ctx.fillStyle = '#7b241c';
    ctx.fillRect(90, 330, 54, 12);
    ctx.strokeStyle = '#7b241c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(144, 350);
    ctx.lineTo(168, 330);
    ctx.stroke();
  }
  // Toolbox (rusted, or open)
  ctx.fillStyle = state.flags.toolboxOpen ? '#7d6608' : '#6e5108';
  ctx.fillRect(250, 330, 150, 56);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(250, 330, 150, 12);
  if (state.flags.toolboxOpen) {
    ctx.fillStyle = '#8a6a45';
    ctx.fillRect(250, 296, 150, 34);
    ctx.fillStyle = '#f3e3c2';
    ctx.fillRect(280, 306, 40, 20);
  } else {
    ctx.fillStyle = '#a04000';
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.arc(270 + i * 16, 360 + ((i % 2) * 10), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Door to the courtyard
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(1120, 300, 130, 220);
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(1132, 312, 106, 208);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1222, 420, 7, 0, Math.PI * 2);
  ctx.fill();
  drawTilda(ctx, 780, 300, 1.15, false);
}

function drawCourtyard(ctx, state) {
  sky(ctx, '#2c3a5e', '#7a5a8a');
  // Dusk sun + stars
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1080, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 24; i += 1) {
    ctx.fillRect((i * 173) % W, (i * 97) % 150, 3, 3);
  }
  // Festival lanterns strung across
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.quadraticCurveTo(640, 150, W, 60);
  ctx.stroke();
  for (let i = 0; i < 9; i += 1) {
    const lx = 90 + i * 140;
    const ly = 92 + Math.sin((i / 8) * Math.PI) * 22;
    ctx.fillStyle = ['#e74c3c', '#f39c12', '#2e7f7a'][i % 3];
    ctx.beginPath();
    ctx.arc(lx, ly, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cobblestones
  ctx.fillStyle = '#6b5a4a';
  ctx.fillRect(0, 400, W, 200);
  ctx.strokeStyle = '#54453a';
  ctx.lineWidth = 3;
  for (let y = 420; y < H; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let x = 0; x < W; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x - 30, H);
    ctx.stroke();
  }
  // Notice board
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(110, 150, 150, 130);
  ctx.fillStyle = '#f3e3c2';
  ctx.fillRect(122, 162, 126, 106);
  ctx.fillStyle = '#b03a2e';
  ctx.font = 'bold 15px serif';
  ctx.fillText('MIDNIGHT', 138, 188);
  ctx.fillText('BELLS', 152, 208);
  ctx.fillStyle = '#2c2118';
  ctx.font = '13px serif';
  ctx.fillText('lanterns rise at 12!', 132, 232);
  ctx.fillRect(178, 280, 10, 130);
  // Fountain (dry) + crow
  ctx.fillStyle = '#8a8f98';
  ctx.beginPath();
  ctx.ellipse(640, 470, 190, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d626b';
  ctx.beginPath();
  ctx.ellipse(640, 462, 160, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a8f98';
  ctx.fillRect(622, 330, 36, 130);
  ctx.beginPath();
  ctx.ellipse(640, 330, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  drawCrow(ctx, 600, 300, 1.5);
  if (!state.flags.crowFed) {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(672, 318, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tower + door
  ctx.fillStyle = '#7a6a55';
  ctx.fillRect(1000, 60, 220, 360);
  ctx.fillStyle = '#5d4e3c';
  ctx.fillRect(1000, 60, 220, 24);
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(1000, 420);
  ctx.lineTo(1040, 300);
  ctx.lineTo(1180, 300);
  ctx.lineTo(1220, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1060, 330, 100, 90);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1140, 380, 6, 0, Math.PI * 2);
  ctx.fill();
  // Brass plaque (the rhyme, not the digits — the note holds the numbers)
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(1010, 330, 36, 50);
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 18px serif';
  ctx.fillText('♪', 1018, 362);
  // Workshop door (back)
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(20, 330, 110, 190);
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(30, 340, 90, 180);
  drawTilda(ctx, 300, 330, 1.05, false);
}

function drawTower(ctx, state) {
  sky(ctx, '#1d1d2e', '#3a2c4a');
  // Stone walls + floor
  ctx.fillStyle = '#5d5468';
  ctx.fillRect(0, 0, W, 430);
  ctx.fillStyle = '#4a4256';
  ctx.fillRect(0, 430, W, 170);
  ctx.strokeStyle = '#453e50';
  ctx.lineWidth = 3;
  for (let y = 60; y < 430; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Window with town lights
  windowPane(ctx, 1100, 60, 150, 170, '#2c3a5e');
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 10; i += 1) {
    ctx.fillRect(1112 + ((i * 47) % 120), 190 + ((i * 29) % 30), 5, 5);
  }
  // Crank hook on the wall
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(110, 250, 80, 10);
  if (!state.taken.crank) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(150, 290, 22, 0.3, Math.PI * 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(150, 268);
    ctx.lineTo(150, 250);
    ctx.stroke();
  }
  // The great clock face
  ctx.fillStyle = '#f3e3c2';
  ctx.beginPath();
  ctx.arc(640, 150, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 20px serif';
  ctx.fillText('XII', 628, 78);
  ctx.fillText('VI', 634, 236);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 5;
  ctx.beginPath();
  // Stopped at 11:47 until the clock is fixed; twelve sharp once it wins.
  ctx.moveTo(640, 150);
  if (state.flags.won) ctx.lineTo(640, 92);
  else ctx.lineTo(628, 100);
  ctx.moveTo(640, 150);
  if (state.flags.won) ctx.lineTo(640 + 52 * Math.cos(-Math.PI / 2), 150 + 52 * Math.sin(-Math.PI / 2));
  else ctx.lineTo(589, 139);
  ctx.stroke();
  // Panel + gears
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(400, 260, 300, 150);
  if (state.flags.panelOpen) {
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(412, 272, 276, 126);
    if (state.flags.gearFitted) {
      gear(ctx, 550, 335, 52, 10, '#c9a227', state.flags.wound ? 0.6 : 0.2);
    } else {
      ctx.strokeStyle = '#8a8f98';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(550, 335, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    gear(ctx, 640, 360, 34, 8, '#b08d2f', state.flags.wound ? 1.1 : 0.5);
  } else {
    ctx.fillStyle = '#6d4e2e';
    ctx.fillRect(412, 272, 276, 126);
    ctx.fillStyle = '#d8d8d8';
    [[440, 300], [660, 300], [440, 372], [660, 372]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  // Winder socket
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(830, 360, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(830, 360, 14, 0, Math.PI * 2);
  ctx.fill();
  // Strike lever
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(1060, 420);
  ctx.lineTo(state.flags.won ? 1010 : 1090, 330);
  ctx.stroke();
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(state.flags.won ? 1010 : 1090, 330, 14, 0, Math.PI * 2);
  ctx.fill();
  // Stairs down
  ctx.fillStyle = '#2c2118';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(30 + i * 14, 470 - i * 22, 120, 16);
  drawTilda(ctx, 930, 330, 1.0, true);
}

function drawGoldenGlow(ctx) {
  const g = ctx.createRadialGradient(640, 200, 40, 640, 200, 520);
  g.addColorStop(0, 'rgba(255, 217, 138, 0.55)');
  g.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
