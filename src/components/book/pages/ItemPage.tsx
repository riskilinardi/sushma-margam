import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Emblem } from "@/components/ui/Emblem";
import type { ProgrammeItem } from "@/content/programme";
import { LyricsLink } from "./LyricsLink";
import { Motes } from "./Motes";
import { labelClass } from "./PageHeading";
import { Reading } from "./Reading";
import "./piece.css";

type ItemPageProps = {
  item: ProgrammeItem;
  number: number;
};

// One page for each piece: her photo on its own black studio background,
// lit from above like a stage, with the piece's emblem in the corner and
// what the piece is and what to watch for beneath her. On a phone the words
// rise over her as they're scrolled, and the stage dims behind them, and
// the heading starts in the same place on every page but Mangalam's, the
// last, where it waits beneath her so her ankle bells can be seen. On a
// wide screen the words stand beside her, and her whole pose is in view.
export function ItemPage({ item, number }: ItemPageProps) {
  const facts = [
    { term: "Raagam", value: item.raagam },
    { term: "Taalam", value: item.taalam },
    { term: "Composer", value: item.composer },
  ].filter((fact) => fact.value);

  const { image, alt, figure, phone } = item.photo;
  const [left, top, right, bottom] = figure;
  const whole = phone === "whole";
  // The photo cuts her off at the foot, so on a wide screen she runs off
  // the bottom of the page instead of standing on its floor.
  const cut = bottom > 0.98;
  // Where she is in the photo, for piece.css to place her by.
  const stage = {
    "--aspect": image.width / image.height,
    "--figure-x": (left + right) / 2,
    "--figure-y": (top + bottom) / 2,
    "--figure-top": top,
    "--figure-width": right - left,
    "--figure-height": bottom - top,
    ...(!whole && {
      "--at-x": phone.at[0],
      "--at-y": phone.at[1],
      "--zoom": phone.zoom,
    }),
  } as CSSProperties;

  return (
    <div
      data-whole={whole || undefined}
      data-cut={cut || undefined}
      style={stage}
      className="piece absolute inset-0 overflow-hidden bg-black"
    >
      <div className="piece-photo absolute inset-0">
        <Image src={image} alt={alt} sizes="(min-width: 64rem) 50vw, 100vw" />
        {!cut && <div aria-hidden="true" className="piece-floor" />}
      </div>
      <div aria-hidden="true" className="piece-light absolute inset-0" />
      <div className="absolute inset-x-0 top-0 h-1/2">
        <Motes count={12} />
      </div>
      <Emblem
        name={item.emblem}
        className="absolute top-[4%] right-[5%] size-14 text-gold-500 lg:top-10 lg:right-[8%] lg:size-20"
      />

      <Reading className="piece-text">
        <div className="piece-words lg:text-lg">
          <header data-settle className="border-l border-gold-500/70 pl-3">
            <p className={labelClass}>
              {String(number).padStart(2, "0")} · {item.kind}
            </p>
            <h2
              data-glint
              className="mt-1.5 text-gilded font-display text-[1.75rem] leading-[1.08] uppercase lg:text-4xl"
            >
              {item.name}
            </h2>
            <p className="mt-0.5 text-lg text-gold-200 italic lg:mt-1 lg:text-xl">
              {item.tagline}
            </p>
          </header>

          {facts.length > 0 && (
            <dl
              data-settle
              className="mt-3 flex gap-x-5 border-y border-gold-500/25 py-2 pl-3.5"
            >
              {facts.map(({ term, value }) => (
                <div key={term}>
                  <dt className="font-display text-[0.62rem] tracking-[0.25em] text-gold-200/85 uppercase">
                    {term}
                  </dt>
                  <dd className="mt-0.5 leading-tight">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <p data-settle className="mt-3 pl-3.5 leading-snug text-ivory/90">
            {item.story}
          </p>
          {item.listen && <Callout label="Listen for">{item.listen}</Callout>}
          {item.watch && <Callout label="Watch for">{item.watch}</Callout>}
          {item.lyrics && (
            <LyricsLink
              slug={item.slug}
              opening={item.lyrics[0].lines[0].transliteration}
            />
          )}
        </div>
      </Reading>
    </div>
  );
}

// What guests look for while she dances, set apart so it is easy to find.
function Callout({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      data-settle
      className="mt-3 ml-3.5 border-l-2 border-gold-500 bg-linear-to-r from-gold-500/12 to-gold-500/3 px-3 py-2"
    >
      <p className="font-display text-[0.62rem] tracking-[0.3em] text-gold-200 uppercase">
        {label}
      </p>
      <p className="mt-0.5 leading-snug text-ivory/90">{children}</p>
    </div>
  );
}
