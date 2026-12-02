"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type NewWorldProps = {
  title?: string;
  name?: string;
  /** Image paths from /public, e.g. '/ref/photo1.jpg'. Cards repeat if fewer than `count`. */
  cards?: string[];
  /** Polaroid captions, repeat if fewer than `count`. */
  captions?: string[];
  count?: number;
};

// Replace these with your own images from /public/ref/
const DEFAULT_CARDS: string[] = [
  // '/ref/photo1.jpg',
  // '/ref/photo2.jpg',
  "/ref/A.jpeg",
  "/ref/D.jpeg",
  "/ref/Z.png",
  "/ref/T.jpeg",
  "/ref/K.jpeg",
  "/ref/Q.jpeg",
  "/ref/T.jpeg",
  "/ref/L.jpeg",
  "/ref/G.jpeg",
];

const DEFAULT_CAPTIONS = [
  "My Goluu ❤️",
  "Forever",
  "Cutie pie",
  "Sunshine",
  "Always you",
  "My person",
  "Hamesha",
  "Mine 🥺",
];

const BALLOONS = [
  { l: "6%", s: 46, c: "#ff5d8f", d: 16, dl: 0 },
  { l: "18%", s: 38, c: "#ffd166", d: 20, dl: 4 },
  { l: "32%", s: 52, c: "#c77dff", d: 18, dl: 9 },
  { l: "52%", s: 40, c: "#4cc9f0", d: 22, dl: 2 },
  { l: "68%", s: 48, c: "#06d6a0", d: 17, dl: 7 },
  { l: "82%", s: 42, c: "#ff8fab", d: 21, dl: 11 },
  { l: "92%", s: 36, c: "#ffb703", d: 19, dl: 5 },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;1,400&family=Great+Vibes&family=Poppins:wght@500&display=swap');
.nw-world{position:relative;height:100vh;height:100dvh;overflow:hidden;perspective:1100px;color:#fff;touch-action:pan-y;cursor:grab;background:radial-gradient(ellipse at 50% 55%,#3a1450 0%,#170d3a 38%,#05060a 78%);font-family:'Poppins',system-ui,sans-serif;user-select:none;-webkit-user-select:none}
.nw-world:active{cursor:grabbing}
.nw-glow{position:absolute;left:50%;top:54%;width:min(90vw,560px);height:min(90vw,560px);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,#ff5d8f55,#c77dff22 45%,transparent 70%);filter:blur(10px);animation:nw-pulse 3.2s ease-in-out infinite;pointer-events:none}
@keyframes nw-pulse{0%,100%{opacity:.7;transform:translate(-50%,-50%) scale(.94)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}}
.nw-stars{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.nw-balloons{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.nw-b{position:absolute;bottom:-140px;left:var(--l);width:var(--s);height:calc(var(--s)*1.25);border-radius:50% 50% 48% 48%;background:radial-gradient(circle at 30% 28%,#fff9,transparent 36%),var(--c);box-shadow:inset -6px -8px 14px #0003;opacity:.85;animation:nw-rise var(--d) linear var(--dl) infinite}
.nw-b::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:70px;background:#ffffff55}
@keyframes nw-rise{0%{transform:translate(0,0) rotate(-4deg)}50%{transform:translate(18px,-65vh) rotate(4deg)}100%{transform:translate(-10px,-135vh) rotate(-4deg)}}
.nw-title{position:absolute;top:5%;left:0;right:0;text-align:center;z-index:3;padding:0 16px;pointer-events:none}
.nw-hb{display:block;font:italic 400 clamp(20px,4.6vw,32px) 'Cormorant Garamond',Georgia,serif;letter-spacing:.12em;color:#fffd}
.nw-name{display:block;margin-top:2px;font:400 clamp(44px,13vw,84px)/1.05 'Great Vibes',cursive;background:linear-gradient(90deg,#ffd166,#ff5d8f,#c77dff,#4cc9f0,#ffd166);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:nw-shine 6s linear infinite;filter:drop-shadow(0 0 14px #ff5d8f66)}
@keyframes nw-shine{to{background-position:220% 0}}
.nw-hint{position:absolute;bottom:5%;left:0;right:0;text-align:center;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#fff8;z-index:3;pointer-events:none}
.nw-ring{position:absolute;left:50%;top:56%;width:0;height:0;transform-style:preserve-3d;z-index:2}
.nw-card{--w:clamp(104px,26vw,170px);--shade:0;position:absolute;width:var(--w);height:calc(var(--w)*1.4);left:calc(var(--w)/-2);top:calc(var(--w)*-.7);transform-style:preserve-3d}
.nw-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:6px;overflow:hidden;box-shadow:0 0 28px #ff5d8f55,0 6px 18px #0008}
.nw-front{background:#fffaf0;padding:6px 6px 0;display:flex;flex-direction:column}
.nw-front img{flex:1;min-height:0;width:100%;object-fit:cover;display:block;pointer-events:none;border-radius:2px}
.nw-cap{height:calc(var(--w)*.24);display:flex;align-items:center;justify-content:center;font:400 calc(var(--w)*.14)/1 'Great Vibes',cursive;color:#3a1450;white-space:nowrap}
.nw-tape{position:absolute;top:-6px;left:50%;width:42%;height:16px;transform:translateX(-50%) rotate(-3deg);background:#ffd16699;box-shadow:0 1px 3px #0003;z-index:2}
.nw-back{transform:rotateY(180deg);background:radial-gradient(circle at 50% 50%,#ff5d8f,#8a2be2);display:flex;align-items:center;justify-content:center;font-size:calc(var(--w)*.4)}
.nw-shade{position:absolute;inset:0;background:#05060a;opacity:var(--shade);pointer-events:none}
@media (prefers-reduced-motion:reduce){.nw-b,.nw-glow,.nw-name{animation:none}}
`;

function placeholder(i: number) {
  const h = [18, 340, 200, 150, 35, 280, 10, 190][i % 8];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,78%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},45%,42%)"/></linearGradient></defs><rect width="400" height="560" fill="url(#g)"/><circle cx="200" cy="220" r="66" fill="hsl(${h},30%,22%)" opacity=".75"/><path d="M50 560c0-120 60-180 150-180s150 60 150 180z" fill="hsl(${h},30%,22%)" opacity=".75"/></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  w: number;
  h: number;
  c: string;
  f: number;
  vf: number;
  life: number;
  amb: boolean;
};

const COLORS = [
  "#ff5d8f",
  "#ffd166",
  "#06d6a0",
  "#4cc9f0",
  "#c77dff",
  "#ffffff",
];

export default function NewWorld({
  title = "Happy Birthday",
  name = "Priyo Goluu",
  cards = DEFAULT_CARDS,
  captions = DEFAULT_CAPTIONS,
  count = 8,
}: NewWorldProps) {
  const worldRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const world = worldRef.current!;
    const ring = ringRef.current!;
    const cv = canvasRef.current!;
    const g = cv.getContext("2d")!;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const tilt = (i: number) => [-3, 2, -2, 3, -1, 2.5, -2.5, 1][i % 8];

    const layout = () => {
      const r = Math.min(world.clientWidth * 0.42, 320);
      Array.from(ring.children).forEach((c, i) => {
        (c as HTMLElement).style.transform =
          `rotateY(${(i * 360) / count}deg) translateZ(${r}px) rotateZ(${tilt(i)}deg)`;
      });
    };

    let W = 0,
      H = 0,
      stars: { x: number; y: number; z: number }[] = [];
    let parts: Piece[] = [];

    const piece = (x: number, y: number, amb: boolean): Piece => ({
      x,
      y,
      vx: 0,
      vy: 0,
      r: rnd(0, 6.28),
      vr: rnd(-0.12, 0.12),
      w: rnd(5, 10),
      h: rnd(8, 14),
      c: COLORS[Math.floor(rnd(0, COLORS.length))],
      f: rnd(0, 6.28),
      vf: rnd(0.04, 0.14),
      life: amb ? Infinity : rnd(90, 150),
      amb,
    });

    const burst = (x: number, y: number) => {
      for (let k = 0; k < 70; k++) {
        const p = piece(x, y, false);
        const a = rnd(0, 6.28);
        const sp = rnd(2, 9);
        p.vx = Math.cos(a) * sp;
        p.vy = Math.sin(a) * sp - 4;
        parts.push(p);
      }
    };

    const resizeStars = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = world.clientWidth;
      H = world.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: 140 }, () => ({
        x: rnd(-1, 1),
        y: rnd(-1, 1),
        z: rnd(0.1, 1),
      }));
      const amb = Array.from({ length: 45 }, () => {
        const p = piece(rnd(0, W), rnd(0, H), true);
        p.vy = rnd(0.6, 1.5);
        p.vx = rnd(-0.3, 0.3);
        return p;
      });
      parts = parts.filter((p) => !p.amb).concat(amb);
    };
    const onResize = () => {
      layout();
      resizeStars();
    };
    layout();
    resizeStars();
    burst(W / 2, H * 0.5);
    window.addEventListener("resize", onResize);

    let ang = 0,
      vel = 0.25,
      drag = false,
      lx = 0,
      sx = 0,
      sy = 0,
      moved = 0;
    const down = (e: PointerEvent) => {
      drag = true;
      lx = sx = e.clientX;
      sy = e.clientY;
      moved = 0;
    };
    const cancel = () => {
      drag = false;
    };
    const up = (e: PointerEvent) => {
      if (drag && moved < 6) {
        const rect = world.getBoundingClientRect();
        burst(e.clientX - rect.left, e.clientY - rect.top);
      }
      drag = false;
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      moved = Math.max(
        moved,
        Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy),
      );
      vel = (e.clientX - lx) * 0.3;
      ang += vel;
      lx = e.clientX;
    };
    world.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    world.addEventListener("pointermove", move);
    window.addEventListener("pointercancel", cancel);

    let raf = 0;
    const loop = () => {
      if (!drag) {
        ang += vel;
        vel += (0.25 - vel) * 0.02;
      }
      ring.style.transform = `rotateX(-8deg) rotateY(${ang}deg)`;

      // cards at the back get dimmer, cards in front glow
      Array.from(ring.children).forEach((c, i) => {
        const a = (((i * 360) / count + ang) * Math.PI) / 180;
        const f = (Math.cos(a) + 1) / 2;
        (c as HTMLElement).style.setProperty("--shade", String(0.55 * (1 - f)));
      });

      g.clearRect(0, 0, W, H);
      g.fillStyle = "#fff";
      for (const p of stars) {
        p.z -= 0.0025;
        if (p.z <= 0.03) p.z = 1;
        const px = W / 2 + (p.x / p.z) * W * 0.22;
        const py = H / 2 + (p.y / p.z) * H * 0.22;
        const sz = (1 - p.z) * 2.6;
        if (px < 0 || px > W || py < 0 || py > H) continue;
        g.globalAlpha = 1 - p.z * 0.6;
        g.fillRect(px, py, sz, sz);
      }

      for (let k = parts.length - 1; k >= 0; k--) {
        const p = parts[k];
        if (p.amb) {
          p.x += p.vx + Math.sin(p.y * 0.02) * 0.4;
          p.y += p.vy;
          if (p.y > H + 20) {
            p.y = -20;
            p.x = rnd(0, W);
          }
        } else {
          p.vy += 0.18;
          p.vx *= 0.985;
          p.x += p.vx;
          p.y += p.vy;
          p.life--;
          if (p.life <= 0) {
            parts.splice(k, 1);
            continue;
          }
        }
        p.r += p.vr;
        p.f += p.vf;
        g.globalAlpha = p.amb ? 0.75 : Math.min(1, p.life / 40);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.r);
        g.fillStyle = p.c;
        g.fillRect(
          -p.w / 2,
          (-p.h / 2) * Math.cos(p.f),
          p.w,
          p.h * Math.cos(p.f),
        );
        g.restore();
      }
      g.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      world.removeEventListener("pointerdown", down);
      world.removeEventListener("pointermove", move);
    };
  }, [count]);

  return (
    <section ref={worldRef} className="nw-world">
      <style>{css}</style>
      <div className="nw-glow" />
      <canvas ref={canvasRef} className="nw-stars" />
      <div className="nw-balloons">
        {BALLOONS.map((b, i) => (
          <span
            key={i}
            className="nw-b"
            style={
              {
                "--l": b.l,
                "--s": `${b.s}px`,
                "--c": b.c,
                "--d": `${b.d}s`,
                "--dl": `-${b.dl}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="nw-title">
        <span className="nw-hb">{title}</span>
        <span className="nw-name">{name}</span>
      </div>

      <div ref={ringRef} className="nw-ring">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="nw-card">
            <div className="nw-face nw-front">
              <span className="nw-tape" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                draggable={false}
                src={cards.length ? cards[i % cards.length] : placeholder(i)}
              />
              <div className="nw-cap">
                {captions.length ? captions[i % captions.length] : ""}
              </div>
              <div className="nw-shade" />
            </div>
            <div className="nw-face nw-back">
              ❤️
              <div className="nw-shade" />
            </div>
          </div>
        ))}
      </div>

      <div className="nw-hint">Drag to spin · Tap for confetti 🎉</div>
    </section>
  );
}
