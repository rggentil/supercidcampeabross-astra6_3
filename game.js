"use strict";

const byId = id => document.getElementById(id);
const action = byId("action");
const pauseButton = byId("pause");
const held = new Set();
const checkpoints = [74, 895, 2150];
const finish = 3450;
const terrain = [];
const coins = [];
const boars = [];
const sparks = [];
const player = {};
let mode, hearts, score, checkpoint, camera, jumpBuffer, grace, notice;
let time = 0;

function platform(x, y, w, floating = false) {
  const h = floating ? 20 : 272 - y;
  terrain.push({x, y, w, image:groundArt(x, w, h, floating)});
}

function row(x, y, n, arc = 0) {
  for (let i = 0; i < n; i++) {
    coins.push({x:x + 21 * i, y:y - round(arc * sin(i * Math.PI / (n - 1)))});
  }
}

function boar(x, y, range, speed) {
  boars.push({start:x, y, range, speed});
}

platform(0, 224, 242);
platform(305, 224, 260);
platform(281, 187, 72, true);
platform(479, 174, 65, true);
platform(625, 200, 90);
platform(766, 224, 344);
platform(970, 179, 75, true);
row(146, 200, 4, 16);
row(296, 166, 3);
row(501, 153, 2);
row(631, 173, 4, 12);
row(805, 203, 3);
row(988, 156, 3);
boar(407, 224, 48, 36);
boar(1021, 224, 68, 44);

platform(1170, 204, 130);
platform(1360, 185, 165);
platform(1450, 138, 70, true);
platform(1580, 224, 230);
platform(1630, 174, 70, true);
platform(1750, 139, 75, true);
platform(1878, 208, 112);
platform(2060, 224, 270);
row(1187, 179, 4, 12);
row(1302, 148, 4, 13);
row(1464, 117, 3);
row(1644, 153, 3);
row(1768, 118, 3);
row(1892, 186, 4);
row(2194, 196, 5, 28);
boar(1435, 185, 51, 40);
boar(1690, 224, 76, 51);
boar(2250, 224, 51, 44);

platform(2394, 196, 126);
platform(2570, 172, 70);
platform(2705, 216, 225);
platform(2780, 166, 75, true);
platform(2868, 123, 67, true);
platform(2990, 190, 85);
platform(3145, 220, 425);
platform(3205, 176, 90, true);
row(2416, 171, 5, 18);
row(2584, 151, 3);
row(2797, 145, 3);
row(2880, 102, 3);
row(2999, 169, 4);
row(3218, 154, 4);
row(3335, 199, 4);
boar(2820, 216, 82, 54);
boar(3240, 220, 72, 52);

let audio, soundOn = true;

function enableAudio() {
  if (!soundOn || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
}

function notes(frequencies, length = .09, type = "square") {
  if (!audio || !soundOn) return;
  frequencies.forEach((freq, i) => {
    const at = audio.currentTime + i * length;
    const osc = audio.createOscillator();
    const volume = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    volume.gain.setValueAtTime(.045, at);
    volume.gain.exponentialRampToValueAtTime(.001, at + length * 1.7);
    osc.connect(volume).connect(audio.destination);
    osc.start(at);
    osc.stop(at + length * 1.7);
  });
}

function burst(x, y, colors, n) {
  for (let i = 0; i < n; i++) {
    sparks.push({
      x, y, vx:Math.random() * 110 - 55, vy:-Math.random() * 110,
      color:colors[i % colors.length], life:.25 + Math.random() * .35
    });
  }
}

function setMode(next) {
  mode = next;
  const commands = {title:"START GAME", paused:"RESUME", lost:"TRY AGAIN", won:"PLAY AGAIN"};
  const command = commands[next];
  action.hidden = !command;
  pauseButton.hidden = next !== "playing";
  if (command) {
    action.style.top = next === "title" ? "46%" : "54%";
    action.replaceChildren(actionArt(command));
    action.setAttribute("aria-label", command);
    action.title = command + " (Enter)";
    held.clear();
    jumpBuffer = 0;
  }
  byId("status").textContent = {
    title:"El Cid Campeador", playing:"Reach Valencia!", paused:"Paused", lost:"Game over", won:"Valencia reached!"
  }[next];
}

function spawn() {
  Object.assign(player, {
    x:checkpoints[checkpoint], y:224, vx:0, vy:0, grounded:true, face:1, invincible:0
  });
  camera = max(0, player.x - 145);
  jumpBuffer = 0;
  grace = .1;
}

function reset(next) {
  hearts = 3;
  score = checkpoint = notice = 0;
  sparks.length = 0;
  for (const c of coins) c.taken = false;
  for (const b of boars) Object.assign(b, {x:b.start, vx:-b.speed, gone:false});
  spawn();
  setMode(next);
}

function start() {
  enableAudio();
  if (mode === "paused") setMode("playing");
  else {
    reset("playing");
    notes([392, 523, 659, 784], .08);
  }
}

function pause() {
  if (mode === "paused") start();
  else if (mode === "playing") setMode("paused");
}

function hurt(fell) {
  if (--hearts === 0) {
    notes([330, 294, 262, 196, 131], .19);
    setMode("lost");
    return;
  }
  notes([196, 110, 82], .12);
  if (fell) spawn();
  else {
    player.vy = -185;
    player.grounded = false;
    burst(player.x, player.y - 14, ["#ff5748",cream], 10);
  }
  player.invincible = 1.8;
}

function update(dt) {
  const p = player;
  const dir = Number(held.has("right")) - Number(held.has("left"));
  if (dir) p.face = dir;
  const accel = (p.grounded ? 1500 : 1000) * dt;
  p.vx += max(-accel, min(accel, dir * 164 - p.vx));
  p.x = max(12, min(finish, p.x + p.vx * dt));
  p.invincible = max(0, p.invincible - dt);
  notice = max(0, notice - dt);

  // Buffer early jumps and allow a short grace period after running off a ledge.
  grace = p.grounded ? .1 : grace - dt;
  if (jumpBuffer > 0 && grace > 0) {
    p.vy = -327;
    grace = jumpBuffer = 0;
    notes([330, 494, 659], .045, "triangle");
    burst(p.x, p.y, ["#ffeb8f", "#d1ef61"], 5);
  }
  jumpBuffer -= dt;
  const bottom = p.y;
  p.vy = min(510, p.vy + 760 * dt);
  p.y += p.vy * dt;
  p.grounded = false;
  for (const s of terrain) {
    if (p.x + 7 <= s.x || p.x - 7 >= s.x + s.w) continue;
    if (bottom <= s.y && p.y >= s.y) {
      p.y = s.y;
      p.vy = 0;
      p.grounded = true;
    }
  }
  if (p.y > 310) {
    hurt(true);
    return;
  }

  for (const c of coins) {
    if (c.taken || abs(c.x - p.x) > 16 || c.y > p.y + 7 || c.y < p.y - 36) continue;
    c.taken = true;
    score++;
    notes([988, 1319], .065);
    burst(c.x, c.y, ["#ffbd15",cream,"#fff570"], 10);
  }
  for (const b of boars) {
    if (b.gone) continue;
    b.x += b.vx * dt;
    if (abs(b.x - b.start) > b.range) b.vx *= -1;
    if (abs(b.x - p.x) >= 19 || p.y <= b.y - 16 || p.y - 27 >= b.y) continue;
    if (p.vy >= 0 && bottom <= b.y - 10) {
      b.gone = true;
      p.vy = -226;
      grace = 0;
      notes([196, 392], .06);
      burst(b.x, b.y - 9, [cream, "#e5964a"], 14);
    } else if (!p.invincible) {
      hurt(false);
      if (mode === "lost") return;
    }
  }
  if (p.x >= checkpoints[checkpoint + 1]) {
    checkpoint++;
    hearts = min(3, hearts + 1);
    notice = 1.6;
    notes([523, 659, 784, 1047], .1);
    burst(checkpoints[checkpoint], 175, ["#ffd324", "#fe5140", cream], 24);
  }
  if (p.x === finish && p.grounded) {
    setMode("won");
    notes([392, 523, 659, 784, 659, 784, 1047], .15);
  }
  const target = max(0, min(finish + 120 - 480, p.x - 148));
  camera += (target - camera) * min(1, 10 * dt);
}

const gate = bitmap(168, 146, c => {
  tower(c, 22, 47, 124, 106, false);
  tower(c, 11, 39, 30, 118, true);
  tower(c, 127, 39, 30, 118, true);
  box(c, 51, 70, 66, 89, 13, "#985464");
  box(c, 55, 74, 58, 89, 10, "#553149");
  box(c, 60, 79, 48, 89, 8, ink);
  box(c, 46, 51, 76, 16, 2, "#93203c");
  text(c, "VALENCIA", 84, 55, cream, 1, 1);
});

function drawLevel(t) {
  g.save();
  g.translate(-round(camera), 0);
  for (const [x, y] of [[10,224],[840,224],[1602,224],[2302,224],[3180,220]]) {
    if (abs(x - camera - 240) < 320) g.drawImage(oak, x - 65, y - 132);
  }
  g.drawImage(sign, 103, 197);
  g.drawImage(gate, finish - 84, 74);
  for (let i = 1; i < checkpoints.length; i++) {
    const x = checkpoints[i];
    rect(g, x - 2, 163, 4, 61, ink);
    rect(g, x - 1, 163, 2, 61, "#ffad35");
    box(g, x - 3, 159, 6, 6, 1, ink);
    rect(g, x - 2, 160, 4, 4, "#ffdc3d");
    pennant(g, x + 2, 166, t, 29, 15, i <= checkpoint);
  }
  for (const [x, y] of [[-12,224],[438,224],[767,224],[1190,204],[1660,224],[2070,224],[2750,216],[3290,220]])
    g.drawImage(bush, x, y - 34);
  for (const s of terrain) {
    if (s.x > camera + 480 || s.x + s.w < camera) continue;
    if (s.w > 80) {
      flowers(s.x + 4, s.y, 5);
      flowers(s.x + s.w - 34, s.y, 4);
    }
    g.drawImage(s.image, s.x, s.y - 5);
  }
  flowers(36, 224, 6);
  flowers(96, 224, 4);
  for (const b of boars) if (!b.gone) drawBoar(b, t);
  for (const c of coins) {
    if (c.taken || abs(c.x - camera - 240) > 255) continue;
    const phase = t * 3 + c.x * .045;
    const y = round(c.y + 2 * sin(phase));
    g.drawImage(gold, c.x - 6, y - 7);
    if (cos(phase) > .67) star(g, c.x + 4, y - 5, cos(phase) > .94 ? 3 : 1);
  }
  if (!player.invincible || floor(t * 12) % 2) drawKnight(player, t);
  for (const s of sparks) rect(g, s.x, s.y, 2, 2, s.color);
  g.restore();
}

function draw(t) {
  landscape(camera, t);
  drawLevel(t);
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = i < hearts ? 1 : .3;
    g.drawImage(heart, 12 + i * 17, 13);
  }
  g.globalAlpha = 1;
  g.drawImage(gold, 72, 12);
  text(g, "X", 92, 16, ink, 1, 1);
  label(g, String(score).padStart(2, "0"), 108, 16, cream);
  if (mode === "title") {
    g.drawImage(title, 0, 0);
    for (const [x, y] of [[119,51],[105,64],[366,40],[380,54],[140,27],[334,28]]) {
      const r = round(2 + 2 * sin(t * 3 + x));
      if (r) star(g, x, y, r, cream);
    }
  } else if (mode === "playing") {
    box(g, 186, 15, 108, 6, 1, ink);
    rect(g, 188, 17, 104, 2, "#4b5177");
    const progress = round((player.x - 74) / (finish - 74) * 104);
    rect(g, 188, 17, progress, 2, "#ffcd34");
    star(g, 188 + progress, 18, 3, "#fff0ae");
    if (notice) label(g, "CHECKPOINT!", 240, 36, cream, 2);
  } else {
    rect(g, 0, 0, 480, 270, "#12152f88");
    const headline = {paused:"PAUSED", lost:"GAME OVER", won:"VICTORY!"}[mode];
    const caption = {
      paused:"REACH THE GATES OF VALENCIA",
      lost:"GOLD COLLECTED  " + score + "/" + coins.length,
      won:"VALENCIA REACHED!  " + score + "/" + coins.length + " GOLD"
    }[mode];
    label(g, headline, 240, 77, "#ffdf52", 4);
    label(g, caption, 240, 120, cream);
    if (mode === "won") {
      for (let i = 0; i < 88; i++)
        rect(g, (i * 191 + sin(i + t) * 12) % 480, (i * 37 + t * 63) % 270, 2, 3, ["#fde443","#ff4867","#77eded"][i % 3]);
    }
  }
}

function toggleSound() {
  soundOn = !soundOn;
  const name = soundOn ? "Mute" : "Unmute";
  byId("sound").replaceChildren(iconArt(soundOn ? "sound" : "muted"));
  byId("sound").setAttribute("aria-label", name);
  byId("sound").title = name + " (M)";
  if (soundOn) {
    enableAudio();
    notes([659, 880]);
  } else if (audio) audio.suspend();
}

function fullscreen() {
  if (!document.fullscreenEnabled) return;
  if (document.fullscreenElement) document.exitFullscreen();
  else document.querySelector("main").requestFullscreen();
}

function press(control) {
  if (mode === "title") start();
  if (mode !== "playing") return;
  if (control === "jump") jumpBuffer = .13;
  held.add(control);
}

const controls = {
  ArrowLeft:"left", KeyA:"left", ArrowRight:"right", KeyD:"right",
  Space:"jump", ArrowUp:"jump", KeyW:"jump"
};
document.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if ((e.code === "Space" || e.code === "Enter") && e.target instanceof HTMLButtonElement) return;
  if (controls[e.code] || e.code === "Enter") e.preventDefault();
  if (e.repeat) return;
  if (e.code === "KeyP" || e.code === "Escape") pause();
  else if (e.code === "KeyM") toggleSound();
  else if (e.code === "KeyF") fullscreen();
  else if (e.code === "KeyR") reset("playing");
  else if ((e.code === "Enter" || e.code === "Space") && mode !== "playing") start();
  else if (controls[e.code]) press(controls[e.code]);
});
document.addEventListener("keyup", e => held.delete(controls[e.code]));
window.addEventListener("blur", () => { if (mode === "playing") pause() });
document.addEventListener("fullscreenchange", () => {
  const on = Boolean(document.fullscreenElement);
  byId("full").replaceChildren(iconArt(on ? "exit" : "full"));
  byId("full").title = on ? "Exit full screen (F)" : "Full screen (F)";
  byId("full").setAttribute("aria-label", byId("full").title);
});
for (const id of ["left","right","jump","sound","pause","full"]) {
  const button = byId(id);
  button.append(iconArt(id));
  if (["left","right","jump"].includes(id)) {
    button.onpointerdown = e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      button.classList.add("active");
      press(id);
    };
    button.onlostpointercapture = () => {
      button.classList.remove("active");
      held.delete(id);
    };
  }
}
for (const [id, fn] of Object.entries({action:start, sound:toggleSound, pause, full:fullscreen})) {
  byId(id).onclick = e => {
    e.currentTarget.blur();
    fn();
  };
}
byId("full").hidden = !document.fullscreenEnabled;
keyHints(byId("keys").getContext("2d"));
reset("title");

let last = performance.now();
let pending = 0;
const step = 1 / 120;
function frame(now) {
  pending += min(.1, (now - last) / 1000);
  last = now;
  while (pending >= step) {
    pending -= step;
    if (mode === "paused") continue;
    time += step;
    if (mode !== "playing") continue;
    update(step);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * step;
      s.vy += 260 * step;
      s.y += s.vy * step;
      s.life -= step;
      if (s.life <= 0) sparks.splice(i, 1);
    }
  }
  draw(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
