import { useState } from "react";
import type { Track } from "@/lib/music";

// The song and its singer, e.g. on the lamp screen before it plays.
export function TrackName({ track }: { track: Track }) {
  return (
    <>
      <span aria-hidden="true" className="text-gold-200 not-italic">
        ♪{" "}
      </span>
      <span className="sr-only">Music: </span>
      {track.title}
      {track.artist && <span className="text-ivory/60"> · {track.artist}</span>}
    </>
  );
}

// In the dock for a few seconds whenever the music starts, so a guest who
// likes it knows what it is. `playing` is the track, if one is playing.
export function MusicCredit({ playing }: { playing: Track | null }) {
  const now = playing?.path ?? null;
  const [last, setLast] = useState(now);
  const [showing, setShowing] = useState(false);
  if (now !== last) {
    setLast(now);
    setShowing(now !== null);
  }

  if (!showing || !playing) return null;
  return (
    <p
      role="status"
      onAnimationEnd={() => setShowing(false)}
      className="music-credit pointer-events-none absolute inset-x-0 bottom-0 truncate text-center text-sm text-ivory/80 italic"
    >
      <TrackName track={playing} />
    </p>
  );
}
