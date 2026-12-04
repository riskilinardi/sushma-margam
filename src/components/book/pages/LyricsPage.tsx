"use client";

import { useSyncExternalStore } from "react";
import { Emblem } from "@/components/ui/Emblem";
import {
  programme,
  songs,
  type LyricLine,
  type ProgrammeItem,
  type Verse,
} from "@/content/programme";
import { useBook } from "../Book";
import { labelClass } from "./PageHeading";

// Which song is open. A piece's page chooses its song when its lyrics are
// asked for.
let chosen = songs[0].slug;
const listeners = new Set<() => void>();

export function chooseSong(slug: string) {
  if (slug === chosen) return;
  chosen = slug;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

// Every song in one songbook. The numbered diamonds on the gold thread
// switch songs, and only the lyrics themselves scroll. On a wide screen the
// words face their meaning across a gold rule, like a bilingual edition.
export function LyricsPage() {
  const slug = useSyncExternalStore(
    subscribe,
    () => chosen,
    () => songs[0].slug,
  );
  const { back, goTo } = useBook();
  const index = songs.findIndex((song) => song.slug === slug);
  const song = songs[index];
  // Numbered as in the programme, so a song and its piece match.
  const numberOf = (item: ProgrammeItem) => programme.indexOf(item) + 1;
  const step = (by: number) =>
    chooseSong(songs[(index + by + songs.length) % songs.length].slug);

  return (
    <div className="mx-auto flex h-full max-w-lg flex-col text-center lg:max-w-4xl">
      <header>
        <p className={labelClass}>The Songs</p>
        <h2
          data-glint
          className="mt-1 text-gilded font-display text-[1.75rem] leading-tight uppercase lg:text-4xl"
        >
          Lyrics
        </h2>
      </header>

      <div
        role="tablist"
        aria-label="Songs"
        data-settle
        className="relative mx-auto mt-4 flex items-center gap-2.5 before:absolute before:inset-x-3 before:top-1/2 before:h-px before:bg-gold-500/35"
      >
        {songs.map((item) => (
          <button
            key={item.slug}
            type="button"
            role="tab"
            aria-selected={item.slug === slug}
            aria-controls="lyrics"
            aria-label={item.name}
            onClick={() => chooseSong(item.slug)}
            className="group relative grid size-8 place-items-center"
          >
            <span className="absolute inset-1.5 rotate-45 border border-gold-500 bg-maroon-950 transition-colors group-aria-selected:bg-gold-500" />
            {/* Trimmed to the digits' own height, or Cinzel's tall line box
                leaves them sitting high in the diamond. */}
            <span className="relative font-display text-[0.6rem] leading-none text-gold-200 [text-box:trim-both_cap_alphabetic] group-aria-selected:font-bold group-aria-selected:text-maroon-950">
              {numberOf(item)}
            </span>
          </button>
        ))}
      </div>

      <div
        data-settle
        className="mx-auto mt-3 flex w-full max-w-lg items-center justify-between gap-2"
      >
        <StepButton label="Previous song" onClick={() => step(-1)} flipped />
        <div className="min-w-0">
          <h3 className="text-2xl leading-tight text-balance">{song.name}</h3>
          <p className={`mt-1 ${labelClass}`}>
            {String(numberOf(song)).padStart(2, "0")} · {song.kind}
          </p>
        </div>
        <StepButton label="Next song" onClick={() => step(1)} />
      </div>

      {/* The woven border, knotted at the song's emblem. */}
      <div
        aria-hidden="true"
        className="mx-auto mt-2 flex w-full max-w-xs shrink-0 items-center gap-2 text-gold-500"
      >
        <span className="h-3 flex-1 zari-band opacity-60" />
        <Emblem key={slug} name={song.emblem} className="size-7" />
        <span className="h-3 flex-1 zari-band opacity-60" />
      </div>

      <div
        id="lyrics"
        key={slug}
        role="tabpanel"
        aria-label={song.name}
        data-settle
        className="page-scroll min-h-0 flex-1"
      >
        <div className="py-5">
          {withRefrains(song.lyrics).map((verse, i) => (
            <VerseLines key={i} verse={verse} first={i === 0} />
          ))}
        </div>
      </div>

      {/* Over to the piece this song belongs to, so a guest can go between
          the two without leafing through the book. */}
      <button
        type="button"
        onClick={() => goTo(song.name)}
        className="mx-auto mt-1 inline-flex shrink-0 items-center gap-1.5 py-1 font-display text-[0.6rem] tracking-[0.2em] text-gold-200 uppercase"
      >
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="size-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M10 3L5 8l5 5" />
        </svg>
        {back?.name === song.name ? "Back to" : "About"} {song.name}
      </button>
    </div>
  );
}

type SungLine = LyricLine & { again: boolean };

// A line the song has already sung comes back as a refrain, without its
// meaning a second time.
function withRefrains(lyrics: Verse[]) {
  const sung = new Set<string>();
  return lyrics.map((verse) => ({
    ...verse,
    lines: verse.lines.map((line): SungLine => {
      const again = sung.has(line.transliteration);
      sung.add(line.transliteration);
      return { ...line, again };
    }),
  }));
}

type SungVerse = Omit<Verse, "lines"> & { lines: SungLine[] };

type VerseLinesProps = {
  verse: SungVerse;
  first: boolean;
};

function VerseLines({ verse, first }: VerseLinesProps) {
  return (
    <section className={first ? undefined : "mt-9"}>
      <VerseHead verse={verse} first={first} />

      <ol className="relative space-y-5 lg:space-y-4 lg:before:absolute lg:before:inset-y-1 lg:before:left-1/2 lg:before:w-px lg:before:bg-gold-500/25">
        {verse.lines.map((line, i) => (
          <li
            key={i}
            className="lg:grid lg:grid-cols-2 lg:items-baseline lg:gap-x-12"
          >
            {line.again ? (
              <p className="text-lg whitespace-pre-line text-gold-200/90 italic lg:text-right">
                {line.transliteration}
              </p>
            ) : (
              <>
                <p className="text-xl lg:text-right lg:text-2xl">
                  {/* Lines that share a meaning each wrap on their own. */}
                  {line.transliteration.split("\n").map((part, j, parts) => (
                    <span key={j} className="block text-balance">
                      {marked(part, verse.syllable, i === 0 && j === 0)}
                      {line.times && j === parts.length - 1 && (
                        <Times count={line.times} />
                      )}
                    </span>
                  ))}
                </p>
                <p className="mt-0.5 text-balance text-gold-200/85 italic lg:mt-0 lg:text-left lg:text-lg">
                  {line.meaning}
                </p>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

// Above a verse: the syllable it salutes, large; or what it is, where the
// notes say; or, between verses, a small diamond.
function VerseHead({ verse, first }: VerseLinesProps) {
  if (verse.syllable) {
    return (
      <p
        aria-hidden="true"
        className="mb-4 flex items-center justify-center gap-3 font-display text-4xl leading-none uppercase lg:text-5xl"
      >
        <span className="h-px w-8 bg-linear-to-r from-transparent to-gold-500/70" />
        <span className="text-gilded">{verse.syllable}</span>
        <span className="h-px w-8 bg-linear-to-l from-transparent to-gold-500/70" />
      </p>
    );
  }
  if (verse.title) return <p className={`mb-5 ${labelClass}`}>{verse.title}</p>;
  if (first) return null;
  return (
    <span
      aria-hidden="true"
      className="mx-auto -mt-3 mb-6 block size-1.5 rotate-45 bg-gold-500/60"
    />
  );
}

// The verse's syllable in gold where it is sung: at the start of the
// verse's opening word, and where the refrain names it alone.
function marked(text: string, syllable: string | undefined, opening: boolean) {
  if (!syllable) return text;
  const gold = (part: string, key: number) => (
    <span key={key} className="text-gold-200">
      {part}
    </span>
  );
  return text.split(" ").flatMap((word, i) => {
    const space = i > 0 ? " " : "";
    if (word === syllable) return [space, gold(word, i)];
    if (opening && i === 0 && word.startsWith(syllable)) {
      return [gold(syllable, i), word.slice(syllable.length)];
    }
    return [space + word];
  });
}

function Times({ count }: { count: number }) {
  return (
    <span className="ml-2 inline-block -translate-y-0.5 rounded-full border border-gold-500/50 px-1.5 align-middle font-display text-[0.6rem] leading-4 tracking-widest text-gold-200">
      <span aria-hidden="true">×{count}</span>
      <span className="sr-only">, sung {count} times</span>
    </span>
  );
}

type StepButtonProps = {
  label: string;
  onClick: () => void;
  flipped?: boolean;
};

function StepButton({ label, onClick, flipped }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-9 shrink-0 place-items-center rounded-full text-gold-200"
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={`size-4 ${flipped ? "rotate-180" : ""}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      >
        <path d="M6 3l5 5-5 5" />
      </svg>
    </button>
  );
}
