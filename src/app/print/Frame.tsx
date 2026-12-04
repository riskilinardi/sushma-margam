const corners = [
  "top-0 left-0",
  "top-0 right-0",
  "bottom-0 left-0",
  "right-0 bottom-0",
];

type FrameProps = {
  // Places the frame, e.g. its inset from the paper's edge.
  className: string;
  // The diamonds' size at the corners, in millimetres.
  corner: number;
};

// A double gold rule around the sheet, a diamond on each corner, as the
// book's pages have.
export function Frame({ className, corner }: FrameProps) {
  const diamond = {
    width: `${corner}mm`,
    height: `${corner}mm`,
    margin: `${-corner / 2}mm`,
  };

  return (
    <div
      aria-hidden="true"
      className={`absolute border-[0.3mm] border-gold-500 ${className}`}
    >
      <div className="absolute inset-[1.6mm] border-[0.2mm] border-gold-500/50" />
      {corners.map((corner) => (
        <span
          key={corner}
          style={diamond}
          className={`absolute rotate-45 bg-gold-500 ${corner}`}
        />
      ))}
    </div>
  );
}
