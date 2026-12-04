import type { Metadata } from "next";
import { Lamp } from "@/components/ui/Lamp";
import { Ornament } from "@/components/ui/Ornament";
import { event } from "@/content/event";
import { formatDate } from "@/lib/date";
import { siteUrl } from "@/lib/site";
import { Code } from "../Code";
import { Frame } from "../Frame";
import { Toolbar } from "../Toolbar";
import "../print.css";

export const metadata: Metadata = {
  title: "QR cards · Margam",
  robots: { index: false },
};

// Four A6 cards to an A4 sheet, for the seats or to hand out at the door:
// two cuts along the dashed lines part them.
export default function CardsPage() {
  return (
    <>
      <Toolbar
        current="/print/cards"
        hint="Four cards to an A4 sheet: cut along the dashed lines."
      />

      <main className="print-sheet relative mx-auto grid grid-cols-2 grid-rows-2 bg-white text-center text-maroon-900">
        {[1, 2, 3, 4].map((card) => (
          <Card key={card} />
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-1/2 border-l-[0.2mm] border-dashed border-neutral-300"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 border-t-[0.2mm] border-dashed border-neutral-300"
        />
      </main>
    </>
  );
}

function Card() {
  return (
    <section className="relative flex flex-col items-center px-[11mm] pt-[13mm] pb-[10mm]">
      <Frame className="inset-[5mm]" corner={2} />

      <h2 className="font-display text-[22pt] leading-none tracking-wide text-maroon-700 uppercase">
        {event.title}
      </h2>
      <Ornament className="mt-[2.5mm] justify-center" />
      <p className="mt-[2.5mm] text-[13pt] leading-tight">{event.dancer}</p>
      <p className="mt-[1.5mm] font-display text-[6.5pt] tracking-[0.25em] uppercase">
        {formatDate(event.startsAt)}
      </p>

      <div className="flex flex-1 items-center py-[3mm]">
        <Code className="size-[50mm]" />
      </div>

      <p className="font-display text-[7pt] tracking-[0.3em] uppercase">
        Scan with your phone camera
      </p>
      <p className="mt-[1mm] text-[9.5pt] leading-snug text-balance italic opacity-85">
        The programme, the lyrics, and a guestbook for your wishes
      </p>
      <p className="mt-[1mm] text-[7.5pt] tracking-wide opacity-70">
        {siteUrl.replace(/^https?:\/\//, "")}
      </p>
      <div className="mt-[3mm] flex items-center gap-[2mm]">
        <Lamp lit className="h-[9mm]" />
        <p className="text-[8.5pt] italic opacity-80">
          Light the lamp to begin
        </p>
      </div>
    </section>
  );
}
