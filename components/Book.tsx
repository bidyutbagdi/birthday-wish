"use client";

/**
 * PhotoBirthdayBook.tsx — tumhari asli images wali book + birthday scene + mobile fit
 *
 * npm i page-flip
 * <PhotoBirthdayBook name="Sweety" />
 *
 * Pages 400x500 ke design canvas par bane hain (tumhare translate/scale px wahi rahe),
 * aur poora page screen ke hisaab se scale hota hai. Isliye mobile par bhi layout nahi bigadta.
 * Pages imperatively (plain <img>) banaye hain, taaki React StrictMode aur page-flip
 * ka destroy() aapas me na ladein.
 */

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";

type Props = { name?: string; title?: string };
type Layer = [src: string, cls: string];
type PageDef = { hard?: boolean; bg: string; layers: Layer[] };

const CC = ["#ffd27a", "#ff7a90", "#fff1d6", "#7be0d0", "#ffb85c", "#ffffff"];
const BULB = ["#ffd27a", "#ff7a90", "#fff1d6", "#7be0d0"];

const PAGES: PageDef[] = [
  // Front cover
  {
    hard: true,
    bg: "bg-blue-700",
    layers: [["/pages/front.png", "scale-130 translate-x-3"]],
  },

  // Page 1
  {
    bg: "bg-amber-50",
    layers: [
      ["/pages/left.jpg", ""],
      [
        "/elements/fwine.png",
        "-rotate-12 -translate-x-34 -translate-y-33 scale-35",
      ],
      ["/elements/side3.png", "-translate-x-23 -translate-y-14 scale-78"],
      ["/elements/mouse.png", "z-50 translate-x-20 translate-y-46 scale-55"],
      [
        "/elements/butter.png",
        "scale-45 rotate-30 -translate-x-28 translate-y-32",
      ],
      ["/ref/girl.jpg", "scale-33 rotate-10 translate-x-14 -translate-y-23"],
      [
        "/elements/frame10.png",
        "scale-65 rotate-10 translate-x-14 -translate-y-20",
      ],
      ["/elements/text1.png", "scale-45 translate-x-10 translate-y-15"],
    ],
  },

  // Page 2
  {
    bg: "bg-amber-50",
    layers: [
      ["/pages/right.jpg", ""],
      [
        "/elements/paper.png",
        "rotate-90 shadow-black translate-x-18 translate-y-38 scale-50",
      ],
      [
        "/elements/starB.png",
        "shadow-black -rotate-50 -translate-x-17 translate-y-30 scale-50",
      ],
      [
        "/ref/girl.jpg",
        "shadow-black rotate-20 translate-x-19 -translate-y-22 scale-22",
      ],
      [
        "/ref/girl2.jpg",
        "shadow-black rotate-20 translate-x-26 -translate-y-43 scale-22",
      ],
      [
        "/ref/girl3.jpg",
        "shadow-black rotate-20 translate-x-11 translate-y-1 scale-22",
      ],
      [
        "/elements/frame9.png",
        "shadow-black rotate-12 translate-x-18 -translate-y-20 scale-80",
      ],
      [
        "/elements/text2.png",
        "shadow-black rotate-0 -translate-x-13 -translate-y-40 scale-60",
      ],
      [
        "/elements/kit.png",
        "shadow-black rotate-0 -translate-x-13 -translate-y-16 scale-60",
      ],
    ],
  },

  // Page 3
  {
    bg: "bg-amber-50",
    layers: [
      ["/pages/left.jpg", ""],
      [
        "/elements/billa6.png",
        "scale-55 rotate-1 -translate-x-30 -translate-y-10",
      ],
      [
        "/elements/side1.png",
        "scale-50 rotate-180 -translate-x-26 translate-y-31",
      ],
      [
        "/elements/starem.png",
        "scale-16 -rotate-18 translate-x-18 -translate-y-56 z-20",
      ],
      [
        "/ref/girl4.jpg",
        "scale-33 rotate-17 translate-x-13 -translate-y-21 z-30",
      ],
      [
        "/elements/frame11.png",
        "scale-75 rotate-18 translate-x-10 -translate-y-11 z-30",
      ],
      [
        "/elements/moon.png",
        "scale-34 -rotate-14 -translate-x-20 translate-y-30 z-40",
      ],
      [
        "/elements/fits.png",
        "scale-44 -rotate-14 -translate-x-30 -translate-y-50 z-40",
      ],
      [
        "/elements/note1.png",
        "scale-68 -rotate-7 z-50 translate-x-14 translate-y-38",
      ],
      [
        "/elements/lovetape.png",
        "scale-19 rotate-0 z-50 translate-x-10 translate-y-24",
      ],
    ],
  },

  // Page 4
  {
    bg: "bg-amber-50",
    layers: [
      ["/pages/right.jpg", ""],
      [
        "/elements/side2.png",
        "scale-68 rotate-0 z-50 translate-x-16 translate-y-23",
      ],
      [
        "/elements/billa.png",
        "scale-38 rotate-0 z-50 -translate-x-14 -translate-y-28",
      ],
      [
        "/elements/boqey.png",
        "scale-48 rotate-0 z-50 -translate-x-14 translate-y-28",
      ],
      [
        "/ref/girl5.jpg",
        "scale-32 rotate-0 z-50 translate-x-19 -translate-y-32",
      ],
      [
        "/frames/frame5.png",
        "scale-68 rotate-0 z-50 translate-x-18 -translate-y-28",
      ],
      [
        "/elements/miss.png",
        "scale-48 rotate-18 z-50 translate-x-28 translate-y-4",
      ],
    ],
  },

  // Page 5
  {
    bg: "bg-amber-50",
    layers: [
      ["/pages/left.jpg", ""],
      [
        "/elements/side4.png",
        "scale-68 rotate-0 z-50 -translate-x-22 translate-y-23",
      ],
      [
        "/elements/disk.png",
        "scale-68 rotate-0 z-50 -translate-x-50 -translate-y-15",
      ],
      [
        "/elements/billa5.png",
        "scale-68 rotate-0 z-50 translate-x-19 translate-y-33",
      ],
      [
        "/ref/girl4.jpg",
        "scale-26 -rotate-11 z-50 translate-x-4 -translate-y-12",
      ],
      [
        "/ref/girl10.jpg",
        "scale-26 rotate-11 z-50 translate-x-16 -translate-y-40",
      ],
      [
        "/elements/frame8.png",
        "scale-68 rotate-0 z-50 translate-x-10 -translate-y-25",
      ],
      [
        "/elements/twoStar.png",
        "scale-38 rotate-0 z-50 -translate-x-14 translate-y-20",
      ],
      [
        "/elements/text3.png",
        "scale-48 rotate-0 z-50 -translate-x-22 -translate-y-48",
      ],
    ],
  },

  // Page 6
  {
    bg: "bg-amber-50",
    layers: [
      ["/pages/right.jpg", ""],
      [
        "/elements/side5.png",
        "scale-78 rotate-0 z-50 translate-x-22 translate-y-14",
      ],
      [
        "/elements/text4.png",
        "scale-58 rotate-0 z-50 -translate-x-6 -translate-y-40",
      ],
      [
        "/ref/girl9.jpg",
        "scale-28 -rotate-4 z-50 -translate-x-18 -translate-y-16",
      ],
      [
        "/ref/girl8.jpg",
        "scale-27 rotate-10 z-50 -translate-x-11 translate-y-13",
      ],
      [
        "/elements/frame7.png",
        "scale-68 rotate-0 z-50 -translate-x-14 translate-y-1",
      ],
      [
        "/elements/billa4.png",
        "scale-58 rotate-0 z-50 -translate-x-17 translate-y-40",
      ],
    ],
  },

  // Back cover
  {
    hard: true,
    bg: "bg-blue-700",
    layers: [["/pages/back.png", "scale-130 translate-x-3"]],
  },
];

const layerHtml = ([src, cls]: Layer) =>
  `<img src="${src}" alt="" draggable="false" class="absolute inset-0 h-full w-full object-contain pointer-events-none select-none ${cls}">`;

function buildPages(k: number): string {
  return PAGES.map(
    (p) =>
      `<div class="book-page"${p.hard ? ' data-density="hard"' : ""} style="overflow:hidden">` +
      `<div class="pg ${p.bg}" style="transform:scale(${k})">${p.layers.map(layerHtml).join("")}</div></div>`,
  ).join("");
}

export default function PhotoBirthdayBook({
  name = "Goluu...",
  title = "Happy Birthday",
}: Props) {
  const tbRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const cv = fxRef.current!;
    const cx = cv.getContext("2d")!;
    const tb = tbRef.current!;
    const host = bookRef.current!;
    const hint = hintRef.current!;

    let P: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      l: number;
      w: number;
      c: string;
    }[] = [];
    let raf = 0;
    let flip: { destroy: () => void } | null = null;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastW = 0;
    let lastSingle = false;

    const fit = () => {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    };
    const loop = () => {
      cx.clearRect(0, 0, cv.width, cv.height);
      P = P.filter((p) => p.l > 0);
      for (const p of P) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.vx *= 0.985;
        p.l -= 0.011;
        cx.globalAlpha = Math.max(p.l, 0);
        cx.fillStyle = p.c;
        cx.fillRect(p.x, p.y, p.w, p.w * 0.6);
      }
      raf = P.length ? requestAnimationFrame(loop) : 0;
    };
    const burst = (x: number, y: number, n: number, sp = 9) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283,
          v = Math.random() * sp + 2;
        P.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 3,
          l: 1,
          w: 4 + Math.random() * 5,
          c: CC[i % 6],
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const build = async () => {
      const { PageFlip } = await import("page-flip");
      if (cancelled) return;
      flip?.destroy();
      flip = null;
      host.innerHTML = "";
      const el = document.createElement("div"); // destroy() isi ko hataata hai, host ko nahi
      host.appendChild(el);

      // dono pages screen me fit hon (mobile safe)
      const vw = window.innerWidth,
        vh = window.innerHeight;
      // phone/chhoti screen: ek hi page, bada aur poora; badi screen: dono pages (spread)
      const single = vw < 700;
      const w = single
        ? Math.max(180, Math.min(440, vw - 24, Math.floor((vh - 190) / 1.25)))
        : Math.max(
            140,
            Math.min(
              400,
              Math.floor((vw - 20) / 2),
              Math.floor((vh - 210) / 1.25),
            ),
          );
      const h = Math.round(w * 1.25);
      lastW = vw;
      lastSingle = single;
      tb.style.width = (single ? w : 2 * w) + "px";
      tb.style.height = h + "px";

      el.innerHTML = buildPages(w / 400);
      const pf = new PageFlip(el, {
        width: w,
        height: h,
        autoSize: false,
        showCover: true,
        drawShadow: true,
        maxShadowOpacity: 0.5,
        usePortrait: single,
        startPage: 0,
      });
      pf.loadFromHTML(el.querySelectorAll<HTMLElement>(".book-page"));
      pf.on("flip", () => {
        hint.classList.add("gone");
        const r = host.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.4, 45, 8);
      });
      flip = pf as unknown as { destroy: () => void };
    };

    const onResize = () => {
      fit();
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (
          Math.abs(window.innerWidth - lastW) > 40 ||
          window.innerWidth < 700 !== lastSingle
        )
          build();
      }, 250);
    };

    fit();
    build();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const t0 = setTimeout(() => {
      burst(window.innerWidth * 0.25, window.innerHeight * 0.28, 90, 10);
      burst(window.innerWidth * 0.75, window.innerHeight * 0.28, 90, 10);
    }, 700);

    return () => {
      cancelled = true;
      clearTimeout(t0);
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      flip?.destroy();
    };
  }, []);

  return (
    <main className="bk-stage">
      <canvas className="bk-fx" ref={fxRef} />

      <div className="bk-moon" />
      <div className="bk-wood" />
      <div className="bk-cake">
        <span className="p" />
        <span className="l1" />
        <span className="l2" />
        <span className="l3" />
        {[0, 1, 2].map((i) => (
          <i
            key={i}
            style={{ left: 30 + i * 28, animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>

      {[
        [8, 30, 0, 1],
        [32, 38, -12, 0.75],
        [68, 34, -20, 1.1],
        [90, 42, -6, 0.7],
      ].map(([l, d, wd, s], i) => (
        <span
          key={"ln" + i}
          className="bk-ln"
          style={
            {
              left: `${l}%`,
              animationDuration: `${d}s`,
              animationDelay: `${wd}s`,
              "--s": s,
            } as CSSProperties
          }
        />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={"ff" + i}
          className="bk-ff"
          style={
            {
              left: `${(i * 53) % 100}%`,
              top: `${28 + ((i * 17) % 55)}%`,
              "--d": `${4 + (i % 4)}s`,
              animationDelay: `${-i}s`,
            } as CSSProperties
          }
        />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={"pt" + i}
          className="bk-pt"
          style={
            {
              left: `${(i * 37) % 100}%`,
              animationDuration: `${9 + ((i * 5) % 7)}s`,
              animationDelay: `${-i * 1.3}s`,
              "--s": `${8 + (i % 3) * 3}px`,
            } as CSSProperties
          }
        />
      ))}

      <div className="bk-lights">
        <svg
          className="bk-wire"
          viewBox="0 0 400 60"
          preserveAspectRatio="none"
        >
          <path d="M0 8 Q50 46 100 8 Q150 46 200 8 Q250 46 300 8 Q350 46 400 8" />
        </svg>
        {[0, 1, 2, 3].flatMap((j) =>
          [0, 0.25, 0.5, 0.75].map((t, n) => {
            const x = (j * 100 + t * 100) / 4;
            const y = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 46 + t * t * 8;
            const idx = j * 4 + n;
            return (
              <i
                key={idx}
                className="bk-bulb"
                style={
                  {
                    left: `${x}%`,
                    top: y,
                    "--c": BULB[idx % 4],
                    animationDelay: `${idx * 0.35}s`,
                  } as CSSProperties
                }
              />
            );
          }),
        )}
      </div>

      <header className="bk-head">
        <h1 className="bk-title">{title}</h1>
        <p className="bk-name">{name} 🎂</p>
      </header>

      <div className="bk-table" ref={tbRef}>
        <div ref={bookRef} />
      </div>

      <p className="bk-hint" ref={hintRef}>
        <span>👆</span> পাতা উল্টাতে সোয়াইপ করো অথবা বইয়ের পাতায় স্পর্শ করো
        ❤️
      </p>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        html, body { margin: 0; background: #1a0b2e; }
        .bk-stage { position: relative; min-height: 100dvh; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
          padding: max(70px, env(safe-area-inset-top)) 8px max(14px, env(safe-area-inset-bottom));
          background: radial-gradient(70% 45% at 85% 6%, rgba(255,200,120,.16), transparent), radial-gradient(60% 50% at 8% 100%, rgba(255,122,144,.12), transparent), linear-gradient(#050f16, #0b2630 62%, #143540); }
        .bk-stage * { box-sizing: border-box; }
        .bk-stage::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 72%; pointer-events: none; opacity: .9;
          background-image: radial-gradient(1.5px 1.5px at 20px 30px, #fff, transparent), radial-gradient(1px 1px at 70px 80px, rgba(255,255,255,.7), transparent), radial-gradient(1.5px 1.5px at 130px 20px, #ffe9b8, transparent), radial-gradient(1px 1px at 160px 110px, rgba(255,255,255,.6), transparent);
          background-size: 180px 140px; animation: bk-star 6s ease-in-out infinite alternate; }
        @keyframes bk-star { to { opacity: .45; } }
        .bk-fx { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 80; }

        .bk-moon { position: absolute; top: 66px; right: 7%; width: 44px; height: 44px; border-radius: 50%; box-shadow: inset -13px 0 0 0 #ffe9b8; filter: drop-shadow(0 0 14px rgba(255,233,184,.6)); transform: rotate(-20deg); pointer-events: none; z-index: 1; }

        .bk-lights { position: absolute; top: 0; left: 0; right: 0; height: 62px; z-index: 3; pointer-events: none; }
        .bk-wire { display: block; width: 100%; height: 60px; fill: none; overflow: visible; }
        .bk-wire path { stroke: rgba(255,255,255,.38); stroke-width: 1.2; vector-effect: non-scaling-stroke; }
        .bk-bulb { position: absolute; width: 9px; height: 12px; margin-left: -4.5px; border-radius: 50% 50% 45% 45%; background: var(--c); box-shadow: 0 0 10px 3px var(--c); animation: bk-bw 2.4s ease-in-out infinite; }
        @keyframes bk-bw { 0%, 100% { opacity: .4; } 50% { opacity: 1; } }

        .bk-head { position: relative; z-index: 3; text-align: center; pointer-events: none; }
        .bk-title { margin: 0; font: italic 700 clamp(28px, 8vw, 46px)/1.05 Georgia, 'Times New Roman', serif; color: #fff1d6; text-shadow: 0 0 22px rgba(255,184,92,.65), 0 2px 0 rgba(0,0,0,.4); animation: bk-fk 4s ease-in-out infinite; }
        @keyframes bk-fk { 0%, 100% { opacity: 1; } 45% { opacity: .88; } 55% { opacity: 1; } 70% { opacity: .93; } }
        .bk-name { margin: 4px 0 0; font: 600 clamp(18px, 5.4vw, 26px)/1.1 Georgia, serif; color: #ff9bb0; letter-spacing: .04em; animation: bk-bn 2.8s ease-in-out infinite; }
        @keyframes bk-bn { 50% { transform: translateY(-3px); } }

        .bk-wood { position: absolute; left: 0; right: 0; bottom: 0; height: 24%; z-index: 1; pointer-events: none;
          background: repeating-linear-gradient(90deg, transparent 0 118px, rgba(0,0,0,.28) 118px 120px), linear-gradient(#7a4a2a, #3d2213 45%, #22120a);
          box-shadow: 0 -2px 0 rgba(255,210,150,.35), 0 -18px 40px rgba(255,170,80,.12); }
        .bk-cake { display: none; }
        @media (min-width: 900px) {
          .bk-cake { display: block; position: absolute; right: 7%; bottom: 7%; z-index: 2; width: 120px; height: 130px; pointer-events: none; }
          .bk-cake .p { position: absolute; left: -10px; bottom: -6px; width: 140px; height: 12px; border-radius: 50%; background: #f4e6c8; box-shadow: 0 6px 10px rgba(0,0,0,.4); }
          .bk-cake .l1 { position: absolute; left: 0; bottom: 2px; width: 120px; height: 44px; border-radius: 8px; background: linear-gradient(#ff9bb0, #e0607f); }
          .bk-cake .l2 { position: absolute; left: 14px; bottom: 46px; width: 92px; height: 36px; border-radius: 8px; background: linear-gradient(#fff1d6, #f3cf9d); }
          .bk-cake .l3 { position: absolute; left: 28px; bottom: 82px; width: 64px; height: 28px; border-radius: 8px; background: linear-gradient(#ff9bb0, #e0607f); }
          .bk-cake i { position: absolute; bottom: 110px; width: 5px; height: 16px; margin-left: -2px; border-radius: 2px; background: #fff; }
          .bk-cake i::before { content: ''; position: absolute; left: 50%; top: -12px; width: 8px; height: 12px; margin-left: -4px; border-radius: 50% / 60% 60% 40% 40%; background: radial-gradient(#fff6b0, #ffb300); box-shadow: 0 0 12px 4px rgba(255,190,70,.6); transform-origin: 50% 100%; animation: bk-fl .18s infinite alternate; }
          @keyframes bk-fl { to { transform: scale(1.15, .88) rotate(4deg); } }
        }

        .bk-table { position: relative; z-index: 5; max-width: 100%; touch-action: pan-y; }
        .bk-table::before { content: ''; position: absolute; left: -8%; right: -8%; top: -8%; bottom: -8%; border-radius: 50%; z-index: -1;
          background: radial-gradient(closest-side, rgba(255,184,92,.42), rgba(255,122,144,.12) 62%, transparent); filter: blur(16px); animation: bk-halo 3.4s ease-in-out infinite alternate; }
        .bk-table::after { content: ''; position: absolute; left: 8%; right: 8%; bottom: -16px; height: 20px; border-radius: 50%; z-index: -1; background: radial-gradient(closest-side, rgba(0,0,0,.65), transparent); }
        @keyframes bk-halo { to { transform: scale(1.05); opacity: .8; } }

        .bk-ln { position: absolute; bottom: -80px; z-index: 1; width: calc(26px * var(--s)); height: calc(34px * var(--s)); border-radius: 12px 12px 8px 8px; pointer-events: none;
          background: radial-gradient(circle at 50% 62%, #fff1b0, #ffb85c 60%, #e07a2a); box-shadow: 0 0 24px 8px rgba(255,170,70,.45); animation: bk-up linear infinite; }
        @keyframes bk-up { 0% { transform: translate(0,0); } 25% { transform: translate(18px,-32dvh); } 50% { transform: translate(-10px,-64dvh); } 75% { transform: translate(14px,-96dvh); } 100% { transform: translate(0,-130dvh); } }
        .bk-pt { position: absolute; top: -24px; z-index: 6; width: var(--s); height: calc(var(--s) * 1.3); border-radius: 100% 0 100% 0; background: #ff9bb0; opacity: .85; pointer-events: none; animation: bk-fall linear infinite; }
        @keyframes bk-fall { 0% { transform: translate(0,0) rotate(0); } 50% { transform: translate(26px,55dvh) rotate(260deg); } 100% { transform: translate(-14px,112dvh) rotate(540deg); } }
        .bk-ff { position: absolute; z-index: 2; width: 5px; height: 5px; border-radius: 50%; background: #e8ff9a; box-shadow: 0 0 10px 4px rgba(210,255,120,.55); pointer-events: none; animation: bk-ffm var(--d) ease-in-out infinite alternate; }
        @keyframes bk-ffm { 0% { transform: translate(0,0); opacity: .2; } 50% { opacity: 1; } 100% { transform: translate(34px,-26px); opacity: .3; } }

        .bk-hint { position: relative; z-index: 3; margin: 0; color: #fff1d6; font: 600 12px system-ui, sans-serif; letter-spacing: .06em; text-align: center; transition: opacity .6s; }
        .bk-hint span { display: inline-block; animation: bk-tap 1.4s ease-in-out infinite; }
        .bk-hint.gone { opacity: 0; }
        @keyframes bk-tap { 50% { transform: translateX(10px) rotate(8deg); } }

        /* page canvas: 400x500 design, JS se scale hota hai */
        .pg { position: relative; width: 400px; height: 500px; overflow: hidden; transform-origin: 0 0; }
      `,
        }}
      />
    </main>
  );
}
