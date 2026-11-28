export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        fill="none"
        className="w-5 h-5 shrink-0"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#18181b" />
        <rect
          x="0.75"
          y="0.75"
          width="30.5"
          height="30.5"
          rx="7.25"
          stroke="#ffffff"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
        <circle cx="15" cy="15" r="6.5" stroke="#ffffff" strokeWidth="2.5" />
        <path
          d="M18.5 18.5L23 23"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-sm font-semibold tracking-tight text-white">QDrop</span>
    </span>
  );
}
