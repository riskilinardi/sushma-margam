"use client";

import { use, useSyncExternalStore } from "react";
import { ShowSwitch } from "@/lib/music";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

// Rounded down to the minute so React sees the same value until it changes.
function getMinute() {
  return Math.floor(Date.now() / MINUTE) * MINUTE;
}

function getServerMinute() {
  return null;
}

function split(ms: number) {
  return {
    days: Math.floor(ms / DAY),
    hours: Math.floor((ms % DAY) / HOUR),
    minutes: Math.floor((ms % HOUR) / MINUTE),
  };
}

const labelClass =
  "font-display text-[0.6rem] tracking-[0.35em] text-gold-200/85 uppercase lg:text-[0.65rem]";

type CountdownProps = {
  startsAt: Date;
  endsAt: Date;
  // Shown above the digits while counting down.
  label?: string;
  className?: string;
};

export function Countdown({
  startsAt,
  endsAt,
  label,
  className = "",
}: CountdownProps) {
  const now = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  // Turned on in /admin if the show starts early or runs late.
  const held = use(ShowSwitch);
  const remaining = now === null ? null : startsAt.getTime() - now;

  // Once the curtain rises the same place says she's on stage, and when
  // the show is over, gives thanks.
  if (now !== null && (held || now >= startsAt.getTime())) {
    const onStage = held || now < endsAt.getTime();
    return (
      <div className={className}>
        <p className={labelClass}>
          {onStage ? "The curtain has risen" : "With gratitude"}
        </p>
        <p className="mt-1 text-xl text-ivory/85 italic lg:text-2xl">
          {onStage
            ? "She is on stage now"
            : "Thank you for celebrating with us"}
        </p>
      </div>
    );
  }

  const left = remaining === null ? null : split(remaining);
  // Leading zeros are noise: on the day itself show hours and minutes, and
  // in the last hour only the minutes.
  const units = [
    { word: "day", value: left?.days },
    { word: "hour", value: left?.hours },
    { word: "minute", value: left?.minutes },
  ];
  const first = units.findIndex(
    ({ word, value }) => value !== 0 || word === "minute",
  );

  // Set as a line of text rather than a row of boxes, so it reads as part
  // of the invitation: 14 days · 20 hours · 6 minutes.
  return (
    <div className={className}>
      {label && <p className={labelClass}>{label}</p>}
      <p
        role="timer"
        aria-label={
          left
            ? `${left.days} days, ${left.hours} hours and ${left.minutes} minutes to go`
            : undefined
        }
        className="mt-0.5 text-lg text-ivory/80 italic lg:text-xl"
      >
        {units.slice(first).map(({ word, value }, i) => (
          <span key={word} aria-hidden="true">
            {i > 0 && <span className="mx-2 text-gold-500 not-italic">·</span>}
            <span className="text-gilded font-display text-[min(1.6rem,5.5cqh)] not-italic lg:text-3xl">
              {value ?? "–"}
            </span>{" "}
            {value === 1 ? word : `${word}s`}
          </span>
        ))}
      </p>
    </div>
  );
}
