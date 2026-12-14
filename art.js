"use strict";

const g = document.querySelector("#world").getContext("2d");
g.imageSmoothingEnabled = false;
const ink = "#201932", cream = "#fff5c7";
const { round, floor, sin, cos, abs, min, max } = Math;

function bitmap(w, h, paint) {
  const image = document.createElement("canvas");
  image.width = w;
  image.height = h;
  paint(image.getContext("2d"));
  return image;
}

function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(round(x), round(y), round(w), round(h));
}

function box(c, x, y, w, h, cut, color) {
  rect(c, x + cut, y, w - 2 * cut, h, color);
  rect(c, x, y + cut, w, h - 2 * cut, color);
  if (cut >= 3) rect(c, x + 1, y + 1, w - 2, h - 2, color);
}

function oval(c, x, y, rx, ry, color) {
  for (let dy = -ry; dy <= ry; dy++) {
    const dx = round(rx * Math.sqrt(1 - (dy / (ry + .25)) ** 2));
    rect(c, x - dx, y + dy, dx * 2 + 1, 1, color);
  }
}

function star(c, x, y, r, color = "#ffffe6") {
  rect(c, x - r, y, 2 * r + 1, 1, color);
  rect(c, x, y - r, 1, 2 * r + 1, color);
  if (r > 2) rect(c, x - 1, y - 1, 3, 3, color);
}

function randomSeed(seed) {
  return n => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return floor(seed / 4294967296 * n);
  };
}

function pixels(rows, colors) {
  return bitmap(max(...rows.map(row => row.length)), rows.length, c => {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== ".") rect(c, x, y, 1, 1, colors[ch]);
    }));
  });
}

const font = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[15,16,16,23,17,17,14], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,27,17], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14], 2:[14,17,1,6,8,16,31],
  3:[30,1,1,14,1,1,30], 4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8], 8:[14,17,17,14,17,17,14],
  9:[14,17,17,15,1,1,14], "/":[1,1,2,4,8,16,16], "!":[4,4,4,4,4,0,4],
  " ":[]
};

function text(c, str, x, y, color, size = 1, bold = 0) {
  const step = size * 6 + bold;
  const left = round(x - (step * str.length - size) / 2);
  [...str].forEach((ch, i) => font[ch].forEach((row, j) => {
    for (let k = 0; k < 5; k++) {
      if (row & (16 >> k)) rect(c, left + i * step + k * size, y + j * size, size + bold, size, color);
    }
  }));
}

function label(c, str, x, y, color, size = 1) {
  for (const dx of [-1, 0, 1]) {
    for (const dy of [-1, 0, 1, 2]) text(c, str, x + dx, y + dy, ink, size, 1);
  }
  text(c, str, x, y, color, size, 1);
}

const title = bitmap(480, 120, c => {
  // A stepped gold face, bevel and deep extrusion share one letter mask.
  const mask = bitmap(480, 104, m => {
    function block(x, y, w, h) { rect(m, x, 27 + 4 * y, w, h * 4, "#fff") }
    block(128, 0, 40, 3);
    block(132, 0, 14, 12);
    block(128, 9, 40, 3);
    block(146, 5, 16, 2);
    block(160, 3, 8, 1);
    block(160, 8, 8, 1);
    block(175, 0, 23, 3);
    block(179, 0, 14, 12);
    block(175, 9, 38, 3);
    block(203, 7, 10, 2);
    block(233, 0, 32, 3);
    block(229, 1, 15, 10);
    block(225, 2, 14, 8);
    block(233, 9, 32, 3);
    block(254, 3, 11, 1);
    block(254, 8, 11, 1);
    block(272, 0, 26, 3);
    block(278, 2, 14, 8);
    block(272, 9, 26, 3);
    block(305, 0, 36, 3);
    block(309, 0, 14, 12);
    block(305, 9, 36, 3);
    block(336, 1, 10, 10);
    block(336, 2, 14, 8);
  });
  function tint(color) {
    const m = mask.getContext("2d");
    m.globalCompositeOperation = "source-in";
    rect(m, 0, 0, 480, 104, color);
  }
  tint(ink);
  for (let x = -3; x <= 3; x++) {
    for (let y = -3; y <= 9; y++) c.drawImage(mask, x, y);
  }
  for (const [dy, color] of [[6,"#77283b"],[4,"#ae3c2d"],[2,"#d06726"],[0,"#fff6a1"]]) {
    tint(color);
    c.drawImage(mask, 0, dy);
  }
  const gradient = c.createLinearGradient(0, 27, 0, 75);
  for (const [t, color] of [[0,"#fff9ab"],[.48,"#ffda45"],[.49,"#ffbf28"],[1,"#ff8b22"]])
    gradient.addColorStop(t, color);
  tint(gradient);
  c.drawImage(mask, 2, 2);
  // Ribbon tails, folds, piping and face.
  for (let i = 0; i < 27; i++) {
    const inset = floor(min(i, 26 - i) * .7);
    rect(c, 108 + inset, 88 + i, 264 - inset * 2, 1, ink);
    if (i > 1 && i < 24)
      rect(c, 112 + inset, 88 + i, 256 - inset * 2, 1, i === 3 || i === 22 ? "#ffae34" : "#ac1e3a");
    if (i > 16) rect(c, 144 - (i - 17) * 2, 88 + i, 192 + (i - 17) * 4, 1, ink);
  }
  box(c, 137, 80, 206, 32, 2, ink);
  box(c, 139, 82, 202, 27, 1, "#ffbb40");
  rect(c, 140, 84, 200, 23, "#b71a35");
  rect(c, 142, 84, 196, 12, "#d92a38");
  rect(c, 142, 84, 196, 1, "#f8493d");
  for (const x of [151, 328]) star(c, x, 95, 4, "#ffcb4e");
  // Wider tracking on the ribbon.
  [..."CAMPEADOR"].forEach((ch, i) => {
    text(c, ch, 168 + i * 18, 90, "#7e1b34", 2, 2);
    text(c, ch, 168 + i * 18, 88, "#fff3ca", 2, 2);
  });
});

function actionArt(str) {
  return bitmap(160, 35, c => {
    box(c, 0, 0, 160, 35, 5, ink);
    box(c, 2, 2, 156, 30, 4, "#ab4924");
    box(c, 2, 2, 156, 28, 4, "#f5901c");
    box(c, 3, 2, 154, 25, 3, "#fff9a5");
    box(c, 4, 5, 152, 22, 2, "#ffdf43");
    rect(c, 4, 17, 152, 9, "#ffc22b");
    const x = (160 - str.length * 13 - 18) / 2;
    for (let i = 0; i < 6; i++) rect(c, x + 2 * i, 9 + i, 2, 13 - 2 * i, ink);
    text(c, str, 89, 9, ink, 2, 1);
  });
}

function iconArt(id) {
  return bitmap(22, 22, c => {
    box(c, 0, 0, 22, 22, 3, "#202042");
    box(c, 1, 1, 20, 18, 2, "#556081");
    box(c, 1, 2, 20, 17, 2, "#303659");
    const line = (x, y, w, h) => rect(c, x, y, w, h, cream);
    if (id === "full" || id === "exit") {
      for (const x of [5, 12]) for (const y of [4, 11]) {
        line(x + ((x === 5) === (id === "full") ? 0 : 3), y, 2, 5);
        line(x, y + ((y === 4) === (id === "full") ? 0 : 3), 5, 2);
      }
    } else if (id === "sound" || id === "muted") {
      line(4, 8, 5, 5);
      for (let i = 0; i < 4; i++) line(7 + i, 8 - i, 1, 5 + 2 * i);
      if (id === "sound") {
        line(12, 8, 2, 5);
        line(15, 5, 2, 2);
        line(15, 14, 2, 2);
        line(16, 7, 2, 7);
      } else for (let i = 0; i < 5; i++) {
        line(13 + i, 8 + i, 2, 2);
        line(13 + i, 12 - i, 2, 2);
      }
    } else if (id === "pause") {
      line(6, 5, 3, 11);
      line(13, 5, 3, 11);
    } else {
      c.translate(11, 10);
      c.rotate(id === "jump" ? -Math.PI / 2 : id === "left" ? Math.PI : 0);
      line(-6, -1, 12, 3);
      for (let i = 0; i < 6; i++) line(i, i - 5, 2, 11 - i * 2);
    }
  });
}

function keyHints(c) {
  for (const [x, w, str] of [[0,17,"<"],[20,17,">"],[79,43,"SPACE"],[163,17,"P"],[228,17,"R"]]) {
    box(c, x, 0, w, 16, 2, "#69728e");
    box(c, x + 1, 1, w - 2, 13, 1, "#282d47");
    if (str === "<" || str === ">") {
      const d = str === ">" ? 1 : -1;
      rect(c, x + 4, 7, 9, 1, cream);
      for (let i = 0; i < 4; i++) rect(c, x + 8 + (4 - i) * d, 7 - i, 1, 1 + 2 * i, cream);
    } else text(c, str, x + w / 2, 4, cream);
  }
  for (const [x, str] of [[55,"MOVE"],[140,"JUMP"],[201,"PAUSE"],[271,"RESTART"]]) {
    text(c, str, x, 4, "#c7cbe2");
  }
}

const sky = bitmap(480, 270, c => {
  const grad = c.createLinearGradient(0, 0, 0, 184);
  ["#3587dc","#54b8ef","#77d9f4","#c1edeb","#fff2b5","#ffb36f"].forEach((col, i) => grad.addColorStop(i / 5, col));
  rect(c, 0, 0, 480, 270, grad);
  const glow = c.createRadialGradient(94, 135, 14, 94, 135, 75);
  glow.addColorStop(0, "#fff799");
  glow.addColorStop(1, "#ffdd6b00");
  rect(c, 0, 0, 480, 205, glow);
  oval(c, 94, 135, 21, 21, "#ffffd8");
  const rnd = randomSeed(7);
  for (let i = 0; i < 45; i++) rect(c, rnd(480), 110 + rnd(53), 5 + rnd(50), 1 + rnd(2), "#fffacf88");
});

function cloud(w, h, seed) {
  return bitmap(w, h + 6, c => {
    const rnd = randomSeed(seed);
    const lobes = [];
    for (let x = 8; x < w - 6; x += 7) {
      const r = sin(x / w * Math.PI);
      lobes.push([x, min(5 + rnd(14), x, w - x), round((.2 + r ** 2 * (.3 + rnd(6) / 10)) * h)]);
    }
    for (const [dy, color] of [[0,"#fffceb"],[4,"#fff1cc"],[11,"#ffd9b9"],[15,"#f3bfb2"]]) {
      for (const [x, rx, ry] of lobes) {
        for (let j = 0; j <= ry - dy; j++) {
          const d = round(rx * Math.sqrt(1 - (j / ry) ** 2));
          rect(c, x - d, h - j, 2 * d, 1, color);
        }
      }
    }
    for (let i = 0; i < 7; i++) rect(c, rnd(w - 20), h + rnd(6) - 3, 9 + rnd(24), 1, "#fff0d6");
  });
}

const clouds = [
  [-34, 24, 130, 38], [10, 61, 156, 26], [75, 30, 40, 9],
  [290, 21, 95, 21], [380, 18, 153, 42], [346, 75, 140, 23],
  [116, 113, 119, 24], [239, 112, 110, 16]
].map(([x, y, w, h]) => ({x, y, image:cloud(w, h, x)}));

function cypress(c, x, y, h) {
  rect(c, x - 1, y - 6, 2, 7, "#543f56");
  for (let i = 0; i < h; i++) {
    const w = floor((.7 + .2 * sin(i)) * (h / 7) * sin(i / h * 2.9));
    rect(c, x - w, y - h - 3 + i, w * 2 + 1, 1, "#284b58");
    rect(c, x - w, y - h - 3 + i, w, 1, i % 4 ? "#568354" : "#80a249");
  }
}

function tower(c, x, y, w, h, roof) {
  const rnd = randomSeed(x);
  rect(c, x - 1, y, w + 2, h, "#7f5063");
  rect(c, x, y, w, h, "#edaa70");
  rect(c, x, y, w * .55, h, "#ffdf99");
  rect(c, x + w * .7, y, w * .3, h, "#b36b60");
  for (let i = 0; i < w * h / 15; i++) {
    rect(c, x + rnd(w - 2), y + rnd(h), 2, 1, rnd(2) ? "#9d52573b" : "#ffefb247");
  }
  for (let j = y + 6; j + 7 < y + h; j += 14) {
    for (let i = 3; i < w - 2; i += 6) {
      rect(c, x + i, j, 2, 5, "#60445b");
      rect(c, x + i, j + 5, 2, 1, "#ffdf8c");
    }
  }
  rect(c, x - 2, y, w + 4, 3, "#af6060");
  rect(c, x - 2, y, w + 4, 1, "#ffda85");
  if (roof) {
    const peak = floor(x + w / 2);
    for (let i = 0; i <= w + 3; i++) {
      const r = floor(i / 2);
      rect(c, peak - r, y - w - 3 + i, r * 2 + 1, 1, "#913854");
      rect(c, peak - r, y - w - 3 + i, r + 1, 1, i % 4 ? "#e4493c" : "#fc7544");
    }
    rect(c, peak, y - w - 5, 1, 3, "#793d52");
  } else {
    for (let i = -2; i < w + 1; i += 5) {
      rect(c, x + i, y - 4, 3, 4, "#cc8065");
      rect(c, x + i, y - 4, 2, 4, "#ffe498");
    }
  }
}

function pennant(c, x, y, t, w, h, on) {
  for (let i = 0; i < w; i++) {
    const wave = sin(i * .45 - t * 5);
    const top = y + round(wave * 1.3);
    const length = min(h, 2 + (w - i) * .8);
    rect(c, x + i, top, 1, length, on ? "#ac2243" : "#405077");
    rect(c, x + i, top, 1, length - 2, on ? wave > 0 ? "#ff4631" : "#e42a32" : "#82b1d0");
    rect(c, x + i, top, 1, 1, on ? "#ffbd44" : "#e8f5f5");
  }
}

function fortress(c, x) {
  const rnd = randomSeed(220);
  tower(c, x - 29, 103, 17, 37, true);
  tower(c, x + 13, 95, 16, 44, true);
  tower(c, x - 12, 82, 24, 61, false);
  rect(c, x, 59, 1, 23, "#654157");
  rect(c, x - 1, 58, 3, 3, "#ffcd4b");
  tower(c, x - 36, 117, 73, 28, false);
  tower(c, x - 42, 113, 14, 33, true);
  tower(c, x + 29, 110, 14, 35, false);
  tower(c, x - 10, 108, 20, 36, false);
  box(c, x - 6, 124, 12, 20, 4, "#9d5956");
  box(c, x - 4, 126, 9, 19, 3, "#5a4159");
  for (let i = -105; i <= 110; i++) {
    const y = 137 + round(max(0, abs(i) - 15) * .53 + 2 * sin(i / 7) + rnd(2));
    const shade = sin(i / 7) + sin(i / 3);
    rect(c, x + i, y, 1, 60, shade > .6 ? "#956067" : shade > -.4 ? "#b07868" : "#ca8c69");
    rect(c, x + i, y + 2, 1, 8 + rnd(8), shade > .4 ? "#986065" : "#eaaf79");
    rect(c, x + i, y, 1, 5 + rnd(4), "#7b884c");
    rect(c, x + i, y, 1, 2 + rnd(2), "#c9c755");
  }
  for (let i = 0; i < 30; i++) {
    const dx = rnd(2) ? -42 - rnd(40) : 44 + rnd(46);
    const base = 136 + round((abs(dx) - 15) * .53) + rnd(9);
    cypress(c, x + dx, base, 7 + rnd(15));
  }
  for (let i = 0; i < 45; i++) {
    const dx = rnd(150) - 75;
    const base = 156 + floor(i / 3) * 2 + round(abs(dx) * .15);
    const w = 5 + rnd(9);
    const h = 5 + rnd(6);
    rect(c, x + dx, base - h, w, h, "#fdd48a");
    rect(c, x + dx + w - 4, base - h, 4, h, "#c57960");
    rect(c, x + dx + 2, base - 5, 2, 3, "#8b5060");
    for (let j = 0; j < 4; j++) rect(c, x + dx - 1 + j, base - h - j, w + 2 - 2 * j, 1, j ? "#d2563b" : "#863f50");
  }
}

const panorama = bitmap(1800, 270, c => {
  const rnd = randomSeed(44);
  // Stepped ridges with sunlit facets.
  for (const [level, amp, lit, dark] of [
    [165, 40, "#efad93", "#ca8791"], [186, 41, "#bc8590", "#8e7194"],
    [197, 25, "#8882a0", "#686b94"], [209, 21, "#508197", "#457089"]
  ]) {
    let start = 0;
    while (start < c.canvas.width) {
      const w = 52 + rnd(71);
      const h = (amp - 9 + rnd(21)) * (start < 275 ? .84 : 1);
      const peak = round(w * .5);
      let noise = 0;
      for (let i = 0; i < w; i++) {
        noise = max(-4, min(4, noise + rnd(3) - 1));
        const y = round(level - h * (1 - abs(i - peak) / peak) + noise);
        rect(c, start + i, y, 1, 270 - y, dark);
        const highlight = (peak - i) * .83 + sin(i * .3) * 6 + noise;
        if (highlight > 0) rect(c, start + i, y, 1, highlight, lit);
      }
      start += w - 26;
    }
  }
  for (const x of [415, 1110, 1630]) fortress(c, x);
  for (let x = 0; x < 1800; x++) {
    const y = 195 + round(8 * sin(x / 37) + 4 * sin(x / 14) + rnd(2));
    rect(c, x, y, 1, 75, "#537d6b");
    rect(c, x, y, 1, 3, "#819c51");
    if (rnd(10) === 0) cypress(c, x, y + 3, 4 + rnd(10));
  }
  rect(c, 0, 206, 1800, 64, "#51a8bf");
  rect(c, 0, 206, 1800, 2, "#b1ddd1");
  for (let i = 0; i < 950; i++) {
    rect(c, rnd(1800), 208 + rnd(61), rnd(18), 1, rnd(2) ? "#97dbdb" : "#338ab3");
  }
});

const hills = bitmap(720, 270, c => {
  const rnd = randomSeed(50);
  for (let x = 0; x < 720; x++) {
    const y = round(203 - 17 * cos(x * Math.PI / 120) - 7 * sin(x * Math.PI / 36));
    rect(c, x, y, 1, 90, "#266067");
    rect(c, x, y, 1, 15 + rnd(4), "#417f59");
    rect(c, x, y, 1, 5 + rnd(3), "#91b747");
    if (rnd(16) === 0) cypress(c, x, y + 2, 5 + rnd(16));
    if (rnd(6) === 0) oval(c, x, y + 12, 4, 4, "#326951");
  }
});

function landscape(camera, t) {
  g.drawImage(sky, 0, 0);
  for (const {x, y, image} of clouds) {
    const left = round(x - (camera * .05 + t * 1.1) % 650);
    g.drawImage(image, left, y);
    if (left < -170) g.drawImage(image, left + 650, y);
  }
  const offset = round(camera * .23);
  g.drawImage(panorama, -offset, 0);
  for (const x of [415, 1110, 1630]) pennant(g, x + 1 - offset, 62, t, 21, 10, true);
  const near = round(camera * .52) % 720;
  g.drawImage(hills, -near, 0);
  g.drawImage(hills, 720 - near, 0);
  for (let i = 0; i < 5; i++) {
    const x = round((93 + t * 6 + i * 10 + 1200 - camera * .09) % 600);
    const y = round(95 + abs(i - 2) * 5 + 3 * sin(i * 3 + t * 1.6));
    rect(g, x, y, 3, 1, "#745474");
    const flap = sin(i + t * 7) > 0 ? -1 : 1;
    rect(g, x - 2, y + flap, 2, 1, "#745474");
    rect(g, x + 3, y + flap, 2, 1, "#745474");
  }
}

function leaves(c, x, y, size, rnd) {
  const shades = ["#163445","#145149","#298448","#6ab533","#bce342"];
  for (let i = 0; i < shades.length; i++) {
    const r = max(2, size - i * 2);
    const cy = y - i * 2;
    oval(c, x, cy, r, round(r * .7), shades[i]);
    for (let j = 0; j < 30; j++) {
      const a = rnd(628) / 100;
      rect(c, x + cos(a) * r - 2, cy + sin(a) * r * .72, 3 + rnd(4), 1 + rnd(3), shades[i]);
    }
  }
}

const oak = bitmap(135, 132, c => {
  const rnd = randomSeed(1337);
  for (let i = 0; i < 21; i++) leaves(c, 21 + rnd(94), 33 + rnd(36), 12 + rnd(10), rnd);
  for (const d of [-1, 1, 0]) {
    for (let i = 0; i < 90; i++) {
      const r = 4 + floor(i / 15) + round(max(0, i - 79) ** 1.3 / 2);
      const x = 65 + round(2 * sin(i * .11)) + max(45 - i, 0) * d;
      rect(c, x - r - 2, 42 + i, 2 * r + 4, 1, ink);
      rect(c, x - r, 42 + i, 2 * r, 1, "#603648");
      rect(c, x - r + 1, 42 + i, r, 1, "#8e4441");
      rect(c, x - r + 2, 42 + i, 2, 1, "#c97240");
    }
  }
  for (let i = 0; i < 30; i++) {
    const x = 15 + rnd(102);
    leaves(c, x, 13 + rnd(30) + round(abs(x - 67) / 3), 11 + rnd(13), rnd);
  }
});

function groundArt(start, w, h, floating) {
  const rnd = randomSeed(start + 20);
  return bitmap(w, h + 5, c => {
    box(c, 0, 5, w, h, 2, "#271d37");
    rect(c, 2, 9, w - 4, h - 6, "#542e42");
    for (let j = 10; j < h + 1; j += 10) {
      for (let x = 2; x < w - 4;) {
        const width = min(9 + rnd(14), w - 2 - x);
        const height = min(8 + rnd(3), h + 3 - j);
        box(c, x, j, width - 1, height, 2, rnd(2) ? "#994c3c" : "#803e3f");
        box(c, x, j, width - 2, height - 2, 1, rnd(2) ? "#b56040" : "#a4553f");
        rect(c, x + 1, j, width - 4, 1, "#dd8545");
        rect(c, x + 2, j + 2, rnd(4), 1, "#d47740");
        rect(c, x + width - 4, j + height - 3, 2, 1, "#894339");
        x += width;
      }
    }
    for (let x = 0; x < w; x += 2) {
      const length = rnd(4) + (rnd(9) ? 1 : 4);
      rect(c, x, 5, 2, length + 8, "#472135");
      rect(c, x, 5, 2, length + 6, "#25463a");
      rect(c, x, 5, 2, length + 4, "#33813b");
      rect(c, x, 5, 2, length + 1, "#7ec433");
      rect(c, x, 5, 2, rnd(2) + 1, "#e0ed55");
      if (!floating && !rnd(4)) {
        const blade = rnd(4);
        rect(c, x, 5 - blade, 1, blade, "#8cb939");
      }
    }
    rect(c, 1, 4, w - 2, 1, "#355038");
  });
}

const bush = bitmap(72, 34, c => {
  const rnd = randomSeed(6);
  for (const [x, y, r] of [[17,30,12],[40,24,19],[53,31,13],[26,31,12]])
    leaves(c, x, y, r, rnd);
});

function flowers(x, y, n) {
  const rnd = randomSeed(x);
  for (let j = 0; j < n; j++) {
    const dx = x + rnd(28), dy = y - 5 - rnd(7);
    rect(g, dx, dy, 1, y - dy, "#2d7034");
    rect(g, dx - 2, dy + 3, 2, 2, "#85b52e");
    rect(g, dx + 1, dy + 4, 2, 1, "#547e30");
    const color = ["#fff5c5","#ffb421","#ff4031"][rnd(3)];
    rect(g, dx - 1, dy - 1, 3, 3, "#9d3d38");
    star(g, dx, dy - 1, 1, color);
    rect(g, dx, dy - 1, 1, 1, "#ffed54");
  }
}

const sign = bitmap(30, 27, c => {
  rect(c, 11, 0, 6, 27, ink);
  rect(c, 12, 1, 4, 26, "#8f493c");
  rect(c, 12, 1, 2, 26, "#e99c49");
  for (let i = 0; i < 15; i++) {
    const w = 30 - abs(i - 7);
    rect(c, 0, i + 3, w, 1, ink);
    if (i && i < 13) rect(c, 1, i + 3, w - 3, 1, i < 3 ? "#ffc65d" : i < 8 ? "#c26c37" : "#9e4b30");
  }
  rect(c, 6, 9, 15, 3, cream);
  for (let i = 0; i < 5; i++) rect(c, 15 + i, 6 + i, 2, 9 - i * 2, cream);
  rect(c, 3, 6, 1, 2, ink);
  rect(c, 3, 13, 1, 2, ink);
});

const heart = pixels([
  "..####...####..",".#hhhh#.#rrrr#.","#hwwrhrrrhhrrr#","#hwrhhhhhhrrrr#",
  "#hrrhhhhrrrrrd#","#rrrrrrrrrrrdd#",".#rrrrrrrrrdd#.","..#rrrrrrrdd#..",
  "...#rrrrrdd#...","....#rrrdd#....",".....#rdd#.....","......#d#......",".......#......."
], {"#":ink,h:"#ff6350",w:"#fff4cf",r:"#f3263b",d:"#ab2041"});

const gold = pixels([
  "....#####....","..##yyyyy##..",".#ywwwwwyyo#.",".#wwyoooyyo#.",
  "#ywyoggyygoo#","#ywygwwgygoo#","#yyogwgyygoo#","#yyogwgyygoo#",
  "#gyogwgyygoo#","#gyogggyygoo#","#ggyyyyygoo#.",".#ggyyygggo#.",
  ".#oggggggo#..","..##ooooo##..","....#####...."
], {"#":"#692934", w:"#fffde0", y:"#ffed47", g:"#ffbd16", o:"#e47618"});

const knight = pixels([
  "....#########.........",
  "..##rrrrrrrrr##.......",
  ".#rrhhhhhrrrrrr#......",
  "#rhrrrdddrhhrrr#......",
  "#rrdd####ddhrr#.......",
  "#rd##....#drd#........",
  "#d#......#yyy#........",
  ".#.....###ggg#####....",
  "......#blllllywwww#...",
  ".....#bllwwwlylllll#..",
  "....#bblwwlllylllllb#.",
  "....#bbllllllylllllb#.",
  "....#bbllllllylllllb#.",
  "...#bggggggggyyyyyyyg#",
  "...#byyyyyyyygggggggg#",
  "....#bbblb###########.",
  "....#bbbbl#####w##w#..",
  "....#bbbbl#####w##w#..",
  "....#bbbbl##########..",
  ".....#bbblbbbbllllb#..",
  ".....#bbbbbblblblbl#..",
  "....##ddbbbbbbbbb##...",
  "...#rrrhhhhrrrrrrr#...",
  "...#rddrrrrrdddggg##..",
  "..#rd##llll#brrgygrb#.",
  "..#rr#bwwwll#rrryrrl#.",
  ".#rrr#bbllll#rrryrrb#.",
  ".#rdd##bbbb#ggggggg##.",
  "#rdd#ogggo#oooyyooo#..",
  "#ddd#ooooo#bggggggb#..",
  "####.#######bbbbbb#...",
  ".......###########...."
], {"#":ink, r:"#de2337", h:"#ff553f", d:"#932043", y:"#ffdf54", g:"#ca792f",
    w:"#ffffe8", l:"#b8e1f6", b:"#6374a1", o:"#8d4536"});

const boarArt = pixels([
  "...........###...##........",
  ".......##.#rrr###rr#.......",
  "......#rr#rrrrrrrrrr###....",
  "....##rr#p#rhhhhhrrrrrr#...",
  "...#hhhhr#hhhhhhhhhrrrrr#.#",
  "..#rhhhhrrhhhhhhhhhhrrrr###",
  "..#rr#rrhhrrrrhhhhhhrrrrr#.",
  "..#hw##rrrr#rrrhhhhrrrrrr#.",
  "..#hww#rrr#w#rrrrrrrrrrrr#.",
  ".######rrr#w#rrrrrrrrrrrr#.",
  "#pppppp#r#ww#rrrdrrrrrdd#..",
  "#p#pp#p##ww#rrrddddddddd#..",
  "#p#pp#pwww#rrdddddddddd#...",
  ".#ppppp###ddd##########....",
  "..######..###.............."
], {"#":ink, r:"#8d4733", h:"#c66c38", d:"#542d36", p:"#ff8660", w:cream});

function drawKnight(player, t) {
  const run = player.grounded && abs(player.vx) > 10;
  const stride = player.grounded ? (run ? round(3 * sin(t * 20)) : 0) : 3;
  g.save();
  g.translate(round(player.x), round(player.y));
  g.scale(player.face, 1);
  for (const d of [-1, 1]) {
    const x = -3 + d * (4 + stride);
    const y = -7 - (stride * d < -1 ? 2 : 0);
    box(g, x, y, 8, 7, 1, ink);
    rect(g, x + 1, y + 1, 5, 3, "#944137");
    rect(g, x + 1, y + 4, 6, 1, "#da783c");
  }
  const lift = run ? (abs(stride) > 1 ? 1 : 0) : (sin(t * 4) > 0 ? 1 : 0);
  for (let i = 0; i < 14; i++) {
    const y = -14 - lift + round(sin(i * .4 - t * 6) * 1.4 + (run ? 0 : .33 * i));
    rect(g, -5 - i, y - 1, 1, 12 - i * .4, ink);
    if (i < 13) {
      rect(g, -5 - i, y, 1, 10 - i * .4, "#b31a33");
      rect(g, -5 - i, y, 1, 3, "#f33331");
    }
  }
  g.drawImage(knight, -12, -36 - lift);
  g.restore();
}

function drawBoar(b, t) {
  g.save();
  g.translate(round(b.x), b.y);
  g.scale(-Math.sign(b.vx), 1);
  for (const d of [-1, 1]) {
    const step = d * round(sin(t * 15));
    rect(g, d * 7 + step - 2, -6, 4, 6, ink);
    rect(g, d * 7 - step - 5, -6, 3, 5, "#492738");
  }
  g.drawImage(boarArt, -14, sin(t * 15) > 0 ? -17 : -18);
  g.restore();
}
