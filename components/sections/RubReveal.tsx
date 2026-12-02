"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

// ============================================================
// RubReveal + PendulumCard  (ek hi file mein)
// Default export  -> dono sections ek ke baad ek (snap scroll ke saath)
// Named exports   -> { RubReveal, PendulumCard } alag-alag use karne ke liye
// ============================================================

// ---------------- RubReveal ----------------
type RubProps = {
  /** Photo that appears underneath when the page is rubbed, e.g. "/ref/photo1.jpg" */
  photo: string;
  heading?: string;
  kicker?: string;
  wish?: string;
  hint?: string;
  className?: string;
};

const PAPER = "#f3f1ec";

export function RubReveal({
  photo,
  heading = "Happy Birthday",
  kicker = "~  Wishing you a very  ~",
  wish = "To the most beautiful soul, may your year ahead shine as brightly as your smile.",
  hint = "RUB THE PAGE TO REVEAL",
  className = "",
}: RubProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    const cv = canvasRef.current;
    if (!sec || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let lastW = 0;
    let down = false;
    let last: [number, number] | null = null;
    let brush = 70;
    let cover: HTMLCanvasElement | null = null;
    let raf = 0;
    let dirty: [number, number, number, number] | null = null;
    let touched = false;
    let idle = 0;
    let running = false;

    const paint = () => {
      const dpr = window.devicePixelRatio || 1;
      const r = sec.getBoundingClientRect();
      const W = r.width;
      const H = r.height;
      // section abhi hidden / 0 size ka hai to canvas mat banao (drawImage error se bachne ke liye)
      if (W < 1 || H < 1) return;
      cv.width = W * dpr;
      cv.height = H * dpr;
      brush = Math.max(70, Math.min(220, W * 0.18));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";

      ctx.fillStyle = "#b08a3e";
      ctx.font = "italic 16px Georgia, serif";
      ctx.fillText(kicker, W / 2, H / 2 - Math.min(60, H * 0.1) - 26);

      ctx.fillStyle = "#1d1a16";
      ctx.font = `${Math.min(86, W * 0.13)}px Georgia, serif`;
      ctx.fillText(heading, W / 2, H / 2 + 10);

      ctx.fillStyle = "#6b655b";
      ctx.font = "italic 15px Georgia, serif";
      const maxW = Math.min(W * 0.8, 520);
      let line = "";
      let y = H / 2 + Math.min(62, H * 0.1) + 10;
      for (const w of wish.split(" ")) {
        const t = line + w + " ";
        if (ctx.measureText(t).width > maxW && line) {
          ctx.fillText(line, W / 2, y);
          y += 22;
          line = w + " ";
        } else line = t;
      }
      ctx.fillText(line, W / 2, y);

      ctx.fillStyle = "#8a847a";
      ctx.font = "11px system-ui";
      ctx.fillText(hint, W / 2, H * 0.95);

      dirty = null;
      cover = document.createElement("canvas");
      cover.width = cv.width;
      cover.height = cv.height;
      cover.getContext("2d")!.drawImage(cv, 0, 0);
      lastW = sec.clientWidth;
    };

    const pt = (e: PointerEvent): [number, number] => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };

    const stamp = (x: number, y: number) => {
      const r = (brush / 2) * (0.85 + Math.random() * 0.3);
      const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#000";
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = r * (0.6 + Math.random() * 0.7);
        ctx.globalAlpha = 0.5 + Math.random() * 0.5;
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(a) * d,
          y + Math.sin(a) * d,
          2 + Math.random() * r * 0.18,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const mark = (p: [number, number], q: [number, number]) => {
      const d = window.devicePixelRatio || 1;
      const pad = brush * 0.85;
      const x0 = (Math.min(p[0], q[0]) - pad) * d;
      const y0 = (Math.min(p[1], q[1]) - pad) * d;
      const x1 = (Math.max(p[0], q[0]) + pad) * d;
      const y1 = (Math.max(p[1], q[1]) + pad) * d;
      dirty = dirty
        ? [
            Math.min(dirty[0], x0),
            Math.min(dirty[1], y0),
            Math.max(dirty[2], x1),
            Math.max(dirty[3], y1),
          ]
        : [x0, y0, x1, y1];
    };

    // Paper slowly fades back over the rubbed area, then snaps fully back after a pause
    const loop = () => {
      if (!cover || !dirty) {
        running = false;
        return;
      }
      const sx = Math.max(0, Math.floor(dirty[0]));
      const sy = Math.max(0, Math.floor(dirty[1]));
      const sw = Math.min(cv.width, Math.ceil(dirty[2])) - sx;
      const sh = Math.min(cv.height, Math.ceil(dirty[3])) - sy;
      if (touched) {
        idle = 0;
        touched = false;
      } else idle++;
      const fin = idle > 105;
      if (sw > 0 && sh > 0) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = fin ? 1 : 0.04;
        ctx.drawImage(cover, sx, sy, sw, sh, sx, sy, sw, sh);
        ctx.restore();
      }
      if (fin) {
        dirty = null;
        running = false;
      } else raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      touched = true;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    const erase = (a: [number, number], b: [number, number]) => {
      ctx.globalCompositeOperation = "destination-out";
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.ceil(dist / Math.max(4, brush * 0.15)));
      for (let i = 1; i <= n; i++)
        stamp(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n);
      mark(a, b);
      kick();
    };

    const onDown = (e: PointerEvent) => {
      down = true;
      cv.setPointerCapture(e.pointerId);
      last = pt(e);
      erase(last, last);
    };
    const onMove = (e: PointerEvent) => {
      const p = pt(e);
      if (e.pointerType === "mouse" || down) erase(last ?? p, p);
      last = p;
    };
    const onUp = () => {
      down = false;
      last = null;
    };
    const onLeave = () => {
      last = null;
    };

    paint();
    const ro = new ResizeObserver(() => {
      if (sec.clientWidth !== lastW) paint();
    });
    ro.observe(sec);

    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, [heading, kicker, wish, hint]);

  return (
    <section
      ref={sectionRef}
      aria-label="Rub the page to reveal a photo"
      className={`relative h-svh min-h-[520px] w-full overflow-hidden bg-[#f3f1ec] ${className}`}
    >
      <p className="sr-only">
        {heading}. {wish}
      </p>
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${photo}")` }}
      />
      {/* touch-action: pan-y keeps vertical page scrolling working on phones */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-crosshair"
        style={{ touchAction: "pan-y" }}
        aria-hidden="true"
      />
    </section>
  );
}

// ---------------- PendulumCard ----------------
type CardProps = {
  /** Photo shown on the badge, e.g. "/ref/photo2.jpg". A placeholder shows if empty. */
  photo?: string;
  name?: string;
  line?: string;
  small?: string;
  /** Card ke upar wali patti ka text */
  pass?: string;
  /** Apni background image (jaise "/ref/bg.jpg"). Khali chhodo to ban-bana party design dikhega. */
  bg?: string;
  footer?: string;
  /** Card ke peeche (flip karne par) dikhne wala title aur message */
  backTitle?: string;
  backText?: string;
  className?: string;
};

function placeholder(h: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,78%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},45%,42%)"/></linearGradient></defs><rect width="400" height="480" fill="url(#g)"/><circle cx="200" cy="190" r="62" fill="hsl(${h},30%,22%)" opacity=".75"/><path d="M60 480c0-110 60-160 140-160s140 50 140 160z" fill="hsl(${h},30%,22%)" opacity=".75"/></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const css = `
.pc-sec{position:relative;overflow:hidden;background:#f3f1ec;display:flex;justify-content:center;height:min(110svh,820px);min-height:600px;width:100%}
.pc-lan{position:absolute;top:0;left:50%;width:0;height:0;transform-origin:50% 0;transform:translateY(-110%)}
.pc-in .pc-lan{animation:pc-drop 1.4s cubic-bezier(.3,1.4,.5,1) forwards,pc-swing 5s ease-in-out 1.4s infinite}
@keyframes pc-drop{to{transform:translateY(0)}}
@keyframes pc-swing{0%,100%{transform:rotate(3deg)}50%{transform:rotate(-3deg)}}
.pc-lan svg{position:absolute;left:-60px;top:0;width:120px;height:190px;overflow:visible}
.pc-hop{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}
.pc-wob{position:absolute;left:0;top:0;width:0;height:0;perspective:1100px;perspective-origin:0 335px;transform-origin:0 165px;will-change:transform}
.pc-tilt{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d;transform-origin:0 337px;transition:transform .25s ease-out;will-change:transform}
.pc-wall{position:absolute;left:-112px;top:170px;width:224px;height:334px;border-radius:14px;background:#000;opacity:.4;filter:blur(18px);transform:translate3d(14px,24px,-40px);pointer-events:none}
.pc-slice{position:absolute;inset:0;border-radius:14px;background:linear-gradient(90deg,#cbbf9f,#b4a680);pointer-events:none}
.pc-glare{position:absolute;inset:0;border-radius:14px;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(circle at var(--gx,50%) var(--gy,25%),#ffffff59,#ffffff00 55%);z-index:4}
.pc-card:hover .pc-glare{opacity:1}
.pc-front{transform:translateZ(3px)}
.pc-card{position:absolute;left:-112px;top:170px;width:224px;height:334px;transform-style:preserve-3d;cursor:pointer;will-change:transform;-webkit-tap-highlight-color:transparent}
.pc-card:focus-visible{outline:2px solid #b08a3e;outline-offset:6px;border-radius:14px}
.pc-face{position:absolute;inset:0;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,#f8f1e0,#eadfc6);box-shadow:0 18px 34px #0003,0 0 0 1px #0001;color:#3a2037;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.pc-face::before{content:"";position:absolute;left:50%;top:10px;width:46px;height:9px;margin-left:-23px;border-radius:9px;background:#f3f1ec;box-shadow:inset 0 1px 3px #0006;z-index:3}
.pc-head{position:absolute;left:0;right:0;top:0;height:52px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:9px;box-shadow:0 2px 0 #b08a3e;color:#e9cf93;font:italic 400 15px Georgia,serif;letter-spacing:.05em;
 background:radial-gradient(circle at 12% 64%,#e7a9b6 0 3px,#0000 3.5px),radial-gradient(circle at 87% 42%,#e9cf93 0 2.5px,#0000 3px),radial-gradient(circle at 80% 80%,#f3e6c8 0 2px,#0000 2.5px),radial-gradient(circle at 22% 28%,#e9cf93 0 2px,#0000 2.5px),linear-gradient(180deg,#4a2a47,#34192f)}
.pc-ph-wrap{position:absolute;left:36px;top:66px;width:152px;height:146px;box-sizing:border-box;padding:4px;border:1.5px solid #b08a3e;border-radius:76px 76px 12px 12px}
.pc-ph{display:block;width:100%;height:100%;object-fit:cover;border-radius:72px 72px 8px 8px}
.pc-nm{position:absolute;left:12px;right:12px;top:218px;text-align:center;font:italic 400 32px/1.1 Georgia,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#3a2037}
.pc-ln{position:absolute;left:24px;right:24px;top:258px;text-align:center;font:italic 400 12.5px/1.35 Georgia,serif;color:#6b4c5c}
.pc-perf{position:absolute;left:16px;right:16px;top:299px;border-top:1.5px dashed #b9a98c}
.pc-cut{position:absolute;top:292px;width:14px;height:14px;border-radius:50%;background:#f3f1ec;box-shadow:inset 0 1px 2px #0003}
.pc-cl{left:-7px}
.pc-cr{right:-7px}
.pc-sm{position:absolute;left:0;right:0;top:309px;text-align:center;font:500 10.5px system-ui;letter-spacing:.12em;color:#8a6a2f}
.pc-back{transform:rotateY(180deg) translateZ(3px);background:linear-gradient(165deg,#4a2a47,#2c1428);color:#f3e6c8;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 30px 58px;gap:12px}
.pc-back::after{content:"";position:absolute;inset:12px;border:1px solid #b08a3e;border-radius:8px;opacity:.7;pointer-events:none}
.pc-back h3{margin:0;font:italic 400 30px/1.1 Georgia,serif;color:#e9cf93}
.pc-back p{margin:0;font:400 13.5px/1.55 Georgia,serif;color:#f3e6c8cc}
.pc-star{color:#b08a3e;font-size:16px;line-height:1}
.pc-bar{position:absolute;left:36px;right:36px;bottom:30px;height:20px;opacity:.75;background:repeating-linear-gradient(90deg,#e9cf93 0 2px,#0000 2px 4px,#e9cf93 4px 5px,#0000 5px 8px,#e9cf93 8px 11px,#0000 11px 13px)}
.pc-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,#24102b 0%,#3d1d3e 55%,#5a2745 100%)}
.pc-bg svg{position:absolute;inset:0;width:100%;height:100%}
.pc-bgimg{position:absolute;inset:0;background-size:cover;background-position:center}
.pc-bgimg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#24102b99,#24102b55 50%,#24102bb3)}
.pc-tw{animation:pc-tw 2.8s ease-in-out infinite}
@keyframes pc-tw{0%,100%{opacity:.55}50%{opacity:1}}
.pc-ft{position:absolute;left:0;right:0;bottom:6%;text-align:center;padding:0 16px;font:italic 400 clamp(18px,2.6vw,26px) Georgia,serif;color:#f3e6c8}
.pc-tap{position:absolute;left:0;right:0;bottom:2.5%;text-align:center;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#bba5b6;pointer-events:none}
@media(prefers-reduced-motion:reduce){.pc-in .pc-lan{animation:pc-drop .01ms forwards}.pc-tw{animation:none}}
`;

// Evening party background (string lights, balloons, glowing bokeh, confetti) drawn in code, no image file needed
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const rd = (n: number) => Math.round(n * 10) / 10;

type Balloon = {
  x: number;
  y: number;
  k: number;
  c: "rose" | "gold" | "lilac";
  rot: number;
};
const BALLOONS: Balloon[] = [
  { x: 96, y: 610, k: 1.05, c: "rose", rot: -6 },
  { x: 180, y: 690, k: 0.85, c: "gold", rot: 5 },
  { x: 330, y: 700, k: 0.7, c: "lilac", rot: -4 },
  { x: 904, y: 600, k: 1.05, c: "lilac", rot: 6 },
  { x: 818, y: 690, k: 0.85, c: "rose", rot: -5 },
  { x: 672, y: 706, k: 0.7, c: "gold", rot: 4 },
];

function Backdrop() {
  const r = rng(11);
  const bokeh = Array.from({ length: 20 }, () => ({
    x: rd(r() * 1000),
    y: rd(80 + r() * 720),
    r: rd(24 + r() * 60),
    c: ["gold", "rose", "cream"][Math.floor(r() * 3)],
    o: rd((0.18 + r() * 0.3) * 100) / 100,
  }));
  const stars = Array.from({ length: 26 }, () => ({
    x: rd(r() * 1000),
    y: rd(r() * 420),
    r: rd((0.8 + r() * 1.6) * 10) / 10,
    d: rd(r() * 3 * 10) / 10,
  }));
  const confetti = Array.from({ length: 32 }, () => ({
    x: rd(r() * 1000),
    y: rd(100 + r() * 700),
    rot: rd(r() * 360),
    c: ["#e9cf93", "#e7a9b6", "#c4566b", "#f3e6c8", "#a98bc4"][
      Math.floor(r() * 5)
    ],
    o: rd((0.5 + r() * 0.4) * 100) / 100,
  }));

  // string lights along two swags
  const bulbColors = ["#ffd98a", "#ffb7c5", "#fff1c9", "#ffc872"];
  const swags: [number, number, number, number, number, number][] = [
    [-20, 20, 250, 150, 500, 40],
    [500, 40, 750, 150, 1020, 20],
  ];
  const bulbs: { x: number; y: number; c: string; d: number }[] = [];
  swags.forEach(([x0, y0, cx, cy, x1, y1], si) => {
    for (let i = 0; i < 9; i++) {
      const t = 0.07 + (i * 0.86) / 8;
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
      bulbs.push({
        x: rd(x),
        y: rd(y + 9),
        c: bulbColors[(i + si) % 4],
        d: rd(((i * 7 + si * 3) % 10) * 0.28 * 10) / 10,
      });
    }
  });

  return (
    <svg
      viewBox="0 0 1000 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="pcg-gold">
          <stop offset="0" stopColor="#f0d58f" stopOpacity="1" />
          <stop offset="1" stopColor="#f0d58f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pcg-rose">
          <stop offset="0" stopColor="#e98aa0" stopOpacity="1" />
          <stop offset="1" stopColor="#e98aa0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pcg-cream">
          <stop offset="0" stopColor="#fff3dc" stopOpacity="1" />
          <stop offset="1" stopColor="#fff3dc" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pcg-spot" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#e58aa0" stopOpacity="0.12" />
          <stop offset="1" stopColor="#e58aa0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pcg-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4566b" stopOpacity="0" />
          <stop offset="1" stopColor="#c4566b" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id="pcg-vig" cx="50%" cy="48%" r="78%">
          <stop offset="0.5" stopColor="#12061a" stopOpacity="0" />
          <stop offset="1" stopColor="#12061a" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id="pcb-rose" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#f6a3b5" />
          <stop offset="0.5" stopColor="#c4566b" />
          <stop offset="1" stopColor="#8e3048" />
        </radialGradient>
        <radialGradient id="pcb-gold" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fbe9b0" />
          <stop offset="0.5" stopColor="#d6b25e" />
          <stop offset="1" stopColor="#9b7a2c" />
        </radialGradient>
        <radialGradient id="pcb-lilac" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#cdb4e2" />
          <stop offset="0.5" stopColor="#8f6aa8" />
          <stop offset="1" stopColor="#5d3a78" />
        </radialGradient>
      </defs>

      <ellipse cx="500" cy="440" rx="460" ry="420" fill="url(#pcg-spot)" />
      <rect y="480" width="1000" height="320" fill="url(#pcg-floor)" />

      {stars.map((st, i) => (
        <circle
          key={i}
          className="pc-tw"
          style={{ animationDelay: `${st.d}s` }}
          cx={st.x}
          cy={st.y}
          r={st.r}
          fill="#fff6e0"
          opacity="0.7"
        />
      ))}
      {bokeh.map((b, i) => (
        <circle
          key={i}
          cx={b.x}
          cy={b.y}
          r={b.r}
          fill={`url(#pcg-${b.c})`}
          opacity={b.o * 1.6}
        />
      ))}
      {confetti.map((c, i) => (
        <rect
          key={i}
          x={c.x}
          y={c.y}
          width="6"
          height="11"
          rx="1.5"
          fill={c.c}
          opacity={c.o}
          transform={`rotate(${c.rot} ${c.x} ${c.y})`}
        />
      ))}

      {BALLOONS.map((b, i) => (
        <g
          key={i}
          transform={`translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${b.k})`}
        >
          <path
            d="M0 64 C-14 110 14 140 0 190 S-10 250 4 300"
            fill="none"
            stroke="#f3e6c8"
            strokeWidth="1.6"
            opacity="0.55"
          />
          <path
            d="M-7 70 L0 60 L7 70 Z"
            fill={
              b.c === "gold"
                ? "#9b7a2c"
                : b.c === "rose"
                  ? "#8e3048"
                  : "#5d3a78"
            }
          />
          <ellipse cx="0" cy="0" rx="46" ry="58" fill={`url(#pcb-${b.c})`} />
          <ellipse
            cx="-17"
            cy="-26"
            rx="8"
            ry="15"
            transform="rotate(25 -17 -26)"
            fill="#fff"
            opacity="0.38"
          />
        </g>
      ))}

      <path
        d="M-20 20 Q250 150 500 40 Q750 150 1020 20"
        fill="none"
        stroke="#3a2037"
        strokeWidth="2.4"
        opacity="0.9"
      />
      {bulbs.map((b, i) => (
        <g key={i} className="pc-tw" style={{ animationDelay: `${b.d}s` }}>
          <circle
            cx={b.x}
            cy={b.y}
            r="22"
            fill="url(#pcg-gold)"
            opacity="0.55"
          />
          <circle cx={b.x} cy={b.y} r="6.5" fill={b.c} />
        </g>
      ))}

      <rect width="1000" height="800" fill="url(#pcg-vig)" />
    </svg>
  );
}

export function PendulumCard({
  photo,
  name = "Sweety",
  line = "Queen of smiles & late night chats",
  small = "Official birthday girl",
  pass = "Birthday Pass",
  bg,
  footer = "Born to shine, one more year of you.",
  backTitle = "Happy Birthday!",
  backText = "Wishing you a year full of smiles, love and everything you wish for.",
  className = "",
}: CardProps) {
  const ref = useRef<HTMLElement>(null);
  const hopRef = useRef<HTMLDivElement>(null);
  const wobRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [flipped, setFlipped] = useState(false);

  // Card drops in and starts swinging when the section scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setInView(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cardRef = useRef<HTMLDivElement>(null);
  const angle = useRef(0); // 0 = front, 180 = back
  const busy = useRef(false);
  const tiltRef = useRef<HTMLDivElement>(null);

  // Mouse hover: the whole card tilts toward the pointer and a soft glare follows it
  const onTilt = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || busy.current) return;
    const card = cardRef.current;
    const tilt = tiltRef.current;
    if (!card || !tilt) return;
    const r = card.getBoundingClientRect();
    const x = Math.max(
      -1,
      Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1),
    );
    const y = Math.max(
      -1,
      Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1),
    );
    tilt.style.transform = `rotateX(${(-y * 11).toFixed(2)}deg) rotateY(${(x * 13).toFixed(2)}deg)`;
    card.style.setProperty("--gx", `${((x + 1) / 2) * 100}%`);
    card.style.setProperty("--gy", `${((y + 1) / 2) * 100}%`);
  };
  const resetTilt = () => {
    if (tiltRef.current)
      tiltRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
  };

  // Click: the card lifts, wobbles and turns over smoothly while the lanyard keeps swinging
  const toggle = () => {
    const card = cardRef.current;
    const hop = hopRef.current;
    const wob = wobRef.current;
    if (!card || !hop || !wob || busy.current) return;
    const from = angle.current;
    const to = from + 180;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const settle = () => {
      angle.current = to % 360;
      card.style.transform = `rotateY(${angle.current}deg)`;
      setFlipped(angle.current === 180);
    };
    if (reduce || !card.animate) {
      settle();
      return;
    }
    busy.current = true;

    // 1) the turn: slow start, fast middle, soft landing
    const turn = card.animate(
      [
        { transform: `rotateY(${from}deg)` },
        { transform: `rotateY(${to}deg)` },
      ],
      { duration: 1100, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" },
    );
    turn.onfinish = () => {
      settle();
      turn.cancel();
      busy.current = false;
    };

    // 2) rope + clip + card rise together (rope never detaches)
    hop.animate(
      [
        { transform: "translateY(0)", easing: "ease-out" },
        { transform: "translateY(-26px)", offset: 0.32, easing: "ease-in-out" },
        { transform: "translateY(0)", offset: 0.62, easing: "ease-in-out" },
        { transform: "translateY(-4px)", offset: 0.8, easing: "ease-in-out" },
        { transform: "translateY(0)" },
      ],
      { duration: 1500, easing: "linear" },
    );

    // 3) card sways around the clip point (damped), so it hangs from the rope the whole time
    wob.animate(
      [
        { transform: "rotate(0deg) scale(1)", easing: "ease-out" },
        {
          transform: "rotate(-4deg) scale(1.04)",
          offset: 0.34,
          easing: "ease-in-out",
        },
        {
          transform: "rotate(2.8deg) scale(1)",
          offset: 0.68,
          easing: "ease-in-out",
        },
        {
          transform: "rotate(-1.4deg) scale(1)",
          offset: 0.84,
          easing: "ease-in-out",
        },
        { transform: "rotate(0deg) scale(1)" },
      ],
      { duration: 1500, easing: "linear" },
    );

    // 4) shadow grows while the card is in the air
    card.querySelectorAll(".pc-face").forEach((f) =>
      f.animate(
        [
          { boxShadow: "0 18px 34px #0003, 0 0 0 1px #0001" },
          {
            boxShadow: "0 46px 70px #00000026, 0 0 0 1px #0001",
            offset: 0.4,
          },
          { boxShadow: "0 18px 34px #0003, 0 0 0 1px #0001" },
        ],
        { duration: 1100, easing: "ease-in-out" },
      ),
    );
  };

  return (
    <section
      ref={ref}
      className={`pc-sec ${inView ? "pc-in" : ""} ${className}`}
    >
      <style>{css}</style>
      <div className="pc-bg" aria-hidden="true">
        {bg ? (
          <div
            className="pc-bgimg"
            style={{ backgroundImage: `url("${bg}")` }}
          />
        ) : (
          <Backdrop />
        )}
      </div>
      <div className="pc-lan">
        <div ref={hopRef} className="pc-hop">
          <svg viewBox="0 0 120 190" aria-hidden="true">
            <path
              d="M10 -400 L60 150 M110 -400 L60 150"
              stroke="#e0c27a"
              strokeWidth="11"
              fill="none"
            />
            <rect x="50" y="146" width="20" height="26" rx="3" fill="#f0e2b6" />
          </svg>
          <div ref={wobRef} className="pc-wob">
            <div ref={tiltRef} className="pc-tilt">
              <div className="pc-wall" />
              <div
                ref={cardRef}
                className="pc-card"
                role="button"
                tabIndex={0}
                aria-pressed={flipped}
                aria-label="Flip the birthday card"
                onClick={toggle}
                onPointerMove={onTilt}
                onPointerLeave={resetTilt}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle();
                  }
                }}
              >
                {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((z) => (
                  <div
                    key={z}
                    className="pc-slice"
                    style={{ transform: `translateZ(${z}px)` }}
                  />
                ))}
                <div className="pc-face pc-front">
                  <div className="pc-head">{pass}</div>
                  <div className="pc-ph-wrap">
                    <img
                      className="pc-ph"
                      alt=""
                      src={photo || placeholder(280)}
                    />
                  </div>
                  <div className="pc-nm">{name}</div>
                  <div className="pc-ln">{line}</div>
                  <div className="pc-perf" />
                  <i className="pc-cut pc-cl" />
                  <i className="pc-cut pc-cr" />
                  <div className="pc-sm">{small}</div>
                  <div className="pc-glare" />
                </div>
                <div className="pc-face pc-back">
                  <span className="pc-star">✦</span>
                  <h3>{backTitle}</h3>
                  <p>{backText}</p>
                  <span className="pc-star">✦</span>
                  <div className="pc-bar" />
                  <div className="pc-glare" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="pc-ft">{footer}</p>
      <p className="pc-tap">Tap the card</p>
    </section>
  );
}

// ---------------- Dono ek saath ----------------
type BothProps = {
  /** RubReveal ki settings */
  rub: RubProps;
  /** PendulumCard ki settings */
  card?: CardProps;
};

export default function RubRevealPendulum({ rub, card = {} }: BothProps) {
  const snap =
    "h-dvh w-full snap-start snap-always shrink-0 overflow-hidden relative z-10";
  return (
    <>
      <section className={snap}>
        <RubReveal {...rub} className="!h-dvh" />
      </section>
      <section className={snap}>
        <PendulumCard {...card} className="!h-dvh" />
      </section>
    </>
  );
}
