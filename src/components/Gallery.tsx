"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { photoUrl } from "@/lib/photo";
import { Close, Left, Right } from "./icons";

type Photo = { id: string; url: string };
type Point = { x: number; y: number };
type View = { s: number; x: number; y: number };

const REST: View = { s: 1, x: 0, y: 0 };
// The same size on the page and full screen, so opening a photo shows it at once instead of loading it again.
const WIDTH = 1200;
const ROUND = "absolute grid size-12 place-items-center rounded-full border border-white/40 bg-black/60 text-white transition-colors hover:bg-white hover:text-black";

export function Gallery({ photos, alt }: { photos: Photo[]; alt: string }) {
  const t = useTranslations();
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div
        ref={strip}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-sm bg-card [scrollbar-width:none]"
      >
        {photos.map((p, i) => (
          <button key={p.id} onClick={() => setOpen(true)} aria-label={`${t("zoomh")} (${i + 1})`} className="aspect-4/5 w-full flex-none snap-center cursor-zoom-in">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl(p.url, WIDTH)} alt={alt} loading={i ? "lazy" : "eager"} className="size-full object-cover" />
          </button>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="mt-2 grid grid-cols-6 gap-2">
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => strip.current?.scrollTo({ left: i * strip.current.clientWidth })}
              aria-label={`${alt} (${i + 1})`}
              aria-current={i === index}
              className={`aspect-4/5 overflow-hidden rounded-sm border transition-opacity ${i === index ? "border-ink" : "border-transparent opacity-60 hover:opacity-100"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl(p.url, 200)} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {open && <Lightbox photos={photos} alt={alt} start={index} onClose={() => setOpen(false)} />}
    </div>
  );
}

function Lightbox({ photos, alt, start, onClose }: { photos: Photo[]; alt: string; start: number; onClose: () => void }) {
  const t = useTranslations();
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const fingers = useRef(new Map<number, Point>());
  const dragged = useRef(false);
  /** Where a one-finger swipe started. Null once a second finger joins. */
  const swipeFrom = useRef<number | null>(null);
  const [index, setIndex] = useState(start);
  const [view, setView] = useState(REST);

  // Zoom stays between 1x and 5x, and the photo can't be dragged past its own edges.
  const change = (next: (v: View) => View) =>
    setView((v) => {
      const n = next(v);
      const s = Math.min(5, Math.max(1, n.s));
      const mx = Math.max(0, ((image.current?.offsetWidth ?? 0) * s - innerWidth) / 2);
      const my = Math.max(0, ((image.current?.offsetHeight ?? 0) * s - innerHeight) / 2);
      return { s, x: Math.min(mx, Math.max(-mx, n.x)), y: Math.min(my, Math.max(-my, n.y)) };
    });

  const go = (step: number) => {
    setIndex((i) => (i + step + photos.length) % photos.length);
    setView(REST);
  };

  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    // React attaches wheel handlers that can't stop the page from scrolling, so this one is added by hand.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      change((v) => ({ ...v, s: v.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15) }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const from = fingers.current.get(e.pointerId);
    if (!from) return;
    const to = { x: e.clientX, y: e.clientY };
    if (Math.hypot(to.x - from.x, to.y - from.y) > 2) dragged.current = true;
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const spread = Math.hypot(to.x - other.x, to.y - other.y) / Math.hypot(from.x - other.x, from.y - other.y);
      change((v) => ({ ...v, s: v.s * spread }));
    } else {
      change((v) => ({ ...v, x: v.x + to.x - from.x, y: v.y + to.y - from.y }));
    }
    fingers.current.set(e.pointerId, to);
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      aria-label={alt}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-black"
    >
      <div
        className="grid size-full touch-none select-none place-items-center"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          swipeFrom.current = fingers.current.size ? null : e.clientX;
          fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          dragged.current = false;
        }}
        onPointerMove={onMove}
        onPointerUp={(e) => {
          fingers.current.delete(e.pointerId);
          const swipe = swipeFrom.current === null ? 0 : e.clientX - swipeFrom.current;
          if (view.s === 1 && Math.abs(swipe) > 50) go(swipe < 0 ? 1 : -1);
        }}
        onPointerCancel={(e) => fingers.current.delete(e.pointerId)}
        onClick={() => !dragged.current && change((v) => (v.s > 1 ? REST : { ...REST, s: 2.5 }))}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={image}
          src={photoUrl(photos[index].url, WIDTH)}
          alt={alt}
          draggable={false}
          className="max-h-dvh max-w-full"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, cursor: view.s > 1 ? "grab" : "zoom-in" }}
        />
      </div>
      <button onClick={() => dialog.current?.close()} aria-label={t("cl")} className={`${ROUND} right-4 top-4`}>
        <Close />
      </button>
      {photos.length > 1 && (
        <>
          <button onClick={() => go(-1)} aria-label={t("prev")} className={`${ROUND} left-4 top-1/2 -translate-y-1/2`}>
            <Left />
          </button>
          <button onClick={() => go(1)} aria-label={t("next")} className={`${ROUND} right-4 top-1/2 -translate-y-1/2`}>
            <Right />
          </button>
        </>
      )}
    </dialog>
  );
}
