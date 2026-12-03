"use client";

import React, { useEffect, useMemo, useRef } from "react";

/**
 * Photos riding along an SVG path.
 *
 * Unlike LineCmp (which animates CSS `offset-distance` on the main thread and
 * re-paints every photo every frame), this moves each item with a plain
 * translate3d. Every photo becomes its own GPU layer, so nothing is re-painted
 * while it moves. No framer-motion, no React re-renders while animating.
 */

type Props = {
  children: React.ReactNode;
  /** SVG path (same coordinates as viewBox). */
  path: string;
  viewBox: string;
  className?: string;
  /** Speed, in % of the path per second. */
  baseVelocity?: number;
  /** How many times the children are repeated along the path. */
  repeat?: number;
  draggable?: boolean;
  dragSensitivity?: number;
  /** How fast a flick fades out after release (closer to 1 = longer glide). */
  dragVelocityDecay?: number;
  /** Speed multiplier while the mouse is over the trail (1 = no slowdown). */
  slowDownFactor?: number;
};

const wrap = (min: number, max: number, value: number) => {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
};

export default function SmoothTrail({
  children,
  path,
  viewBox,
  className = "",
  baseVelocity = 5,
  repeat = 2,
  draggable = true,
  dragSensitivity = 0.08,
  dragVelocityDecay = 0.98,
  slowDownFactor = 0.05,
}: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const itemEls = useRef<(HTMLDivElement | null)[]>([]);

  const items = useMemo(() => {
    const arr = React.Children.toArray(children);
    return arr.flatMap((child, ci) =>
      Array.from({ length: repeat }, (_, ri) => ({
        child,
        key: `${ci}-${ri}`,
        index: ri * arr.length + ci,
        hidden: ri > 0,
      })),
    );
  }, [children, repeat]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const pathEl = pathRef.current;
    if (!wrapper || !stage || !pathEl) return;

    const [, , vbW, vbH] = viewBox.split(" ").map(Number);
    const total = pathEl.getTotalLength();
    const n = items.length;

    let sizes: { w: number; h: number }[] = [];

    const measure = () => {
      sizes = itemEls.current.map((el) =>
        el ? { w: el.offsetWidth, h: el.offsetHeight } : { w: 0, h: 0 },
      );
    };

    // Scale the whole stage (path + photos) to the wrapper width.
    const fit = () => {
      const scale = wrapper.clientWidth / vbW;
      const offsetY = (wrapper.clientHeight - vbH * scale) / 2;
      stage.style.width = `${vbW}px`;
      stage.style.height = `${vbH}px`;
      stage.style.transformOrigin = "top left";
      stage.style.transform = `translate(0px, ${offsetY}px) scale(${scale})`;
      measure();
    };

    let offset = 0;

    const place = () => {
      for (let i = 0; i < n; i++) {
        const el = itemEls.current[i];
        if (!el) continue;
        const pct = wrap(0, 100, offset + (items[i].index * 100) / n);
        const pt = pathEl.getPointAtLength((pct / 100) * total);
        const s = sizes[i] ?? { w: 0, h: 0 };
        el.style.transform = `translate3d(${pt.x - s.w / 2}px, ${
          pt.y - s.h / 2
        }px, 0)`;
        // Fade at both ends of the path so photos never pop in or out.
        const edge = Math.min(pct, 100 - pct);
        el.style.opacity = edge < 3 ? String(edge / 3) : "1";
      }
    };

    fit();
    place();

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    let last = performance.now();
    let visible = true;
    let hovered = false;
    let dragging = false;
    let dragVel = 0;
    let hoverF = 1;
    let lastX = 0;
    let lastY = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 50);
      last = now;
      if (!visible) return;
      const frames = dt / 16.667;

      hoverF +=
        ((hovered ? slowDownFactor : 1) - hoverF) * Math.min(1, dt / 150);

      if (dragging) {
        offset += dragVel * frames;
        dragVel *= Math.pow(0.9, frames);
        if (Math.abs(dragVel) < 0.01) dragVel = 0;
      } else {
        offset += baseVelocity * (dt / 1000) * hoverF + dragVel * frames;
        dragVel *= Math.pow(dragVelocityDecay, frames);
        if (Math.abs(dragVel) < 0.01) dragVel = 0;
      }
      offset = wrap(0, 100, offset);
      place();
    };
    if (!reduced) raf = requestAnimationFrame(tick);

    // Pause when off-screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(wrapper);

    const ro = new ResizeObserver(() => {
      fit();
      place();
    });
    ro.observe(wrapper);

    const onDown = (e: PointerEvent) => {
      if (!draggable) return;
      try {
        wrapper.setPointerCapture(e.pointerId);
      } catch {}
      dragging = true;
      dragVel = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      wrapper.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const d = Math.hypot(dx, dy);
      dragVel = (dx > 0 ? d : -d) * dragSensitivity;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        wrapper.releasePointerCapture(e.pointerId);
      } catch {}
      wrapper.style.cursor = "grab";
    };
    const onEnter = () => (hovered = true);
    const onLeave = () => (hovered = false);

    wrapper.addEventListener("pointerdown", onDown);
    wrapper.addEventListener("pointermove", onMove);
    wrapper.addEventListener("pointerup", onUp);
    wrapper.addEventListener("pointercancel", onUp);
    wrapper.addEventListener("mouseenter", onEnter);
    wrapper.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      wrapper.removeEventListener("pointerdown", onDown);
      wrapper.removeEventListener("pointermove", onMove);
      wrapper.removeEventListener("pointerup", onUp);
      wrapper.removeEventListener("pointercancel", onUp);
      wrapper.removeEventListener("mouseenter", onEnter);
      wrapper.removeEventListener("mouseleave", onLeave);
    };
  }, [
    items,
    path,
    viewBox,
    baseVelocity,
    draggable,
    dragSensitivity,
    dragVelocityDecay,
    slowDownFactor,
  ]);

  return (
    <div
      ref={wrapperRef}
      className={`relative ${className}`}
      // Horizontal drags are ours; vertical swipes still scroll the page.
      style={{ touchAction: "pan-y", cursor: draggable ? "grab" : undefined }}
    >
      <div
        ref={stageRef}
        className="relative"
        style={{ contain: "layout style" }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="100%"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
          style={{ display: "block" }}
        >
          <path ref={pathRef} d={path} fill="none" stroke="none" />
        </svg>

        {items.map((it, i) => (
          <div
            key={it.key}
            ref={(el) => {
              itemEls.current[i] = el;
            }}
            aria-hidden={it.hidden || undefined}
            className="absolute left-0 top-0"
            style={{ willChange: "transform", opacity: 0 }}
          >
            {it.child}
          </div>
        ))}
      </div>
    </div>
  );
}
