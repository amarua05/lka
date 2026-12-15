"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type Pt = { x: number; y: number };

// Ported from the prototype's lightbox (lbO/lbS/lbM/lbA + pointer handling): scale
// clamp [1,5], pan clamped to the zoomed content's overflow, double-tap/click toggles
// 1<->2.5, wheel zoom x1.15/tick, pinch via a pointer map + hypot distance, +/- buttons
// x1.4 / /1.4, next/prev with wraparound.
export function Gallery({ slides, alt }: { slides: React.ReactNode[]; alt: string }) {
  const t = useTranslations();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState<Pt>({ x: 0, y: 0 });

  const baseSize = useRef({ w: 0, h: 0 });
  const contentRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const pointers = useRef<Map<number, Pt>>(new Map());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const lastTap = useRef(0);
  const moved = useRef(false);

  const clampPos = (s: number, x: number, y: number) => {
    const { w, h } = baseSize.current;
    const mx = Math.max(0, (w * s - window.innerWidth) / 2);
    const my = Math.max(0, (h * s - window.innerHeight) / 2);
    return { x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };

  const apply = (s: number, x: number, y: number) => {
    const clampedScale = Math.min(5, Math.max(1, s));
    setScale(clampedScale);
    setPos(clampPos(clampedScale, x, y));
  };

  const measure = () => {
    const el = contentRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    baseSize.current = { w: r.width, h: r.height };
  };

  useEffect(() => {
    if (!open) return;
    setScale(1);
    setPos({ x: 0, y: 0 });
    const id = requestAnimationFrame(measure);
    closeRef.current?.focus();
    return () => cancelAnimationFrame(id);
  }, [open, index]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowRight") setIndex((i) => (i + 1) % slides.length);
      else if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + slides.length) % slides.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, slides.length]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = false;
    if (pointers.current.size === 1) {
      drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
      pinch.current = null;
    } else if (pointers.current.size === 2) {
      const pts = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), scale };
      drag.current = null;
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const pts = [...pointers.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      moved.current = true;
      apply(pinch.current.scale * (dist / pinch.current.dist), pos.x, pos.y);
    } else if (pointers.current.size === 1 && drag.current && scale > 1) {
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved.current = true;
      apply(scale, drag.current.px + dx, drag.current.py + dy);
    }
  };

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) drag.current = null;
  };

  const onClickImage = () => {
    if (moved.current) {
      moved.current = false;
      return;
    }
    const now = Date.now();
    if (now - lastTap.current < 300) apply(scale > 1 ? 1 : 2.5, 0, 0);
    lastTap.current = now;
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    apply(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), pos.x, pos.y);
  };

  const next = () => setIndex((i) => (i + 1) % slides.length);
  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);

  return (
    <div>
      <div className="flex snap-x snap-mandatory overflow-x-auto rounded-lg bg-card [scrollbar-width:none]">
        {slides.map((slide, i) => (
          <button
            key={i}
            onClick={() => {
              setIndex(i);
              setOpen(true);
            }}
            className="grid aspect-[4/5] w-full flex-none snap-center cursor-zoom-in place-items-center"
            aria-label={`${alt} ${i + 1}`}
          >
            <div className="h-full w-full [&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>svg]:w-4/5">{slide}</div>
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-sm text-mut">{t("zoomh")}</p>

      {open && (
        <div className="fixed inset-0 z-20 grid place-items-center overflow-hidden bg-black/90" role="dialog" aria-modal>
          <div
            className="grid h-full w-full touch-none select-none place-items-center"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            onWheel={onWheel}
            onClick={onClickImage}
          >
            <div
              ref={contentRef}
              style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, cursor: scale > 1 ? "grab" : "zoom-in" }}
              className="[&>img]:max-h-[88vh] [&>img]:max-w-[96vw] [&>svg]:h-auto [&>svg]:w-[min(92vw,78vh)] [&>svg]:rounded-lg [&>svg]:bg-card"
            >
              {slides[index]}
            </div>
          </div>
          <button
            ref={closeRef}
            onClick={() => setOpen(false)}
            aria-label={t("cl")}
            className="absolute right-3 top-[calc(12px+env(safe-area-inset-top,0px))] h-12 w-12 rounded-full border border-white/40 bg-white/15 text-2xl text-white"
          >
            ×
          </button>
          {slides.length > 1 && (
            <>
              <button
                onClick={prev}
                aria-label="Previous"
                className="absolute left-3 top-[calc(50%-24px)] h-12 w-12 rounded-full border border-white/40 bg-white/15 text-2xl text-white"
              >
                ‹
              </button>
              <button
                onClick={next}
                aria-label="Next"
                className="absolute right-3 top-[calc(50%-24px)] h-12 w-12 rounded-full border border-white/40 bg-white/15 text-2xl text-white"
              >
                ›
              </button>
            </>
          )}
          <div className="absolute bottom-[calc(16px+env(safe-area-inset-bottom,0px))] left-1/2 flex -translate-x-1/2 gap-3">
            <button
              onClick={() => apply(scale / 1.4, pos.x, pos.y)}
              aria-label="Zoom out"
              className="h-12 w-12 rounded-full border border-white/40 bg-white/15 text-2xl text-white"
            >
              −
            </button>
            <button
              onClick={() => apply(scale * 1.4, pos.x, pos.y)}
              aria-label="Zoom in"
              className="h-12 w-12 rounded-full border border-white/40 bg-white/15 text-2xl text-white"
            >
              +
            </button>
          </div>
          <div className="absolute bottom-[calc(30px+env(safe-area-inset-bottom,0px))] left-4 text-sm text-white">
            {index + 1} / {slides.length}
          </div>
        </div>
      )}
    </div>
  );
}
