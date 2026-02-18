export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logo-grad" x1="0" y1="0" x2="40" y2="40">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <linearGradient id="logo-glass" x1="10" y1="5" x2="30" y2="35">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#991b1b" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      {/* Shield */}
      <path
        d="M20 2L4 10V20C4 30 12 37 20 39C28 37 36 30 36 20V10L20 2Z"
        fill="url(#logo-glass)"
        stroke="url(#logo-grad)"
        strokeWidth="1.5"
      />
      {/* Magnifying glass */}
      <circle cx="18" cy="17" r="7" stroke="url(#logo-grad)" strokeWidth="2" fill="none" />
      <line x1="23" y1="22" x2="30" y2="29" stroke="url(#logo-grad)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Scan lines */}
      <line x1="13" y1="15" x2="23" y2="15" stroke="#ef4444" strokeWidth="1" strokeOpacity="0.5" strokeLinecap="round" />
      <line x1="14" y1="18" x2="21" y2="18" stroke="#dc2626" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />
    </svg>
  );
}
