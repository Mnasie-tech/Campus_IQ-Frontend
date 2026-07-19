export default function Logo({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="46" height="46" rx="11" className="fill-ink" />
      <path
        d="M24 12L40 18.5L24 25L8 18.5L24 12Z"
        className="fill-brass"
      />
      <path
        d="M14 21.5V29C14 29 17.5 33 24 33C30.5 33 34 29 34 29V21.5"
        stroke="currentColor"
        className="text-brass-soft"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <line x1="40" y1="18.5" x2="40" y2="27" stroke="currentColor" className="text-brass" strokeWidth="2" strokeLinecap="round" />
      <circle cx="40" cy="29.5" r="2" className="fill-brass" />
    </svg>
  );
}