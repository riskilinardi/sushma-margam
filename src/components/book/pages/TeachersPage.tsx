import type { CSSProperties } from "react";
import { formerTeachers, guru, type Teacher } from "@/content/teachers";
import { event } from "@/content/event";
import { Page } from "./Page";
import { labelClass } from "./PageHeading";
import "./teachers.css";

// Guru parampara: the line of teachers, read from the past down to her. Once
// the page settles, a light is handed down it like a flame: her former
// teachers glow, it runs along the thread to her guru, then on to her, and
// her name stays warm (see teachers.css). On a wide screen the line runs
// from left to right, the names level on the thread and the labels above.
export function TeachersPage() {
  return (
    <Page
      eyebrow="Guru Parampara"
      title="Her Teachers"
      className="max-w-sm lg:max-w-5xl"
    >
      <div className="lg:grid lg:grid-cols-[1fr_auto_auto_auto_1fr] lg:grid-rows-[auto_auto] lg:items-center lg:gap-y-1 lg:pt-6">
        <div
          data-settle
          className="lg:col-start-1 lg:row-span-2 lg:grid lg:grid-rows-subgrid"
        >
          <p className={`${labelClass} lg:self-end`}>
            In gratitude to former teachers
          </p>
          <div className="parampara-glow lg:self-center" style={at(1.1)}>
            {formerTeachers.map((teacher) => (
              <p key={teacher.name} className="mt-2 text-xl lg:text-2xl">
                <TeacherName teacher={teacher} />
              </p>
            ))}
          </div>
        </div>

        <Thread from={1.5} className="lg:col-start-2" />

        <div
          data-settle
          className="lg:col-start-3 lg:row-span-2 lg:grid lg:grid-rows-subgrid"
        >
          <p className={`${labelClass} lg:self-end`}>Under the tutelage of</p>
          <p
            className="parampara-glow mt-2 text-3xl lg:self-center lg:text-4xl"
            style={at(2.4)}
          >
            <TeacherName teacher={guru} />
          </p>
        </div>

        <Thread from={2.9} className="lg:col-start-4" />

        <p
          data-settle
          className="text-xl text-ivory/85 italic lg:col-start-5 lg:row-start-2 lg:mt-2 lg:text-2xl"
        >
          <span className="parampara-heir" style={at(3.8)}>
            {event.dancer}
          </span>
        </p>
      </div>
    </Page>
  );
}

// When, in seconds after the page settles, the light reaches this part.
function at(seconds: number) {
  return { "--at": `${seconds}s` } as CSSProperties;
}

function TeacherName({ teacher }: { teacher: Teacher }) {
  if (!teacher.link) return teacher.name;
  return (
    <a
      href={teacher.link}
      target="_blank"
      rel="noreferrer"
      className="underline decoration-gold-500/50 underline-offset-[6px] transition-colors hover:text-gold-200"
    >
      {teacher.name}
      <span aria-hidden="true" className="ml-1 text-[0.7em] text-gold-200">
        ↗
      </span>
    </a>
  );
}

function Thread({ from, className }: { from: number; className: string }) {
  return (
    <div
      aria-hidden="true"
      data-settle
      className={`relative mx-auto my-4 flex w-fit flex-col items-center lg:row-start-2 lg:mx-3 lg:mt-2 lg:mb-0 lg:flex-row xl:mx-5 ${className}`}
      style={at(from)}
    >
      <span className="parampara-line h-6 w-px bg-gold-500/40 lg:h-px lg:w-6 xl:w-12" />
      <span className="parampara-knot size-2 rotate-45 bg-gold-500" />
      <span
        className="parampara-line h-6 w-px bg-gold-500/40 lg:h-px lg:w-6 xl:w-12"
        style={{ "--after": "0.5s" } as CSSProperties}
      />
      <span className="parampara-spark" />
    </div>
  );
}
