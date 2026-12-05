"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { buttonClass } from "@/components/ui/Button";
import { addWish, useGuestbook, type Wish } from "@/lib/guestbook";
import { useIsCurrent, useIsNearby } from "../Book";
import { sparkToLamp } from "../fx/spark";
import { labelClass, PageHeading } from "./PageHeading";
import { Reading } from "./Reading";
import { LAMP_COUNT, WishLamps } from "./WishLamps";
import "./wishes.css";

const MAX_NAME = 60;
const MAX_WISH = 500;

// The newest wishes' flames flicker; older ones burn steady, so a long
// evening of wishes stays light on a phone.
const FLICKERING = 30;

const fieldClass =
  "mt-1.5 block w-full rounded-sm border border-gold-500/30 bg-maroon-900/70 px-3 py-2.5 text-base text-ivory placeholder:text-ivory/40 focus:border-gold-200 focus:outline-none";

// On a wide screen the wishes stand in up to three columns, as many as
// there are wishes, so the first one or two still sit in the middle.
const widths = ["lg:max-w-md", "lg:max-w-3xl", "lg:max-w-5xl"];

// The guestbook. Each wish is a card lit by its own flame, and lights a lamp
// on the arch over the heading. Wishes arrive live; one that arrives while
// the page is open, such as the guest's own, glows as it comes in and sends
// a spark up to its lamp. Guests can write once the guestbook is opened from
// /admin on the day, and the wishes stay after it closes.
export function WishesPage() {
  const { wishes, open, show } = useGuestbook(useIsNearby());
  const current = useIsCurrent();
  const [writing, setWriting] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const flame = useId();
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

  // Each wish keeps to one column as more arrive, so the cards already
  // there stay put.
  const columns: { wish: Wish; index: number }[][] = [[], [], []];
  wishes?.forEach((wish, index) =>
    columns[(count - 1 - index) % 3].push({ wish, index }),
  );

  function sent(wish: Wish) {
    setWriting(false);
    // Back to the top, to see it arrive under the arch.
    page.current?.closest(".reading")?.scrollTo({ top: 0 });
    show(wish);
  }

  return (
    <>
      <Reading
        className={`relative h-full ${open ? "wishes-open" : ""}`}
        foot={
          open ? <WriteButton onClick={() => setWriting(true)} /> : undefined
        }
      >
        <div
          ref={page}
          className={`mx-auto flex w-full flex-1 flex-col text-center ${open ? "pb-20" : "pb-4"}`}
        >
          {/* The arch of lamps stands on the heading's ornament. */}
          <div className="relative pt-12 lg:pt-24">
            <WishLamps
              lit={wishes ? count : null}
              arrived={arrived}
              className="absolute bottom-0 left-1/2 w-68 -translate-x-1/2 lg:w-[26rem]"
            />
            <PageHeading eyebrow="Guestbook" title="Wishes" />
          </div>
          <p
            data-settle
            className="mx-auto mt-3 max-w-md text-lg text-balance text-ivory/75 italic"
          >
            {over
              ? "Words left for Sushma on her big night."
              : "Leave a few words for Sushma on her big night."}
            {open && " Each wish lights a lamp."}
          </p>
          {count > 0 && (
            <p
              data-settle
              className="mt-2.5 font-display text-[0.62rem] tracking-[0.3em] text-gold-200/85 uppercase lg:text-xs"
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
              className={`mx-auto mt-9 flex w-full max-w-md flex-col gap-8 lg:mt-12 lg:flex-row lg:items-start lg:gap-6 ${widths[Math.min(count, 3) - 1]}`}
            >
              {/* Hidden, but not display: none, which would hide the flames'
                  shared gradient with it. */}
              <svg aria-hidden="true" className="absolute size-0">
                <radialGradient id={flame} cx="50%" cy="70%" r="60%">
                  <stop offset="0" stopColor="#fff8e6" />
                  <stop offset="0.5" stopColor="#ffd98a" />
                  <stop offset="1" stopColor="#e08a2c" />
                </radialGradient>
              </svg>
              {columns.map((column, c) => (
                // A column of its own on a wide screen; on a phone the cards
                // are one list, newest first.
                <div
                  key={c}
                  className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-9 lg:empty:hidden"
                >
                  {column.map(({ wish, index }) => (
                    <WishCard
                      key={wish.id}
                      wish={wish}
                      index={index}
                      lamp={count - 1 - index}
                      fresh={index < fresh}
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
    </>
  );
}

function tally(count: number) {
  const wishes = count === 1 ? "1 wish" : `${count} wishes`;
  if (count >= LAMP_COUNT) return `${wishes} · every lamp lit`;
  return `${wishes} · ${count} ${count === 1 ? "lamp" : "lamps"} lit`;
}

type WishCardProps = {
  wish: Wish;
  // Its place in the list, newest first.
  index: number;
  // The lamp it lit on the arch.
  lamp: number;
  // It arrived while the page was open.
  fresh: boolean;
  // The id of the flames' gradient.
  flame: string;
};

function WishCard({ wish, index, lamp, fresh, flame }: WishCardProps) {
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
      className="wish-card px-5 pt-6 pb-4"
      style={
        {
          order: index,
          "--card": Math.min(index, 10),
          // Each flame keeps a pace of its own.
          "--flicker": `${1.6 + (wish.id % 7) * 0.13}s`,
        } as CSSProperties
      }
    >
      <span aria-hidden="true" className="wish-flame">
        <svg viewBox="-9 -24 18 24">
          <path
            d="M0 0C6-2.5 7-11 0-23C-7-11-6-2.5 0 0Z"
            fill={`url(#${flame})`}
          />
        </svg>
      </span>
      <blockquote className="text-lg leading-[1.45] text-pretty wrap-anywhere whitespace-pre-line text-ivory/95">
        {wish.message.replace(/\n{3,}/g, "\n\n")}
      </blockquote>
      <figcaption className="mt-2.5 wrap-anywhere text-gold-200 italic">
        — {wish.name}
      </figcaption>
    </figure>
  );
}

// Kept at the foot of the page while the guestbook is open, over the
// wishes as they scroll by.
function WriteButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
      <button
        type="button"
        data-settle
        onClick={onClick}
        className={`wish-pill pointer-events-auto ${buttonClass("solid")}`}
      >
        Write a wish
      </button>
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
