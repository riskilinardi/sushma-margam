"use client";

import { useId, useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Wish } from "@/lib/guestbook";
import { Flame } from "./WishFlame";
import { tally } from "./WishLamps";

// The smallest and largest size for the words, in pixels.
const SMALLEST = 12;
const LARGEST = 22;

// How long the light takes to spread across the board, in seconds.
const SPREAD = 1.8;

type WishBoardProps = {
  open: boolean;
  wishes: Wish[];
  // The id of the flames' gradient.
  flame: string;
  onClose: () => void;
};

// Every wish at once, pinned up together on one board. The words take the
// largest size that fits them all on the screen, down to one still easy to
// read; past that the board scrolls. As it opens the flames catch one after
// another, spreading out from the top like lamps being lit down a hall.
export function WishBoard({ open, wishes, flame, onClose }: WishBoardProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const title = useId();

  useLayoutEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) {
      element.showModal();
      fit(board.current!);
      light(board.current!);
    }
    if (!open) {
      if (element.open) element.close();
      delete board.current!.dataset.lit;
    }
  }, [open]);

  // Fit again as wishes arrive or the screen turns.
  useLayoutEffect(() => {
    if (!open) return;
    const element = board.current!;
    fit(element);
    const observer = new ResizeObserver(() => fit(element));
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, wishes]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      onClose={onClose}
      className="wish-board-sheet m-0 h-dvh max-h-none w-full max-w-none bg-maroon-950 p-0 text-ivory"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 px-5 pt-4 pb-3 lg:px-10 lg:pt-6">
          <div className="min-w-0">
            <h2
              id={title}
              className="text-gilded font-display text-lg tracking-[0.2em] uppercase lg:text-2xl"
            >
              Wishes for Sushma
            </h2>
            <p className="mt-1 font-display text-[0.62rem] tracking-[0.3em] text-gold-200/85 uppercase lg:text-xs">
              {tally(wishes.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-gold-500/40 text-gold-200"
          >
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </header>
        <div
          aria-hidden="true"
          className="mx-5 h-2.5 shrink-0 zari-band text-gold-500/40 lg:mx-10"
        />

        <div
          ref={board}
          className="wish-board page-scroll flex min-h-0 flex-1 flex-col px-4 pt-5 pb-8 lg:px-10"
        >
          <div
            className="board-columns mx-auto my-auto w-full"
            style={{ "--count": wishes.length } as CSSProperties}
          >
            {wishes.map((wish) => (
              <figure key={wish.id} className="board-card text-center">
                <Flame gradient={flame} className="board-flame" />
                <blockquote className="leading-snug text-pretty wrap-anywhere whitespace-pre-line text-ivory/90">
                  {wish.message.replace(/\n{3,}/g, "\n\n")}
                </blockquote>
                <figcaption className="mt-[0.35em] text-[0.9em] wrap-anywhere text-gold-200 italic">
                  — {wish.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}

// The largest size, to half a pixel, at which every wish fits on the board.
function fit(board: HTMLElement) {
  let low = SMALLEST;
  let high = LARGEST;
  while (high - low > 0.5) {
    const size = (low + high) / 2;
    board.style.fontSize = `${size}px`;
    if (board.scrollHeight > board.clientHeight) high = size;
    else low = size;
  }
  board.style.fontSize = `${low}px`;
}

// Each card's flame catches in turn, sooner the nearer it is to the top
// middle of the board. Cards below the fold are lit by the time they are
// scrolled to.
function light(board: HTMLElement) {
  const view = board.getBoundingClientRect();
  const reach = Math.hypot(view.width / 2, view.height);
  for (const card of board.querySelectorAll<HTMLElement>(".board-card")) {
    const box = card.getBoundingClientRect();
    const distance = Math.hypot(
      box.left + box.width / 2 - (view.left + view.width / 2),
      box.top - view.top,
    );
    const at = Math.min(distance / reach, 1) * SPREAD;
    card.style.setProperty("--at", `${at.toFixed(2)}s`);
  }
  board.dataset.lit = "";
}
