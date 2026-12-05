import { clamp, easeInOut, lerp, play, type Point } from "./shared";

// How long after a wish appears its spark sets off, and how long it flies.
// It lands as the wish's lamp catches (see wishes.css).
const SETS_OFF = 450;
const FLIGHT = 0.85;

// A spark rises from the flame of a wish that has just arrived and arcs up
// to the lamp it lit on the arch. It flies only when both are in view.
// Returns a function that calls it off.
export function sparkToLamp(card: HTMLElement, lamp: number) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const spark = document.createElement("div");

  const timer = setTimeout(() => {
    const flame = card.querySelector(".wish-flame");
    const target = card
      .closest(".leaf")
      ?.querySelector(`[data-lamp="${lamp}"]`);
    const view = card.closest(".reading")?.getBoundingClientRect();
    if (!flame || !target || !view) return;

    const from = centreOf(flame);
    const to = centreOf(target);
    if (!within(from, view) || !within(to, view)) return;
    // It rises first, then swings across to the lamp.
    const bend = { x: lerp(from.x, to.x, 0.2), y: lerp(from.y, to.y, 0.85) };

    spark.className = "wish-spark";
    document.body.append(spark);
    play(
      FLIGHT,
      (t) => {
        const x = lerp(lerp(from.x, bend.x, t), lerp(bend.x, to.x, t), t);
        const y = lerp(lerp(from.y, bend.y, t), lerp(bend.y, to.y, t), t);
        spark.style.translate = `${x}px ${y}px`;
        spark.style.opacity = String(
          Math.min(clamp(t / 0.15), clamp((1 - t) / 0.1)),
        );
      },
      easeInOut,
    ).then(() => spark.remove());
  }, SETS_OFF);

  return () => {
    clearTimeout(timer);
    spark.remove();
  };
}

function centreOf(element: Element): Point {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

function within({ x, y }: Point, box: DOMRect) {
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
}
