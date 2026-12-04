"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-gold-500 px-6 py-2 font-display text-xs tracking-[0.25em] text-maroon-950 uppercase transition-colors hover:bg-gold-200"
    >
      Print
    </button>
  );
}
