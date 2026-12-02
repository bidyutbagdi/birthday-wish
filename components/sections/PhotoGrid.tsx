"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  /** Image URLs (e.g. "/ref/photo1.jpg"). Fewer than 9 are repeated across tiles. */
  photos: string[];
  /** Time between photo changes per tile, in ms (default 3800). */
  interval?: number;
  /** Tap a tile to open the photo full size (default true). */
  lightbox?: boolean;
  /** Mobile heading (default "Happy Birthday"). */
  title?: string;
  /** Birthday person's name, shown next to the title on mobile (e.g. "Sweety"). */
  name?: string;
  className?: string;
};

const AREA = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];
const pad = (n: number) => String(n).padStart(2, "0");
const vib = (ms: number | number[]) => {
  try {
    navigator.vibrate?.(ms);
  } catch {}
};

/** true on phones (<640px). Starts false so server and client HTML match. */
function useMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width:639px)");
    const f = () => setM(q.matches);
    f();
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  return m;
}

/* ---------- one tile = one mini carousel (tile 0 = "story" hero on mobile) ---------- */
function Tile({
  photos,
  index,
  interval,
  running,
  story,
  onOpen,
}: {
  photos: string[];
  index: number;
  interval: number;
  running: boolean;
  story: boolean;
  onOpen?: (src: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const [shown, setShown] = useState(false);
  const rootEl = useRef<HTMLDivElement>(null);
  const hover = useRef(false);
  const live = useRef(running);
  live.current = running;
  const holdT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const holdFired = useRef(false);

  const n = photos.length;
  const m = Math.min(n, 7); // story bar segments

  // Reveal each tile when it scrolls into view.
  useEffect(() => {
    const el = rootEl.current;
    if (!el || typeof IntersectionObserver === "undefined")
      return setShown(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Timer-driven carousel. The story hero is driven by its progress bar instead.
  useEffect(() => {
    if (n < 2 || story) return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      // Every tile has its own rhythm so the grid never changes all at once.
      t = setTimeout(
        () => {
          if (live.current && !hover.current) setStep((s) => s + 1);
          loop();
        },
        interval + (index % 3) * 450,
      );
    };
    t = setTimeout(loop, 900 + index * 500);
    return () => clearTimeout(t);
  }, [index, interval, n, story]);

  // Spread start photos: with 20 photos, tiles begin at 0, 2, 4, 6...
  const spread = Math.max(1, Math.floor(n / 9));
  const at = (s: number) => (((index * spread + s) % n) + n) % n;
  const cur = at(step);
  const kb = index % 2 ? "pcg-kbb" : "pcg-kba";
  const activeBar = ((step % m) + m) % m;

  const storyHandlers = story
    ? {
        onPointerDown: () => {
          holdFired.current = false;
          holdT.current = setTimeout(() => {
            holdFired.current = true;
            setHeld(true);
            vib(8);
          }, 180);
        },
        onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
          clearTimeout(holdT.current);
          if (holdFired.current) return setHeld(false);
          const r = e.currentTarget.getBoundingClientRect();
          const back = e.clientX - r.left < r.width * 0.3;
          setStep((s) => s + (back ? -1 : 1));
          vib(6);
        },
        onPointerCancel: () => {
          clearTimeout(holdT.current);
          setHeld(false);
        },
        onPointerLeave: () => {
          clearTimeout(holdT.current);
          setHeld(false);
        },
      }
    : {
        onMouseEnter: () => (hover.current = true),
        onMouseLeave: () => (hover.current = false),
        onClick: () => onOpen?.(photos[cur]),
        onKeyDown: (e: React.KeyboardEvent) =>
          e.key === "Enter" && onOpen?.(photos[cur]),
      };

  return (
    <div
      ref={rootEl}
      className={`pcg-tile ${kb} ${shown ? "pcg-in" : ""} ${story ? "pcg-story" : ""} ${held || !running ? "pcg-held" : ""}`}
      style={{ gridArea: AREA[index], animationDelay: `${index * 110}ms` }}
      tabIndex={onOpen && !story ? 0 : -1}
      {...storyHandlers}
    >
      {step !== 0 && (
        <div className="pcg-layer">
          <img src={photos[at(step - 1)]} alt="" draggable={false} />
        </div>
      )}
      {/* key={step} remounts the layer, which replays the wipe animation */}
      <div
        key={step}
        className={`pcg-layer ${step !== 0 ? "pcg-w" + ((((index + step) % 4) + 4) % 4) : ""}`}
      >
        <img
          src={photos[cur]}
          alt=""
          draggable={false}
          loading={step === 0 ? "eager" : "lazy"}
        />
      </div>
      <span className="pcg-vig" />
      <span className="pcg-shine" />
      <span className="pcg-cap">
        {pad(cur + 1)} / {pad(n)}
      </span>

      {story && (
        <>
          <div className="pcg-bars" aria-hidden>
            {Array.from({ length: m }).map((_, j) => (
              <span
                key={j}
                className={`pcg-bar ${j < activeBar ? "done" : ""} ${j === activeBar ? "act" : ""}`}
              >
                {j === activeBar ? (
                  <i
                    key={step}
                    style={{ animationDuration: `${interval}ms` }}
                    onAnimationEnd={() => n > 1 && setStep((s) => s + 1)}
                  />
                ) : (
                  <i />
                )}
              </span>
            ))}
          </div>
          <span key={cur} className="pcg-num" aria-hidden>
            {pad(cur + 1)}
          </span>
          <span className="pcg-hint">tap · hold to pause</span>
          {onOpen && (
            <button
              type="button"
              className="pcg-exp"
              aria-label="Open photo full size"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onOpen(photos[cur]);
              }}
            >
              ⤢
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ---------- lightbox: swipe left/right for next/prev, drag down to dismiss ---------- */
function Lightbox({
  photos,
  start,
  onClose,
}: {
  photos: string[];
  start: number;
  onClose: () => void;
}) {
  const [i, setI] = useState(start);
  const [d, setD] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState(false);
  const p0 = useRef<{ x: number; y: number } | null>(null);
  const n = photos.length;
  const go = (k: number) => {
    setI((v) => (v + k + n) % n);
    vib(6);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const end = () => {
    if (!p0.current) return;
    const { x, y } = d;
    p0.current = null;
    setDrag(false);
    setD({ x: 0, y: 0 });
    if (Math.abs(x) < 6 && Math.abs(y) < 6) return onClose(); // plain tap
    if (Math.abs(y) > 110 && Math.abs(y) > Math.abs(x)) return onClose();
    if (Math.abs(x) > 70) go(x < 0 ? 1 : -1);
  };

  return (
    <div
      className="pcg-lb"
      role="dialog"
      aria-label="Photo preview"
      style={{
        background: `rgba(0,0,0,${0.92 - Math.min(Math.abs(d.y) / 500, 0.5)})`,
      }}
      onPointerDown={(e) => {
        p0.current = { x: e.clientX, y: e.clientY };
        setDrag(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (p0.current)
          setD({ x: e.clientX - p0.current.x, y: e.clientY - p0.current.y });
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <img
        key={i}
        src={photos[i]}
        alt="Selected photo"
        draggable={false}
        className="pcg-lbimg"
        style={{
          transform: `translate(${d.x}px,${d.y}px) rotate(${d.x / 40}deg) scale(${1 - Math.min(Math.abs(d.y) / 1200, 0.25)})`,
          transition: drag ? "none" : "transform .35s cubic-bezier(.2,.8,.2,1)",
        }}
      />
      <div className="pcg-dots">
        {n <= 12 ? (
          Array.from({ length: n }).map((_, j) => (
            <b key={j} className={j === i ? "on" : ""} />
          ))
        ) : (
          <em>
            {pad(i + 1)} / {pad(n)}
          </em>
        )}
      </div>
      <span className="pcg-lbhint">swipe ← → · drag ↓ to close</span>
    </div>
  );
}

const FLAGS = ["#ff5d8f", "#f5b942", "#7dd3fc", "#c4b5fd", "#6ee7b7"];
const CONFETTI = [
  "#ff5d8f",
  "#f5b942",
  "#7dd3fc",
  "#c4b5fd",
  "#6ee7b7",
  "#ffffff",
];
const BALLOONS = [
  { c: "#ff5d8f", l: 3, d: 13, w: 0 },
  { c: "#f5b942", l: 20, d: 17, w: -6 },
  { c: "#7dd3fc", l: 38, d: 12, w: -3 },
  { c: "#c4b5fd", l: 60, d: 16, w: -9 },
  { c: "#6ee7b7", l: 78, d: 14, w: -4 },
  { c: "#ff8fb1", l: 92, d: 18, w: -11 },
];

type Part = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  l: number;
  w: number;
  c: string;
};

export default function PhotoCarouselGrid({
  photos: rawPhotos,
  interval = 3800,
  lightbox = true,
  title = "Happy Birthday",
  name,
  className = "",
}: Props) {
  // Remove duplicate URLs so the same photo never shows in two tiles.
  const photos = useMemo(() => Array.from(new Set(rawPhotos)), [rawPhotos]);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [lb, setLb] = useState<string | null>(null);
  const [popped, setPopped] = useState<number[]>([]);
  const rootRef = useRef<HTMLElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<
    (x: number, y: number, n: number, sp?: number) => void
  >(() => {});
  const mobile = useMobile();

  // Pause when the grid is off screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pause when the browser tab is hidden.
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Confetti engine (mobile only, no extra package). Also fires a welcome burst.
  useEffect(() => {
    if (!mobile || !fxRef.current) return;
    const canvas = fxRef.current;
    const ctx = canvas.getContext("2d")!;
    let parts: Part[] = [];
    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter((p) => p.l > 0);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.vx *= 0.985;
        p.l -= 0.011;
        ctx.globalAlpha = Math.max(p.l, 0);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.w, p.w * 0.6);
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0;
    };
    const burst = (x: number, y: number, n: number, sp = 9) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = Math.random() * sp + 2;
        parts.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 3,
          l: 1,
          w: 4 + Math.random() * 5,
          c: CONFETTI[i % CONFETTI.length],
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    burstRef.current = burst;
    const t = setTimeout(() => {
      burst(window.innerWidth * 0.25, window.innerHeight * 0.3, 90, 10);
      burst(window.innerWidth * 0.75, window.innerHeight * 0.3, 90, 10);
    }, 900);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [mobile]);

  if (photos.length === 0) return null;

  return (
    <section
      ref={rootRef}
      aria-label="Birthday photo grid"
      className={`pcg-root ${className}`}
    >
      <style>{CSS}</style>

      {mobile && (
        <>
          <canvas ref={fxRef} className="pcg-fx" />
          <div className="pcg-bunting" aria-hidden>
            {Array.from({ length: 14 }).map((_, i) => (
              <i
                key={i}
                style={{
                  background: FLAGS[i % FLAGS.length],
                  animationDelay: `${-i * 0.25}s`,
                }}
              />
            ))}
          </div>
          <div className="pcg-bd">
            <h2 className="pcg-head">{title}</h2>
            {name && <p className="pcg-name">{name} 🎂</p>}
          </div>
          {BALLOONS.map((b, i) => (
            <button
              key={i}
              type="button"
              aria-label="Pop balloon"
              className={`pcg-bl ${popped.includes(i) ? "pop" : ""}`}
              style={{
                left: `${b.l}%`,
                background: b.c,
                animationDuration: `${b.d}s`,
                animationDelay: `${b.w}s`,
              }}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                burstRef.current(
                  r.left + r.width / 2,
                  r.top + r.height / 2,
                  50,
                  7,
                );
                vib(10);
                setPopped((p) => [...p, i]);
                setTimeout(
                  () => setPopped((p) => p.filter((x) => x !== i)),
                  4000,
                );
              }}
            />
          ))}
        </>
      )}

      <div className="pcg-grid">
        {AREA.map((_, i) => (
          <Tile
            key={i}
            photos={photos}
            index={i}
            interval={interval}
            running={visible && tabVisible}
            story={mobile && i === 0}
            onOpen={lightbox ? setLb : undefined}
          />
        ))}
      </div>

      {lb && (
        <Lightbox
          photos={photos}
          start={Math.max(0, photos.indexOf(lb))}
          onClose={() => setLb(null)}
        />
      )}
    </section>
  );
}

/* All styles use the .pcg- prefix so they never clash with the project's CSS. */
const CSS = `
.pcg-root{position:relative;overflow:hidden;background:#111;height:100dvh;min-height:480px}
.pcg-root *{box-sizing:border-box}
.pcg-head,.pcg-bars,.pcg-num,.pcg-hint,.pcg-exp{display:none}
.pcg-grid{position:absolute;inset:0;display:grid;gap:3px;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(5,1fr);
  grid-template-areas:'a a' 'b c' 'd e' 'f g' 'h i'}
@media(min-width:640px){.pcg-grid{grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);
  grid-template-areas:'a a b c' 'a a d d' 'e f d d' 'g g h i'}}
@media(min-width:1024px){
  .pcg-root{height:min(100svh,780px);min-height:480px}
  .pcg-grid{position:absolute;inset:0;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(4,1fr);grid-auto-rows:auto;
    grid-template-areas:'a a b b c c' 'a a d d c c' 'e f d d g g' 'e h h i g g'}}

.pcg-tile{position:relative;min-height:0;overflow:hidden;opacity:0;cursor:pointer;background:#222;outline:none;touch-action:manipulation;
  -webkit-tap-highlight-color:transparent}
.pcg-tile.pcg-in{animation:pcg-pop .9s cubic-bezier(.2,.8,.2,1) forwards}
.pcg-tile:focus-visible{box-shadow:inset 0 0 0 2px #fff}
.pcg-layer{position:absolute;inset:0}
.pcg-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%;user-select:none;-webkit-user-drag:none;
  filter:saturate(.92);transition:filter .6s}
.pcg-tile:hover img{filter:saturate(1.3) brightness(1.05)}
.pcg-vig{position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.55),transparent 45%);opacity:.5;transition:opacity .4s}
.pcg-tile:hover .pcg-vig{opacity:1}
.pcg-cap{position:absolute;right:10px;bottom:8px;font:11px ui-monospace,Menlo,monospace;color:#fff;letter-spacing:.08em;
  pointer-events:none;transform:translateY(6px);opacity:0;transition:.4s;font-variant-numeric:tabular-nums}
.pcg-tile:hover .pcg-cap,.pcg-tile:focus-visible .pcg-cap{transform:none;opacity:1}
.pcg-shine{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.pcg-shine::before{content:'';position:absolute;top:0;bottom:0;width:40%;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.25),transparent);transform:translateX(-120%) skewX(-20deg)}
.pcg-tile:hover .pcg-shine::before{animation:pcg-shine 1s ease-out}

@keyframes pcg-pop{0%{opacity:0;transform:scale(.88) translateY(22px);filter:blur(6px)}100%{opacity:1;transform:none;filter:none}}
@keyframes pcg-wl{from{clip-path:inset(0 100% 0 0);transform:scale(1.15)}to{clip-path:inset(0);transform:scale(1)}}
@keyframes pcg-wr{from{clip-path:inset(0 0 0 100%);transform:scale(1.15)}to{clip-path:inset(0);transform:scale(1)}}
@keyframes pcg-wt{from{clip-path:inset(0 0 100% 0);transform:scale(1.15)}to{clip-path:inset(0);transform:scale(1)}}
@keyframes pcg-wb{from{clip-path:inset(100% 0 0 0);transform:scale(1.15)}to{clip-path:inset(0);transform:scale(1)}}
.pcg-w0{animation:pcg-wl 1.2s cubic-bezier(.7,0,.2,1) both}
.pcg-w1{animation:pcg-wr 1.2s cubic-bezier(.7,0,.2,1) both}
.pcg-w2{animation:pcg-wt 1.2s cubic-bezier(.7,0,.2,1) both}
.pcg-w3{animation:pcg-wb 1.2s cubic-bezier(.7,0,.2,1) both}
@keyframes pcg-kba{from{transform:scale(1)}to{transform:scale(1.1) translate(-2%,-1.5%)}}
@keyframes pcg-kbb{from{transform:scale(1.1) translate(2%,1.5%)}to{transform:scale(1)}}
.pcg-kba img{animation:pcg-kba 9s ease-in-out infinite alternate}
.pcg-kbb img{animation:pcg-kbb 9s ease-in-out infinite alternate}
@keyframes pcg-shine{to{transform:translateX(220%) skewX(-20deg)}}

/* ============ MOBILE (phones): poora ek hi screen me, birthday theme ============ */
@media(max-width:639px){
  .pcg-root{height:100dvh;min-height:0;display:flex;flex-direction:column;padding:max(8px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:#0d0b14}
  .pcg-root::before{content:'';position:absolute;inset:-20%;pointer-events:none;z-index:0;
    background:radial-gradient(38% 28% at 18% 12%,rgba(255,93,143,.38),transparent),radial-gradient(40% 30% at 86% 55%,rgba(125,211,252,.26),transparent),radial-gradient(35% 28% at 30% 92%,rgba(196,181,253,.28),transparent);
    animation:pcg-aur 14s ease-in-out infinite alternate}
  @keyframes pcg-aur{to{transform:translate3d(4%,-3%,0) scale(1.12)}}
  .pcg-fx{position:fixed;inset:0;pointer-events:none;z-index:70}
  .pcg-bunting,.pcg-bd,.pcg-grid,.pcg-wish{position:relative;z-index:1}

  /* bunting + heading */
  .pcg-bunting{flex:none;display:flex;height:20px;margin:0 -12px 2px;padding:0 4px}
  .pcg-bunting::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:rgba(255,255,255,.4)}
  .pcg-bunting i{flex:1;margin:0 2px;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;animation:pcg-sway 2.6s ease-in-out infinite alternate}
  @keyframes pcg-sway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
  .pcg-bd{flex:none;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:0 10px;margin:4px 0 8px}
  .pcg-head{display:block;margin:0;font:800 clamp(22px,7.4vw,30px)/1.1 Georgia,'Times New Roman',serif;
    background:linear-gradient(100deg,#ffe29a,#fff,#f5b942,#fff,#ffe29a);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pcg-ttl 3.5s linear infinite}
  @keyframes pcg-ttl{to{background-position:-250% 0}}
  .pcg-name{margin:0;font:italic 700 clamp(22px,7.4vw,30px)/1.1 Georgia,serif;color:#f5b942;animation:pcg-bn 2.4s ease-in-out infinite}
  @keyframes pcg-bn{50%{transform:translateY(-4px) rotate(-2deg)}}

  /* 6x6 mosaic that fills whatever height is left: hero (a) + 8 tiles */
  .pcg-grid{position:relative;inset:auto;flex:1;min-height:0;gap:8px;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(5,minmax(0,1fr)) minmax(0,2.1fr);
    grid-template-areas:'a a a a b b' 'a a a a b b' 'a a a a c c' 'd d e e f f' 'd d g g f f' 'h h h i i i'}
  .pcg-grid .pcg-tile{border-radius:16px;box-shadow:0 0 0 2px rgba(255,214,120,.85),0 8px 18px rgba(0,0,0,.45)}
  .pcg-grid .pcg-tile:nth-child(1){border-radius:24px;box-shadow:0 0 0 2.5px #ffd678,0 0 36px rgba(255,93,143,.5)}
  .pcg-grid .pcg-tile.pcg-in:not(:nth-child(1)){animation:pcg-pop .9s cubic-bezier(.2,.8,.2,1) forwards,pcg-bob 6s ease-in-out infinite alternate}
  .pcg-grid .pcg-tile:nth-child(even){--bs:3px}
  .pcg-grid .pcg-tile:nth-child(odd){--bs:-3px}
  @keyframes pcg-bob{from{translate:0 calc(var(--bs) * -1)}to{translate:0 var(--bs)}}
  .pcg-tile:active:not(.pcg-story){scale:.96;transition:scale .15s}
  .pcg-tile{transition:scale .35s cubic-bezier(.2,.8,.2,1)}
  .pcg-cap{font-size:9px;right:6px;bottom:5px}

  /* hero = Instagram-style story */
  .pcg-bars{display:flex;gap:4px;position:absolute;top:10px;left:12px;right:12px;z-index:5}
  .pcg-bar{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.32);overflow:hidden}
  .pcg-bar i{display:block;height:100%;width:0;background:#fff;border-radius:3px}
  .pcg-bar.done i{width:100%}
  .pcg-bar.act i{animation:pcg-fill linear forwards}
  .pcg-held .pcg-bar.act i{animation-play-state:paused}
  @keyframes pcg-fill{to{width:100%}}
  .pcg-story .pcg-vig{opacity:1;background:linear-gradient(to top,rgba(0,0,0,.65),transparent 42%),linear-gradient(to bottom,rgba(0,0,0,.4),transparent 18%)}
  .pcg-story .pcg-cap{display:none}
  .pcg-num{display:block;position:absolute;left:14px;bottom:8px;z-index:4;pointer-events:none;font:800 64px/1 Georgia,serif;color:transparent;
    -webkit-text-stroke:1.5px rgba(255,255,255,.9);animation:pcg-numin .7s cubic-bezier(.2,.8,.2,1) both}
  @keyframes pcg-numin{from{opacity:0;transform:translateY(26px) scale(.9)}to{opacity:1;transform:none}}
  .pcg-hint{display:block;position:absolute;left:0;right:0;top:22px;text-align:center;z-index:4;pointer-events:none;font:600 10px system-ui,sans-serif;
    letter-spacing:.14em;text-transform:uppercase;color:#fff;opacity:0;animation:pcg-hint 4.5s 1.2s ease both}
  @keyframes pcg-hint{0%,100%{opacity:0}15%,70%{opacity:.85}}
  .pcg-held .pcg-hint{animation:none;opacity:0}
  .pcg-exp{display:grid;place-items:center;position:absolute;right:10px;bottom:10px;z-index:6;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.4);
    background:rgba(255,255,255,.16);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:18px;line-height:1}

  /* tappable balloons that float up the screen */
  .pcg-bl{position:absolute;bottom:-60px;z-index:5;width:30px;height:38px;padding:0;border:0;border-radius:50% 50% 48% 48%;cursor:pointer;
    box-shadow:inset -5px -6px 0 rgba(0,0,0,.14),inset 5px 5px 0 rgba(255,255,255,.32);animation:pcg-up linear infinite}
  .pcg-bl::after{content:'';position:absolute;left:50%;top:100%;width:1px;height:34px;background:rgba(255,255,255,.45)}
  .pcg-bl.pop{display:none}
  @keyframes pcg-up{0%{transform:translate(0,0)}50%{transform:translate(14px,-62dvh)}100%{transform:translate(-8px,-125dvh)}}

}
@media(hover:none){
  .pcg-cap{opacity:.9;transform:none}
  .pcg-tile:hover img{filter:saturate(.92)}
  .pcg-tile:hover .pcg-vig{opacity:.5}
}

/* ---------- lightbox ---------- */
.pcg-lb{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;z-index:50;touch-action:none;user-select:none;
  animation:pcg-fade .25s ease both}
@keyframes pcg-fade{from{opacity:0}}
.pcg-lbimg{max-width:min(92vw,900px);max-height:78vh;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.6);animation:pcg-lbin .4s cubic-bezier(.2,.8,.2,1) both;-webkit-user-drag:none}
@keyframes pcg-lbin{from{opacity:0;scale:.92}}
.pcg-dots{position:absolute;left:0;right:0;bottom:calc(46px + env(safe-area-inset-bottom));display:flex;gap:7px;justify-content:center;pointer-events:none}
.pcg-dots b{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.35);transition:.3s}
.pcg-dots b.on{width:20px;border-radius:4px;background:#fff}
.pcg-dots em{font:12px ui-monospace,Menlo,monospace;color:#fff;font-style:normal;letter-spacing:.1em}
.pcg-lbhint{position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom));text-align:center;font:11px system-ui,sans-serif;letter-spacing:.12em;
  text-transform:uppercase;color:rgba(255,255,255,.55);pointer-events:none;animation:pcg-hint 5s 1s ease both}
@media(prefers-reduced-motion:reduce){.pcg-tile,.pcg-layer,.pcg-kba img,.pcg-kbb img,.pcg-root::before,.pcg-head,.pcg-num,.pcg-bl,.pcg-bunting i,.pcg-wish,.pcg-name{animation:none!important;opacity:1}}
`;
