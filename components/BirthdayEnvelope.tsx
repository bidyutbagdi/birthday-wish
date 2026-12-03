"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

type Props = { name?: string };
type Phase = "closed" | "open" | "out" | "reading";
type Track = "video" | "video2" | "audio";

// ---- media files: put these inside  public/sounds/  ----
const VIDEO_SRC = "/sounds/kinna-sona.mp4";
const VIDEO2_SRC = "/sounds/favourite-2.mp4";
const AUDIO_SRC = "/sounds/saj-ke-jo-aaye-tu.mp3";

const COLORS = [
  "#e24a3f",
  "#f0c14b",
  "#2c67ad",
  "#9fb7a9",
  "#d6a0b4",
  "#e2833e",
];

// fixed pseudo-random, so server and client render the same output
const rand = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const ROWS: [number, number, number, string, "p" | "s"][] = [
  [14, 26, 36, "#d9674f", "p"],
  [40, 24, 44, "#7f9db3", "s"],
  [64, 28, 32, "#e4bb5c", "p"],
  [92, 26, 40, "#e58a74", "s"],
  [144, 26, 38, "#9fb7a9", "p"],
  [170, 24, 46, "#d6a0b4", "s"],
  [194, 28, 34, "#8fa6c4", "p"],
  [222, 26, 42, "#e4bb5c", "s"],
  [248, 24, 34, "#d9674f", "p"],
  [272, 30, 40, "#7f9db3", "s"],
];

const STARS = [
  [24, 18, 0.8],
  [60, 34, 0.6],
  [96, 14, 1],
  [140, 28, 0.7],
  [178, 12, 0.9],
  [214, 32, 0.6],
  [290, 20, 0.8],
  [40, 58, 0.5],
  [190, 52, 0.5],
  [300, 56, 0.6],
  [240, 14, 0.5],
];

const TORN_EDGE = (() => {
  const p: [number, number][] = [];
  let k = 0;
  const j = () => rand(++k) * 1.3;
  const s = 3.3;
  for (let x = 0; x <= 100; x += s) p.push([x, j()]);
  for (let y = 0; y <= 100; y += s) p.push([100 - j(), y]);
  for (let x = 100; x >= 0; x -= s) p.push([x, 100 - j()]);
  for (let y = 100; y >= 0; y -= s) p.push([j(), y]);
  return `polygon(${p.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`;
})();

function Town() {
  return (
    <>
      {ROWS.map(([x, w, h, c, t]) => {
        const top = 118 - h;
        const roof =
          t === "p"
            ? `${x - 2},${top} ${x + w / 2},${top - w * 0.45} ${x + w + 2},${top}`
            : `${x - 1},${top} ${x + w * 0.2},${top - 12} ${x + w * 0.8},${top - 12} ${x + w + 1},${top}`;
        return (
          <g key={x}>
            <rect x={x} y={top} width={w} height={h} fill={c} />
            <polygon points={roof} fill="#5b4a45" opacity={0.85} />
            {Array.from({ length: Math.floor(h / 16) }, (_, r) =>
              [x + w * 0.25 - 2, x + w * 0.65 - 2].map((cx) => (
                <rect
                  key={`${r}-${cx}`}
                  x={cx}
                  y={top + 6 + r * 14}
                  width={4}
                  height={6}
                  fill="#fbf1d8"
                  opacity={0.85}
                />
              )),
            )}
          </g>
        );
      })}
      <rect x={118} y={46} width={26} height={72} fill="#ece0c8" />
      <polygon points="115,46 131,22 147,46" fill="#e07a3a" />
      <circle cx={131} cy={60} r={7} fill="#fbf1d8" stroke="#8a6a4a" />
      <path d="M131 60V55M131 60l3 2" stroke="#5a4a3a" strokeWidth={1} />
      <rect x={125} y={84} width={4} height={7} fill="#c9b690" />
      <rect x={134} y={84} width={4} height={7} fill="#c9b690" />
    </>
  );
}

function CardArt() {
  const wave = (n: number) => "t20 0".repeat(n);
  return (
    <svg viewBox="0 0 320 176" aria-hidden="true">
      <defs>
        <linearGradient id="bd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8f0e1" />
          <stop offset="1" stopColor="#f2d6c6" />
        </linearGradient>
        <linearGradient id="bd-wat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d3dcdb" />
          <stop offset="1" stopColor="#b3c4cd" />
        </linearGradient>
        <filter id="bd-wc" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".05"
            numOctaves={2}
            seed={3}
            result="n"
          />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={2.5} />
        </filter>
        <clipPath id="bd-clip">
          <rect y={118} width={320} height={58} />
        </clipPath>
        <path
          id="bd-star"
          d="M0-4L1-1 4 0 1 1 0 4-1 1-4 0-1-1Z"
          fill="#d9a93a"
        />
      </defs>
      <rect width={320} height={176} fill="url(#bd-sky)" />
      <path d="M258 25a11 11 0 1 0 9 20a9 9 0 1 1-9-20z" fill="#e2b552" />
      <path
        d="M0 108Q60 84 120 100T240 96T320 104V120H0Z"
        fill="#e9cfd0"
        opacity={0.8}
      />
      {STARS.map(([x, y, s]) => (
        <use
          key={`${x}-${y}`}
          className="bd-twinkle"
          style={{ animationDelay: `${(x % 7) / 4}s` }}
          href="#bd-star"
          transform={`translate(${x},${y}) scale(${s})`}
        />
      ))}
      <rect y={118} width={320} height={58} fill="url(#bd-wat)" />
      <g id="bd-town" filter="url(#bd-wc)">
        <Town />
      </g>
      <use
        href="#bd-town"
        transform="translate(0,236) scale(1,-1)"
        opacity={0.2}
        clipPath="url(#bd-clip)"
      />
      <path
        d={`M0 132q10-3 20 0${wave(15)}`}
        stroke="#fff"
        strokeOpacity={0.55}
        fill="none"
      />
      <path
        d={`M-10 156q10-3 20 0${wave(17)}`}
        stroke="#fff"
        strokeOpacity={0.45}
        fill="none"
      />
      {[
        { t: "translate(66,141)", c: "#e2833e" },
        { t: "translate(206,152) scale(.85)", c: "#d96a4c" },
      ].map((b) => (
        <g key={b.t} transform={b.t}>
          <path d="M0 0h36l-6 9h-24z" fill="#8b4f2f" />
          <rect x={9} y={-9} width={15} height={9} fill={b.c} />
          <path d="M17 -9V-25" stroke="#5a3a28" />
        </g>
      ))}
      <path d="M8 118V88" stroke="#3d3a36" strokeWidth={1.5} />
      <circle cx={8} cy={86} r={3.4} fill="#f0c14b" />
    </svg>
  );
}

function Bunting() {
  const letters = "HAPPY BIRTHDAY".split("");
  return (
    <div className="bd-bunting" aria-label="Happy Birthday">
      {letters.map((l, i) => {
        const t = i / (letters.length - 1);
        return (
          <span
            key={i}
            aria-hidden="true"
            style={{
              marginTop: Math.sin(t * Math.PI) * 22,
              background: l === " " ? "transparent" : COLORS[i % COLORS.length],
              animationDelay: `${i * 0.12}s`,
            }}
          >
            {l}
          </span>
        );
      })}
    </div>
  );
}

function Balloons() {
  return (
    <div className="bd-layer" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          className="bd-balloon"
          style={
            {
              left: `${i % 2 ? 80 + rand(i) * 12 : 2 + rand(i) * 12}%`,
              "--c": COLORS[i % COLORS.length],
              animationDuration: `${11 + rand(i + 9) * 8}s`,
              animationDelay: `${-rand(i + 20) * 16}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Confetti() {
  return (
    <div className="bd-layer bd-top" aria-hidden="true">
      {Array.from({ length: 90 }, (_, i) => (
        <i
          key={i}
          className="bd-confetti"
          style={
            {
              left: `${rand(i) * 100}%`,
              background: COLORS[i % COLORS.length],
              animationDuration: `${2.4 + rand(i + 100) * 2.2}s`,
              animationDelay: `${rand(i + 200) * 1.2}s`,
              "--dx": `${(rand(i + 300) - 0.5) * 160}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Sparkles() {
  return (
    <div className="bd-layer" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <b
          key={i}
          className="bd-spark"
          style={{
            left: `${rand(i + 400) * 100}%`,
            top: `${rand(i + 500) * 100}%`,
            animationDelay: `${-rand(i + 600) * 3}s`,
            animationDuration: `${2 + rand(i + 700) * 2}s`,
          }}
        />
      ))}
    </div>
  );
}

function Fireworks() {
  const spots = [
    [20, 26],
    [80, 22],
    [50, 14],
    [16, 70],
    [84, 68],
  ];
  return (
    <div className="bd-layer" aria-hidden="true">
      {spots.map(([x, y], f) => (
        <div key={f} className="bd-fw" style={{ left: `${x}%`, top: `${y}%` }}>
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  "--a": `${i * 20}deg`,
                  "--c": COLORS[(f + (i % 2)) % COLORS.length],
                  animationDelay: `${f * 0.35}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ================= My Favourite Songs player ================= */

const fmt = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function SongPlayer({
  open,
  onOpen,
  onClose,
  onMediaPlay,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onMediaPlay: () => void;
}) {
  const [track, setTrack] = useState<Track>("video");
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const vRef = useRef<HTMLVideoElement>(null);
  const aRef = useRef<HTMLAudioElement>(null);

  const stopAll = () => {
    vRef.current?.pause();
    aRef.current?.pause();
    setPlaying(false);
  };

  const close = () => {
    stopAll();
    onClose();
  };

  const pick = (t: Track) => {
    if (t === track) return;
    stopAll();
    setTime(0);
    setTrack(t);
  };

  const toggleAudio = () => {
    const a = aRef.current;
    if (!a) return;
    if (a.paused) {
      a.play()
        .then(() => setPlaying(true))
        .catch(() => {});
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      <button
        className="sp-fab"
        onClick={onOpen}
        aria-label="Open my favourite songs"
      >
        <span className="sp-disc" />
        <span className="sp-fab-t">My fav songs</span>
      </button>

      {open && (
        <div className="sp-ov" role="dialog" aria-modal="true">
          <button className="sp-x" onClick={close} aria-label="Close">
            &times;
          </button>

          <div className="sp-head">
            <small>&#9835; for you &#9835;</small>
            <h2>My Favourite Songs</h2>
          </div>

          <div className="sp-tabs">
            <button
              className={track === "video" ? "on" : ""}
              onClick={() => pick("video")}
            >
              Kinna Sona
            </button>
            <button
              className={track === "video2" ? "on" : ""}
              onClick={() => pick("video2")}
            >
              Our Story
            </button>
            <button
              className={track === "audio" ? "on" : ""}
              onClick={() => pick("audio")}
            >
              Saj Ke Jo Aaye Tu
            </button>
          </div>

          {track !== "audio" ? (
            <div className="sp-video">
              <video
                key={track}
                ref={vRef}
                src={track === "video" ? VIDEO_SRC : VIDEO2_SRC}
                controls
                playsInline
                preload="metadata"
                onPlay={() => {
                  setPlaying(true);
                  onMediaPlay();
                }}
                onPause={() => setPlaying(false)}
              />
            </div>
          ) : (
            <div className="sp-audio">
              <div className={`sp-vinyl${playing ? " spin" : ""}`}>
                <div className="sp-label">&#9829;</div>
              </div>
              <div className="sp-title">Saj Ke Jo Aaye Tu</div>
              <div className="sp-sub">
                Akhiyon Ke Samne &middot; Darshan Raval
              </div>

              <input
                className="sp-bar"
                type="range"
                min={0}
                max={dur || 1}
                step={0.1}
                value={time}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (aRef.current) aRef.current.currentTime = v;
                  setTime(v);
                }}
                style={
                  {
                    "--p": `${dur ? (time / dur) * 100 : 0}%`,
                  } as CSSProperties
                }
              />
              <div className="sp-times">
                <span>{fmt(time)}</span>
                <span>{fmt(dur)}</span>
              </div>

              <button className="sp-play" onClick={toggleAudio}>
                {playing ? "❚❚" : "▶"}
              </button>

              <audio
                ref={aRef}
                src={AUDIO_SRC}
                preload="metadata"
                onPlay={onMediaPlay}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
                onEnded={() => setPlaying(false)}
              />
            </div>
          )}
        </div>
      )}
    </>
  );
}

/* ================= Main component ================= */

export default function BirthdayEnvelope(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ width: "100%", height: "100%", background: "#241a38" }}
    >
      {seen && <Envelope {...props} />}
    </div>
  );
}

function Envelope({ name = "Goluu" }: Props) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [more, setMore] = useState(false);
  const [blown, setBlown] = useState(false);
  const [burst, setBurst] = useState(0);
  const [songOpen, setSongOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const timers = useRef<number[]>([]);
  const pausedByUs = useRef<HTMLMediaElement[]>([]);
  const initial = name.charAt(0);

  // baaki sab audio/video band karo (apna player chhod ke)
  const silenceOthers = () => {
    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => {
      if (m.closest(".sp-ov") || m.paused) return; // apna player skip
      m.pause();
      if (!pausedByUs.current.includes(m)) pausedByUs.current.push(m);
    });
    // agar baaki music component custom Audio() se chalta hai
    window.dispatchEvent(new Event("stop-bg-music"));
  };

  // jo hum ne roke the, unhe wapas chalu karo
  const restoreOthers = () => {
    pausedByUs.current.forEach((m) => {
      if (m.isConnected) m.play().catch(() => {});
    });
    pausedByUs.current = [];
    window.dispatchEvent(new Event("resume-bg-music"));
  };

  // page pe aate hi sab band; page se nikalte hi (route change / unmount) resume
  useEffect(() => {
    silenceOthers();
    return restoreOthers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // scroll karke is section se bahar gaye to resume, wapas aaye to phir band
  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? silenceOthers() : restoreOthers()),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = () => {
    if (phase !== "closed") return;
    setPhase("open");
    timers.current = [
      window.setTimeout(() => setPhase("out"), 900),
      window.setTimeout(() => {
        setPhase("reading");
        setBurst((b) => b + 1);
      }, 2100),
    ];
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const card = cardRef.current;
      const tilt = tiltRef.current;
      if (!dragging.current || !card || !tilt) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `perspective(900px) rotateX(${-y * 28}deg) rotateY(${x * 28}deg)`;
    };
    const end = () => {
      const tilt = tiltRef.current;
      if (!dragging.current || !tilt) return;
      dragging.current = false;
      tilt.style.transition = "";
      tilt.style.transform = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      timers.current.forEach(window.clearTimeout);
    };
  }, []);

  const startDrag = (e: ReactPointerEvent) => {
    if (phase !== "reading" || (e.target as HTMLElement).closest("button"))
      return;
    dragging.current = true;
    if (tiltRef.current) tiltRef.current.style.transition = "none";
  };

  const stageClass = [
    "bd-stage",
    phase !== "closed" && "open",
    phase === "out" && "out",
    phase === "reading" && "reading",
  ]
    .filter(Boolean)
    .join(" ");

  const hint =
    phase === "closed"
      ? "Press the wax seal to open"
      : phase === "reading"
        ? blown
          ? `Yay! Happy Birthday ${name}!`
          : "Make a wish & tap the cake"
        : "";

  return (
    <div className="bd-page" ref={pageRef}>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500;1,700&family=Great+Vibes&family=Space+Mono:wght@400;700&display=swap"
      />
      <style>{CSS}</style>
      <style>{SP_CSS}</style>

      <Sparkles />
      <Balloons />
      {burst > 0 && <Fireworks key={`fw-${burst}`} />}
      <Bunting />
      {burst > 0 && <Confetti key={burst} />}

      <div className="bd-hint" aria-live="polite">
        {hint}
      </div>

      <div className={stageClass}>
        <div className="bd-glow" aria-hidden="true" />
        <div className="bd-env">
          <div className="bd-back" />
          <div className="bd-flap">
            <div className="bd-f front" />
            <div className="bd-f bk" />
          </div>
          <div className="bd-pocket">
            <svg viewBox="0 0 320 211" preserveAspectRatio="none">
              <defs>
                <linearGradient id="bd-side" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#f3e6cf" />
                  <stop offset=".5" stopColor="#dcc6a2" />
                  <stop offset="1" stopColor="#efdfc4" />
                </linearGradient>
                <linearGradient id="bd-bottom" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff6e6" />
                  <stop offset="1" stopColor="#ead7b7" />
                </linearGradient>
              </defs>
              <polygon
                points="0,0 160,118 320,0 320,211 0,211"
                fill="url(#bd-side)"
              />
              <polygon points="0,211 160,106 320,211" fill="url(#bd-bottom)" />
              <path
                d="M0 211L160 106L320 211"
                stroke="#c9a24d"
                strokeWidth={1.2}
                fill="none"
              />
              <path
                d="M0 0L160 118L320 0"
                stroke="#c9a24d"
                strokeOpacity={0.6}
                fill="none"
              />
            </svg>
          </div>
          <div className="bd-trim" aria-hidden="true" />
          <div className="bd-stamp" aria-hidden="true">
            <span>&#127874;</span>
            <small>WISHES</small>
          </div>
          <div className="bd-label">
            <div className="i">To my dearest</div>
            <div className="n">{name}</div>
            <div className="b">&mdash; BIRTHDAY &mdash;</div>
          </div>
          <button
            className="bd-seal"
            onClick={open}
            aria-label="Open the envelope"
          >
            {initial}
          </button>
          {phase !== "closed" && (
            <div className="bd-hearts" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <span
                  key={i}
                  style={
                    {
                      "--x": `${(rand(i + 800) - 0.5) * 260}px`,
                      "--y": `${-70 - rand(i + 900) * 180}px`,
                      color: COLORS[i % COLORS.length],
                      animationDelay: `${rand(i + 950) * 0.5}s`,
                    } as CSSProperties
                  }
                >
                  &#9829;
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bd-card" ref={cardRef} onPointerDown={startDrag}>
          <div className="bd-tilt" ref={tiltRef}>
            <div
              className={`bd-paper${more ? " more" : ""}`}
              style={{ clipPath: TORN_EDGE }}
            >
              <div className="bd-art">
                <CardArt />
                {phase === "reading" && (
                  <button
                    className="bd-play"
                    onClick={() => setSongOpen(true)}
                    aria-label="Play my favourite song for you"
                  >
                    <span className="bd-play-i">&#9654;</span>
                    <span>
                      Play my favourite
                      <br />
                      song for u
                    </span>
                  </button>
                )}
              </div>
              <div className="bd-txt">
                <div className="short">
                  <div className="bd-kick">&middot; Birthday post &middot;</div>
                  <div className="bd-dear">Dear {name},</div>
                  <p>
                    You make ordinary days feel lighter just by being around.
                    Thank you for every quiet smile and every laugh we have
                    shared.
                  </p>
                  <button className="bd-btn" onClick={() => setMore(true)}>
                    Read the rest
                  </button>
                </div>
                <div className="rest">
                  <p>
                    On your day, I wish you slow mornings, loud laughter and
                    everything your heart quietly asks for. Whatever this year
                    brings, I&rsquo;ll be right here, cheering for you.
                  </p>
                  <div className="bd-sig">
                    <span className="s">Happy Birthday, {name}</span>
                    <span className="f2">For {name}</span>
                  </div>
                  <button
                    className="bd-btn ghost"
                    onClick={() => setMore(false)}
                  >
                    &lsaquo; Back
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {phase === "reading" && (
        <button
          className={`bd-cake${blown ? " blown" : ""}`}
          aria-label={
            blown ? "Light the candles again" : "Blow out the candles"
          }
          onClick={() => {
            if (!blown) setBurst((b) => b + 1);
            setBlown(!blown);
          }}
        >
          <svg viewBox="0 0 120 100">
            {[40, 60, 80].map((x) => (
              <g key={x}>
                <rect x={x - 2} y={22} width={4} height={20} fill="#2c67ad" />
                <ellipse
                  className="bd-flame"
                  cx={x}
                  cy={14}
                  rx={4}
                  ry={7}
                  fill="#ffb52e"
                />
              </g>
            ))}
            <rect x={28} y={40} width={64} height={24} rx={5} fill="#f2a7b5" />
            <rect x={16} y={62} width={88} height={30} rx={5} fill="#d9674f" />
            <path d="M16 68q11 14 22 0t22 0t22 0t22 0v-6H16Z" fill="#fbf1d8" />
            <rect x={6} y={91} width={108} height={6} rx={3} fill="#f6f0e6" />
          </svg>
        </button>
      )}

      {phase === "reading" && (
        <SongPlayer
          open={songOpen}
          onOpen={() => setSongOpen(true)}
          onClose={() => setSongOpen(false)}
          onMediaPlay={silenceOthers}
        />
      )}
    </div>
  );
}

const SP_CSS = `
.bd-art{position:relative}
.bd-play{position:absolute;left:50%;top:50%;translate:-50% -50%;display:flex;align-items:center;gap:calc(var(--w)*.024);padding:calc(var(--w)*.02) calc(var(--w)*.045) calc(var(--w)*.02) calc(var(--w)*.02);border:0;border-radius:999px;cursor:pointer;background:linear-gradient(135deg,#7a1f4b,#c8443c);color:#fff6e6;text-align:left;font:700 calc(var(--w)*.03)/1.25 "Space Mono",monospace;letter-spacing:.04em;box-shadow:0 0 0 2px #ffd77a,0 6px 18px #0006;animation:bd-playpulse 1.8s ease-in-out infinite}
.bd-play-i{width:calc(var(--w)*.085);aspect-ratio:1;border-radius:50%;background:#ffd77a;color:#7a1f4b;display:flex;align-items:center;justify-content:center;font-size:calc(var(--w)*.038);padding-left:2px;flex:none}
.bd-play:active{scale:.94}
@keyframes bd-playpulse{50%{box-shadow:0 0 0 6px #ffd77a55,0 6px 22px #ffd77a88}}
@media (prefers-reduced-motion:reduce){.bd-play{animation:none}}
.sp-fab{position:absolute;right:max(3%,10px);bottom:calc(3% + env(safe-area-inset-bottom,0px));z-index:11;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;padding:6px 14px 6px 6px;border-radius:999px;background:#ffffff1f;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 0 0 1px #ffffff40,0 6px 18px #0006;color:#fff6e6;font:400 10px "Space Mono",monospace;letter-spacing:.08em;animation:sp-in .7s .5s cubic-bezier(.3,1.4,.5,1) both}
.sp-fab:active{scale:.95}
.sp-fab-t{max-width:70px;line-height:1.2;text-align:left}
.sp-disc{width:34px;height:34px;border-radius:50%;flex:none;background:radial-gradient(circle,#e24a3f 0 22%,#111 23% 26%,#2a2a2a 27% 48%,#111 49%);box-shadow:0 0 12px #ffd77a99;animation:sp-spin 3s linear infinite}
@keyframes sp-in{from{opacity:0;transform:translateX(40px) scale(.5)}to{opacity:1;transform:none}}
@keyframes sp-spin{to{transform:rotate(360deg)}}

.sp-ov{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;padding:calc(18px + env(safe-area-inset-top,0px)) 16px calc(18px + env(safe-area-inset-bottom,0px));background:radial-gradient(ellipse at 50% 20%,#6b3f7e,#1b1230 75%);color:#fff6e6;font-family:"Space Mono",monospace;animation:sp-fade .4s ease both;overflow-y:auto}
@keyframes sp-fade{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}
.sp-x{position:absolute;right:14px;top:calc(10px + env(safe-area-inset-top,0px));width:38px;height:38px;border-radius:50%;border:0;background:#ffffff22;color:#fff;font-size:24px;line-height:38px;cursor:pointer}
.sp-head{text-align:center;margin-top:6px}
.sp-head small{font-size:10px;letter-spacing:.3em;color:#ffd77a;text-transform:uppercase}
.sp-head h2{margin:4px 0 0;font:italic 700 28px/1.1 "Cormorant Garamond",serif}
.sp-tabs{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:16px 0;padding:4px;border-radius:999px;background:#ffffff18}
.sp-tabs button{border:0;cursor:pointer;padding:8px 11px;border-radius:999px;background:none;color:#fff6e6;font:400 10px "Space Mono",monospace;transition:background .3s,color .3s}
.sp-tabs button.on{background:#ffd77a;color:#3a2340;font-weight:700}

.sp-video{width:100%;max-width:340px;flex:1;min-height:0;display:flex;justify-content:center}
.sp-video video{width:100%;max-height:calc(100dvh - 190px);border-radius:16px;background:#000;box-shadow:0 0 0 2px #ffd77a66,0 14px 40px #000a;object-fit:contain}

.sp-audio{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center}
.sp-vinyl{position:relative;width:min(62vw,240px);aspect-ratio:1;border-radius:50%;background:repeating-radial-gradient(circle,#161616 0 3px,#222 3px 5px);box-shadow:0 0 0 4px #0008,0 0 40px #ffd77a55,0 16px 30px #000a;display:flex;align-items:center;justify-content:center;animation:sp-spin 6s linear infinite;animation-play-state:paused}
.sp-vinyl.spin{animation-play-state:running}
.sp-vinyl::after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(#fff0,#ffffff22 10%,#fff0 25%,#fff0 50%,#ffffff22 60%,#fff0 75%)}
.sp-label{width:36%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#ffd77a,#e24a3f);display:flex;align-items:center;justify-content:center;font-size:26px;color:#7d1512;box-shadow:inset 0 0 0 4px #ffffff30}
.sp-title{margin-top:22px;font:italic 700 24px/1.1 "Cormorant Garamond",serif;text-align:center}
.sp-sub{margin-top:4px;font-size:10px;letter-spacing:.12em;color:#d9c9e8;text-align:center}
.sp-bar{-webkit-appearance:none;appearance:none;width:100%;height:5px;margin-top:22px;border-radius:5px;outline:none;background:linear-gradient(90deg,#ffd77a var(--p),#ffffff30 var(--p))}
.sp-bar::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 0 10px #ffd77a}
.sp-bar::-moz-range-thumb{width:15px;height:15px;border:0;border-radius:50%;background:#fff}
.sp-times{width:100%;display:flex;justify-content:space-between;margin-top:6px;font-size:10px;color:#d9c9e8}
.sp-play{margin-top:14px;width:64px;height:64px;border-radius:50%;border:0;cursor:pointer;background:#ffd77a;color:#3a2340;font-size:22px;box-shadow:0 0 24px #ffd77a88;transition:scale .2s}
.sp-play:active{scale:.9}

@media (prefers-reduced-motion:reduce){.sp-disc,.sp-vinyl,.sp-fab,.sp-ov{animation:none}}
/* ---- mobile-first fixes ---- */
.sp-fab{width:56px;height:56px;padding:0;justify-content:center;gap:0;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));touch-action:manipulation}
.sp-fab-t{display:none}
.sp-disc{width:42px;height:42px}
.sp-fab::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:1px solid #ffd77a99;animation:bd-ring 2s ease-out infinite}
.sp-ov{height:100dvh;justify-content:flex-start;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:manipulation}
.sp-x{width:44px;height:44px;line-height:44px;z-index:2}
.sp-head{padding:0 52px}
.sp-head h2{font-size:clamp(22px,7vw,30px)}
.sp-tabs{flex-wrap:nowrap;max-width:100%;overflow-x:auto;scrollbar-width:none;margin:14px 0}
.sp-tabs::-webkit-scrollbar{display:none}
.sp-tabs button{flex:none;min-height:40px;white-space:nowrap}
.sp-video{flex:none;max-width:min(100%,420px)}
.sp-video video{width:auto;max-width:100%;max-height:calc(100dvh - 230px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));margin:0 auto}
.sp-vinyl{width:min(62vw,34dvh,240px)}
.sp-title{font-size:clamp(20px,6vw,24px)}
.sp-bar{height:6px;margin-top:18px}
.sp-bar::-webkit-slider-thumb{width:22px;height:22px}
.sp-bar::-moz-range-thumb{width:22px;height:22px}
.sp-play{width:68px;height:68px;margin-top:12px}
@media (max-height:560px){
  .sp-audio{flex-direction:row;flex-wrap:wrap;max-width:560px;justify-content:center;gap:0 24px}
  .sp-vinyl{width:min(40dvh,160px)}
  .sp-video video{max-height:calc(100dvh - 150px)}
}
@media (min-width:600px){.sp-fab{width:64px;height:64px}.sp-disc{width:48px;height:48px}}
@media (prefers-reduced-motion:reduce){.sp-fab::after{animation:none}}
`;

const CSS = `
.bd-page{--w:min(92vw,420px,calc((100dvh - 190px)/1.15));--h:calc(var(--w)*.66);position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(ellipse at 50% 38%,#5a3d6e,#241a38);font-family:"Space Mono",monospace;-webkit-tap-highlight-color:transparent}
.bd-page *{box-sizing:border-box}
.bd-layer{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.bd-top{z-index:20}

.bd-bunting{position:absolute;top:env(safe-area-inset-top,0px);left:0;right:0;display:flex;justify-content:center;align-items:flex-start;padding-top:10px}
.bd-bunting span{width:min(6.4vw,30px);height:min(9vw,40px);display:flex;justify-content:center;padding-top:5px;color:#fff;font:700 min(3.6vw,15px) "Space Mono",monospace;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;animation:bd-sway 2.4s ease-in-out infinite alternate}
@keyframes bd-sway{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}

.bd-balloon{position:absolute;top:100%;width:34px;height:42px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff9,var(--c) 45%);opacity:.9;animation:bd-rise linear infinite}
.bd-balloon::after{content:"";position:absolute;left:50%;top:100%;width:1px;height:46px;background:#fff6}
@keyframes bd-rise{from{transform:translate(0,20px) rotate(-5deg)}50%{transform:translate(14px,-60vh) rotate(5deg)}to{transform:translate(0,calc(-100vh - 110px)) rotate(-5deg)}}

.bd-confetti{position:absolute;top:-16px;width:7px;height:12px;opacity:0;animation:bd-fall ease-in forwards}
@keyframes bd-fall{0%{opacity:1;transform:translate(0,0) rotate(0)}85%{opacity:1}100%{opacity:0;transform:translate(var(--dx),105vh) rotate(720deg)}}

.bd-hint{position:absolute;left:0;right:0;top:calc(13% + env(safe-area-inset-top,0px));text-align:center;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#f6f0e6;padding:0 16px}

.bd-stage{position:relative;width:var(--w);height:var(--h)}
.bd-env{position:absolute;inset:0;transition:transform 1s cubic-bezier(.6,0,.4,1),opacity 1s;filter:drop-shadow(0 10px 18px rgba(0,0,0,.35))}
.bd-stage.reading .bd-env{transform:translateY(70vh);opacity:0;pointer-events:none}
.bd-back{position:absolute;inset:0;background:#dccbb2;border-radius:4px;z-index:1}
.bd-pocket{position:absolute;inset:0;z-index:3}
.bd-pocket svg{width:100%;height:100%;display:block}
.bd-label{position:absolute;left:0;right:0;bottom:4%;z-index:4;text-align:center;color:#6b5a49;font-family:"Cormorant Garamond",serif;line-height:1.1}
.bd-label .i{font-size:calc(var(--w)*.075);font-style:italic}
.bd-label .n{font-size:calc(var(--w)*.058);font-weight:700;letter-spacing:.04em}
.bd-label .b{font:400 calc(var(--w)*.026)/1.6 "Space Mono",monospace;letter-spacing:.25em;color:#9b8a75}
.bd-flap{position:absolute;left:0;top:0;width:100%;height:57%;z-index:5;transform-origin:top center;transform-style:preserve-3d;transform:perspective(900px) rotateX(0deg);transition:transform .9s cubic-bezier(.5,0,.3,1)}
.bd-stage.open .bd-flap{transform:perspective(900px) rotateX(180deg);z-index:1;transition:transform .9s cubic-bezier(.5,0,.3,1),z-index 0s .4s}
.bd-f{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,50% 100%);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bd-f.front{background:linear-gradient(#ecdfca,#e1d0b6)}
.bd-f.bk{transform:rotateX(180deg);background:repeating-linear-gradient(135deg,#2c67ad 0 6px,#285f9d 6px 12px)}
.bd-seal{position:absolute;left:50%;top:57%;width:46px;height:46px;margin:-23px 0 0 -23px;z-index:6;border:0;padding:0;border-radius:50% 46% 52% 48%;background:radial-gradient(circle at 35% 30%,#e24a3f,#a3201d 72%);box-shadow:0 2px 6px rgba(0,0,0,.4),inset 0 0 0 3px rgba(255,255,255,.1);color:#7d1512;font:400 26px/46px "Great Vibes",cursive;text-shadow:0 1px 0 rgba(255,255,255,.25);cursor:pointer;transition:opacity .4s,transform .4s}
.bd-seal::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid rgba(255,255,255,.7);animation:bd-ring 1.8s ease-out infinite}
@keyframes bd-ring{from{transform:scale(.8);opacity:.9}to{transform:scale(1.45);opacity:0}}
.bd-stage.open .bd-seal{opacity:0;transform:scale(.4);pointer-events:none}

.bd-card{position:absolute;left:6%;width:88%;bottom:4%;z-index:2;transform-origin:50% 100%;transform:scale(.68);visibility:hidden;transition:transform 1.1s cubic-bezier(.3,.7,.2,1);filter:drop-shadow(0 8px 14px rgba(0,0,0,.32));touch-action:pan-y;user-select:none;-webkit-user-select:none}
.bd-stage.open .bd-card{visibility:visible}
.bd-stage.out .bd-card{transform:translateY(calc(var(--w)*-.5)) scale(.82)}
.bd-stage.reading .bd-card{transform:translateY(calc(var(--w)*.2)) scale(1.1)}
.bd-tilt{transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.bd-paper{background:radial-gradient(circle at 30% 20%,#fbf6ea,#f3ead9);color:#3a2f26}
.bd-art svg{display:block;width:100%;height:auto}
.bd-twinkle{animation:bd-twinkle 1.6s ease-in-out infinite alternate}
@keyframes bd-twinkle{from{opacity:.25}to{opacity:1}}
.bd-txt{display:grid;padding:10px 15px 14px}
.bd-txt>div{grid-area:1/1;transition:opacity .4s,visibility .4s}
.bd-txt .rest,.bd-paper.more .short{opacity:0;visibility:hidden}
.bd-paper.more .rest{opacity:1;visibility:visible}
.bd-kick{font-size:7px;letter-spacing:.28em;color:#9b8b76;text-transform:uppercase}
.bd-dear{font:italic 700 20px/1.2 "Cormorant Garamond",serif;margin:3px 0 4px}
.bd-txt p{margin:0 0 8px;font:500 13px/1.4 "Cormorant Garamond",serif;color:#4a3d32}
.bd-btn{border:0;background:#2d5a8c;color:#fff;font:400 9px "Space Mono",monospace;letter-spacing:.06em;padding:6px 11px;cursor:pointer}
.bd-btn.ghost{background:none;color:#8a7a66;padding:6px 0}
.bd-sig{display:flex;justify-content:space-between;align-items:flex-end;gap:8px;margin-bottom:6px}
.bd-sig .s{font:400 23px/1 "Great Vibes",cursive;color:#3a2f26}
.bd-sig .f2{font-size:7px;letter-spacing:.25em;color:#9b8b76;text-transform:uppercase;white-space:nowrap}

.bd-cake{position:absolute;bottom:calc(2% + env(safe-area-inset-bottom,0px));left:50%;width:min(28vw,120px,16vh);transform:translateX(-50%);background:none;border:0;padding:0;cursor:pointer;z-index:10;animation:bd-pop .6s ease-out}
.bd-cake svg{display:block;width:100%}
@keyframes bd-pop{from{opacity:0;transform:translateX(-50%) scale(.3)}to{opacity:1;transform:translateX(-50%) scale(1)}}
.bd-flame{transform-box:fill-box;transform-origin:bottom;animation:bd-flicker .35s ease-in-out infinite alternate;transition:opacity .3s}
@keyframes bd-flicker{from{transform:scale(1) rotate(-5deg)}to{transform:scale(.85,1.12) rotate(5deg)}}
.bd-cake.blown .bd-flame{opacity:0}

@media (prefers-reduced-motion:reduce){.bd-seal::after,.bd-bunting span,.bd-twinkle,.bd-flame{animation:none}.bd-balloon,.bd-confetti{display:none}}

/* ---- smooth motion + envelope design ---- */
.bd-stage{animation:bd-enter 1.3s cubic-bezier(.2,1.25,.35,1) both}
@keyframes bd-enter{from{opacity:0;transform:translateY(60vh) rotate(-14deg) scale(.6)}to{opacity:1;transform:none}}
.bd-env,.bd-card{will-change:transform}
.bd-env{transition:transform 1.2s cubic-bezier(.65,0,.25,1),opacity 1.2s ease}
.bd-stage:not(.open) .bd-env{animation:bd-float 3.6s ease-in-out infinite}
@keyframes bd-float{0%,100%{translate:0 0;rotate:-1.2deg}50%{translate:0 -12px;rotate:1.2deg}}
.bd-glow{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;border-radius:50%;background:repeating-conic-gradient(#ffd77a1c 0 8deg,transparent 8deg 20deg);-webkit-mask:radial-gradient(circle,#000,transparent 42%);mask:radial-gradient(circle,#000,transparent 42%);animation:bd-spin 40s linear infinite;pointer-events:none}
@keyframes bd-spin{to{transform:rotate(360deg)}}
.bd-back{background:linear-gradient(#b8955a,#e8d3a8);border-radius:8px}
.bd-pocket svg{border-radius:0 0 8px 8px}
.bd-trim{position:absolute;inset:0;z-index:4;border-radius:8px;padding:6px;pointer-events:none;background:repeating-linear-gradient(135deg,#c8443c 0 9px,#fff6e6 9px 15px,#2c67ad 15px 24px,#fff6e6 24px 30px);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;clip-path:polygon(0 4%,6px 4%,6px 96%,94% 96%,94% 4%,100% 4%,100% 100%,0 100%)}
.bd-stamp{position:absolute;left:6%;bottom:9%;z-index:4;width:15%;aspect-ratio:4/5;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fffaf0;border:2px dotted #c9a24d;rotate:-8deg;font-size:calc(var(--w)*.065);color:#8a6a4a}
.bd-stamp small{font-size:calc(var(--w)*.019);letter-spacing:.1em}
.bd-f.front{background:linear-gradient(#fbf0da,#dfc9a3)}
.bd-f.front::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,#fff9 50%,transparent 65%) 200% 0/250% 100%;animation:bd-shine 3.5s ease-in-out infinite}
@keyframes bd-shine{0%{background-position:150% 0}60%,100%{background-position:-50% 0}}
.bd-f.bk{background:radial-gradient(circle,#ffd77a 1.5px,transparent 2px) 0 0/18px 18px,linear-gradient(#7a1f4b,#4d1640)}
.bd-flap,.bd-stage.open .bd-flap{transition:transform 1.1s cubic-bezier(.6,-.25,.3,1.2),z-index 0s .55s}
.bd-seal{width:54px;height:54px;margin:-27px 0 0 -27px;line-height:54px;font-size:30px;color:#ffe3a3;box-shadow:0 3px 10px #0007,inset 0 0 0 4px #ffffff1f,0 0 22px #ffcf6a99}
.bd-seal:hover{scale:1.1}
.bd-seal:active{scale:.92}
.bd-stage.open .bd-seal{opacity:0;transform:scale(2.2) rotate(200deg);transition:opacity .6s,transform .6s ease-out}
.bd-card{transition:transform 1.3s cubic-bezier(.34,1.3,.5,1)}
.bd-stage.reading .bd-tilt{animation:bd-breathe 5s ease-in-out 1.3s infinite}
@keyframes bd-breathe{50%{translate:0 -7px}}
.bd-hearts{position:absolute;left:50%;top:50%;z-index:8;pointer-events:none}
.bd-hearts span{position:absolute;font-size:22px;opacity:0;animation:bd-heart 1.8s ease-out forwards}
@keyframes bd-heart{0%{opacity:0;transform:translate(0,0) scale(.2)}20%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1.4) rotate(25deg)}}
.bd-spark{position:absolute;width:4px;height:4px;border-radius:50%;background:#ffe9ae;box-shadow:0 0 9px 2px #ffd77a;animation:bd-spark ease-in-out infinite}
@keyframes bd-spark{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}
.bd-fw{position:absolute}
.bd-fw i{position:absolute;width:4px;height:12px;border-radius:4px;background:var(--c);box-shadow:0 0 8px var(--c);opacity:0;animation:bd-boom 1.4s cubic-bezier(.1,.7,.3,1) 2}
@keyframes bd-boom{0%{opacity:1;transform:rotate(var(--a)) translateY(0) scaleY(.4)}70%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(-90px) scaleY(1)}}
.bd-hint{animation:bd-pulse 1.8s ease-in-out infinite}
@keyframes bd-pulse{50%{opacity:.5}}
@media (prefers-reduced-motion:reduce){.bd-stage,.bd-stage .bd-env,.bd-stage .bd-tilt,.bd-glow,.bd-f.front::after,.bd-hint{animation:none}.bd-hearts,.bd-spark,.bd-fw{display:none}}

/* ---- responsive: poora mobile screen ke andar fit ---- */
.bd-page{min-height:0}
.bd-stage.out .bd-card{transform:translateY(calc(var(--w)*-.45)) scale(.82)}
.bd-stage.reading .bd-card{transform:translateY(calc(var(--w)*.2)) scale(1.1)}
.bd-txt{padding:calc(var(--w)*.029) calc(var(--w)*.044) calc(var(--w)*.041)}
.bd-kick{font-size:calc(var(--w)*.0206)}
.bd-dear{font-size:calc(var(--w)*.0588)}
.bd-txt p{font-size:calc(var(--w)*.0412);margin-bottom:calc(var(--w)*.024)}
.bd-btn{font-size:calc(var(--w)*.0265);padding:calc(var(--w)*.0176) calc(var(--w)*.0324)}
.bd-btn.ghost{padding-left:0;padding-right:0}
.bd-sig .s{font-size:calc(var(--w)*.0676)}
.bd-sig .f2{font-size:calc(var(--w)*.0206)}
.bd-hint{font-size:clamp(9px,calc(var(--w)*.03),12px)}
.bd-seal{width:calc(var(--w)*.16);height:calc(var(--w)*.16);margin:calc(var(--w)*-.08) 0 0 calc(var(--w)*-.08);line-height:calc(var(--w)*.16);font-size:calc(var(--w)*.09)}
.bd-cake{width:min(26vw,110px,14dvh)}
.bd-page{max-width:100vw}
`;
