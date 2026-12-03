"use client";

import { useState } from "react";
import { Emblem } from "@/components/ui/Emblem";
import { programme } from "@/content/programme";
import { useBook } from "../Book";
import { Page } from "./Page";

// The whole Margam on one page, strung on the gold thread. Each piece opens
// its own page. Where there is a mouse and room beside the list, the piece
// under the pointer has its emblem drawn large there, with what it is.
export function ProgrammePage() {
  const { goTo } = useBook();
  const [shown, setShown] = useState(programme[0]);

  return (
    <Page
      eyebrow="The Repertoire"
      title="Programme"
      className="max-w-sm lg:max-w-md lg:pointer-fine:max-w-3xl"
    >
      <p className="text-sm text-ivory/70 italic lg:text-base">
        <span className="pointer-fine:hidden">Tap</span>
        <span className="hidden pointer-fine:inline">Choose</span> a piece to
        read about it
      </p>

      <div className="mt-4 lg:mt-6 lg:pointer-fine:grid lg:pointer-fine:grid-cols-[1fr_14rem] lg:pointer-fine:items-center lg:pointer-fine:gap-14">
        <ol
          data-thread
          className="relative ml-1 space-y-1 before:absolute before:inset-y-3 before:left-[4.5px] before:w-px before:origin-top before:bg-gold-500/40"
        >
          {programme.map((item, index) => (
            <li key={item.slug} data-settle>
              <button
                type="button"
                onClick={() => goTo(item.name)}
                onPointerEnter={() => setShown(item)}
                onFocus={() => setShown(item)}
                className="group relative flex w-full items-baseline gap-3 py-1 pl-7 text-left"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-3 left-0 size-2.5 rotate-45 border border-gold-500 bg-maroon-950 transition-colors group-hover:bg-gold-500 lg:top-3.5"
                />
                <span className="font-display text-[0.65rem] text-gold-200 lg:text-xs">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-lg leading-snug transition-colors group-hover:text-gold-200 lg:text-xl">
                  {item.name}
                </span>
                <span className="ml-auto shrink-0 font-display text-[0.62rem] tracking-[0.12em] text-ivory/70 uppercase lg:text-[0.68rem]">
                  {item.kind}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <div
          aria-hidden="true"
          className="hidden flex-col items-center lg:pointer-fine:flex"
        >
          <div className="relative grid size-52 place-items-center">
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgb(255_190_110/0.12),transparent)]" />
            <Emblem
              key={shown.slug}
              name={shown.emblem}
              className="programme-emblem relative size-40 text-gold-500"
            />
          </div>
          <p
            key={shown.tagline}
            className="mt-2 animate-[settle-rise_0.6s_cubic-bezier(0.2,0.7,0.2,1)_both] text-lg text-gold-200 italic"
          >
            {shown.tagline}
          </p>
        </div>
      </div>
    </Page>
  );
}
