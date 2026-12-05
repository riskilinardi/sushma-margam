import { mixerOutput } from "./sound";

// The music chosen in /admin, looping softly under the book once the lamp
// is lit. It runs through the lamp's mixer, so it can fade in and out on
// every phone (an iPhone ignores an audio element's own volume). Browsers
// only start audio from a tap; if the music can't start when it should,
// it starts on the guest's next tap instead. It pauses while the page is
// out of view.

const VOLUME = 0.5;
const FADE_IN = 2.5;
const FADE_OUT = 0.6;

let url: string | null = null;
let wanted = false;
let audio: { element: HTMLAudioElement; level: GainNode } | undefined;
// A pause once the music has faded out, or a rewind as it starts to fade in.
let later: ReturnType<typeof setTimeout> | undefined;
let waitingForTap = false;

export function setMusicTrack(next: string | null) {
  if (next === url) return;
  url = next;
  update();
}

// Call from a tap to start it, so the browser allows it, `after` seconds
// from now.
export function setMusicWanted(on: boolean, after = 0) {
  wanted = on;
  update(after);
}

function update(after = 0) {
  if (wanted && url && !document.hidden) start(url, after);
  else stop();
}

function start(source: string, after: number) {
  const { element, level } = (audio ??= create());
  // A phone may have put the mixer to sleep while the page was away.
  mixerOutput();
  clearTimeout(later);
  if (element.getAttribute("src") !== source) element.src = source;

  // It has to start now, while the tap allows it, but is heard from the
  // beginning of the song.
  element.play().catch((error: DOMException) => {
    if (error.name !== "NotAllowedError") return;
    // Silent until the tap, then it fades in as it would have.
    level.gain.cancelScheduledValues(0);
    level.gain.value = 0;
    waitForTap();
  });
  if (after > 0) {
    later = setTimeout(() => (element.currentTime = 0), after * 1000);
  }

  fade(level, VOLUME, FADE_IN, after);
}

function waitForTap() {
  if (waitingForTap) return;
  waitingForTap = true;
  const tapped = new AbortController();
  const retry = () => {
    tapped.abort();
    waitingForTap = false;
    update();
  };
  // The events a browser counts as the guest asking for something.
  for (const type of ["pointerup", "keydown"]) {
    addEventListener(type, retry, { capture: true, signal: tapped.signal });
  }
}

function stop() {
  if (!audio) return;
  const { element, level } = audio;
  fade(level, 0, FADE_OUT);
  clearTimeout(later);
  later = setTimeout(() => element.pause(), FADE_OUT * 1000);
}

// From wherever the level is now to `to`, over `seconds`, starting `after`
// seconds from now.
function fade(level: GainNode, to: number, seconds: number, after = 0) {
  const { gain } = level;
  const now = level.context.currentTime;
  const from = gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(from, now);
  gain.setValueAtTime(from, now + after);
  gain.linearRampToValueAtTime(to, now + after + seconds);
}

function create() {
  const { context, output } = mixerOutput();
  const element = new Audio();
  // Served from Supabase; without this the mixer would only hear silence.
  element.crossOrigin = "anonymous";
  element.loop = true;
  const level = context.createGain();
  level.gain.value = 0;
  context.createMediaElementSource(element).connect(level);
  level.connect(output);
  document.addEventListener("visibilitychange", () => update());
  return { element, level };
}
