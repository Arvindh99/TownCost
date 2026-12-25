export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <path d="M10 29V17L15 13V29" stroke="var(--primary-foreground)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M17 29V10L24 14V29" stroke="var(--primary-foreground)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M26 29V18L31 21V29" stroke="var(--primary-foreground)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M8 29H32" stroke="var(--primary-foreground)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
