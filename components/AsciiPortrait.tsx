"use client";

// Colourful animated ASCII portrait (canvas). Koi image file nahi chahiye — photo ka colour map neeche data URI me hi hai.
// Use: <AsciiPortrait />  ya  <AsciiPortrait className="mx-auto" caption="Happy Birthday" petals={90} />
// Effects: decode-reveal, sakura petals jhadte hue, uthte dil, chamakti light-sweep, sparkle, mouse/touch ripple, halka 3D tilt.

import { useEffect, useRef } from "react";

const COLS = 140;
const ROWS = 88;
// har line ek row ke akshar hai (brightness ke hisaab se). Rang alag se COLOR_MAP se aata hai.
const LINES: string[] = [
  "                                                                                                                                            ",
  "                                                                            .......                                                         ",
  "                                                                 ...  .... ...............                                                  ",
  "                                                   .....    .............      .,,............                                              ",
  "                                                ........ .......  .......             ....,,.......                                         ",
  "                                            .  ..........,.,...,,.,,,,,....   .           .,,..........                                     ",
  "                                           .........,,,,,,,,..,,,,,,,.,,,.....              ......,,......                                  ",
  "                                 ..       ...,,.,,,,,,,,,...,,,,,,,.......,,.......  ..      .,,,,.....,..                                  ",
  "                               ....   ....,,.,,,,,,,.,,,...,,.....  .   ...........  ...   .    ......... ..                                ",
  "                               ...   ..  .,,,:,,,,,....                    ..,,..  .........      .,.,,......                               ",
  "                          .    ...  .,...,,,,,,..,.                            ...,,...     ..      ......                                  ",
  "                                .....,,,,:,.  .                                   ............     .. ..                                    ",
  "                                ..,...,,,,,.                                          .         .. .... ......                              ",
  "                             ...... .,:,,.                   ....      .              .....            ........                             ",
  "                       .       .....,,,...           . ...,. ....      .,...               ........    ...........                          ",
  "                      ... ...... .. ..,....       .. .,,,,..,::;;;:::,,::,,.,,,.                 .,,.   ......,....                         ",
  "                      ... ..,.       ,,..,.    .,,..,,,.,:,:=+*#%#***+++=+==-;;:,...        .       .,.    ..,,,......                      ",
  "                    ...,....,       ,,,,,,    .,:::::::,,;-*#%%%%%@@@%%%%%%%#*+==---;:,.      ..     .,..    .,,,,,.,..                     ",
  "                   ..,::::,,.     .:;;:,,...  ...,;::;-=+*#%%%@@@@@@@@@@@@@@@@%%%%###*+=;:.    ...     ....   .,,,,,,.                      ",
  "                   .,:;--;--,    .:::::,,,,..  ..:=:,=+*#%%@@@@@@@@@@@@@@@@@@@@@@@%%%%%#*+--:.     ...   .,..  ...,,...   ..                ",
  "                 ..,:;---==;.   .:::::,,::..  ...;=-;=###%@@@@%%%%%%%%%%%%%%@@@@@@@@@%%%###**=;,.        .,,,,. ........  ,,    .           ",
  "                ...::;;;;;,,    .,:::,,:,.. ...,:;-=+*##%%@%%%%%##########%%%%%%%@@@@@@%%%%%##*=;:.       ...,,.......... .,. .,,..         ",
  "              .....,::::.      .,...,,,,......,:;-=+*##%%%%%####################%%%%%%%%%%%%%%#**+;.          .,...........:. ..,..         ",
  "           ..,.....,,:,.       ..  .,,,...   .:-=***##%%%%########********##########%%%%%%%%%%%%#*=:.       ...   ....,.. .:,    ....       ",
  "       .. .,::,......,..         ..,.  ..    ,;=****#%%%%######****************#########%%%%%%%%#*=;:.      ...  ...,,,,...::. ..,...       ",
  "      .. .,:::,.........      ......   .  ..:--=+*###%%%#######*************************###%%%%%#*+-:,      ..    ..,...,..:;::,,,...       ",
  "     ....,::::..,...,.       .....       .,:---+**###%%%#########*************************#######*+-;:.     ...  . .,,.....::,...,,,.       ",
  "     ...,::::,,,,,,,.       ......     ....,:-*#*###%%%%%############**************************#**+=;:,.         .,.,:,......    .,,.  .    ",
  "    ..,,,::;;;::,,,,.      .......        ,;+#%%%%%%%%%%%%%%#############**************************=-;:.     ..  .:,:,:,...      .,,,. ..   ",
  "    ..,,::;;;;:,,,,::,.   ........       ,=###%%%%@@@@%%%%%%%%%%%%%###########*********####***#***+=-;;:.    .,   ,:::::,. .        ,,...   ",
  "     ..,::;:,,..,,,,,,.   .......       :+####%%%@@@@@@@@@@@@@@@%%%%%%%######**##################*+==--;.     .,  ,-;:::,.           ....   ",
  "    .,,::;;........ ...  .......       :*####%%@@@@#***##**##%%@@@@%%%%%####***##########%#######**++=-;.     .::.,=-,,,,,..           ..   ",
  "   .,,,::;:.......      .......       ;##%%%%@%#*=-;--;;:,.,:::-=+*#####*#*****####################**+=;.    ,..:,:-=:.,...,...       .,.   ",
  "  .,,,,:;;,.....,,.   . ......       ,*#****+=;:,,,,:;;;;,...   ...,:;==+++****;;*****##############*+=;.    ,. ::,;-:,.    .:-;.     .,.   ",
  " ..,..::;,.....,,......   ..           .        ,:;--==-;;:,,..........,:-=+***++*+++++++****##%#####*=;,    ., ,;.;=,,.      ,:,.          ",
  ".....,:;:.......,... .,:,.          :;;--,    ,-=+++**+=---;;;,,......,,:;=+**#*++==-;;::;;;-=+**####**-,  . ., :;,--,,,.....    ,,         ",
  "....,::;,........   .=**-,         ;*####*:  ,-;;:;;:;--:::.,....,,,,...:=*####+=-;;:........  ..,:;-=++;     .,:;,=-,.,.  .,,,.            ",
  "....::;,....    ....-=;:.        ,+#%%%#**=  --;:,:,.......     ....,,;:..;*%%#*+-::,.....           .,;-      ,,,,=:  .,:;;:,,.  ,,   .    ",
  "..,,:::.. ....  .  .=,          ,#%%%@@@@@#..=-:,. ..            ....,;++,  ,:;;;:,..........,,,,,:,,:,.,      .   ;. ;==+++=-:,........    ",
  ".,,::,.,...        ,:          .*%%%@@@@@@%:,*++;. ...     .:,    ...:;-++.             ....,:::;;--;---:,.    .   :. :=:+*+=---;:,.  .   ..",
  "..........    .    ..         .-%%%@@@@@@@@+;%#*=;,.....   ...     ,---=+=  ,::.        .,,:;::,::::;;::,..,.  ..  :.. ,=+++====---;:,.     ",
  "   ......    ..               .+%%%@@@@@%%%%=*%#**+=;,.....    ...,-=++==,.=#%*-.       .      ..,,,,,,,    :,    .. :..=+=++++===---;:,,.. ",
  "     ...    ..       ,..,.  . .*%%%@@@%%%%%%#+%%###**+=---;::::;-=++**=+;.=@@@@#:  .   ..      ..    ..     ,-      .,,+**+-*+++==---;;::,,.",
  "     ...    .       .;-+-,  . ,*%%%@@@%%#######%%#**####******##%%%##*=;:+@@@@@@=  . . ..     .:,           :-      ,-*###+-**+=-----;;::,,,",
  "       .. ... ..     -##=;,.. .+##%%@%%########**###%########%%%%%%%#=::*@@@@@@%+, .,,,...... ..      ..   .=,      ,**#%*+**++=----;;;:::,,",
  "   ...........,.     =#++*; ...-###%%%##########**#%%%%%%%%%%%@@%%%%=;=#%@@@@@@%+:..:-;;;:,,,,,,....,:::   ==        -##==***+=---;;;;:::,,,",
  "  ......... .,,.     -*+*+;, ..;**####*******##########%%%%%%%%%%#*=-*#%%@@@@@@@*=:..-++===---;;;;;;---;. ;*.         ;===++===--;;;;::::,,,",
  "   ......,, .:,,.    .+*#++-. .,=*####**********########********++==+####%@@@@@@#+-,:;=************++++-,-=.        .  ,-=---;----;;;:::::,,",
  "   ......,,.,::,. .   -####+, ..;+*##*************#######**++++++==++**##%@@@@@@#=;;-+=*##%####%####***+*-              ,-+==-;-----;;::,,,,",
  "   ......,,,,,,.. .   :##+=+..:,:=******************######***+++==+##+=#%%@@@@@%*-::-=*###%%%%%%%%######-               ,.:;-+==-;--;;::,,,.",
  "   ......,,,,..       ,%#=*#::;:.=++****+******************++====+#%@@%%%##%%#*+==-:-+**##########%%%##*;        ..   . .:. :-=----;;:::,,,.",
  "   .......,,... ..     -#%@@--=:,=++****+++++***++******++++==+==+*+-;;;-==+++-;:;=--+##%%###*#**######*,        ,:    :. ;: ,;-;--;:::,,,,.",
  "    ......,,.....:,..   ,;;, ;+;;+++++++++++***++++++++====++*#*=;:,  ...,:;;:,..,:--+*#%%%%%%########*=         ,-=,  ,-..-, ,;;;;:::,,,,..",
  "    .....,,,,..  ,;,,,.      ;*;-**++++==+++++++++++++====+*#%%%#=-;;-=-;,,....  .,;-=+*##############*:         ,-*=;. :- .;. :-;;:::,,,...",
  "     .,,.,,....,..::.,..     ;*-+##*++++===+++=++++++++++*##%%%%%%%%###+;:;:......:-==+****###########+.          ,-+#=. :, ,: .;;;;:,,,,...",
  "   ..,:,.,,,.,:::,,,.        ,++#%%#**+==============++*####%%%%%%%%%%#=;-+=:,,,:;==+++***************,          ..:+*+=. ,  ;. :;:::,,,,,..",
  "  .,,::;;::,.,:,,:,..         -*#%%%#**+===========+++**++*##%%%%%%#****++#*=----=++++++++*+++++==++*-        ..  :=++-=-.   :, ,;:::,,,....",
  "  .,,::;;:,,...,..:,.         ,###%%##**++++++++++++++=====+*+=-;;::::::;;:;;;=+=+++++++=+=====----==,        ,:. .+*+==+,   :, ,;:::,,,... ",
  "  .,,:::::,.,..,,..:.          =##%%%###****+++++**++=-;:,.,,..      ..........:====+++===-----;;;-;:,       ..... :--;;=-,  :, ,;::,,,.... ",
  "   ..,,,,,......,,...          ,##%%%####***+++***++==;:::,...,,:;:,,...        ,;-;-==------;;;;;:,:;.     .,...,, ,:-=-+:  :, :;::,,..... ",
  "     .....  .....,:,            -##%%###***+++++++===--=+**+-;::;--+=-;:;;,,..   .,:;---;-;;:::;:,.:=##:    ......,. ,=+-:  ., ,;::,,,....  ",
  "     ..     .....,:,.            -######**++++++===-==+**##*+=-;:,,,,,::;-;;:,.    ,;-----;;:,,...:+#%%#=-;.   ..    .==: .....;;::,,,....  ",
  "      .      .....,,,,..    ..    =##%#***+++++======++***#*++=-;:,.....,,.....,,:::;--;-;;:,.. .,-#%@%%%%%=        . ,;  ,.,:;;::,,,....   ",
  "      .     ........,,,,    .     .=*#****++++++++++++*********+=;:,.........,,:----;-;;;:,,..,. ,+%@@@%%%%#:       ...,. .:-;;;::,,,...    ",
  "     ..    .  .....,,,,.           :-=+***+++++++********#######*+=-;;:,,,,,::;;----;;:,,,....,;-*%@@@%%%%%%+.....   .,,,,;;;;;::,,,...     ",
  "               ...,,.,,.  :,       :;;-=+++===++++***####%%%%%%%%%%##**+=----==---;;:,,..  .:=*%@@@@@@@%*%@%*, ..  ...,,;-;;;::::,,....     ",
  "               ......,....,,,.     :=;;;;--======++**###%%%%%%%@@@@@@@@%%##**++=-;;:,..  .:=#@@@%%@@@@@%*%%##-.:,....,...,,:::::,,,...      ",
  "             .......,,.,,,,....    :+=;:,::;;----=++**###%%%%@@@@@@@@@@@%%%%#++-;;:,. .,-#@@@%%%%%%@@@@%*#%**+,,. ..,...    .........       ",
  "          .........,.,,........    ;*+=;:,,,,,:;;-==+**###%%%@@@@@%%%%%%###*++=-;:..,-#@@@%%%%%%%%%@@@%%++#**;   .,:,...                    ",
  "         .....  ....,,,........    ;++++-:,,,,,,::;-==+**##########*###***++=--;,,;*%@@%%%%%%%%%%%%%#*+=-+**+.   .,....                     ",
  "         ..... .....,,,........    :=+**+=;:,,,,,,,,,;-=++********++++*++==--;:,-#@@%%%%%%%%%%%%%%%*==-;=**+-     ...       .               ",
  "           ...... ...,....,,..     ,==+**+=-;:,,,,,,,,,::;--====---====--;;;::-#%%%%%%%%%%%%%%%%%#*===-=++==;     ..        .               ",
  "                  ...........      ,-=++**+==-;:,..,,,,,,,,,,,:::::;;;;::,,,;*%%#########%%%%%%%*+===---;;:;:    ...        .               ",
  "                  ...     ..       :-==++++++=--;:,...,,,,,........,,,,..,-*%%############%##**+=----;;::::--.   ..        ..               ",
  "                    .             ,;;-===++**+=---;:,,...............  :+#%%###############*+=--;-;;::::::;--,   ..        .                ",
  "                                 ,;:;--====+++++==--;:,............  .=%@%######****####**+=-;;;;;::,,::;:::,    ...                        ",
  "                                ,:;::;---======++===-;:,,.....       +@%%#####**********+=-;;;:::,,,,:::,,,.     ...                        ",
  "                               .::::::;;-----=========--;:,.....    ;%%%###*****+++++*++=-;:::,,,,,,,,,,,:,        .                        ",
  "                           ..,,::,::::;;;;;-------====---;;:,..... .+%###***++++++++++=-;::::,,,,,,...,,::.                                 ",
  "                        ...,,,,::,::,::;;;;;;;;;;--------;;;:,....,=*#***+++++========-;::::,,,...........                                  ",
  "                       ......,,,:,,:,,:::;;;;;;;;;;;;;;;;;;::,,...;+***+++===========-;;:::,..... .....                                     ",
  "                         .....,,,,,,,,,,,::;;;;;;;;;;;;;;;;:::,,,:-=+++=====-----------;:,,,...      .....                                  ",
  "                           ......,,,,,,,,,::::;;;;;;;;;;;;;;;;;;;:;-=====----------------:,..      ......,,..                               ",
  "                              .....,..,,,,,,,:::::::;;;;;;;;;;;;;::-=------;;;;;;;;;;;;--;,.     ..............                             ",
  "                                ......,,,,,,,,,,,::::::::::::::;:::;---;;;;;;;;;;;;;;;;;;;,     .............                               ",
  "                                   .....,,..,,,,,:::::,,,:::::::,,,:;;;;;;::::::::::::::::,.   ...........                                  ",
  "                                     .........,,,,,,:,.,,:,::::,,,,:::::::::::::::::::::::,.   .......                                      ",
  "                                          ..........,,.,,:,,,,:,,,,,,:::::,,,,,,,,,,,,,,,,,,    .                                           ",
];
// COLS x ROWS ki chhoti colour image (har akshar ka rang)
const COLOR_MAP =
  "data:image/jpeg;base64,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";

type Props = {
  /** Portrait ke neeche likha text. Hatana ho to "" do */
  caption?: string;
  /** Caption ka rang */
  color?: string;
  /** Portrait ki max chaudai (px). Mobile par screen ke hisaab se chhota ho jata hai */
  maxWidth?: number;
  /** Peeche ka rang (canvas ka background) */
  background?: string;
  /** Girti hui sakura petals ki ginti (0 = band) */
  petals?: number;
  className?: string;
};

// ===== ENGINE START =====
function startAscii(
  canvas: HTMLCanvasElement,
  opts: { background: string; petals: number },
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FONT =
    'ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, "Courier New", monospace';
  const PINKS = [
    "#ffc2d9",
    "#ff8fb8",
    "#ffd9e6",
    "#fff0f5",
    "#ff6fa5",
    "#f9a8d4",
  ];
  const PETAL_CH = ["*", "o", "@", "%", "&", "~", "°", "•"];
  const DECODE = "01#%&@*+=<>?/\\|{}[]ABCDEFGHJKLMNPQRSTUVWXYZ";

  const base = document.createElement("canvas"); // ek baar bana hua poora portrait (cache)
  const bctx = base.getContext("2d")!;
  let rgb: Uint8ClampedArray | null = null;
  let colorStr: string[] = [];
  let litIdx: number[] = []; // sirf wo cells jinme akshar hai
  let W = 0,
    H = 0,
    cw = 0,
    ch = 0,
    dpr = 1,
    fs = 10;
  let raf = 0,
    alive = true,
    visible = true,
    t0 = 0,
    last = 0;

  const rand = (i: number) => {
    const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return s - Math.floor(s);
  };

  // ---- petals / hearts
  type P = {
    x: number;
    y: number;
    z: number;
    vy: number;
    ph: number;
    sw: number;
    c: string;
    ch: string;
    heart: boolean;
  };
  let ps: P[] = [];
  const spawn = (p: P | null, anywhere: boolean, heart = false): P => {
    const o: P = p ?? {
      x: 0,
      y: 0,
      z: 0,
      vy: 0,
      ph: 0,
      sw: 0,
      c: "",
      ch: "",
      heart,
    };
    o.heart = heart;
    o.z = 0.45 + Math.random() * 0.55;
    o.x = Math.random() * W;
    o.y = heart
      ? H + 10 + Math.random() * H * 0.5
      : anywhere
        ? Math.random() * H
        : -10 - Math.random() * H * 0.3;
    o.vy = heart ? -(14 + Math.random() * 22) : 10 + Math.random() * 26 * o.z;
    o.ph = Math.random() * 6.28;
    o.sw = 6 + Math.random() * 16;
    o.c = heart
      ? Math.random() < 0.5
        ? "#ff4d86"
        : "#ff9ec4"
      : PINKS[(Math.random() * PINKS.length) | 0];
    o.ch = heart ? "♥" : PETAL_CH[(Math.random() * PETAL_CH.length) | 0];
    return o;
  };
  const buildParticles = () => {
    const n = Math.round((opts.petals * W) / 560);
    ps = [];
    for (let i = 0; i < n; i++) ps.push(spawn(null, true));
    if (opts.petals > 0)
      for (let i = 0; i < 7; i++) ps.push(spawn(null, true, true));
  };

  // ---- sparkles
  type S = { i: number; born: number; life: number };
  const sparks: S[] = [];

  // ---- pointer
  let px = -999,
    py = -999,
    pStrength = 0,
    pTarget = 0,
    tiltX = 0,
    tiltY = 0;

  const font = (size: number, weight = 600) => `${weight} ${size}px ${FONT}`;
  const glyph = (
    c: CanvasRenderingContext2D,
    i: number,
    x: number,
    y: number,
  ) => {
    c.fillText(LINES[(i / COLS) | 0][i % COLS], x, y);
  };

  const drawBase = () => {
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.clearRect(0, 0, W, H);
    bctx.font = font(fs);
    bctx.textAlign = "center";
    bctx.textBaseline = "middle";
    for (const i of litIdx) {
      bctx.fillStyle = colorStr[i];
      glyph(bctx, i, (i % COLS) * cw + cw / 2, ((i / COLS) | 0) * ch + ch / 2);
    }
  };

  const layout = () => {
    if (!rgb) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    base.width = canvas.width;
    base.height = canvas.height;
    cw = W / COLS;
    ch = H / ROWS;
    fs = ch * 0.92;
    drawBase();
    buildParticles();
  };

  const REVEAL = 3.4; // seconds
  const frame = (now: number) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible || !W) return;
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const rev = reduce ? 2 : t / REVEAL;

    // 1) portrait (reveal ke time upar se neeche decode hota hai)
    if (rev < 1) {
      const e = 1 - Math.pow(1 - rev, 2.2);
      const scanY = e * (H + ch * 8);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, Math.max(0, scanY - ch * 6));
      ctx.clip();
      ctx.drawImage(base, 0, 0, W, H);
      ctx.restore();
      ctx.font = font(fs);
      const r0 = Math.max(0, Math.floor((scanY - ch * 6) / ch));
      const r1 = Math.min(ROWS - 1, Math.floor(scanY / ch));
      for (let r = r0; r <= r1; r++) {
        const k = (r - r0) / Math.max(1, r1 - r0); // 0 = purani line, 1 = scan head
        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          if (LINES[r][c] === " ") continue;
          const flip = rand(i + Math.floor(t * 18)) < 0.55 * k + 0.1;
          ctx.fillStyle =
            k > 0.8
              ? "#fff"
              : flip
                ? PINKS[(i + Math.floor(t * 20)) % PINKS.length]
                : colorStr[i];
          ctx.globalAlpha = 0.35 + 0.65 * (1 - k * 0.3);
          ctx.fillText(
            flip
              ? DECODE[(rand(i * 3 + Math.floor(t * 25)) * DECODE.length) | 0]
              : LINES[r][c],
            c * cw + cw / 2,
            r * ch + ch / 2,
          );
        }
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.drawImage(base, 0, 0, W, H);
    }

    if (rev >= 1 && !reduce) {
      // 2) light-sweep: tirchi chamak har ~6 sec me
      const cyc = 6.5;
      const ph = ((t - REVEAL) % cyc) / cyc;
      if (ph < 0.4) {
        const pos = -20 + (ph / 0.4) * (COLS + ROWS * 0.4 + 40);
        ctx.globalCompositeOperation = "lighter";
        ctx.font = font(fs);
        for (let r = 0; r < ROWS; r++) {
          const cc = pos - r * 0.4;
          for (
            let c = Math.max(0, Math.floor(cc - 9));
            c <= Math.min(COLS - 1, Math.ceil(cc + 9));
            c++
          ) {
            if (LINES[r][c] === " ") continue;
            const f = 1 - Math.abs(c - cc) / 9;
            ctx.globalAlpha = f * f * 0.75;
            ctx.fillStyle = "#ffe3ef";
            ctx.fillText(LINES[r][c], c * cw + cw / 2, r * ch + ch / 2);
          }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      // 3) sparkles: random akshar kuch der ke liye '*' ya '+' bankar chamakte hain
      if (litIdx.length && sparks.length < 36 && Math.random() < 0.6) {
        sparks.push({
          i: litIdx[(Math.random() * litIdx.length) | 0],
          born: t,
          life: 0.5 + Math.random() * 0.9,
        });
      }
      ctx.globalCompositeOperation = "lighter";
      for (let k = sparks.length - 1; k >= 0; k--) {
        const s = sparks[k];
        const a = (t - s.born) / s.life;
        if (a >= 1) {
          sparks.splice(k, 1);
          continue;
        }
        const x = (s.i % COLS) * cw + cw / 2;
        const y = ((s.i / COLS) | 0) * ch + ch / 2;
        ctx.globalAlpha = Math.sin(a * Math.PI);
        ctx.fillStyle = "#fff4f8";
        ctx.font = font(fs * (1 + Math.sin(a * Math.PI) * 0.6), 700);
        ctx.fillText(a < 0.5 ? "+" : "*", x, y);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    // 4) pointer ripple: ungli/mouse ke paas akshar door bhagte aur chamakte hain
    pStrength += (pTarget - pStrength) * Math.min(1, dt * 8);
    if (pStrength > 0.02 && rev >= 1) {
      const R = 7;
      const gc = px / cw,
        gr = py / ch;
      ctx.font = font(fs, 700);
      for (
        let r = Math.max(0, Math.floor(gr - R));
        r <= Math.min(ROWS - 1, Math.ceil(gr + R));
        r++
      ) {
        for (
          let c = Math.max(0, Math.floor(gc - R));
          c <= Math.min(COLS - 1, Math.ceil(gc + R));
          c++
        ) {
          const dx = c + 0.5 - gc,
            dy = (r + 0.5 - gr) * 1.8;
          const d = Math.hypot(dx, dy) / R;
          if (d >= 1 || LINES[r][c] === " ") continue;
          const f = Math.pow(1 - d, 2) * pStrength;
          const i = r * COLS + c;
          const x = c * cw + cw / 2,
            y = r * ch + ch / 2;
          ctx.fillStyle = opts.background;
          ctx.fillRect(c * cw - 0.5, r * ch - 0.5, cw + 1, ch + 1);
          const nx = dx / (d * R + 0.001),
            ny = dy / (d * R + 0.001);
          ctx.fillStyle = colorStr[i];
          ctx.globalAlpha = 1 - f * 0.4;
          ctx.fillText(
            LINES[r][c],
            x + nx * f * cw * 2.6,
            y + ny * f * ch * 0.9,
          );
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = f * 0.9;
          ctx.fillStyle = "#ffd6e7";
          ctx.fillText(
            LINES[r][c],
            x + nx * f * cw * 2.6,
            y + ny * f * ch * 0.9,
          );
          ctx.globalCompositeOperation = "source-over";
        }
      }
      ctx.globalAlpha = 1;
    }

    // 5) petals + hearts
    if (!reduce) {
      const wind = Math.sin(t * 0.35) * 14 + Math.sin(t * 0.9) * 5;
      const gc = px,
        gr = py;
      for (const p of ps) {
        p.y += p.vy * dt * (W / 560);
        p.x += (wind * p.z + Math.cos(t * 1.3 + p.ph) * p.sw * 0.6) * dt;
        if (pStrength > 0.05) {
          const ddx = p.x - gc,
            ddy = p.y - gr,
            dd = Math.hypot(ddx, ddy);
          if (dd < 70) {
            p.x += (ddx / (dd + 1)) * 90 * dt;
            p.y += (ddy / (dd + 1)) * 90 * dt;
          }
        }
        if (p.heart ? p.y < -12 : p.y > H + 12) spawn(p, false, p.heart);
        if (p.x < -12) p.x = W + 8;
        if (p.x > W + 12) p.x = -8;
        const edge = p.heart
          ? Math.min(1, Math.max(0, p.y / (H * 0.25)))
          : Math.min(1, (H - p.y) / (H * 0.12));
        ctx.globalAlpha =
          Math.max(0, Math.min(1, edge)) *
          (p.heart ? 0.9 : 0.55 + p.z * 0.45) *
          Math.min(1, t / 1.2);
        ctx.fillStyle = p.c;
        ctx.font = font(ch * (p.heart ? 1.5 : 0.9 + p.z * 1.3), 700);
        ctx.fillText(
          p.ch,
          p.x + (p.heart ? Math.sin(t * 2 + p.ph) * 6 : 0),
          p.y,
        );
      }
      ctx.globalAlpha = 1;
    }

    // 6) halka 3D ghumna (video ke tree jaisa): khud hilta hai, mouse se bhi
    const ry = reduce ? 0 : Math.sin(t * 0.55) * 4 + tiltX * 9;
    const rx = reduce ? 0 : Math.cos(t * 0.4) * 1.6 - tiltY * 7;
    canvas.style.transform = `perspective(1100px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
  };

  // ---- events
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * W;
    py = ((e.clientY - r.top) / r.height) * H;
    tiltX = (e.clientX - r.left) / r.width - 0.5;
    tiltY = (e.clientY - r.top) / r.height - 0.5;
    pTarget = 1;
  };
  const onLeave = () => {
    pTarget = 0;
    tiltX = 0;
    tiltY = 0;
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerup", onLeave);
  const ro = new ResizeObserver(layout);
  ro.observe(canvas);
  const io = new IntersectionObserver((en) => {
    visible = en[0].isIntersecting;
  });
  io.observe(canvas);

  // ---- colour map load karo
  const img = new Image();
  img.onload = () => {
    if (!alive) return;
    const tmp = document.createElement("canvas");
    tmp.width = COLS;
    tmp.height = ROWS;
    const tc = tmp.getContext("2d", { willReadFrequently: true })!;
    tc.drawImage(img, 0, 0, COLS, ROWS);
    rgb = tc.getImageData(0, 0, COLS, ROWS).data;
    colorStr = [];
    litIdx = [];
    for (let i = 0; i < COLS * ROWS; i++) {
      colorStr.push(`rgb(${rgb[i * 4]},${rgb[i * 4 + 1]},${rgb[i * 4 + 2]})`);
      if (LINES[(i / COLS) | 0][i % COLS] !== " ") litIdx.push(i);
    }
    layout();
    raf = requestAnimationFrame(frame);
  };
  img.src = COLOR_MAP;

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onMove);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("pointerup", onLeave);
  };
}
// ===== ENGINE END =====

export default function AsciiPortrait({
  caption = "Happy Birthday ✦",
  color = "#f3e6c8",
  maxWidth = 560,
  background = "#0c0710",
  petals = 70,
  className = "",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return startAscii(ref.current, { background, petals });
  }, [background, petals]);

  // canvas ka aspect photo jaisa (COLS*0.6 : ROWS*1.09). 58dvh se chhoti screen par kate nahi.
  const width = `min(92vw, ${maxWidth}px, 58dvh)`;
  return (
    <figure className={`m-0 flex flex-col items-center ${className}`}>
      <style>{`
        @keyframes ascii-twinkle { 0%,100% { opacity: .75; text-shadow: 0 0 6px rgba(255,160,200,.3) } 50% { opacity: 1; text-shadow: 0 0 14px rgba(255,160,200,.8) } }
        @media (prefers-reduced-motion: reduce) { .ascii-cap { animation: none !important } }
      `}</style>
      <canvas
        ref={ref}
        role="img"
        aria-label="Colourful ASCII art portrait"
        style={{
          width,
          aspectRatio: `${COLS * 0.6} / ${ROWS * 1.09}`,
          background,
          borderRadius: 14,
          boxShadow:
            "0 0 60px rgba(255,120,170,.22), 0 0 0 1px rgba(255,190,215,.12)",
          touchAction: "pan-y",
          userSelect: "none",
          willChange: "transform",
        }}
      />
      {caption && (
        <figcaption
          className="ascii-cap mt-3 text-center italic"
          style={{
            color,
            fontFamily: "Georgia, serif",
            letterSpacing: ".08em",
            animation: "ascii-twinkle 3.5s ease-in-out infinite",
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
//ddddddddddddddddddd
