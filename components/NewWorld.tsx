"use client";

import { useEffect, useRef } from "react";

type NewWorldProps = {
  title?: string;
  /** Image paths from /public, e.g. '/ref/photo1.jpg'. Cards repeat if fewer than `count`. */
  cards?: string[];
  count?: number;
};

// Replace these with your own images from /public/ref/
const DEFAULT_CARDS: string[] = [
  // '/ref/photo1.jpg',
  // '/ref/photo2.jpg',
  "/ref/g2.jpeg",
  "/ref/girl.jpg",
  "/ref/girl1.jpg",
  "/ref/girl2.jpg",
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;1,400&family=Poppins:wght@500&display=swap');
.nw-world{position:relative;height:100vh;height:100dvh;overflow:hidden;perspective:1100px;color:#fff;touch-action:none;cursor:grab;background:radial-gradient(ellipse at center,#1a1245,#05060a 72%);font-family:'Poppins',system-ui,sans-serif}
.nw-world:active{cursor:grabbing}
.nw-stars{position:absolute;inset:0;width:100%;height:100%}
.nw-title{position:absolute;top:8%;left:0;right:0;text-align:center;font:italic 400 clamp(22px,5vw,36px) 'Cormorant Garamond',Georgia,serif;color:#fffc;z-index:2;padding:0 16px}
.nw-hint{position:absolute;bottom:6%;left:0;right:0;text-align:center;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#fff7}
.nw-ring{position:absolute;left:50%;top:52%;width:0;height:0;transform-style:preserve-3d}
.nw-card{--w:clamp(110px,24vw,170px);position:absolute;width:var(--w);height:calc(var(--w)*1.4);left:calc(var(--w)/-2);top:calc(var(--w)*-.7);border-radius:10px;overflow:hidden;box-shadow:0 0 30px #8b6bff66;border:2px solid #fff3}
.nw-card img{width:100%;height:100%;object-fit:cover;pointer-events:none;display:block}
`;

function placeholder(i: number) {
  const h = [18, 340, 200, 150, 35, 280, 10, 190][i % 8];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,78%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},45%,42%)"/></linearGradient></defs><rect width="400" height="560" fill="url(#g)"/><circle cx="200" cy="220" r="66" fill="hsl(${h},30%,22%)" opacity=".75"/><path d="M50 560c0-120 60-180 150-180s150 60 150 180z" fill="hsl(${h},30%,22%)" opacity=".75"/></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

export default function NewWorld({
  title = "A whole new world of you",
  cards = DEFAULT_CARDS,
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

    const layout = () => {
      const r = Math.min(world.clientWidth * 0.36, 300);
      Array.from(ring.children).forEach((c, i) => {
        (c as HTMLElement).style.transform =
          `rotateY(${(i * 360) / count}deg) translateZ(${r}px)`;
      });
    };

    let W = 0,
      H = 0,
      stars: { x: number; y: number; z: number }[] = [];
    const resizeStars = () => {
      W = cv.width = world.clientWidth;
      H = cv.height = world.clientHeight;
      stars = Array.from({ length: 140 }, () => ({
        x: rnd(-1, 1),
        y: rnd(-1, 1),
        z: rnd(0.1, 1),
      }));
    };
    const onResize = () => {
      layout();
      resizeStars();
    };
    layout();
    resizeStars();
    window.addEventListener("resize", onResize);

    let ang = 0,
      vel = 0.25,
      drag = false,
      lx = 0;
    const down = (e: PointerEvent) => {
      drag = true;
      lx = e.clientX;
    };
    const up = () => (drag = false);
    const move = (e: PointerEvent) => {
      if (!drag) return;
      vel = (e.clientX - lx) * 0.3;
      ang += vel;
      lx = e.clientX;
    };
    world.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    world.addEventListener("pointermove", move);

    let raf = 0;
    const loop = () => {
      if (!drag) {
        ang += vel;
        vel += (0.25 - vel) * 0.02;
      }
      ring.style.transform = `rotateX(-8deg) rotateY(${ang}deg)`;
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
      g.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", up);
      world.removeEventListener("pointerdown", down);
      world.removeEventListener("pointermove", move);
    };
  }, [count]);

  return (
    <section ref={worldRef} className="nw-world">
      <style>{css}</style>
      <canvas ref={canvasRef} className="nw-stars" />
      <div className="nw-title">{title}</div>
      <div ref={ringRef} className="nw-ring">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="nw-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              src={cards.length ? cards[i % cards.length] : placeholder(i)}
            />
          </div>
        ))}
      </div>
      <div className="nw-hint">Drag to spin</div>
    </section>
  );
}
