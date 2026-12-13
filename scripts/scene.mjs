// Render a deterministic, low-resolution night scene once, at build time.
import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";

const width = 600,
  height = 280,
  lake = 172,
  moon = 419;
const image = new PNG({ width, height });
const pixels = new Uint32Array(width * height);
let seed = 54;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const int = (n) => Math.floor(random() * n);
const mix = (a, b, t) => {
  const channel = (shift) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
};
function box(x, y, w, h, c) {
  for (let j = Math.max(y, 0); j < Math.min(y + h, height); j++)
    if (x < width && x + w > 0)
      pixels.fill(c, j * width + Math.max(x, 0), j * width + Math.min(width, x + w));
}
function halo(x, y, r, c, power) {
  for (let j = Math.max(0, y - r); j <= Math.min(height - 1, y + r); j++) {
    for (let i = Math.max(0, x - r); i <= Math.min(width - 1, x + r); i++) {
      const t = Math.max(0, 1 - Math.hypot(i - x, j - y) / r);
      const k = j * width + i;
      pixels[k] = mix(pixels[k], c, t * t * power);
    }
  }
}
function disk(x, y, r, c) {
  for (let j = -r; j <= r; j++) {
    const d = Math.round(Math.sqrt(r * r - j * j));
    box(x - d, y + j, 2 * d + 1, 1, c);
  }
}
const sky = [0x060c21, 0x0f2156, 0x2349a4, 0x4874dc, 0x9996f9, 0xffb1bd];
for (let y = 0; y < lake; y++) {
  const f = (y / (lake + 1)) * (sky.length - 1),
    i = Math.floor(f);
  box(0, y, width, 1, mix(sky[i], sky[i + 1], f - i));
}
halo(moon, 65, 136, 0x3caaff, 0.62);
for (let n = 0; n < 545; n++) {
  const x = int(width),
    y = int(135),
    c = mix(pixels[y * width + x], 0xe2faff, random() ** 2);
  box(x, y, 1, 1, c);
  if (n % 30 === 0) {
    halo(x, y, 7, 0x93caff, 0.45);
    box(x - 1, y, 3, 1, 0xafdfff);
    box(x, y - 2, 1, 5, 0xafdfff);
    box(x, y, 1, 1, 0xffffff);
  }
}
for (const [x, y, length] of [
  [341, 49, 34],
  [521, 32, 19],
  [275, 85, 14],
]) {
  for (let i = 0; i < length; i++) {
    const j = y - Math.floor(i * 0.52);
    box(x + i, j, 1, 1, mix(0xf4ffff, pixels[j * width + x + i], i / length));
  }
  halo(x, y, 7, 0x97eaff, 0.8);
}
halo(moon, 65, 76, 0x77dbff, 0.6);
halo(moon, 65, 40, 0xc4faff, 0.78);
disk(moon, 65, 21, 0xb5e6ff);
disk(moon, 65, 20, 0xf3feff);
for (let n = 0; n < 26; n++) {
  const x = int(31) - 15,
    y = int(31) - 15;
  if (Math.hypot(x, y) < 16) disk(moon + x, 65 + y, int(3), 0xdef5fe);
}
// Stepped cloud banks, edged with moonlight
for (const [x, y, w, h] of [
  [487, 76, 86, 16],
  [556, 55, 83, 9],
  [320, 85, 61, 11],
  [374, 99, 47, 6],
  [451, 105, 59, 5],
  [283, 58, 45, 7],
  [568, 101, 76, 13],
]) {
  for (let i = 0; i < 40; i++) {
    const dx = int(w) - Math.floor(w / 2),
      dy = int(h),
      len = 4 + int(24);
    const top = y - Math.round(dy * (1 - (Math.abs(dx) * 2) / w));
    const c = pixels[y * width + x];
    box(x + dx, top, len, y - top + 1, mix(c, 0x867cf0, 0.45));
    box(x + dx, y + int(5), len, 1, mix(c, 0xf7bdff, 0.42));
  }
}
// Jagged ridges with asymmetric snow fields and crevasses
function ridge(points, shadow, light, snow) {
  let prev = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i];
    for (let x = a; x < c; x++) {
      prev = prev * 0.68 + random() * 3 - 1.5;
      const y = Math.round(b + ((d - b) * (x - a)) / (c - a) + prev);
      box(x, y, 1, lake - y, shadow);
      const lit = d < b;
      const spread = Math.abs(Math.min(b, d) - y);
      const depth = Math.round(
        (lit ? 1 : 0.17) * spread * (0.75 + 0.33 * Math.sin(x * 0.58) + 0.27 * random()) + int(4),
      );
      for (let j = 0; j < depth; j++) {
        const stripe = Math.sin(x * 0.7 + j * 0.4 + Math.sin(j * 0.23)) + Math.cos(x * 0.28 + j * 0.38);
        const ice = snow && y + j * 0.7 + stripe * 4 + int(5) < Math.min(b, d) + 12;
        box(x, y + j, 1, 1, ice ? (lit ? snow : light) : stripe < -0.85 ? shadow : light);
      }
    }
  }
}
ridge(
  [
    [0, 120],
    [273, 96],
    [319, 130],
    [361, 103],
    [382, 119],
    [397, 110],
    [428, 136],
    [484, 93],
    [521, 127],
    [600, 93],
  ],
  0x596add,
  0x8d99ff,
  0xd7cfff,
);
ridge(
  [
    [0, 88],
    [276, 116],
    [319, 78],
    [342, 111],
    [352, 104],
    [394, 142],
    [410, 131],
    [429, 143],
    [453, 115],
    [462, 120],
    [502, 77],
    [544, 125],
    [565, 109],
    [600, 136],
  ],
  0x273ea2,
  0x506fe0,
  0xa3cfff,
);
ridge(
  [
    [0, 114],
    [265, 95],
    [311, 135],
    [325, 128],
    [350, 143],
    [411, 157],
    [446, 145],
    [477, 148],
    [525, 109],
    [536, 116],
    [575, 80],
    [600, 93],
  ],
  0x182b79,
  0x2447ae,
);
function pine(x, y, h, c) {
  box(x, y - h, 1, h, c);
  for (let j = 3; j < h * 0.93; j++) {
    const w = Math.floor((j % Math.max(4, Math.floor(h / 6))) * 0.37 + j * 0.12);
    box(x - w + int(2), y - h + j, w * 2, 1, c);
    if (random() < 0.6) box(x - w - 1, y - h + j + 1, 2, 1, c);
  }
}
for (let layer = 0; layer < 3; layer++) {
  const color = [0x192f82, 0x10225a, 0x0b1743][layer];
  for (let x = 0; x < width; x++) {
    const y = Math.round(
      lake +
        layer * 6 -
        9 -
        Math.abs(x - moon) * (0.21 + layer * 0.07) +
        Math.sin(x * 0.055 + layer * 2) * 4,
    );
    if (y >= lake) continue;
    box(x, y, 1, lake - y, color);
    if (random() < 0.67) pine(x, y + 2, 3 + int(6 + layer * 4), color);
  }
}
for (let i = 0; i < 44; i++) {
  const x = 325 + int(180),
    y = lake - 1 - int(4);
  if (Math.abs(x - moon) < 26) continue;
  halo(x, y, 4, 0xff8c3a, 0.35);
  box(x, y, 1 + int(2), 1, 0xffd28a);
}
// Lake reflection and horizontal ripples
for (let y = lake; y < height; y++) {
  const depth = y - lake;
  for (let x = 0; x < width; x++) {
    const xx = Math.max(0, Math.min(width - 1, x + int(6) - 3));
    const reflection = pixels[(lake - 1 - depth) * width + xx];
    box(x, y, 1, 1, mix(reflection, 0x071548, 0.27 + (0.69 * depth) / (height - lake)));
  }
  for (let n = 0; n < 95; n++) {
    const x = int(width);
    box(x, y, 1 + int(8), 1, mix(pixels[y * width + x], n % 2 ? 0x050d31 : 0x7093ff, random() * 0.42));
  }
  for (let n = 0; n < 6; n++) {
    const x = moon + Math.round((random() - random()) * (10 + depth * 0.62));
    box(
      x,
      y,
      1 + int(10),
      1,
      mix(pixels[y * width + x], 0xbff8ff, random() * (1 - depth / (height - lake))),
    );
  }
}
for (let x = 0; x < width; x++) {
  const y = Math.round(218 + (503 - x) * 0.26 + Math.sin(x * 0.13) * 2);
  box(x, y, 1, height - y, 0x050c24);
  if (x > 512 && random() < 0.33) pine(x, y + 3, 18 + int(x - 496), 0x091431);
}
for (const [x, y, h] of [
  [598, 235, 191],
  [558, 220, 114],
  [539, 219, 84],
  [302, 259, 70],
  [280, 263, 116],
  [252, 260, 146],
  [233, 254, 98],
])
  pine(x, y, h, 0x050c21);
// Cliff edge and blue grass
for (let x = 433; x < 600; x++) {
  const y = 214 + Math.round(Math.sin(x * 0.077) * 2 + Math.sin(x * 0.3) + Math.max(0, 451 - x) * 0.34);
  box(x, y, 1, height - y, 0x050b20);
  box(x, y, 1, 2 + int(4), 0x152966);
  box(x, y, 1, 1 + int(2), 0x3966b9);
  if (random() < 0.56) box(x, y - int(6), 1, 6, 0x193887);
  if (x < 450) box(x, y + 5, 1, int(13), 0x0f2054);
}
for (let i = 0; i < 45; i++) {
  const x = 435 + int(134),
    y = 203 + int(26);
  if (x > 457 && x < 516) continue;
  halo(x, y, 5, 0x508aff, 0.5);
  box(x, y, 1, 1, 0x8ae6ff);
}
// Pengu and his laptop are drawn on a blank layer and saved as their own sprites,
// so the page can animate him typing. 0xffffffff never occurs as a 24-bit colour.
const [spriteX, spriteY, spriteW, spriteH] = [457, 157, 70, 59];
function lift(file, draw) {
  const backdrop = pixels.slice();
  pixels.fill(0xffffffff);
  draw();
  const png = new PNG({ width: spriteW, height: spriteH });
  for (let j = 0; j < spriteH; j++)
    for (let i = 0; i < spriteW; i++) {
      const c = pixels[(spriteY + j) * width + spriteX + i];
      if (c !== 0xffffffff) png.data.set([c >> 16, (c >> 8) & 255, c & 255, 255], (j * spriteW + i) * 4);
    }
  pixels.set(backdrop);
  writeFileSync("public/" + file, PNG.sync.write(png));
}
const palette = {
  k: 0x030921,
  p: 0x47238c,
  v: 0x8150df,
  l: 0xbf94ff,
  b: 0x172e67,
  i: 0x5198f7,
  w: 0xe8fbff,
  s: 0x91d9ff,
  o: 0xffac42,
  y: 0xffec8a,
};
const sprite = [
  "                 kkkkk",
  "               kklvvvpk",
  "             kklvvvvvppkk",
  "            klvvvvpppkpppk",
  "           klvvvvvpppk kyyk",
  "          klvvvyvvvpppk kk",
  "         klvvvyvvvvpppk",
  "        klvvvvyvvyyvpppk",
  "       klvvvvvvyyyvvvppk",
  "     kklvvvvvvvvvvvvvpppkk",
  "   kklvvvvppppppppppppppppkk",
  "  klppppppkkkkkkkkkkkkkpppppk",
  "   kkkkkkibbbbbbbbbbbbbkkkkk",
  "       kibbbwwwwbbwwwwbbbk",
  "      kibbwwwwwwwwwwwwwbbbk",
  "      kibwwwkkwwwwkkwwwwbbk",
  "      kibwwwkkwwwwkkwwwwbbk",
  "      kibwwwwwyyoowwwwwwbbk",
  "      kibwwwwwwoowwwwwwwbbk",
  "     kibbsswwwwwwwwwwwwsbbbk",
  "     kibbbssssssssssssssbbbk",
  "    kibbbwwwwwwwwwwwwwbbbbbk",
  "    kibbwwwwwwwwwwwwwbkbbbbk",
  "    kibbwwwwwwwwwwwwwbkbbbbk",
  "     kibbsssssssssssssbbbbk",
  "      kkbbbbbbbbbbbbbbbbkk",
  "        kooookkkkkkoooook",
  "        kkkkk     kkkkkk",
];
lift("pengu.png", () =>
  sprite.forEach((row, j) =>
    [...row].forEach((p, i) => {
      if (palette[p]) box(467 + i * 2, 157 + j * 2, 2, 2, palette[p]);
    }),
  ),
);
// The screen glow stays painted on the ground; the blinking cursor is drawn by CSS
halo(480, 204, 36, 0x40caff, 0.3);
lift("pengu-laptop.png", () => {
  for (let j = 0; j < 17; j++) {
    const x = 457 + Math.floor(j / 3);
    box(x, 196 + j, 31, 1, 0x030b28);
    if (j > 0) box(x + 2, 196 + j, 27, 1, j === 1 ? 0x9feaff : 0x305490);
  }
  box(462, 212, 43, 3, 0x091430);
  box(462, 212, 41, 1, 0x83caff);
  for (let i = 0; i < 3; i++) {
    box(470 + i, 201 + i, 2, 1, 0xaeebff);
    box(470 + i, 205 - i, 2, 1, 0xaeebff);
  }
});
for (let i = 0; i < pixels.length; i++) {
  const c = pixels[i];
  image.data.set([c >> 16, (c >> 8) & 255, c & 255, 255], i * 4);
}
writeFileSync("public/night.png", PNG.sync.write(image));
