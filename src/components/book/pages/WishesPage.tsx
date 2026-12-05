"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FormEvent,
} from "react";
import { buttonClass } from "@/components/ui/Button";
import { addWish, useGuestbook, type Wish } from "@/lib/guestbook";
import { useIsCurrent, useIsNearby } from "../Book";
import { sparkToLamp } from "../fx/spark";
import { labelClass, PageHeading } from "./PageHeading";
import { Reading } from "./Reading";
import { WishBoard } from "./WishBoard";
import { Flame, FlameGradient } from "./WishFlame";
import { tally, WishLamps } from "./WishLamps";
import "./wishes.css";

const MAX_NAME = 60;
const MAX_WISH = 500;

// The newest wishes' flames flicker; older ones burn steady, so a long
// evening of wishes stays light on a phone.
const FLICKERING = 30;

const fieldClass =
  "mt-1.5 block w-full rounded-sm border border-gold-500/30 bg-maroon-900/70 px-3 py-2.5 text-base text-ivory placeholder:text-ivory/40 focus:border-gold-200 focus:outline-none";

// The wishes stand in two columns on a phone and three on a wide screen,
// no more than there are wishes, so the first one or two sit in the middle.
const WIDE = "(width >= 64rem)";
const widths = ["lg:max-w-md", "lg:max-w-3xl", "lg:max-w-5xl"];

function useWide() {
  return useSyncExternalStore(
    (changed) => {
      const query = matchMedia(WIDE);
      query.addEventListener("change", changed);
      return () => query.removeEventListener("change", changed);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );
}

// Each wish joins whichever column is shorter when it arrives, judged by
// its length, so the columns stay even and a new wish never moves the ones
// already there. Each column lists its wishes newest first.
function intoColumns(wishes: Wish[], count: number) {
  const columns = Array.from({ length: count }, () => ({
    length: 0,
    cards: [] as { wish: Wish; index: number }[],
  }));
  for (let index = wishes.length - 1; index >= 0; index--) {
    const shortest = columns.reduce((a, b) => (b.length < a.length ? b : a));
    shortest.cards.unshift({ wish: wishes[index], index });
    // A card's flame, padding and name count for about 80 letters.
    shortest.length += 80 + wishes[index].message.length;
  }
  return columns.map((column) => column.cards);
}

// The guestbook. Each wish is a card lit by its own flame, and lights a lamp
// on the arch over the heading. Wishes arrive live; one that arrives while
// the page is open, such as the guest's own, glows as it comes in and sends
// a spark up to its lamp. Guests can write once the guestbook is opened from
// /admin on the day, and the wishes stay after it closes.
export function WishesPage() {
  const { wishes, open, show } = useGuestbook(useIsNearby());
  const current = useIsCurrent();
  const [writing, setWriting] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const flame = useId();
  const wide = useWide();
  const count = wishes?.length ?? 0;
  // After the evening the guestbook is closed and its wishes stay.
  const over = !open && count > 0;

  // How many wishes there were when the page was arrived at; any since are
  // new.
  const [arrival, setArrival] = useState({
    current,
    count: wishes ? count : null,
  });
  if (arrival.current !== current || (arrival.count === null && wishes)) {
    setArrival({ current, count: wishes ? count : null });
  }
  const arrived = arrival.count ?? count;
  const fresh = current ? count - arrived : 0;

  const columnCount = Math.min(wide ? 3 : 2, count);
  const columns = intoColumns(wishes ?? [], columnCount);
  const narrow = !wide && columnCount === 2;
  // Writing and reading them all, kept at the foot of the page.
  const footed = open || count > 0;

  function sent(wish: Wish) {
    setWriting(false);
    // Back to the top, to see it arrive under the arch.
    page.current?.closest(".reading")?.scrollTo({ top: 0 });
    show(wish);
  }

  return (
    <>
      <Reading
        className={`relative h-full ${footed ? "wishes-footed" : ""}`}
        foot={
          footed ? (
            <Foot
              onWrite={open ? () => setWriting(true) : undefined}
              onReadAll={count > 0 ? () => setBoardOpen(true) : undefined}
            />
          ) : undefined
        }
      >
        <div
          ref={page}
          className={`mx-auto flex w-full flex-1 flex-col text-center ${footed ? "pb-20" : "pb-4"}`}
        >
          <FlameGradient id={flame} />
          {/* The arch of lamps stands on the heading's ornament. */}
          <div className="relative pt-8 lg:pt-24">
            <WishLamps
              lit={wishes ? count : null}
              arrived={arrived}
              className="absolute bottom-0 left-1/2 w-62 -translate-x-1/2 lg:w-[26rem]"
            />
            <PageHeading eyebrow="Guestbook" title="Wishes" />
          </div>
          {/* On a phone, once there are wishes, the count says it instead. */}
          <p
            data-settle
            className={`mx-auto mt-3 max-w-md text-lg text-balance text-ivory/75 italic ${count > 0 ? "max-lg:hidden" : ""}`}
          >
            {over
              ? "Words left for Sushma on her big night."
              : "Leave a few words for Sushma on her big night."}
            {open && " Each wish lights a lamp."}
          </p>
          {count > 0 && (
            <p
              data-settle
              className="mt-3.5 font-display text-[0.62rem] tracking-[0.3em] text-gold-200/85 uppercase lg:mt-2.5 lg:text-xs"
            >
              {tally(count)}
            </p>
          )}

          {!open && wishes?.length === 0 && <Closed />}
          {open && wishes?.length === 0 && (
            // An unlit card, waiting.
            <div
              data-settle
              className="wish-waiting mx-auto mt-12 w-full max-w-md px-5 pt-7 pb-5 lg:mt-14"
            >
              <svg
                viewBox="-10 -25 20 26"
                aria-hidden="true"
                className="absolute -top-3.5 left-1/2 h-6 w-[1.125rem] -translate-x-1/2 text-gold-500/60"
              >
                <path
                  d="M0 0C6-2.5 7-11 0-23C-7-11-6-2.5 0 0Z"
                  fill="var(--maroon-900)"
                  stroke="currentColor"
                  strokeDasharray="2 2"
                />
              </svg>
              <p className="text-lg text-ivory/70 italic">
                The first wish will light the first lamp.
              </p>
            </div>
          )}
          {count > 0 && (
            <div
              className={`mx-auto mt-8 flex w-full max-w-md items-start gap-3 lg:mt-12 lg:gap-6 ${widths[columnCount - 1]}`}
            >
              {columns.map((column, c) => (
                <div
                  key={c}
                  className={`flex min-w-0 flex-1 flex-col lg:gap-9 ${narrow ? "gap-6" : "gap-8"}`}
                >
                  {column.map(({ wish, index }) => (
                    <WishCard
                      key={wish.id}
                      wish={wish}
                      index={index}
                      lamp={count - 1 - index}
                      fresh={index < fresh}
                      narrow={narrow}
                      flame={flame}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </Reading>
      {open && (
        <WishSheet
          open={writing}
          onSent={sent}
          onClose={() => setWriting(false)}
        />
      )}
      {count > 0 && (
        <WishBoard
          open={boardOpen}
          wishes={wishes!}
          flame={flame}
          onClose={() => setBoardOpen(false)}
        />
      )}
    </>
  );
}

type WishCardProps = {
  wish: Wish;
  // Its place in the list, newest first.
  index: number;
  // The lamp it lit on the arch.
  lamp: number;
  // It arrived while the page was open.
  fresh: boolean;
  // Half the width, in two columns on a phone.
  narrow: boolean;
  // The id of the flames' gradient.
  flame: string;
};

function WishCard({ wish, index, lamp, fresh, narrow, flame }: WishCardProps) {
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    if (fresh) return sparkToLamp(card.current!, lamp);
  }, [fresh, lamp]);

  return (
    <figure
      ref={card}
      data-settle
      data-new={fresh || undefined}
      data-flicker={index < FLICKERING || undefined}
      data-narrow={narrow || undefined}
      className={`wish-card ${narrow ? "px-3 pt-5 pb-3" : "px-5 pt-6 pb-4"}`}
      style={
        {
          "--card": Math.min(index, 10),
          // Each flame keeps a pace of its own.
          "--flicker": `${1.6 + (wish.id % 7) * 0.13}s`,
        } as CSSProperties
      }
    >
      <Flame gradient={flame} className="wish-flame" />
      <blockquote
        className={`text-pretty wrap-anywhere whitespace-pre-line text-ivory/95 ${narrow ? "text-[0.97rem] leading-[1.38]" : "text-lg leading-[1.45]"}`}
      >
        {wish.message.replace(/\n{3,}/g, "\n\n")}
      </blockquote>
      <figcaption
        className={`wrap-anywhere text-gold-200 italic ${narrow ? "mt-1.5 text-[0.9rem]" : "mt-2.5"}`}
      >
        — {wish.name}
      </figcaption>
    </figure>
  );
}

type FootProps = {
  // Given while the guestbook is open.
  onWrite?: () => void;
  // Given once there are wishes.
  onReadAll?: () => void;
};

// Kept at the foot of the page, over the wishes as they scroll by.
function Foot({ onWrite, onReadAll }: FootProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-2.5">
      {onWrite && (
        <button
          type="button"
          data-settle
          onClick={onWrite}
          className={`wish-pill pointer-events-auto ${buttonClass("solid")}`}
        >
          Write a wish
        </button>
      )}
      {onReadAll && (
        <button
          type="button"
          data-settle
          onClick={onReadAll}
          className={`wish-pill wish-pill-quiet pointer-events-auto ${buttonClass()}`}
        >
          All wishes
        </button>
      )}
    </div>
  );
}

// Before the guestbook opens: a blank page with its ruled lines, waiting.
function Closed() {
  return (
    <div
      data-settle
      className="flex flex-1 flex-col items-center justify-center pb-[8cqh]"
    >
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="size-9 text-gold-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      >
        <path d="M28 3C17 5 9 13 6 27" />
        <path d="M28 3C29 13 22 21 8.5 21.5" />
        <path d="M24 8 14 18" />
        <path d="M4 30h9" />
      </svg>
      <p className="mt-4 text-lg text-balance text-ivory/80 italic">
        The guestbook opens on the evening of the performance.
      </p>
      <div
        aria-hidden="true"
        className="mt-6 w-full max-w-60 space-y-5 [mask-image:linear-gradient(#000,transparent)]"
      >
        {[0, 1, 2, 3].map((line) => (
          <span
            key={line}
            className="block border-b border-dotted border-gold-500/50"
          />
        ))}
      </div>
    </div>
  );
}

type WishSheetProps = {
  open: boolean;
  onSent: (wish: Wish) => void;
  onClose: () => void;
};

// The form, over the page. Near the top on a phone, so the keyboard leaves
// it in view. Closing it keeps what was written, in case it was by mistake.
function WishSheet({ open, onSent, onClose }: WishSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [left, setLeft] = useState(MAX_WISH);

  useEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) {
      element.showModal();
      element.querySelector("input")?.focus();
    }
    if (!open && element.open) element.close();
  }, [open]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    // Left empty by people; bots fill in every field.
    if (fields.get("website")) return onClose();

    setSending(true);
    setFailed(false);
    try {
      const wish = await addWish(
        String(fields.get("name")),
        String(fields.get("message")),
      );
      form.reset();
      setLeft(MAX_WISH);
      onSent(wish);
    } catch {
      setFailed(true);
    }
    setSending(false);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      onClose={onClose}
      // A tap on the dimmed backdrop lands on the dialog itself.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="wish-sheet mx-auto mt-[max(1rem,6svh)] mb-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-gold-500/40 bg-maroon-950 p-0 text-ivory lg:my-auto"
    >
      <form onSubmit={send} className="px-6 pt-5 pb-6">
        <header className="flex items-center justify-between gap-4">
          <h2
            id={title}
            className="text-gilded font-display tracking-[0.18em] uppercase sm:text-lg sm:tracking-[0.2em]"
          >
            A wish for Sushma
          </h2>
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
          className="mt-3 h-2.5 zari-band text-gold-500/40"
        />

        <div className="mt-4 space-y-4">
          <label className="block">
            <span className={labelClass}>Your name</span>
            <input
              name="name"
              required
              maxLength={MAX_NAME}
              autoComplete="name"
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className={labelClass}>Your wish</span>
            <textarea
              name="message"
              required
              maxLength={MAX_WISH}
              rows={5}
              onChange={(event) =>
                setLeft(MAX_WISH - event.target.value.length)
              }
              className={`${fieldClass} resize-none`}
            />
          </label>
          {left <= 100 && (
            <p className="-mt-2.5 text-right text-sm text-gold-200/80">
              {left} left
            </p>
          )}
        </div>
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        {failed && (
          <p role="alert" className="mt-4 text-sm text-gold-200 italic">
            Your wish couldn&apos;t be sent. Please try again.
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className={`mt-6 w-full ${buttonClass("solid")}`}
        >
          {sending ? "Sending…" : "Offer your wish"}
        </button>
      </form>
    </dialog>
  );
}
