"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./reading.css";

// How far the edges fade, in pixels, as set in reading.css.
const FADE_ABOVE = 24;
const FADE_BELOW = 40;

type ReadingProps = {
  // Places the box. It must be positioned, as the read-on mark sits at its
  // foot.
  className: string;
  children: ReactNode;
  // Kept at the foot in place of the read-on mark, such as the guestbook's
  // button.
  foot?: ReactNode;
};

// Text that scrolls inside its page. Its edges fade only where there is
// more to read, and while there is more below, a mark at the foot brings up
// the next part. As it scrolls it sets --read on its box, rising from 0 to 1
// over the first third of its height, for pages that dim what lies behind
// the words.
export function Reading({ className, children, foot }: ReadingProps) {
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const element = panel.current!;
    function check() {
      const { scrollTop, scrollHeight, clientHeight } = element;
      const read = Math.min(1, scrollTop / (clientHeight / 3));
      box.current!.style.setProperty("--read", read.toFixed(3));
      element.toggleAttribute("data-scrolled", scrollTop > 4);
      setMore(scrollHeight - scrollTop - clientHeight > 4);
    }
    const observer = new ResizeObserver(check);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    element.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", check);
    };
  }, []);

  // The parts of a page are the ones it settles in by. The first that isn't
  // wholly in view comes up to the top; one that already starts near the
  // top is long, and is read on a screen at a time.
  function readOn() {
    const element = panel.current!;
    const view = element.getBoundingClientRect();
    const fold = view.top + element.clientHeight - FADE_BELOW;
    const next = [
      ...element.querySelectorAll<HTMLElement>("[data-settle]"),
    ].find((part) => part.getBoundingClientRect().bottom > fold);
    const top = next ? next.getBoundingClientRect().top - view.top : 0;
    const distance =
      top > element.clientHeight * 0.2
        ? top - FADE_ABOVE
        : element.clientHeight * 0.7;
    element.scrollBy({ top: distance, behavior: "smooth" });
  }

  return (
    <div ref={box} className={className}>
      <div ref={panel} data-more={more || undefined} className="reading">
        {children}
      </div>
      {foot ??
        (more && (
          <button
            type="button"
            aria-label="Read on"
            onClick={readOn}
            className="read-on absolute inset-x-0 bottom-0 mx-auto grid size-8 place-items-center text-gold-200"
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
        ))}
    </div>
  );
}
