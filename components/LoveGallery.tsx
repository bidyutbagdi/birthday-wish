"use client";

import { useEffect, useRef, useState } from "react";
import { Caveat } from "next/font/google";

const handwriting = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const NAME = "Goluu.."; // yahan naam badal lena
const BG = "/ref/bg.png"; // background photo ka path

const images = [
  "/ref/K.jpeg",
  "/ref/L.jpeg",
  "/ref/M.jpeg",
  "/ref/N.jpeg",
  "/ref/O.jpeg",
  "/ref/P.jpeg",
  "/ref/Q.jpeg",
  "/ref/R.jpeg",
  "/ref/S.jpeg",
  "/ref/A.jpeg",
  "/ref/B.jpeg",
  "/ref/C.jpeg",
  "/ref/D.jpeg",
  "/ref/E.jpeg",
  "/ref/F.jpeg",
  "/ref/G.jpeg",
  "/ref/H.jpeg",
  "/ref/I.jpeg",
  "/ref/J.jpeg",
];

// har photo ke neeche ka caption (19 chahiye, kam hue to ghoom ke repeat honge)
const captions = [
  "Forever 🫶",
  "Cutie 🥹",
  "Baddie 😎",
  "Pretty ✨",
  "My Love 🤍",
  "Sunshine ☀️",
  "Beautiful 🌸",
  "Dream Girl 💫",
  "Queen 👑",
  "My Favorite 💖",
  "One of a Kind 💝",
  "Smile Queen 😊",
  "Pure Magic 🪄",
  "My Happy Place 🏡",
  "Princess 👸",
  "Heart Stealer 💘",
  "Gorgeous 🌷",
  "My Everything 💞",
  "Always Us 🫂",
];

// x, y: 0 se 1 (0 = left/top, 1 = right/bottom), r = rotation
// poori screen me bikhre hue, upar title ke liye thodi jagah chhodi hai
const layout = [
  { x: 0.02, y: 0.22, r: -8 },
  { x: 0.98, y: 0.2, r: 6 },
  { x: 0.05, y: 0.48, r: 7 },
  { x: 0.97, y: 0.46, r: -7 },
  { x: 0.5, y: 0.32, r: -4 },
  { x: 0.03, y: 0.74, r: -10 },
  { x: 0.96, y: 0.72, r: 9 },
  { x: 0.3, y: 0.94, r: 5 },
  { x: 0.72, y: 0.96, r: -6 },
  { x: 0.22, y: 0.6, r: 4 },
  { x: 0.78, y: 0.58, r: -5 },
  // 8 naye
  { x: 0.15, y: 0.36, r: -6 },
  { x: 0.85, y: 0.34, r: 8 },
  { x: 0.38, y: 0.52, r: 6 },
  { x: 0.62, y: 0.5, r: -8 },
  { x: 0.12, y: 0.88, r: -5 },
  { x: 0.88, y: 0.86, r: 7 },
  { x: 0.5, y: 0.7, r: -3 },
  { x: 0.42, y: 0.82, r: 4 },
];

// photos kitni bhi hon, layout khatam hone par ghoom ke wapas shuru, crash nahi hoga
const pos = (i: number) => layout[i % layout.length];

const tapeColors = [
  "#f9a8d4cc",
  "#fde68acc",
  "#a5f3fccc",
  "#c4b5fdcc",
  "#bbf7d0cc",
];
const bunting = [
  "#f472b6",
  "#facc15",
  "#38bdf8",
  "#a78bfa",
  "#fb923c",
  "#34d399",
];
const heartEmojis = ["💖", "✨", "🎉", "💕", "🌸", "🎈"];

// physics settings
const FRICTION = 0.992; // 1 ke paas = der tak phisalta hai
const BOUNCE = 0.82; // 1 = poora bounce, 0 = chipak jaye
const MAX_SPEED = 45;

type Piece = {
  id: number;
  left: number;
  delay: number;
  dur: number;
  size: number;
  color: string;
};
type Burst = { id: number; x: number; y: number; e: string; dx: number };
type Body = {
  el: HTMLDivElement | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  w: number;
  h: number;
  drag: boolean;
};

export default function LoveGallery() {
  const stageRef = useRef<HTMLDivElement>(null);
  const bodies = useRef<Body[]>(
    images.map((_, i) => ({
      el: null,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: pos(i).r,
      vr: 0,
      w: 0,
      h: 0,
      drag: false,
    })),
  );
  const size = useRef({ W: 0, H: 0 });
  const zTop = useRef(20);

  const [confetti, setConfetti] = useState<Piece[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    setConfetti(
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        dur: 6 + Math.random() * 6,
        size: 6 + Math.random() * 8,
        color: bunting[i % bunting.length],
      })),
    );
  }, []);

  // measure + initial placement + physics loop
  useEffect(() => {
    const stage = stageRef.current!;
    const list = bodies.current;

    const measure = () => {
      size.current = { W: stage.clientWidth, H: stage.clientHeight };
      list.forEach((b) => {
        if (!b.el) return;
        b.w = b.el.offsetWidth;
        b.h = b.el.offsetHeight;
      });
    };

    const clampAll = () => {
      const { W, H } = size.current;
      list.forEach((b) => {
        b.x = Math.min(Math.max(b.x, 0), Math.max(W - b.w, 0));
        b.y = Math.min(Math.max(b.y, 0), Math.max(H - b.h, 0));
      });
    };

    measure();
    list.forEach((b, i) => {
      const { W, H } = size.current;
      b.x = (W - b.w) * pos(i).x;
      b.y = (H - b.h) * pos(i).y;
      if (b.el) b.el.style.visibility = "visible";
    });

    const ro = new ResizeObserver(() => {
      measure();
      clampAll();
    });
    ro.observe(stage);
    list.forEach((b) => b.el && ro.observe(b.el));

    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      const { W, H } = size.current;

      list.forEach((b) => {
        if (!b.el) return;
        if (!b.drag) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.r += b.vr * dt;

          const f = Math.pow(FRICTION, dt);
          b.vx *= f;
          b.vy *= f;
          b.vr *= Math.pow(0.97, dt);

          const maxX = W - b.w;
          const maxY = H - b.h;

          // deewar se takrao: velocity ulti + thoda spin
          if (b.x < 0) {
            b.x = 0;
            b.vx = Math.abs(b.vx) * BOUNCE;
            b.vr += b.vy / 20;
          } else if (b.x > maxX) {
            b.x = maxX;
            b.vx = -Math.abs(b.vx) * BOUNCE;
            b.vr -= b.vy / 20;
          }
          if (b.y < 0) {
            b.y = 0;
            b.vy = Math.abs(b.vy) * BOUNCE;
            b.vr -= b.vx / 20;
          } else if (b.y > maxY) {
            b.y = maxY;
            b.vy = -Math.abs(b.vy) * BOUNCE;
            b.vr += b.vx / 20;
          }

          if (Math.abs(b.vx) < 0.03) b.vx = 0;
          if (Math.abs(b.vy) < 0.03) b.vy = 0;
          if (Math.abs(b.vr) < 0.02) b.vr = 0;
        }
        b.el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.r}deg)${b.drag ? " scale(1.08)" : ""}`;
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  // drag handlers
  const hist = useRef<{ t: number; x: number; y: number }[]>([]);
  const grab = useRef({ ox: 0, oy: 0 });

  const onDown = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const b = bodies.current[i];
    b.drag = true;
    b.vx = b.vy = b.vr = 0;
    grab.current = { ox: e.clientX - b.x, oy: e.clientY - b.y };
    hist.current = [];
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.zIndex = String(++zTop.current);
    e.currentTarget.style.cursor = "grabbing";
  };

  const onMove = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const b = bodies.current[i];
    if (!b.drag) return;
    const { W, H } = size.current;
    b.x = Math.min(Math.max(e.clientX - grab.current.ox, 0), W - b.w);
    b.y = Math.min(Math.max(e.clientY - grab.current.oy, 0), H - b.h);
    hist.current.push({ t: performance.now(), x: e.clientX, y: e.clientY });
    if (hist.current.length > 6) hist.current.shift();
  };

  const onUp = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    const b = bodies.current[i];
    if (!b.drag) return;
    b.drag = false;
    e.currentTarget.style.cursor = "grab";

    const h = hist.current;
    if (h.length > 1 && performance.now() - h[h.length - 1].t < 90) {
      const a = h[0];
      const z = h[h.length - 1];
      const dt = Math.max(z.t - a.t, 16) / 16.67;
      const clamp = (v: number) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, v));
      b.vx = clamp((z.x - a.x) / dt);
      b.vy = clamp((z.y - a.y) / dt);
      b.vr = Math.max(-14, Math.min(14, b.vx / 5));
    }
  };

  const shuffle = () => {
    bodies.current.forEach((b) => {
      const ang = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 22;
      b.vx = Math.cos(ang) * sp;
      b.vy = Math.sin(ang) * sp;
      b.vr = (Math.random() - 0.5) * 16;
    });
  };

  const tap = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    const items: Burst[] = Array.from({ length: 6 }, (_, i) => ({
      id: id + i,
      x: x + (Math.random() - 0.5) * 70,
      y: y + (Math.random() - 0.5) * 40,
      dx: (Math.random() - 0.5) * 60,
      e: heartEmojis[Math.floor(Math.random() * heartEmojis.length)],
    }));
    setBursts((b) => [...b, ...items]);
    setTimeout(
      () =>
        setBursts((b) => b.filter((i) => !items.some((n) => n.id === i.id))),
      1300,
    );
  };

  return (
    <div
      ref={stageRef}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) tap(e.clientX, e.clientY);
      }}
      style={{
        backgroundImage: `url(${BG})`,
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundColor: "#c9b79c",
      }}
      className="
        relative h-dvh w-full overflow-hidden
        [--cw:8.5rem]
        sm:[--cw:15rem]

        before:absolute before:inset-0 before:pointer-events-none
        before:bg-[linear-gradient(to_bottom,rgba(0,0,0,0.28),rgba(0,0,0,0.04)_40%,rgba(0,0,0,0.30))]

        after:absolute after:inset-0 after:pointer-events-none
        after:bg-[radial-gradient(circle,transparent_45%,rgba(0,0,0,0.18))]
      "
    >
      <style>{`
        @keyframes fall { 0%{transform:translateY(-10vh) rotate(0deg);opacity:0} 10%{opacity:.9} 100%{transform:translateY(110vh) rotate(720deg);opacity:.9} }
        @keyframes floatUp { 0%{transform:translateY(0) translateX(0)} 50%{transform:translateY(-55vh) translateX(14px)} 100%{transform:translateY(-120vh) translateX(-10px)} }
        @keyframes shine { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes swing { 0%,100%{transform:rotate(-4deg)} 50%{transform:rotate(4deg)} }
        @keyframes burst { 0%{opacity:1;transform:translate(0,0) scale(.4)} 100%{opacity:0;transform:translate(var(--dx),-120px) scale(1.6)} }
      `}</style>

      {/* confetti */}
      {confetti.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 pointer-events-none rounded-[2px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.5,
            background: p.color,
            animation: `fall ${p.dur}s linear ${p.delay}s infinite`,
          }}
        />
      ))}

      {/* balloons */}
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="absolute pointer-events-none text-5xl sm:text-6xl"
          style={{
            left: `${12 + i * 24}%`,
            bottom: "-12vh",
            filter: `hue-rotate(${i * 70}deg)`,
            animation: `floatUp ${16 + i * 3}s ease-in ${i * 3}s infinite`,
          }}
        >
          🎈
        </span>
      ))}

      {/* bunting (jhandiyan) */}
      <div className="absolute top-0 left-0 right-0 z-[5] pointer-events-none flex justify-between px-1">
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            style={{
              borderLeft: "14px solid transparent",
              borderRight: "14px solid transparent",
              borderTop: `26px solid ${bunting[i % bunting.length]}`,
              transformOrigin: "top center",
              animation: `swing ${2 + (i % 3) * 0.4}s ease-in-out ${i * 0.1}s infinite`,
              filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.25))",
            }}
          />
        ))}
      </div>

      {/* title: upar, taaki photo wali ka chehra dikhta rahe */}
      <div className="absolute inset-x-0 top-9 z-[6] flex flex-col items-center pointer-events-none select-none text-center px-4">
        <p
          className={`${handwriting.className} text-2xl sm:text-4xl text-white`}
          style={{ textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}
        >
          Happy Birthday, {NAME}
        </p>
        <h1
          className={`${handwriting.className} font-bold leading-none text-[22vw] sm:text-[11rem] bg-clip-text text-transparent`}
          style={{
            backgroundImage:
              "linear-gradient(90deg,#f9a8d4,#fdba74,#fde047,#7dd3fc,#c4b5fd,#f9a8d4)",
            backgroundSize: "300% 100%",
            animation: "shine 6s ease-in-out infinite",
            filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.55))",
          }}
        >
          26
        </h1>
      </div>

      {/* polaroids */}
      {images.map((img, index) => (
        <div
          key={img}
          ref={(el) => {
            bodies.current[index].el = el;
          }}
          onPointerDown={onDown(index)}
          onPointerMove={onMove(index)}
          onPointerUp={onUp(index)}
          onPointerCancel={onUp(index)}
          style={{ visibility: "hidden" }}
          className="
            absolute left-0 top-0 z-10 w-[var(--cw)]
            bg-white rounded-md shadow-2xl p-2 pb-1 sm:p-3 sm:pb-2
            cursor-grab touch-none select-none will-change-transform
          "
        >
          {/* washi tape */}
          <div
            className="absolute -top-4 left-1/2 h-5 w-16 sm:h-6 sm:w-20 -translate-x-1/2 rotate-[-3deg] pointer-events-none rounded-[2px]"
            style={{ background: tapeColors[index % tapeColors.length] }}
          />

          <div className="relative">
            <img
              src={img}
              alt={captions[index % captions.length]}
              draggable={false}
              className="aspect-[3/4] w-full rounded-sm object-cover object-top pointer-events-none select-none"
            />
            <div className="absolute -bottom-3 -right-3 text-3xl sm:text-4xl z-50 pointer-events-none drop-shadow-md">
              ❤️
            </div>
          </div>

          <p
            className={`mt-2 text-center text-neutral-700 text-lg sm:text-3xl font-semibold ${handwriting.className} pointer-events-none`}
          >
            {captions[index % captions.length]}
          </p>
        </div>
      ))}

      {/* tap bursts */}
      {bursts.map((b) => (
        <span
          key={b.id}
          className="fixed z-[60] pointer-events-none text-2xl"
          style={
            {
              left: b.x - 14,
              top: b.y - 14,
              "--dx": `${b.dx}px`,
              animation: "burst 1.2s ease-out forwards",
            } as React.CSSProperties
          }
        >
          {b.e}
        </span>
      ))}

      {/* shuffle button: sab cards ko fenk deta hai */}
      <button
        onClick={shuffle}
        className={`${handwriting.className} absolute top-9 right-3 z-[70] rounded-full bg-white/90 px-4 py-1.5 text-xl shadow-lg active:scale-95 text-rose-500`}
      >
        Shuffle 🎲
      </button>

      {/* wish note */}
      <div
        className={`${handwriting.className} absolute bottom-3 left-1/2 z-[5] -translate-x-1/2 rotate-[-2deg] rounded-md bg-yellow-200 px-4 py-2 text-lg sm:text-2xl text-neutral-700 shadow-lg pointer-events-none whitespace-nowrap`}
      >
        তোর সব স্বপ্ন পূরণ হোক, <br />
        মুখের হাসিটা কখনো হারিয়ে না যাক 🎂❤️
      </div>
    </div>
  );
}
