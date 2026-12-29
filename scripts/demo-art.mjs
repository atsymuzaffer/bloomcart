/**
 * Demo kataloğunun çizimlerini üretir: node scripts/demo-art.mjs
 * Çıktı public/images/demo klasörüne yazılır. Gerçek mağazada ürün
 * fotoğrafları panelden yüklenir; bu dosyalar yalnızca örnek veridir.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/images/demo/", import.meta.url);
mkdirSync(OUT, { recursive: true });

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const n = (value) => Number(value.toFixed(1));
const ring = (count, fn) => Array.from({ length: count }, (_, i) => fn((360 / count) * i, i)).join("");
const at = (x, y, rotation, scale, body) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rotation)}) scale(${scale.toFixed(2)})">${body}</g>`;

// Çiçekler: merkez (0,0), yarıçap yaklaşık 60
const rose = ([a, b, c, d]) =>
  ring(6, (r) => `<path d="M0 0C-44-14-40-66 0-64 40-66 44-14 0 0" fill="${a}" transform="rotate(${r})"/>`) +
  ring(5, (r) => `<path d="M0 0C-36-10-32-50 0-50 32-50 36-10 0 0" fill="${b}" transform="rotate(${r + 24})"/>`) +
  ring(4, (r) => `<path d="M0 0C-26-8-24-36 0-36 24-36 26-8 0 0" fill="${c}" transform="rotate(${r + 50})"/>`) +
  `<circle r="17" fill="${d}"/><path d="M-10 2a10 10 0 1 1 11 9M-4 1a5 5 0 1 1 5 5" fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round"/>`;

const peony = ([a, b, c, d]) =>
  ring(9, (r) => `<path d="M0 0C-34-20-34-70-12-66-6-74 6-74 12-66 34-70 34-20 0 0" fill="${a}" transform="rotate(${r})"/>`) +
  ring(8, (r) => `<path d="M0 0C-28-14-26-54-9-50-4-57 4-57 9-50 26-54 28-14 0 0" fill="${b}" transform="rotate(${r + 20})"/>`) +
  ring(7, (r) => `<path d="M0 0C-20-10-20-38-6-36 0-41 6-36 6-36 20-38 20-10 0 0" fill="${c}" transform="rotate(${r + 8})"/>`) +
  ring(6, (r) => `<path d="M0 0C-12-6-12-24 0-24 12-24 12-6 0 0" fill="${d}" transform="rotate(${r + 30})"/>`);

const daisy = ([petal, shade, centre, dot]) =>
  ring(16, (r, i) => `<ellipse cy="-39" rx="9.5" ry="25" fill="${i % 2 ? petal : shade}" transform="rotate(${r})"/>`) +
  `<circle r="19" fill="${centre}"/>` +
  ring(8, (r) => `<circle cy="-11" r="2.4" fill="${dot}" transform="rotate(${r})"/>`);

const sunflower = () =>
  ring(18, (r) => `<path d="M0-20C-14-40-8-66 0-72 8-66 14-40 0-20" fill="#E39A12" transform="rotate(${r + 10})"/>`) +
  ring(18, (r) => `<path d="M0-20C-13-38-8-60 0-66 8-60 13-38 0-20" fill="#F7BE2C" transform="rotate(${r})"/>`) +
  `<circle r="30" fill="#4C2D17"/><circle r="19" fill="#6D4322"/>` +
  ring(14, (r) => `<circle cy="-24" r="2.4" fill="#8E5A2E" transform="rotate(${r})"/>`);

const tulip = ([a, b, c]) =>
  `<path d="M-34-46C-46 0-34 34 0 36 34 34 46 0 34-46 22-40 14-30 0-52-14-30-22-40-34-46Z" fill="${a}"/>` +
  `<path d="M0-56C-26-26-24 20 0 36 24 20 26-26 0-56Z" fill="${b}"/><path d="M0-56C-8-26-8 10 0 36 8 10 8-26 0-56Z" fill="${c}"/>`;

const orchid = ([a, b, lip, throat]) =>
  ring(3, (r) => `<path d="M0 0C-24-18-20-58 0-62 20-58 24-18 0 0" fill="${b}" transform="rotate(${r})"/>`) +
  `<path d="M0-2C-30-44-74-32-66-2-60 22-24 18 0-2" fill="${a}"/><path d="M0-2C30-44 74-32 66-2 60 22 24 18 0-2" fill="${a}"/>` +
  `<path d="M0 0C-22 6-20 26-8 24-6 36 6 36 8 24 20 26 22 6 0 0" fill="${lip}"/><circle cy="4" r="6" fill="${throat}"/>`;

const lavender = () =>
  Array.from({ length: 9 }, (_, i) => {
    const w = 12 - i * 0.8;
    return `<ellipse cx="${-w * 0.7}" cy="${30 - i * 14}" rx="${n(w)}" ry="8" fill="#7C66B8" transform="rotate(-24 ${-w * 0.7} ${30 - i * 14})"/><ellipse cx="${w * 0.7}" cy="${26 - i * 14}" rx="${n(w)}" ry="8" fill="#9B87D1" transform="rotate(24 ${w * 0.7} ${26 - i * 14})"/>`;
  }).join("");

const leaf = (dark = "#2E6B4C", light = "#4B8F69") =>
  `<path d="M0 0C-34-30-30-90 0-126 30-90 34-30 0 0" fill="${dark}"/><path d="M0 0C10-40 10-90 0-126 30-90 34-30 0 0" fill="${light}"/>`;

const eucalyptus = () =>
  `<path d="M0 0Q6-90 0-170" stroke="#6E9584" stroke-width="4" fill="none"/>` +
  Array.from({ length: 7 }, (_, i) => {
    const y = -22 - i * 23;
    const r = 19 - i * 1.4;
    return `<ellipse cx="${-r}" cy="${y}" rx="${n(r)}" ry="${n(r * 0.78)}" fill="#8DB3A1"/><ellipse cx="${n(r + 3)}" cy="${y - 8}" rx="${n(r)}" ry="${n(r * 0.78)}" fill="#A9C8B9"/>`;
  }).join("");

const C = {
  red: ["#9E1B32", "#BE2440", "#D43B55", "#8A152A"],
  pink: ["#E68AA6", "#F0A6BC", "#F8C4D3", "#D96E90"],
  blush: ["#F0C2C4", "#F6D6D5", "#FCE9E6", "#E3A6AB"],
  white: ["#E9E4DA", "#F5F1E9", "#FFFDF8", "#D9D0BF"],
  peach: ["#EC9A73", "#F4B592", "#FAD0B5", "#DD7F55"],
  magenta: ["#A5265C", "#C4326B", "#DB5C8C", "#84194A"],
  lilac: ["#A48BC7", "#BCA6DA", "#D5C6EA", "#8A6EB3"],
  daisy: ["#FFFFFF", "#ECEAF2", "#F2B632", "#D2901A"],
};

const shadow = (cy, rx) => `<ellipse cx="400" cy="${cy}" rx="${rx}" ry="20" fill="#1C2B25" opacity=".1"/>`;
const svg = (bg, body, w = 800, h = 1000) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;

/** Çiçekleri kubbe biçiminde, dıştan içe doğru dizer. */
function dome(flowers, { cx = 400, cy = 390, rx = 215, ry = 185, count = 19, size = 1.15 } = {}) {
  const spots = [];
  const outer = Math.ceil(count * 0.55);
  const inner = Math.ceil((count - outer) * 0.7);
  for (let i = 0; i < outer; i++) spots.push([i / outer, 1]);
  for (let i = 0; i < inner; i++) spots.push([i / inner + 0.06, 0.56]);
  while (spots.length < count) spots.push([(count - spots.length) / 3, 0.14]);
  return spots
    .map(([t, r], i) => {
      const angle = t * Math.PI * 2 + 0.3;
      return at(cx + Math.cos(angle) * rx * r, cy + Math.sin(angle) * ry * r, rnd() * 50 - 25, size * (0.88 + rnd() * 0.24), flowers[i % flowers.length]);
    })
    .join("");
}

function greens(kinds, { cx = 400, cy = 470, count = 15, reach = 1.9 } = {}) {
  return Array.from({ length: count }, (_, i) => {
    const angle = -118 + (236 / (count - 1)) * i;
    return at(cx, cy, angle, reach * (0.9 + rnd() * 0.3), kinds[i % kinds.length]);
  }).join("");
}

function bouquet({ bg, flowers, paper = ["#FFFFFF", "#EDE9F4", "#DCD5E8"], ribbon = "#0F5C43", foliage = [leaf(), eucalyptus()], ...options }) {
  const [front, side, back] = paper;
  return svg(
    bg,
    shadow(935, 170) +
      `<path d="M120 380 250 300 400 420 550 300 680 380 460 800H340Z" fill="${back}"/>` +
      greens(foliage) +
      dome(flowers, options) +
      `<path d="M138 470C220 560 300 590 400 596L372 800Z" fill="${side}"/><path d="M662 470C580 560 500 590 400 596L428 800Z" fill="${side}"/>` +
      `<path d="M214 530C290 590 350 604 400 606 450 604 510 590 586 530L446 800 486 930H314L354 800Z" fill="${front}"/>` +
      `<path d="M400 606 380 800M470 596 420 800" stroke="${side}" stroke-width="4" fill="none"/>` +
      `<path d="M346 778h108v34H346z" fill="${ribbon}"/><path d="M400 795C340 740 300 770 312 796S350 826 400 795C460 740 500 770 488 796S450 826 400 795" fill="${ribbon}"/>` +
      `<path d="M396 800 362 890M404 800 440 884" stroke="${ribbon}" stroke-width="15"/>`
  );
}

function boxed({ bg, flowers, box = ["#1C2B25", "#2C4038"], ...options }) {
  return svg(
    bg,
    shadow(880, 250) + greens([leaf()], { cy: 560, count: 13, reach: 1.7 }) +
      `<ellipse cx="400" cy="580" rx="236" ry="58" fill="${box[1]}"/>` +
      dome(flowers, { cy: 460, rx: 190, ry: 138, count: 21, size: 1.12, ...options }) +
      `<path d="M164 580C190 640 610 640 636 580L618 850C600 892 200 892 182 850Z" fill="${box[0]}"/>` +
      `<path d="M172 690C230 726 570 726 628 690L626 716C570 752 230 752 174 716Z" fill="${box[1]}"/>`
  );
}

function orchidPot({ bg, colors, stems, pot = ["#F7F4EE", "#E2DCD0"] }) {
  const bloom = orchid(colors);
  const branches = stems
    .map(([path, blooms]) => `<path d="${path}" stroke="#5C8A5F" stroke-width="9" fill="none" stroke-linecap="round"/>` + blooms.map(([x, y, s, r]) => at(x, y, r, s, bloom)).join(""))
    .join("");
  return svg(
    bg,
    shadow(918, 170) +
      at(400, 730, -72, 2.1, leaf()) + at(400, 730, 74, 2.2, leaf()) + at(400, 735, -46, 1.7, leaf("#3B7C59", "#5FA17B")) + at(400, 735, 44, 1.6, leaf("#3B7C59", "#5FA17B")) +
      branches +
      `<path d="M282 712H518L488 912H312Z" fill="${pot[0]}"/><path d="M270 690H530V732H270Z" fill="${pot[0]}"/><path d="M282 732H518L516 746H284Z" fill="${pot[1]}"/>`
  );
}

const LEFT = ["M392 720C380 560 420 400 300 270 250 220 200 230 160 262", [[352, 372, 1.15, 12], [300, 268, 1.2, -8], [222, 232, 1.05, -20], [156, 268, 0.85, -34], [392, 482, 1, 10]]];
const RIGHT = ["M410 720C430 540 400 380 500 230 540 180 600 180 640 212", [[452, 330, 1.1, 6], [508, 226, 1.15, 14], [584, 190, 1, 26], [646, 232, 0.8, 40], [424, 446, 1, -6]]];

function succulents(bg) {
  const rosette = (a, b, c) =>
    ring(10, (r) => `<path d="M0 0C-22-24-16-60 0-74 16-60 22-24 0 0" fill="${a}" transform="rotate(${r})"/>`) +
    ring(8, (r) => `<path d="M0 0C-17-18-13-44 0-54 13-44 17-18 0 0" fill="${b}" transform="rotate(${r + 18})"/>`) +
    ring(6, (r) => `<path d="M0 0C-11-10-9-26 0-33 9-26 11-10 0 0" fill="${c}" transform="rotate(${r})"/>`);
  const green = rosette("#4E8C74", "#73AD94", "#A9D3BF");
  const dusk = rosette("#8A6F9E", "#AC93BD", "#D3C1DD");
  const lime = rosette("#7E9B4A", "#A1BC66", "#CBDD9A");
  return svg(
    bg,
    shadow(806, 280) + `<path d="M130 590H670L630 800H170Z" fill="#C98D6B"/><path d="M112 556H688V610H112Z" fill="#D79F7E"/><path d="M130 610H670L668 624H132Z" fill="#B47A59"/>` +
      at(560, 470, -8, 1.1, leaf("#4B8F69", "#7AB595")) + at(590, 480, 18, 0.9, leaf("#4B8F69", "#7AB595")) + at(530, 480, -28, 0.9, leaf("#4B8F69", "#7AB595")) +
      at(236, 506, 0, 1.45, green) + at(404, 482, 10, 1.7, dusk) + at(562, 520, 5, 1.3, lime) + at(320, 560, 20, 0.8, lime) + at(486, 570, 0, 0.75, green)
  );
}

function leafyPlant(bg, kind) {
  const spathe = kind === "anthurium" ? ["#B01E3A", "#D33552"] : ["#F3F1EA", "#FFFFFF"];
  const bract = `<path d="M0 30C-60 10-64-50-20-62-8-64 0-54 0-54S8-64 20-62C64-50 60 10 0 30" fill="${spathe[1]}"/><path d="M0 30C-8 0-6-30 0-54-8-64-14-64-20-62-64-50-60 10 0 30" fill="${spathe[0]}"/><rect x="-6" y="-46" width="12" height="60" rx="6" fill="#F2B632"/>`;
  const stems = [[250, 330, -16], [400, 230, 0], [548, 320, 16], [330, 430, -8], [486, 440, 10]];
  return svg(
    bg,
    shadow(918, 180) + greens([leaf(), leaf("#25583F", "#3E7F5B")], { cy: 700, count: 11, reach: 2.6 }) +
      stems.map(([x, y]) => `<path d="M400 710Q${(x + 400) / 2} 560 ${x} ${y}" stroke="#4B8F69" stroke-width="7" fill="none"/>`).join("") +
      stems.map(([x, y, r]) => at(x, y, r, 1.25, bract)).join("") +
      `<path d="M276 700H524L494 912H306Z" fill="#5B6FA0"/><path d="M262 676H538V722H262Z" fill="#6E83B5"/><path d="M276 722H524L522 736H278Z" fill="#4A5C8A"/>`
  );
}

const tint = { mist: "#EAE4F3", rose: "#F9E3E9", sage: "#DFECE4", butter: "#FBEFCF", sky: "#E0EAF4", peach: "#FBE6DA" };
const art = {
  "kirmizi-gul-buketi": () => bouquet({ bg: tint.rose, flowers: [rose(C.red)], ribbon: "#8A152A", count: 23 }),
  "pembe-gul-buketi": () => bouquet({ bg: tint.mist, flowers: [rose(C.pink), rose(C.blush)], ribbon: "#C4326B", count: 21 }),
  "beyaz-gul-kutusu": () => boxed({ bg: tint.sage, flowers: [rose(C.white)] }),
  "kirmizi-gul-kutusu": () => boxed({ bg: tint.peach, flowers: [rose(C.red)], box: ["#F4EEE6", "#DDD3C5"] }),
  "mevsim-buketi": () => bouquet({ bg: tint.butter, flowers: [rose(C.peach), daisy(C.daisy), peony(C.magenta), rose(C.white), daisy(C.daisy), tulip(["#8A6EB3", "#A48BC7", "#BCA6DA"])], count: 22 }),
  "sakayik-buketi": () => bouquet({ bg: tint.sage, flowers: [peony(C.pink), peony(C.blush), peony(C.magenta)], ribbon: "#C4326B", count: 14, size: 1.45 }),
  "lale-buketi": () => bouquet({ bg: tint.sky, flowers: [tulip(["#D9512C", "#EC7046", "#F59A74"]), tulip(["#E2A21B", "#F2B632", "#F9D274"]), tulip(["#B72B5C", "#D44C7E", "#E98BAC"])], foliage: [leaf("#4B8F69", "#79B192")], count: 22, size: 1.25 }),
  "papatya-demeti": () => bouquet({ bg: tint.sky, flowers: [daisy(C.daisy)], paper: ["#E9D2B3", "#D9BC95", "#C8A77C"], count: 23, size: 1.1 }),
  "aycicegi-buketi": () => bouquet({ bg: tint.sage, flowers: [sunflower()], paper: ["#E9D2B3", "#D9BC95", "#C8A77C"], count: 12, size: 1.5 }),
  "lavanta-demeti": () => bouquet({ bg: tint.butter, flowers: [lavender()], foliage: [eucalyptus()], paper: ["#F7F4EE", "#E6DFD2", "#D6CCBA"], ribbon: "#7C66B8", count: 27, size: 1.25 }),
  "beyaz-orkide": () => orchidPot({ bg: tint.sage, colors: ["#FFFFFF", "#ECEAF2", "#F2B632", "#C4326B"], stems: [LEFT, RIGHT] }),
  "mor-orkide": () => orchidPot({ bg: tint.butter, colors: ["#B24A9A", "#93367E", "#5E1C52", "#F2B632"], stems: [LEFT, RIGHT], pot: ["#33473F", "#22332C"] }),
  "tek-dal-orkide": () => orchidPot({ bg: tint.sky, colors: ["#F4B9CE", "#E995B4", "#C4326B", "#F2B632"], stems: [RIGHT], pot: ["#6E83B5", "#5B6FA0"] }),
  "sukulent-bahcesi": () => succulents(tint.mist),
  "antoryum": () => leafyPlant(tint.peach, "anthurium"),
  "baris-cicegi": () => leafyPlant(tint.rose, "peace"),
};

Object.entries(art).forEach(([name, draw], index) => {
  seed = 7919 * (index + 3);
  writeFileSync(new URL(`${name}.svg`, OUT), draw());
});

// Ana sayfa: kartın arkasında duran saydam zeminli buket
seed = 4242;
const hero = bouquet({ bg: "none", flowers: [peony(C.magenta), rose(C.peach), peony(C.blush), rose(C.white), daisy(C.daisy), rose(C.pink), tulip(["#8A6EB3", "#A48BC7", "#BCA6DA"])], count: 25, rx: 240, ry: 200, cy: 380 });
writeFileSync(new URL("../hero-buket.svg", OUT), hero);

// Kampanya görselleri (yatay)
seed = 99;
const strip = (flowers, w, h, count, size) => Array.from({ length: count }, (_, i) => at(w * 0.56 + ((i * 137) % (w * 0.46)), 30 + ((i * 211) % h), rnd() * 60, size * (0.8 + rnd() * 0.5), flowers[i % flowers.length])).join("");
writeFileSync(new URL("kampanya-gul.svg", OUT), svg("#F6D3DC", strip([leaf(), rose(C.red), rose(C.pink), leaf(), rose(C.magenta)], 1200, 500, 34, 1.6), 1200, 500));
writeFileSync(new URL("kampanya-orkide.svg", OUT), svg("#CFE3D7", strip([leaf(), orchid(["#FFFFFF", "#ECEAF2", "#F2B632", "#C4326B"]), leaf("#3B7C59", "#5FA17B"), orchid(["#B24A9A", "#93367E", "#5E1C52", "#F2B632"])], 1200, 500, 28, 1.7), 1200, 500));

// Ek ürünler (kare)
const square = (bg, body) => svg(bg, body, 600, 600);
writeFileSync(new URL("ek-cikolata.svg", OUT), square(tint.peach, `<rect x="110" y="170" width="380" height="260" rx="14" fill="#5B2E1E"/><rect x="130" y="190" width="340" height="220" rx="8" fill="#F4E6D8"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${180 + (i % 4) * 80}" cy="${232 + Math.floor(i / 4) * 68}" r="28" fill="${["#6B3A24", "#8C5233", "#3F2015"][i % 3]}"/><path d="M${166 + (i % 4) * 80} ${228 + Math.floor(i / 4) * 68}q14-12 28 0" stroke="#D9A877" stroke-width="4" fill="none"/>`).join("")));
writeFileSync(new URL("ek-ayicik.svg", OUT), square(tint.sky, `<g fill="#B9835A"><circle cx="215" cy="165" r="44"/><circle cx="385" cy="165" r="44"/><ellipse cx="300" cy="425" rx="122" ry="118"/><ellipse cx="176" cy="390" rx="38" ry="72" transform="rotate(28 176 390)"/><ellipse cx="424" cy="390" rx="38" ry="72" transform="rotate(-28 424 390)"/></g><circle cx="300" cy="230" r="112" fill="#C99468"/><g fill="#E8C6A3"><circle cx="215" cy="165" r="22"/><circle cx="385" cy="165" r="22"/><ellipse cx="300" cy="262" rx="50" ry="40"/><ellipse cx="300" cy="430" rx="70" ry="74"/></g><g fill="#2B1A10"><circle cx="258" cy="212" r="10"/><circle cx="342" cy="212" r="10"/><ellipse cx="300" cy="246" rx="16" ry="11"/></g><path d="M300 326 250 300v52zM300 326l50-26v52z" fill="#C4326B"/>`));
writeFileSync(new URL("ek-vazo.svg", OUT), square(tint.sage, `<path d="M236 110H364C352 210 430 280 430 380 430 470 372 500 300 500S170 470 170 380C170 280 248 210 236 110Z" fill="#8FB8CF" opacity=".75"/><path d="M178 350C240 376 360 336 422 350 440 460 372 500 300 500S160 460 178 350" fill="#5F93B2" opacity=".6"/><ellipse cx="300" cy="110" rx="64" ry="13" fill="#D9EAF2"/>`));
writeFileSync(new URL("ek-balon.svg", OUT), square(tint.butter, `<g stroke="#8b8b8b" stroke-width="3" fill="none"><path d="M200 300Q260 430 300 540M400 290Q330 430 300 540M300 220Q305 400 300 540"/></g><ellipse cx="195" cy="210" rx="78" ry="94" fill="#C4326B"/><ellipse cx="405" cy="200" rx="78" ry="94" fill="#0F5C43"/><ellipse cx="300" cy="140" rx="78" ry="94" fill="#F2B632"/><ellipse cx="275" cy="105" rx="16" ry="26" fill="#fff" opacity=".5"/>`));
