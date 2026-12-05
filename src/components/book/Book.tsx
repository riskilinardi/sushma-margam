"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { Ornament } from "@/components/ui/Ornament";
import { ShowSwitch, useResting, useStage } from "@/lib/music";
import { Dock } from "./Dock";
import { Fit, pageBox } from "./Fit";
import { fan } from "./fx/fan";
import { dim } from "./fx/dim";
import { lampLight } from "./fx/lamplight";
import { ring } from "./fx/ring";
import { clamp, play, resetLeaf, type Point, type Reveal } from "./fx/shared";
import { silkTurn, type SilkTurn } from "./fx/silk";
import { LampIntro } from "./LampIntro";
import { setMusicTrack, setMusicVolume, setMusicWanted } from "./player";
import { holdBack, release, settleIn } from "./settle";
import {
  playLampLighting,
  rememberSound,
  setMuted,
  soundWasOff,
} from "./sound";
import "./book.css";

export type Effect = "silk" | "fan" | "ring" | "dim" | "fade";

export type BookPage = {
  name: string;
  content: ReactNode;
  // Fills the page as laid out, instead of being shrunk to fit. For pages
  // that scroll part of themselves, like the lyrics.
  fill?: boolean;
  // The page it sits under in the contents, e.g. each piece under Programme.
  under?: string;
  // A page on a black ground, like the pieces. Turning between a dark page
  // and a light one passes through darkness instead of a page turn.
  dark?: boolean;
  // Drawn across the whole page, over its content and frame, like the
  // petals that fall on the last page.
  over?: ReactNode;
};

type BookApi = {
  goTo: (name: string) => void;
  // Set after goTo, so the page arrived at can offer a way back.
  back: { name: string; go: () => void } | null;
};

const BookContext = createContext<BookApi | null>(null);

export function useBook() {
  return use(BookContext)!;
}

const PageContext = createContext({ nearby: false, current: false });

// True while the reader is on this page or next to it, so pages can load
// their data just before they're reached and stop listening once left.
export function useIsNearby() {
  return use(PageContext).nearby;
}

// True only while this is the page being read, for things that animate.
export function useIsCurrent() {
  return use(PageContext).current;
}

const fade: Reveal = ({ incoming }) =>
  play(0.3, (t) => {
    incoming.style.opacity = String(t);
  });

const reveals: Record<Exclude<Effect, "silk">, Reveal> = {
  fan,
  ring,
  dim,
  fade,
};

// How far a finger travels for a full turn, as a share of the page width.
const TURN_DISTANCE = 0.8;

// How long the wicks take to catch before their light opens the book.
const LAMP_CATCHES = 1100;

// The music comes in softly once the bell has rung.
const MUSIC_AFTER = LAMP_CATCHES + 1500;

// From the light filling the screen until the cover's details have risen;
// the controls arrive after that.
const COVER_ARRIVES = 1500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const noChanges = () => () => {};
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const fadeOut = (element: HTMLElement) =>
  play(0.5, (t) => {
    element.style.opacity = String(1 - t);
  });

// The centre and dotted ring of the halo on a page, in screen coordinates.
function haloOn(page: HTMLElement) {
  const box = page
    .querySelector('svg[viewBox="-100 -100 200 200"]')
    ?.getBoundingClientRect();
  if (!box) return null;
  return {
    centre: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
    radius: (box.width * 86) / 200,
  };
}

type BookProps = {
  pages: BookPage[];
  // Special transitions between named pages, e.g. "Wishes>My Story": "fan",
  // or "*>My Story" for every way in. Every other turn is a silk page.
  moments?: Record<string, Effect>;
};

type Gesture = {
  pointer: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  target?: number;
  forward?: boolean;
  turn?: SilkTurn;
};

export function Book({ pages, moments = {} }: BookProps) {
  const [opened, setOpened] = useState(false);
  const [lit, setLit] = useState(false);
  const [index, setIndex] = useState(0);
  const { track, volume, showOn } = useStage();
  // During the show every phone keeps quiet, and stays quiet after it until
  // the guest turns the sound back on.
  const resting = useResting(showOn);
  const [rested, setRested] = useState(resting);
  // Sound starts on unless the guest turned it off before a reload.
  const soundOff = useSyncExternalStore(noChanges, soundWasOff, () => false);
  const [soundChoice, setSoundChoice] = useState<boolean>();
  if (resting !== rested) {
    setRested(resting);
    if (resting) setSoundChoice(false);
  }
  const sound = !resting && (soundChoice ?? !soundOff);
  const [jump, setJump] = useState<{ from: number; to: number } | null>(null);
  // Whether the reader has turned a page yet; until then the cover's corner
  // lifts now and then to show that it turns.
  const [turned, setTurned] = useState(false);

  const book = useRef<HTMLDivElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const pageArea = useRef<HTMLDivElement>(null);
  const pageLayer = useRef<HTMLDivElement>(null);
  const screenLayer = useRef<HTMLDivElement>(null);
  const leaves = useRef<HTMLDivElement[]>([]);
  const current = useRef(0);
  const busy = useRef(false);
  const gesture = useRef<Gesture | null>(null);

  function effectFor(from: number, to: number): Effect {
    if (reducedMotion()) return "fade";
    const [a, b] = [pages[from], pages[to]];
    const moment = moments[`${a.name}>${b.name}`] ?? moments[`*>${b.name}`];
    if (moment) return moment;
    return Boolean(a.dark) === Boolean(b.dark) ? "silk" : "dim";
  }

  function pageCentre(): Point {
    const area = pageArea.current!.getBoundingClientRect();
    return { x: area.left + area.width / 2, y: area.top + area.height / 2 };
  }

  // Screen coordinates to the page area's own.
  function onPage({ x, y }: Point): Point {
    const area = pageArea.current!.getBoundingClientRect();
    return { x: x - area.left, y: y - area.top };
  }

  function settle(to: number, involved: HTMLElement[]) {
    flushSync(() => {
      setIndex(to);
      setTurned(true);
      // A way back only lasts while you stay on the page you jumped to.
      setJump((last) => (last?.to === to ? last : null));
    });
    current.current = to;
    involved.forEach(resetLeaf);
    settleIn(leaves.current[to]);
    busy.current = false;
  }

  function startSilk(from: number, to: number) {
    const forward = to > from;
    const [turning, under] = forward
      ? [leaves.current[from], leaves.current[to]]
      : [leaves.current[to], leaves.current[from]];
    turning.dataset.role = "over";
    under.dataset.role = "under";
    holdBack(leaves.current[to]);
    return silkTurn(turning, under, forward);
  }

  async function go(to: number, from: Point) {
    const at = current.current;
    if (busy.current || to === at || to < 0 || to >= pages.length) return;
    busy.current = true;

    const effect = effectFor(at, to);
    const incoming = leaves.current[to];
    const outgoing = leaves.current[at];

    if (effect === "silk") {
      await startSilk(at, to).play();
    } else {
      incoming.dataset.role = "over";
      outgoing.dataset.role = "under";
      if (effect !== "fade") holdBack(incoming);
      await reveals[effect]({
        incoming,
        outgoing,
        layer: pageLayer.current!,
        origin: onPage(from),
      });
    }
    settle(to, [incoming, outgoing]);
  }

  // Lighting the lamp: the flames catch, then their light fills the screen
  // and gathers into her halo on the cover. This runs inside the tap, which
  // is what allows the sound to start.
  async function light(flames: Point) {
    setLit(true);
    if (sound) {
      playLampLighting(LAMP_CATCHES / 1000);
      setMusicWanted(true, MUSIC_AFTER / 1000);
    }
    const cover = leaves.current[0];

    if (reducedMotion()) {
      await wait(600);
      await fadeOut(lamp.current!);
      flushSync(() => setOpened(true));
      settleIn(cover);
      return;
    }

    holdBack(cover);
    book.current!.dataset.arriving = "";
    await wait(LAMP_CATCHES);
    await lampLight({
      lamp: lamp.current!,
      book: book.current!,
      layer: screenLayer.current!,
      flames,
      halo: haloOn(cover) ?? { centre: pageCentre(), radius: 0 },
      onFull: () => {
        settleIn(cover);
        wait(COVER_ARRIVES).then(() => delete book.current!.dataset.arriving);
      },
    });
    flushSync(() => setOpened(true));
  }

  function toggleSound() {
    setMuted(sound);
    setSoundChoice(!sound);
    rememberSound(!sound);
    if (lit) setMusicWanted(!sound);
  }

  useEffect(() => setMusicVolume(volume), [volume]);
  useEffect(() => setMusicTrack(track?.url ?? null), [track]);

  useEffect(() => {
    if (!resting) return;
    setMuted(true);
    setMusicWanted(false);
  }, [resting]);

  const api: BookApi = {
    goTo(name) {
      const to = pages.findIndex((page) => page.name === name);
      if (busy.current || to < 0) return;
      setJump({ from: current.current, to });
      go(to, pageCentre());
    },
    back: jump && {
      name: pages[jump.from].name,
      go: () => go(jump.from, pageCentre()),
    },
  };

  function onPointerDown(event: PointerEvent) {
    if (busy.current || !event.isPrimary) return;
    // A drag in a text box selects or moves through its text, and one in a
    // dialog over the page belongs to the dialog.
    if ((event.target as Element).closest("input, textarea, dialog")) return;
    gesture.current = {
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointer !== event.pointerId) return;
    const dx = event.clientX - g.startX;
    const width = pageArea.current!.offsetWidth;

    // Decide once, after a little movement, whether this is a page turn.
    if (g.target === undefined) {
      const dy = event.clientY - g.startY;
      if (Math.hypot(dx, dy) < 10) return;
      const forward = dx < 0;
      const target = current.current + (forward ? 1 : -1);
      const vertical = Math.abs(dy) > Math.abs(dx);
      if (vertical || busy.current || target < 0 || target >= pages.length) {
        gesture.current = null;
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      g.target = target;
      g.forward = forward;
      if (effectFor(current.current, target) === "silk") {
        busy.current = true;
        g.turn = startSilk(current.current, target);
      }
    }

    const elapsed = event.timeStamp - g.lastTime;
    if (elapsed > 0) g.velocity = ((event.clientX - g.lastX) / elapsed) * 1000;
    g.lastX = event.clientX;
    g.lastTime = event.timeStamp;
    g.turn?.drag(clamp((g.forward ? -dx : dx) / (width * TURN_DISTANCE)));
  }

  async function onPointerEnd(event: PointerEvent) {
    const g = gesture.current;
    if (!g || g.pointer !== event.pointerId) return;
    gesture.current = null;
    if (g.target === undefined) return;

    const released = event.type === "pointerup";
    const involved = [
      leaves.current[current.current],
      leaves.current[g.target],
    ];

    if (g.turn) {
      // Turn progress per second, positive towards the new page.
      const width = pageArea.current!.offsetWidth;
      const speed =
        (g.forward ? -g.velocity : g.velocity) / (width * TURN_DISTANCE);
      const flicked = speed > 1.2;
      const pulledBack = speed < -1.2;
      if (released && !pulledBack && (g.turn.progress > 0.5 || flicked)) {
        await g.turn.finish(speed);
        settle(g.target, involved);
      } else {
        await g.turn.cancel(speed);
        involved.forEach(resetLeaf);
        release(leaves.current[g.target]);
        busy.current = false;
      }
    } else if (released && Math.abs(event.clientX - g.startX) > 50) {
      go(g.target, { x: event.clientX, y: event.clientY });
    }
  }

  useEffect(() => {
    if (!opened) return;
    function onKeyDown(event: KeyboardEvent) {
      // Arrow keys belong to whatever dialog is open (contents, a photo).
      if (document.querySelector("dialog[open]")) return;
      const middle = { x: innerWidth / 2, y: innerHeight / 2 };
      if (event.key === "ArrowRight") go(current.current + 1, middle);
      if (event.key === "ArrowLeft") go(current.current - 1, middle);
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  });

  return (
    <BookContext value={api}>
      <ShowSwitch value={showOn}>
        <div ref={book} inert={!opened} className="book">
          <div
            ref={pageArea}
            className="book-pages"
            // A mouse drag would otherwise pick up text or a photo and hand
            // the pointer to the browser, cancelling the page turn.
            onDragStart={(event) => event.preventDefault()}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            {pages.map((page, i) => (
              <div
                key={page.name}
                ref={(element) => {
                  if (element) leaves.current[i] = element;
                }}
                role="group"
                aria-roledescription="page"
                aria-label={`${page.name}, page ${i + 1} of ${pages.length}`}
                inert={i !== index}
                data-active={i === index || undefined}
                className="leaf"
              >
                <div className="leaf-front">
                  <PageFrame />
                  <PageContext
                    value={{
                      nearby: opened && Math.abs(i - index) <= 1,
                      current: opened && i === index,
                    }}
                  >
                    {page.fill ? (
                      <div className={pageBox}>{page.content}</div>
                    ) : (
                      <Fit>{page.content}</Fit>
                    )}
                    {page.over}
                  </PageContext>
                  <div data-overlay="shadow" />
                  <div data-overlay="shade" />
                  <div data-overlay="sheen" />
                </div>
                <div className="leaf-back">
                  <PageFrame />
                  <Ornament className="absolute inset-0 justify-center" />
                  <div data-overlay="back-shade" />
                </div>
              </div>
            ))}

            {opened && index === 0 && !turned && (
              <div aria-hidden="true" className="page-curl" />
            )}
            <div ref={pageLayer} className="fx-layer" />
          </div>

          <Dock
            pages={pages}
            current={index}
            sound={sound}
            resting={resting}
            playing={opened && sound ? track : null}
            onGo={go}
            onToggleSound={toggleSound}
          />
        </div>

        <div ref={screenLayer} className="fx-layer fx-screen" />
        {!opened && (
          <LampIntro
            ref={lamp}
            lit={lit}
            sound={sound}
            resting={resting}
            track={track}
            onLight={light}
            onToggleSound={toggleSound}
          />
        )}
      </ShowSwitch>
    </BookContext>
  );
}

function PageFrame() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-3 border border-gold-500/30 lg:inset-5"
    >
      <div className="absolute inset-1.5 border border-gold-500/15" />
      <FrameCorner className="-top-1.5 -left-1.5" />
      <FrameCorner className="-top-1.5 -right-1.5 -scale-x-100" />
      <FrameCorner className="-bottom-1.5 -left-1.5 -scale-y-100" />
      <FrameCorner className="-right-1.5 -bottom-1.5 -scale-100" />
    </div>
  );
}

// A diamond on the corner with a small scroll curling along each edge,
// drawn for the top-left corner and mirrored for the others.
function FrameCorner({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={`absolute size-9 text-gold-500 lg:size-12 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
    >
      <path d="M6 1 11 6 6 11 1 6Z" fill="currentColor" stroke="none" />
      <path d="M13 6C19 6 23 8 23 12 23 15 20 16 18.5 14.5 17 13 18 11 20 11.5" />
      <path d="M6 13C6 19 8 23 12 23 15 23 16 20 14.5 18.5 13 17 11 18 11.5 20" />
      <circle cx="29" cy="6" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="6" cy="29" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
