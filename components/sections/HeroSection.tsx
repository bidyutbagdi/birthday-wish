"use client";

import React, { useRef, useState } from "react";
import MarqueeAlongSvgPath from "../LineCmp";

const path =
  "M1 209.434C58.5872 255.935 387.926 325.938 482.583 209.434C600.905 63.8051 525.516 -43.2211 427.332 19.9613C329.149 83.1436 352.902 242.723 515.041 267.302C644.752 286.966 943.56 181.94 995 156.5";

// Local photos from /public/ref — resolve to /ref/*.jpg at runtime.
const imgs = [
  { src: "/ref/2.jpeg" },
  { src: "/ref/1.jpeg" },
  { src: "/ref/girl.jpg" },
  { src: "/ref/girl2.jpg" },
  { src: "/ref/girl3.jpg" },
  { src: "/ref/girl4.jpg" },
  { src: "/ref/girl5.jpg" },
  { src: "/ref/girl6.jpg" },
  { src: "/ref/girl7.jpg" },
  { src: "/ref/girl8.jpg" },
  { src: "/ref/girl9.jpg" },
  { src: "/ref/girl10.jpg" },
  { src: "/ref/girl11.jpg" },
];

// const imgs = [
//   { src: "/pipis/pipi1.jpg" },
//   { src: "/pipis/pipi2.jpg" },
//   { src: "/pipis/pipi3.jpg" },
//   { src: "/pipis/pipi4.jpg" },
//   { src: "/pipis/pipi5.jpg" },
//   { src: "/pipis/pipi6.jpg" },
//   { src: "/pipis/pipi7.jpg" },
//   { src: "/pipis/pipi8.jpg" },
//   { src: "/pipis/pipi9.jpg" },
//   { src: "/pipis/pipi10.jpg" },
//   { src: "/pipis/pipi11.jpg" },
//   { src: "/pipis/pipi12.jpg" },
//   { src: "/pipis/pipi13.jpg" },
//   { src: "/pipis/pipi14.jpg" },
// ];

export const HeroSection = () => {
  // Mobile has no hover, so a touched photo shows its color for a moment.
  const [active, setActive] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reveal = (i: number) => {
    setActive(i);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(null), 2000);
  };

  return (
    <section className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#FAFAF7]">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Work+Sans:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap");

        .hero-display {
          font-family: "Bricolage Grotesque", sans-serif;
        }
        .hero-body {
          font-family: "Work Sans", sans-serif;
        }
        .hero-mono {
          font-family: "JetBrains Mono", monospace;
        }
      `}</style>

      {/* Top row: quiet date stamp */}
      <div className="hero-mono flex items-center justify-between px-8 pt-8 text-[11px] uppercase tracking-[0.25em] text-[#8A8A80] sm:px-14">
        <span>Dec 4</span>
        {/* <span>One more lap</span> */}
      </div>

      {/* Headline */}
      <div className="pointer-events-none relative z-10 px-8 pt-10 text-center sm:px-14 sm:pt-20">
        <h1 className="hero-display text-[15vw] leading-[0.86] tracking-tight text-[#14140F] sm:text-7xl lg:text-8xl">
          <span className="font-light">Happy</span>
          <br />
          <span className="font-bold">Birthday</span>
          <br />
          <span className="font-bold mt-1 text-amber-500">Priyo Goluu</span>
        </h1>
        <div className="mx-auto mt-6 h-px w-16 bg-[#9C7A3F]" />
      </div>

      {/* The trail — centered in the remaining space, big on mobile */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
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
                onPointerDown={() => reveal(i)}
                onClick={() => reveal(i)}
                className="h-20 w-20 overflow-hidden rounded-lg border border-[#14140F]/15 bg-[#14140F]/5 shadow-md transition-transform duration-300 ease-out hover:scale-105 sm:h-28 sm:w-28 lg:h-32 lg:w-32"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={`Memory ${i + 1}`}
                  className={`h-full w-full object-cover transition-[filter] duration-300 ease-out hover:grayscale-0 ${
                    active === i ? "grayscale-0" : "grayscale"
                  }`}
                  draggable={false}
                />
              </div>
            ))}
          </MarqueeAlongSvgPath>
        </div>
      </div>

      {/* Bottom: message + footer */}
      <div className="pointer-events-none relative z-10 mt-auto px-8 pb-8 sm:px-14">
        <p className="hero-body mb-6 max-w-sm text-base leading-relaxed text-[#4A4A42]">
          Happy Birthday, My GOLUU! ❤️🥺 I can’t promise you a perfect life, but
          I promise to stand beside you through every storm and sunshine. I may
          not be perfect, but my heart will always choose you.{" "}
          <strong>
            If I get a thousand lifetimes, I’ll find you and fall in love with
            you in every single one.
          </strong>{" "}
          You are my forever. ❤️🫂
        </p>
        <div className="flex items-center justify-between pt-2">
          <div className="h-px flex-1 bg-[#14140F]/10" />
          <span className="hero-mono px-4 text-[10px] uppercase tracking-[0.25em] text-[#8A8A80]">
            Made for you
          </span>
        </div>
      </div>
    </section>
  );
};
