"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";

type Props = {
  /** Image URLs (e.g. "/ref/photo1.jpg"). Fewer than 9 are repeated across tiles. */
  photos: string[];
  /** Time between photo changes per tile, in ms (default 3800). */
  interval?: number;
  /** Click a tile to open the photo full size (default true). */
  lightbox?: boolean;
  className?: string;
};

const AREA = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];

/* ---------- one tile = one mini carousel ---------- */
function Tile({
  photos,
  index,
  interval,
  running,
  onOpen,
}: {
  photos: string[];
  index: number;
  interval: number;
  running: boolean;
  onOpen?: (src: string) => void;
}) {
  const [step, setStep] = useState(0);
  const hover = useRef(false);
  const live = useRef(running);
  live.current = running;

  const n = photos.length;

  useEffect(() => {
    if (n < 2) return;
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
  }, [index, interval, n]);

  const at = (s: number) => (((index + s) % n) + n) % n;
  const cur = at(step);
  const kb = index % 2 ? "pcg-kbb" : "pcg-kba";

  return (
    <div
      className={`pcg-tile ${kb}`}
      style={{ gridArea: AREA[index], animationDelay: `${index * 110}ms` }}
      tabIndex={onOpen ? 0 : -1}
      onMouseEnter={() => (hover.current = true)}
      onMouseLeave={() => (hover.current = false)}
      onClick={() => onOpen?.(photos[cur])}
      onKeyDown={(e) => e.key === "Enter" && onOpen?.(photos[cur])}
    >
      {step > 0 && (
        <div className="pcg-layer">
          <img src={photos[at(step - 1)]} alt="" draggable={false} />
        </div>
      )}
      {/* key={step} remounts the layer, which replays the wipe animation */}
      <div
        key={step}
        className={`pcg-layer ${step > 0 ? "pcg-w" + ((index + step) % 4) : ""}`}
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
        {String(cur + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
      </span>
    </div>
  );
}

export default function PhotoCarouselGrid({
  photos,
  interval = 3800,
  lightbox = true,
  className = "",
}: Props) {
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [lb, setLb] = useState<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);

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

  // Esc closes the lightbox.
  useEffect(() => {
    if (!lb) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLb(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lb]);

  if (photos.length === 0) return null;

  return (
    <section
      ref={rootRef}
      aria-label="Photo grid"
      className={`pcg-root ${className}`}
    >
      <style>{CSS}</style>
      <div className="pcg-grid">
        {AREA.map((_, i) => (
          <Tile
            key={i}
            photos={photos}
            index={i}
            interval={interval}
            running={visible && tabVisible}
            onOpen={lightbox ? setLb : undefined}
          />
        ))}
      </div>

      {lb && (
        <div
          className="pcg-lb"
          onClick={() => setLb(null)}
          role="dialog"
          aria-label="Photo preview"
        >
          <img src={lb} alt="Selected photo" />
        </div>
      )}
    </section>
  );
}

/* All styles use the .pcg- prefix so they never clash with the project's CSS. */
const CSS = `
.pcg-root{position:relative;overflow:hidden;background:#111;height:100dvh;min-height:480px}
.pcg-root *{box-sizing:border-box}
.pcg-grid{position:absolute;inset:0;display:grid;gap:3px;grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(5,1fr);
  grid-template-areas:'a a' 'b c' 'd e' 'f g' 'h i'}
@media(min-width:640px){.pcg-grid{grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);
  grid-template-areas:'a a b c' 'a a d d' 'e f d d' 'g g h i'}}
@media(min-width:1024px){
  .pcg-root{height:min(100svh,780px);min-height:480px}
  .pcg-grid{position:absolute;inset:0;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(4,1fr);grid-auto-rows:auto;
    grid-template-areas:'a a b b c c' 'a a d d c c' 'e f d d g g' 'e h h i g g'}}

.pcg-tile{position:relative;min-height:0;overflow:hidden;opacity:0;cursor:pointer;background:#222;outline:none;
  animation:pcg-pop .9s cubic-bezier(.2,.8,.2,1) forwards}
.pcg-tile:focus-visible{box-shadow:inset 0 0 0 2px #fff}
.pcg-layer{position:absolute;inset:0}
.pcg-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%;user-select:none;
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

.pcg-lb{position:fixed;inset:0;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;
  padding:16px;z-index:50;cursor:zoom-out}
.pcg-lb img{max-width:min(92vw,900px);max-height:84vh;border-radius:12px}
@media(prefers-reduced-motion:reduce){.pcg-tile,.pcg-layer,.pcg-kba img,.pcg-kbb img{animation:none!important;opacity:1}}
`;
