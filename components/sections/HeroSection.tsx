"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import MarqueeAlongSvgPath from "../LineCmp";

const path =
  "M1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5";

// Local photos from /public/ref — resolve to /ref/*.jpg at runtime.
const imgs = [
  { src: "/ref/12.png" },
  { src: "/ref/T.jpeg" },
  { src: "/ref/S.jpeg" },
  { src: "/ref/Q.jpeg" },
  { src: "/ref/P.jpeg" },
  { src: "/ref/L.jpeg" },
  { src: "/ref/K.jpeg" },
  { src: "/ref/A.jpeg" },
  { src: "/ref/N.jpeg" },
  { src: "/ref/D.jpeg" },
  { src: "/ref/X.png" },
];

const COLORS = [
  "#FFB547",
  "#FF5C8A",
  "#38BDF8",
  "#34D399",
  "#A78BFA",
  "#FFF1D6",
];

type Piece = {
  id: number;
  left: number;
  delay: number;
  dur: number;
  color: string;
  size: number;
  rot: number;
  drift: number;
  round: boolean;
};

const makeBurst = (count: number, startId: number): Piece[] =>
  Array.from({ length: count }, (_, k) => ({
    id: startId + k,
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    dur: 2.8 + Math.random() * 2.2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: 6 + Math.random() * 8,
    rot: 360 + Math.random() * 720,
    drift: (Math.random() - 0.5) * 160,
    round: Math.random() > 0.65,
  }));

export const HeroSection = () => {
  // Mobile has no hover, so a touched photo shows its color for a moment.
  const [active, setActive] = useState<number | null>(null);
  const activeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Candle: "out" = flame blown, "lit" = room lights are on
  const [out, setOut] = useState(false);
  const [lit, setLit] = useState(false);
  const blowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Confetti
  const [pieces, setPieces] = useState<Piece[]>([]);
  const burstId = useRef(0);
  const confettiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const celebrate = useCallback((count = 80) => {
    burstId.current += 1000;
    setPieces(makeBurst(count, burstId.current));
    if (confettiTimer.current) clearTimeout(confettiTimer.current);
    confettiTimer.current = setTimeout(() => setPieces([]), 6500);
  }, []);

  useEffect(() => {
    return () => {
      if (activeTimer.current) clearTimeout(activeTimer.current);
      if (blowTimer.current) clearTimeout(blowTimer.current);
      if (confettiTimer.current) clearTimeout(confettiTimer.current);
    };
  }, []);

  const blow = () => {
    if (out || lit) return;
    setOut(true);
    blowTimer.current = setTimeout(() => {
      setLit(true);
      celebrate(120);
    }, 900);
  };

  const replay = () => {
    setLit(false);
    setOut(false);
    setPieces([]);
  };

  const reveal = (i: number) => {
    setActive(i);
    if (activeTimer.current) clearTimeout(activeTimer.current);
    activeTimer.current = setTimeout(() => setActive(null), 2000);
    celebrate(30);
  };

  return (
    <section
      className={`bd-hero relative flex min-h-dvh w-full flex-col overflow-hidden ${
        lit ? "bd-lit" : ""
      } ${out ? "bd-out" : ""}`}
    >
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..800&family=Figtree:wght@400;500&display=swap");

        .bd-hero {
          --night: #1b1024;
          --lit: #fff1d6;
          --ink: #2a1630;
          --body: #5a4560;
          --cream: #fff1d6;
          --flame: #ffb547;
          --rose: #ff5c8a;
          --tile: #fff;
          --btn: #2a1630;
          --btn-ink: #fff1d6;
          background: var(--night);
          color: var(--cream);
          transition:
            background 1.4s ease,
            color 1.4s ease;
          font-family: "Figtree", system-ui, sans-serif;
        }
        @media (prefers-color-scheme: dark) {
          .bd-hero {
            --night: #0e0714;
            --lit: #33203d;
            --ink: #fff1d6;
            --body: #d9c8dd;
            --tile: #fff1d6;
            --btn: #fff1d6;
            --btn-ink: #2a1630;
          }
        }
        .bd-hero.bd-lit {
          background: var(--lit);
          color: var(--ink);
        }
        .bd-serif {
          font-family: "Fraunces", Georgia, serif;
        }

        /* Night scene */
        .bd-scene {
          position: absolute;
          inset: 0;
          z-index: 15;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          transition:
            opacity 0.9s ease 0.9s,
            visibility 0s linear 1.8s;
        }
        .bd-lit .bd-scene {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }
        .bd-cake {
          width: min(62vw, 240px);
          cursor: pointer;
          background: none;
          border: 0;
          padding: 0;
          -webkit-tap-highlight-color: transparent;
        }
        .bd-cake:focus-visible {
          outline: 2px solid var(--flame);
          outline-offset: 8px;
          border-radius: 12px;
        }
        .bd-glow {
          transform-origin: 100px 72px;
          animation: bd-flick 1.6s ease-in-out infinite;
          transition: opacity 0.4s;
        }
        .bd-flame {
          transform-origin: 100px 100px;
          animation: bd-flame 1.1s ease-in-out infinite;
          transition:
            transform 0.35s ease,
            opacity 0.35s;
        }
        .bd-out .bd-flame {
          transform: scale(0);
          opacity: 0;
          animation: none;
        }
        .bd-out .bd-glow {
          opacity: 0;
          animation: none;
        }
        .bd-wisp {
          opacity: 0;
        }
        .bd-out .bd-wisp {
          animation: bd-wisp 1.6s ease-out forwards;
        }
        @keyframes bd-flame {
          0%,
          100% {
            transform: scale(1, 1) skewX(0);
          }
          30% {
            transform: scale(0.94, 1.06) skewX(-3deg);
          }
          65% {
            transform: scale(1.05, 0.96) skewX(3deg);
          }
        }
        @keyframes bd-flick {
          0%,
          100% {
            opacity: 0.85;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.08);
          }
        }
        @keyframes bd-wisp {
          0% {
            opacity: 0.7;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(-40px);
          }
        }
        .bd-hint {
          font-size: 17px;
          text-align: center;
          line-height: 1.4;
          max-width: 16rem;
          transition: opacity 0.4s;
        }
        .bd-hint b {
          font-weight: 500;
          color: var(--flame);
        }
        .bd-out .bd-hint {
          opacity: 0;
        }

        /* Reveal after the lights come on */
        .bd-rv {
          opacity: 0;
          transform: translateY(14px);
          transition:
            opacity 0.9s ease,
            transform 0.9s ease;
        }
        .bd-lit .bd-rv {
          opacity: 1;
          transform: none;
        }
        .bd-lit .bd-d1 {
          transition-delay: 1.2s;
        }
        .bd-lit .bd-d2 {
          transition-delay: 1.5s;
        }
        .bd-lit .bd-d3 {
          transition-delay: 1.9s;
        }
        .bd-lit .bd-d4 {
          transition-delay: 2.3s;
        }

        .bd-h1 .a {
          display: block;
          font-weight: 300;
          font-style: italic;
          font-size: 0.62em;
          color: var(--body);
        }
        .bd-h1 .b {
          display: block;
          font-weight: 800;
        }
        .bd-h1 .c {
          display: block;
          font-weight: 800;
          color: var(--rose);
          font-variation-settings: "opsz" 144;
        }

        /* Polaroid photos.
           Height is no longer fixed: the photo area is 3:4 (see the <img>),
           so the frame grows with it and heads are not cropped. */
        .bd-tile {
          width: 76px;
          background: var(--tile);
          padding: 5px 5px 16px;
          border-radius: 3px;
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.28);
          transition: transform 0.3s ease-out;
        }
        .bd-tile:nth-child(3n + 1) {
          transform: rotate(-5deg);
        }
        .bd-tile:nth-child(3n + 3) {
          transform: rotate(5deg);
        }
        .bd-tile:hover {
          transform: scale(1.06);
        }
        @media (min-width: 640px) {
          .bd-tile {
            width: 104px;
            padding: 6px 6px 20px;
          }
        }
        @media (min-width: 1024px) {
          .bd-tile {
            width: 120px;
          }
        }

        .bd-again {
          pointer-events: auto;
          border: 0;
          cursor: pointer;
          border-radius: 999px;
          padding: 9px 16px;
          font:
            500 14px "Figtree",
            system-ui,
            sans-serif;
          background: var(--btn);
          color: var(--btn-ink);
        }
        .bd-again:focus-visible {
          outline: 2px solid var(--rose);
          outline-offset: 2px;
        }

        /* Confetti */
        .bd-confetti {
          position: absolute;
          top: 0;
          animation-name: bd-fall;
          animation-timing-function: cubic-bezier(0.25, 0.6, 0.4, 1);
          animation-fill-mode: forwards;
          will-change: transform;
        }
        @keyframes bd-fall {
          0% {
            transform: translate3d(0, -8vh, 0) rotate(0deg);
            opacity: 1;
          }
          85% {
            opacity: 1;
          }
          100% {
            transform: translate3d(var(--drift), 108vh, 0) rotate(var(--rot));
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .bd-confetti {
            display: none;
          }
          .bd-flame,
          .bd-glow {
            animation: none;
          }
          .bd-rv,
          .bd-hero {
            transition: none;
          }
        }
      `}</style>

      {/* Confetti layer */}
      <div
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        aria-hidden="true"
      >
        {pieces.map((p) => (
          <span
            key={p.id}
            className="bd-confetti"
            style={
              {
                left: `${p.left}%`,
                width: p.size,
                height: p.round ? p.size : p.size * 0.5,
                borderRadius: p.round ? "9999px" : "2px",
                backgroundColor: p.color,
                animationDuration: `${p.dur}s`,
                animationDelay: `${p.delay}s`,
                "--drift": `${p.drift}px`,
                "--rot": `${p.rot}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Dark room: tap the candle */}
      <div className="bd-scene">
        <div className="bd-serif text-[15px] opacity-70">4 December</div>
        <button
          type="button"
          className="bd-cake"
          onClick={blow}
          aria-label="Blow out the candle"
        >
          <svg viewBox="0 0 200 250">
            <defs>
              <radialGradient id="bd-g">
                <stop offset="0" stopColor="#FFB547" stopOpacity=".55" />
                <stop offset="1" stopColor="#FFB547" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle
              className="bd-glow"
              cx="100"
              cy="72"
              r="95"
              fill="url(#bd-g)"
            />
            <ellipse
              cx="100"
              cy="228"
              rx="86"
              ry="12"
              fill="#fff"
              opacity=".12"
            />
            <rect
              x="30"
              y="160"
              width="140"
              height="64"
              rx="10"
              fill="#FF5C8A"
            />
            <path
              d="M30 172c14 14 22-6 36 6s24-8 38 6 24-8 38 6 18-6 28 0v-30H30z"
              fill="#FFF1D6"
            />
            <rect x="93" y="98" width="14" height="64" rx="2" fill="#FFF1D6" />
            <path
              d="M93 114l14-8M93 130l14-8M93 146l14-8"
              stroke="#FF5C8A"
              strokeWidth="3"
            />
            <path
              className="bd-wisp"
              d="M100 92c-6-10 6-16 0-28"
              stroke="#FFF1D6"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            <g className="bd-flame">
              <path
                d="M100 50c-12 14-14 28-6 40 4 6 14 6 12 0 8-12 6-26-6-40z"
                fill="#FFB547"
              />
              <path
                d="M100 70c-5 7-6 13-2 18 2 3 6 3 5 0 3-6 2-12-3-18z"
                fill="#FFF1D6"
              />
            </g>
          </svg>
        </button>
        <p className="bd-hint bd-serif">
          Goluu, candle er <b>Upor Touch</b> kor aur wish Chai
        </p>
      </div>

      {/* Date */}
      <div className="bd-rv bd-d1 bd-serif relative z-10 px-8 pt-8 text-[15px] text-[var(--body)] sm:px-14">
        4 December
      </div>

      {/* Headline */}
      <div className="pointer-events-none relative z-10 px-8 pt-7 text-center sm:px-14 sm:pt-10">
        <h1 className="bd-h1 bd-serif m-0 text-[15vw] leading-[0.9] tracking-tight sm:text-7xl lg:text-[92px]">
          <span className="a bd-rv bd-d1">Happy</span>
          <span className="b bd-rv bd-d2">Birthday</span>
          <span className="c bd-rv bd-d3">Priyo Goluu</span>
        </h1>
      </div>

      {/* The trail */}
      <div className="bd-rv bd-d3 pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        <div className="pointer-events-auto w-[230vw] shrink-0 -rotate-6 sm:w-[140vw] sm:-rotate-10 lg:w-screen">
          <MarqueeAlongSvgPath
            path={path}
            viewBox="0 0 996 330"
            width="100%"
            height="100%"
            baseVelocity={5}
            slowdownOnHover={true}
            draggable={true}
            repeat={2}
            dragSensitivity={0.08}
            dragVelocityDecay={0.98}
            slowDownFactor={0.05}
            slowDownSpringConfig={{ damping: 60, stiffness: 300 }}
            className="h-full w-full"
            responsive
            grabCursor
          >
            {imgs.map((img, i) => (
              <div
                key={i}
                className="bd-tile"
                onPointerDown={() => reveal(i)}
                onClick={() => reveal(i)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={`Memory ${i + 1}`}
                  className={`block aspect-[3/4] w-full object-cover object-[50%_8%] transition-[filter] duration-300 ease-out hover:grayscale-0 ${
                    active === i ? "grayscale-0" : "grayscale"
                  }`}
                  draggable={false}
                />
              </div>
            ))}
          </MarqueeAlongSvgPath>
        </div>
      </div>

      {/* Message */}
      <div className="bd-rv bd-d4 pointer-events-none relative z-10 mt-auto px-8 pb-7 sm:px-14 sm:pb-8">
        <p className="mb-4 max-w-sm text-base leading-relaxed text-[var(--body)]">
          Happy Birthday, My GOLUU! ❤️🥺 I can’t promise you a perfect life, but
          I promise to stand beside you through every storm and sunshine. I may
          not be perfect, but my heart will always choose you.{" "}
          <strong className="font-medium text-[var(--ink)]">
            If I get a thousand lifetimes, I’ll find you and fall in love with
            you in every single one.
          </strong>{" "}
          You are my forever. ❤️🫂
        </p>
        <button type="button" className="bd-again" onClick={replay}>
          🕯️ Phir se candle jalao
        </button>
      </div>
    </section>
  );
};
