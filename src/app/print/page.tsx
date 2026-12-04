import type { Metadata } from "next";
import { Lamp } from "@/components/ui/Lamp";
import { Ornament } from "@/components/ui/Ornament";
import { event } from "@/content/event";
import { guru } from "@/content/teachers";
import { formatDate, formatTime } from "@/lib/date";
import { siteUrl } from "@/lib/site";
import { Code } from "./Code";
import { Frame } from "./Frame";
import { Toolbar } from "./Toolbar";
import "./print.css";

export const metadata: Metadata = {
  title: "QR sign · Margam",
  robots: { index: false },
};

// A sign to print on A4 and put up at the venue.
export default function SignPage() {
  return (
    <>
      <Toolbar current="/print" hint="One A4 sign, to put up at the door." />

      <main className="print-sheet relative mx-auto flex flex-col items-center bg-white px-[22mm] pt-[24mm] pb-[18mm] text-center text-maroon-900">
        <Frame className="inset-[9mm]" corner={2.8} />

        <p className="font-display text-[8.5pt] tracking-[0.35em] uppercase">
          {event.presentedBy} presents
        </p>
        <h1 className="mt-[3mm] font-display text-[60pt] leading-none tracking-wide text-maroon-700 uppercase">
          {event.title}
        </h1>
        <Ornament className="mt-[4mm] justify-center" />
        <p className="mt-[4mm] text-[26pt] leading-tight">{event.dancer}</p>
        <p className="mt-[1.5mm] text-[12pt] italic opacity-80">
          Under the tutelage of {guru.name}
        </p>
        <p className="mt-[3mm] font-display text-[9pt] tracking-[0.25em] uppercase">
          {formatDate(event.startsAt)} · {formatTime(event.startsAt)}
        </p>

        <div className="flex flex-1 flex-col items-center justify-center py-[6mm]">
          <Code className="size-[92mm]" />
          <p className="mt-[8mm] font-display text-[12pt] tracking-[0.3em] uppercase">
            Scan with your phone camera
          </p>
          <p className="mt-[2mm] text-[14pt] italic opacity-85">
            The programme, the lyrics, and a guestbook for your wishes
          </p>
          <p className="mt-[2mm] text-[10pt] tracking-wide opacity-70">
            {siteUrl.replace(/^https?:\/\//, "")}
          </p>
        </div>

        <div className="flex items-center gap-[3mm]">
          <Lamp lit className="h-[14mm]" />
          <p className="text-[11pt] italic opacity-80">
            Light the lamp to begin
          </p>
        </div>
      </main>
    </>
  );
}
