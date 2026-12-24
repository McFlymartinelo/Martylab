export function PitchLines() {
  return (
    <svg
      className="absolute inset-0 size-full opacity-20"
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M200 0v200M0 45h55v110H0M400 45h-55v110h55" />
        <circle cx="200" cy="100" r="42" />
      </g>
    </svg>
  );
}
