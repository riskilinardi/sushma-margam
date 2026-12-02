"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { Chapter, Thanks } from "@/content/thanks";
import { PageHeading } from "./PageHeading";
import "./letter.css";

const NUMERALS = ["I", "II", "III", "IV"];

type LetterPageProps = {
  chapter: Chapter;
  number: number;
};

// A page of Sushma's thank-yous. On a phone each name sits above her words;
// on a wide screen the names stand to the left of a gold rule, as credits do
// in a printed programme. A chapter that runs longer than the screen
// scrolls rather than shrinking her words, with a mark at the foot while
// there is more to read.
export function LetterPage({ chapter, number }: LetterPageProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const more = useMoreBelow(scroller);

  function readOn() {
    const box = scroller.current!;
    box.scrollBy({ top: box.clientHeight * 0.7, behavior: "smooth" });
  }

  return (
    <>
      <div ref={scroller} className="page-scroll flex h-full flex-col">
        <div className="mx-auto my-auto w-full max-w-md py-5 lg:max-w-3xl">
          <PageHeading
            eyebrow={`From Sushma · ${NUMERALS[number - 1]}`}
            title={chapter.title}
          />
          <ul className="mt-7 space-y-6 lg:mt-10 lg:space-y-8">
            {chapter.thanks.map((thanks) => (
              <Entry key={thanks.to} thanks={thanks} />
            ))}
          </ul>
        </div>
      </div>
      {more && (
        <button
          type="button"
          aria-label="Read on"
          onClick={readOn}
          className="letter-more absolute inset-x-0 bottom-0 mx-auto grid size-8 place-items-center text-gold-200"
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <path d="M3 6l5 5 5-5" />
          </svg>
        </button>
      )}
    </>
  );
}

// Whether part of the page is still below the fold.
function useMoreBelow(scroller: RefObject<HTMLDivElement | null>) {
  const [more, setMore] = useState(false);

  useEffect(() => {
    const box = scroller.current!;
    const check = () =>
      setMore(box.scrollHeight - box.scrollTop - box.clientHeight > 8);
    const observer = new ResizeObserver(check);
    observer.observe(box);
    observer.observe(box.firstElementChild!);
    box.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", check);
    };
  }, [scroller]);

  return more;
}

function Entry({ thanks }: { thanks: Thanks }) {
  return (
    <li
      data-settle
      className="letter-entry lg:grid lg:grid-cols-[2fr_3fr] lg:gap-x-8"
    >
      <div className="lg:pt-1 lg:text-right">
        <h3 className="font-display text-[0.8rem] leading-snug tracking-[0.2em] text-balance text-gold-200 uppercase">
          {thanks.to}
        </h3>
        {thanks.aside && (
          <p className="mt-0.5 text-sm text-ivory/70 italic">
            {thanks.href ? (
              <a
                href={thanks.href}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-gold-500/50 underline-offset-4 transition-colors hover:text-gold-200"
              >
                {thanks.aside}
              </a>
            ) : (
              thanks.aside
            )}
          </p>
        )}
      </div>
      <div className="letter-words mt-2 space-y-2 pl-4 text-[1.0625rem] leading-snug text-ivory/90 lg:mt-0 lg:pl-6 lg:text-lg">
        {thanks.words.map((paragraph) => (
          <p key={paragraph}>{withQuotes(paragraph)}</p>
        ))}
      </div>
    </li>
  );
}

// What she quotes (her dad's question, a song title) is set in gold.
// An apostrophe inside a quote, as in ‘I’m That Girl’, doesn't end it.
function withQuotes(text: string) {
  return text.split(/(“[^”]+”|‘.+?’(?!\w))/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="text-gold-200 italic">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
