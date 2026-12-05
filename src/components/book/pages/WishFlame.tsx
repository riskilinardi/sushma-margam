// The flame each wish is lit by. All of a page's flames share one gradient,
// drawn once.
export function FlameGradient({ id }: { id: string }) {
  return (
    // Hidden, but not display: none, which would hide the gradient with it.
    <svg aria-hidden="true" className="absolute size-0">
      <radialGradient id={id} cx="50%" cy="70%" r="60%">
        <stop offset="0" stopColor="#fff8e6" />
        <stop offset="0.5" stopColor="#ffd98a" />
        <stop offset="1" stopColor="#e08a2c" />
      </radialGradient>
    </svg>
  );
}

type FlameProps = {
  // The id of the shared gradient.
  gradient: string;
  // Places and sizes it, in wishes.css.
  className: string;
};

export function Flame({ gradient, className }: FlameProps) {
  return (
    <span aria-hidden="true" className={className}>
      <svg viewBox="-9 -24 18 24">
        <path
          d="M0 0C6-2.5 7-11 0-23C-7-11-6-2.5 0 0Z"
          fill={`url(#${gradient})`}
        />
      </svg>
    </span>
  );
}
