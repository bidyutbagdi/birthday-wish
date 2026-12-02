"use client";

/**
 * ShowtimeCountdown — Birthday Premiere edition
 * Lock screen with velvet curtain, rising balloons, ticket-stub countdown.
 * At zero: curtain opens, confetti cannons fire, then the lock screen fades
 * to reveal your content (children) or redirects (redirectTo).
 *
 * Install: npm install gsap
 * Perf: import with next/dynamic(() => import('./ShowtimeCountdown'), { ssr: false })
 * Optional: /api/time returning { now: <ms> } stops people cheating with their
 * device clock. If the route is missing, the device clock is used.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import gsap from "gsap";

export interface ShowtimeCountdownProps {
  /** Moment the countdown ends. Default: Dec 4 2026, 00:00 IST. */
  targetDate?: Date;
  tickerText?: string;
  marqueeTitle?: string;
  /** Big gradient script name under the title. */
  marqueeSub?: string;
  doorsText?: string;
  /** Optional song that plays only on the lock screen. */
  songSrc?: string;
  songVolume?: number;
  /** Navigate here at zero instead of revealing `children`. */
  redirectTo?: string;
  /** Your page. Mounted only after the curtain has opened. */
  children?: ReactNode;
  /** Small "Preview" button to test the reveal early. Set false in production. */
  showPreviewButton?: boolean;
}

const DEFAULT_TARGET = new Date(
  Date.UTC(2026, 11, 4, 0, 0, 0) - (5 * 60 + 30) * 60 * 1000,
);

const BALLOONS = [
  { l: "6%", s: 44, c: "#ff6f9c", d: 16, dl: 0 },
  { l: "19%", s: 36, c: "#f6c177", d: 20, dl: 4 },
  { l: "34%", s: 50, c: "#c79bff", d: 18, dl: 9 },
  { l: "55%", s: 38, c: "#9ad0ff", d: 22, dl: 2 },
  { l: "70%", s: 46, c: "#7ee0b0", d: 17, dl: 7 },
  { l: "84%", s: 40, c: "#ff8fab", d: 21, dl: 11 },
];

type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  w: number;
  h: number;
  c: string;
  l: number;
};
function confettiBurst(cv: HTMLCanvasElement) {
  const g = cv.getContext("2d")!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = (cv.width = window.innerWidth * dpr),
    H = (cv.height = window.innerHeight * dpr);
  const cols = [
    "#ff6f9c",
    "#f6c177",
    "#9ad0ff",
    "#c79bff",
    "#fff1e6",
    "#7ee0b0",
  ];
  const ps: P[] = [];
  for (let i = 0; i < 170; i++) {
    const side = i % 2 ? 1 : -1; // two cannons, bottom corners
    const a = -Math.PI / 2 - side * 0.35 + (Math.random() - 0.5) * 0.9;
    const sp = (9 + Math.random() * 11) * dpr;
    ps.push({
      x: W / 2 + side * W * 0.42,
      y: H,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.3,
      w: (5 + Math.random() * 6) * dpr,
      h: (8 + Math.random() * 8) * dpr,
      c: cols[i % cols.length],
      l: 150 + Math.random() * 90,
    });
  }
  const t = () => {
    g.clearRect(0, 0, W, H);
    let alive = 0;
    for (const p of ps) {
      if (p.l <= 0) continue;
      alive++;
      p.l--;
      p.vy += 0.26 * dpr;
      p.vx *= 0.99;
      p.vy *= 0.992;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      g.globalAlpha = Math.min(1, p.l / 40);
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.fillStyle = p.c;
      g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.restore();
    }
    if (alive) requestAnimationFrame(t);
    else g.clearRect(0, 0, W, H);
  };
  t();
}

async function serverOffset(): Promise<number> {
  try {
    const res = await fetch("/api/time", { cache: "no-store" });
    const { now } = await res.json();
    return typeof now === "number" ? now - Date.now() : 0;
  } catch {
    return 0;
  }
}

function Odo({ value }: { value: string }) {
  return (
    <span className="od">
      {value.split("").map((ch, i) => (
        <span className="od-col" key={i}>
          <span
            className="od-strip"
            style={{ "--d": Number(ch) } as CSSProperties}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span className="od-digit" key={n}>
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function ShowtimeCountdown({
  targetDate = DEFAULT_TARGET,
  tickerText = "ADMIT ONE ♥ HAPPY BIRTHDAY ♥ DEC 4 ♥",
  marqueeTitle = "HAPPY BIRTHDAY",
  marqueeSub = "Priyo Goluu",
  doorsText = "doors open at midnight, IST",
  songSrc,
  songVolume = 0.6,
  redirectTo,
  children,
  showPreviewButton = true,
}: ShowtimeCountdownProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [rem, setRem] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const rootRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const curtainLRef = useRef<HTMLDivElement>(null);
  const curtainRRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const confRef = useRef<HTMLCanvasElement>(null);
  const unlockedRef = useRef(false);
  const reduceRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const targetMs = targetDate.getTime();

  useEffect(() => {
    reduceRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setIsClient(true);
  }, []);

  // lock page scroll while the lock screen is up
  useEffect(() => {
    if (revealed) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [revealed]);

  // lock-screen song
  useEffect(() => {
    if (revealed || !songSrc || !isClient) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = songVolume;
    const tryPlay = () => audio.play().catch(() => {});
    tryPlay();
    window.addEventListener("pointerdown", tryPlay, { once: true });
    return () => {
      window.removeEventListener("pointerdown", tryPlay);
      audio.pause();
      audio.currentTime = 0;
    };
  }, [revealed, songSrc, songVolume, isClient]);

  const triggerUnlock = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const finish = () => {
      if (redirectTo) {
        router.push(redirectTo);
        return;
      }
      setMounted(true); // content paints behind the still-opaque overlay
      requestAnimationFrame(() => {
        if (reduceRef.current) {
          setRevealed(true);
          return;
        }
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.6,
          delay: 0.9, // let the confetti enjoy the stage first
          ease: "power2.out",
          onComplete: () => setRevealed(true),
        });
      });
    };

    const L = curtainLRef.current;
    const R = curtainRRef.current;
    if (reduceRef.current || !L || !R) {
      finish();
      return;
    }
    if (audioRef.current && !audioRef.current.paused) {
      gsap.to(audioRef.current, {
        volume: 0,
        duration: 1.1,
        ease: "power1.in",
      });
    }
    gsap
      .timeline({ onComplete: finish })
      .to(lockRef.current, {
        opacity: 0,
        y: -10,
        duration: 0.35,
        ease: "power2.inOut",
      })
      .addLabel("open", "+=0.05")
      .to(
        L,
        { xPercent: -100, duration: 1.0, ease: "power3.inOut", force3D: true },
        "open",
      )
      .to(
        R,
        { xPercent: 100, duration: 1.0, ease: "power3.inOut", force3D: true },
        "open",
      )
      .to(
        chromeRef.current,
        { opacity: 0, duration: 0.6, ease: "power2.out" },
        "open",
      )
      .call(
        () => confRef.current && confettiBurst(confRef.current),
        [],
        "open+=0.3",
      );
  }, [redirectTo, router]);

  // countdown: sync once with the server clock, then tick locally
  useEffect(() => {
    if (revealed) return;
    let dead = false;
    serverOffset().then((off) => {
      if (dead) return;
      const tick = () => {
        const total = Math.max(
          0,
          Math.floor((targetMs - (Date.now() + off)) / 1000),
        );
        setRem({
          days: Math.min(Math.floor(total / 86400), 99),
          hours: Math.floor((total % 86400) / 3600),
          minutes: Math.floor((total % 3600) / 60),
          seconds: total % 60,
        });
        if (total <= 0) triggerUnlock();
      };
      tick();
      intervalRef.current = setInterval(tick, 1000);
    });
    return () => {
      dead = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [revealed, targetMs, triggerUnlock]);

  const overlay = (
    <div className="showtime-root" ref={rootRef}>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Caveat:wght@700&family=JetBrains+Mono:wght@700&display=swap"
      />
      {songSrc && <audio ref={audioRef} src={songSrc} loop preload="auto" />}

      <div ref={chromeRef}>
        <div className="balloons" aria-hidden="true">
          {BALLOONS.map((b, i) => (
            <span
              key={i}
              className="b"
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
        <div className="rail left" />
        <div className="rail right" />
        <div className="vignette" />
        <div className="spotlight" />
      </div>

      {showPreviewButton && (
        <button type="button" className="preview-btn" onClick={triggerUnlock}>
          Preview
        </button>
      )}

      <div className="lock">
        <div className="curtain-l" ref={curtainLRef} />
        <div className="curtain-r" ref={curtainRRef} />

        <div className="lock-content" ref={lockRef}>
          <div className="ticker">
            <div className="ticker-track">
              {[0, 1, 2, 3].map((n) => (
                <span key={n}>{tickerText}</span>
              ))}
            </div>
          </div>

          <h1 className="title">
            <i aria-hidden="true">♥</i>
            {marqueeTitle}
            <i aria-hidden="true">♥</i>
          </h1>
          <p className="name">{marqueeSub}</p>

          <div className="hero-days">
            <Odo value={pad(rem.days)} />
            <div className="caption">DAYS TO CURTAIN</div>
          </div>

          <div className="rest-row">
            <div className="tile">
              <Odo value={pad(rem.hours)} />
              <em>HRS</em>
            </div>
            <div className="tile">
              <Odo value={pad(rem.minutes)} />
              <em>MIN</em>
            </div>
            <div className="tile">
              <Odo value={pad(rem.seconds)} />
              <em>SEC</em>
            </div>
          </div>

          <div className="perf" aria-hidden="true" />
          <p className="foot">{doorsText}</p>
        </div>
      </div>

      <style>{`.showtime-root{--bg:#14070f;--bg2:#2a0f26;--cream:#fff1e6;--rose:#ff6f9c;--gold:#f6c177;--glow:rgba(255,111,156,.5);--wine:#6b1d3a;--wine2:#8f2a4f;--muted:#c9a3b5;--film:#2a1220;--rail:22px;--display:'Bebas Neue',sans-serif;--marq:'Anton','Bebas Neue',sans-serif;--script:'Caveat',cursive;--mono:'JetBrains Mono',monospace;position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:999;background:radial-gradient(120% 90% at 50% 38%,var(--bg2) 0%,var(--bg) 72%);color:var(--cream);font-family:var(--mono);-webkit-font-smoothing:antialiased;overflow:hidden;isolation:isolate}
.showtime-root *{box-sizing:border-box}
.showtime-root .rail{position:absolute;top:0;bottom:0;width:var(--rail);z-index:3;background-color:var(--film);background-image:radial-gradient(circle,var(--bg) 4.5px,transparent 5px);background-size:100% 28px;background-position:center}
.showtime-root .rail.left{left:0}.showtime-root .rail.right{right:0}
.showtime-root .balloons{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.showtime-root .b{position:absolute;bottom:-150px;left:var(--l);width:var(--s);height:calc(var(--s)*1.25);border-radius:50% 50% 48% 48%;background:radial-gradient(circle at 30% 28%,#fff8,transparent 36%),var(--c);box-shadow:inset -6px -8px 14px #0003;opacity:.8;animation:st-rise var(--d) linear var(--dl) infinite}
.showtime-root .b::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:70px;background:#ffffff44}
@keyframes st-rise{0%{transform:translate(0,0) rotate(-4deg)}50%{transform:translate(16px,-65vh) rotate(4deg)}100%{transform:translate(-10px,-135vh) rotate(-4deg)}}
.showtime-root .vignette{position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(120% 85% at 50% 42%,transparent 45%,rgba(0,0,0,.55) 100%)}
.showtime-root .spotlight{position:absolute;top:-20%;left:-30%;width:60%;height:140%;z-index:4;pointer-events:none;background:linear-gradient(100deg,transparent,rgba(255,111,156,.07) 50%,transparent);animation:st-sweep 9s ease-in-out infinite;mix-blend-mode:screen}
@keyframes st-sweep{0%,100%{transform:translateX(0)}50%{transform:translateX(220%)}}
.showtime-root .preview-btn{position:absolute;top:max(14px,env(safe-area-inset-top));right:calc(var(--rail) + 10px);z-index:1000;font-family:var(--display);font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);background:rgba(20,7,15,.6);border:1px solid rgba(246,193,119,.45);border-radius:999px;padding:6px 14px;cursor:pointer}
.showtime-root .lock{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:calc(12px + env(safe-area-inset-top,0px)) calc(var(--rail) + 10px) calc(12px + env(safe-area-inset-bottom,0px))}
.showtime-root .curtain-l,.showtime-root .curtain-r{position:absolute;top:0;bottom:0;width:52%;z-index:2;will-change:transform;transform:translateZ(0);backface-visibility:hidden;background-image:radial-gradient(140% 55% at 50% -8%,rgba(255,255,255,.12),transparent 60%),linear-gradient(180deg,rgba(0,0,0,.25),transparent 12%,transparent 88%,rgba(0,0,0,.3)),repeating-linear-gradient(90deg,var(--wine) 0,var(--wine) 26px,var(--wine2) 34px,var(--wine2) 60px,var(--wine) 68px);box-shadow:0 0 60px rgba(0,0,0,.6) inset}
.showtime-root .curtain-l{left:0}.showtime-root .curtain-r{right:0}
.showtime-root .lock-content{position:relative;z-index:10;width:100%;max-width:560px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:14px 12px;border-radius:14px;background:radial-gradient(90% 80% at 50% 45%,rgba(20,7,15,.78),rgba(20,7,15,.45) 70%,transparent)}
.showtime-root .ticker{width:100%;overflow:hidden;border-top:1px solid var(--glow);border-bottom:1px solid var(--glow);padding:6px 0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.showtime-root .ticker-track{display:flex;white-space:nowrap;width:max-content;animation:st-scroll 18s linear infinite}
.showtime-root .ticker-track span{font-family:var(--display);font-size:clamp(12px,3.4vw,15px);letter-spacing:.22em;color:var(--rose);padding-right:2.4em}
@keyframes st-scroll{to{transform:translateX(-50%)}}
.showtime-root .title{font-family:var(--marq);font-weight:400;font-size:clamp(2rem,min(11vw,9vh),4.4rem);line-height:.95;margin:clamp(12px,3vh,26px) 0 0;color:var(--cream);text-shadow:0 2px 0 rgba(0,0,0,.4),0 0 22px var(--glow);display:inline-flex;align-items:center;gap:.35em;animation:st-in 1.1s cubic-bezier(.16,1,.3,1) both}
.showtime-root .title i{font-style:normal;font-size:.4em;color:var(--rose);animation:st-twinkle 2.4s ease-in-out infinite}
@keyframes st-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
@keyframes st-twinkle{0%,100%{opacity:.35;transform:scale(.85)}50%{opacity:1;transform:scale(1.15)}}
.showtime-root .name{font-family:var(--script);font-weight:700;font-size:clamp(2.6rem,min(16vw,11vh),5rem);line-height:1;margin:2px 0 0;background:linear-gradient(90deg,var(--gold),var(--rose),#c79bff,var(--gold));background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:st-shine 6s linear infinite;filter:drop-shadow(0 0 12px var(--glow))}
@keyframes st-shine{to{background-position:220% 0}}
.showtime-root .hero-days{position:relative;margin-top:clamp(10px,2.6vh,22px)}
.showtime-root .hero-days::before{content:'';position:absolute;inset:-14% -10%;z-index:-1;background:radial-gradient(50% 60% at 50% 45%,rgba(255,111,156,.22),transparent 75%)}
.showtime-root .hero-days .od{--fs:clamp(2.6rem,min(17vw,12vh),5.4rem)}
.showtime-root .caption,.showtime-root .tile em{font-family:var(--display);font-style:normal;letter-spacing:.28em;color:var(--muted);font-size:12px}
.showtime-root .rest-row{display:flex;gap:10px;margin-top:clamp(10px,2.4vh,22px);justify-content:center}
.showtime-root .tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 12px 8px;border-radius:10px;border:1px dashed rgba(255,241,230,.28);background:linear-gradient(180deg,rgba(42,15,38,.9),rgba(20,7,15,.9))}
.showtime-root .tile::before,.showtime-root .tile::after{content:'';position:absolute;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:var(--bg);border:1px dashed rgba(255,241,230,.28)}
.showtime-root .tile::before{left:-6px}.showtime-root .tile::after{right:-6px}
.showtime-root .tile .od{--fs:clamp(1.3rem,min(7.5vw,5vh),2rem)}
.showtime-root .od{display:inline-flex;gap:3px;font-size:var(--fs)}
.showtime-root .od-col{display:inline-block;width:.78em;height:1.25em;overflow:hidden;border-radius:.14em;background:linear-gradient(180deg,#1d0c19,#0d0409);box-shadow:inset 0 0 0 1px rgba(246,193,119,.2),inset 0 2px 4px rgba(0,0,0,.6)}
.showtime-root .od-strip{display:flex;flex-direction:column;transform:translateY(calc(var(--d,0)*-1.25em));transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.showtime-root .od-digit{height:1.25em;display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-weight:700;font-variant-numeric:tabular-nums;color:var(--gold);text-shadow:0 0 10px var(--glow)}
.showtime-root .perf{width:min(220px,60%);height:1px;margin-top:clamp(10px,2.4vh,20px);background-image:radial-gradient(circle,rgba(246,193,119,.6) 1.1px,transparent 1.2px);background-size:9px 1px;background-repeat:repeat-x}
.showtime-root .foot{margin:8px 0 0;font-size:10.5px;letter-spacing:.16em;color:var(--gold);text-transform:uppercase}
@media(max-width:560px){.showtime-root{--rail:12px}}
@media(max-height:520px){.showtime-root .ticker{display:none}}
@media(prefers-reduced-motion:reduce){.showtime-root .ticker-track,.showtime-root .spotlight,.showtime-root .title,.showtime-root .title i,.showtime-root .name,.showtime-root .b{animation:none!important}}`}</style>
    </div>
  );

  return (
    <>
      {mounted && !redirectTo && children}
      {!revealed && isClient && createPortal(overlay, document.body)}
      {isClient &&
        createPortal(
          <canvas
            ref={confRef}
            style={{
              position: "fixed",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              zIndex: 1000,
            }}
          />,
          document.body,
        )}
    </>
  );
}
