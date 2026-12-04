import Link from "next/link";
import { deployed, siteUrl } from "@/lib/site";
import { PrintButton } from "./PrintButton";

const sheets = [
  { href: "/print", label: "Sign" },
  { href: "/print/cards", label: "Cards" },
];

type ToolbarProps = {
  current: string;
  hint: string;
};

// Above the sheet on screen only: which sheet, where its code leads, and a
// way to print it. The code is fixed when the site is built, so printed
// from your own computer it would lead nowhere; that is called out before
// anything is printed.
export function Toolbar({ current, hint }: ToolbarProps) {
  const address = siteUrl.replace(/^https?:\/\//, "");

  return (
    <div className="mx-auto max-w-[210mm] px-4 py-5 text-sm print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav className="flex gap-1 rounded-full border border-gold-500/40 p-1">
          {sheets.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === current ? "page" : undefined}
              className="rounded-full px-4 py-1.5 font-display text-xs tracking-[0.2em] text-gold-200 uppercase aria-[current=page]:bg-gold-500/20"
            >
              {label}
            </Link>
          ))}
        </nav>
        <PrintButton />
      </div>

      {deployed ? (
        <p className="mt-4 text-ivory/80">
          The code opens <span className="text-gold-200">{address}</span>.{" "}
          {hint} If the print settings ask about margins, choose none.
        </p>
      ) : (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-400/60 bg-red-950/60 px-4 py-3 text-red-100"
        >
          The code opens <strong>{address}</strong>, which works only on this
          computer. Print this page from the live site instead.
        </p>
      )}
    </div>
  );
}
