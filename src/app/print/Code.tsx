import QRCode from "qrcode";
import { siteUrl } from "@/lib/site";

// The code to the site, in a double gold frame. Plain square modules in
// near-black maroon on white, with the standard quiet zone around them, so
// any phone camera reads it first time.
export function Code({ className }: { className: string }) {
  const { modules } = QRCode.create(siteUrl, { errorCorrectionLevel: "Q" });
  const size = modules.size;
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules.get(y, x)) path += `M${x} ${y}h1v1h-1z`;
    }
  }

  return (
    <div className="border-[0.3mm] border-gold-500 p-[1.6mm]">
      <div className="border-[0.2mm] border-gold-500/50 p-[3mm]">
        <svg
          viewBox={`-4 -4 ${size + 8} ${size + 8}`}
          role="img"
          aria-label={`QR code for ${siteUrl}`}
          shapeRendering="crispEdges"
          className={className}
        >
          <rect
            x="-4"
            y="-4"
            width={size + 8}
            height={size + 8}
            className="fill-white"
          />
          <path d={path} className="fill-maroon-900" />
        </svg>
      </div>
    </div>
  );
}
