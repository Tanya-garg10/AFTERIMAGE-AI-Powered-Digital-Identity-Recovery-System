interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer interrupted identity circle */}
      <path
        d="M25.8 11.4A11 11 0 0 0 7.6 8.8"
        stroke="#17191D"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M5.4 13.6A11 11 0 0 0 21.8 25.4"
        stroke="#17191D"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Middle interrupted fingerprint trace */}
      <path
        d="M21.4 13.2A6.6 6.6 0 0 0 9.6 14.5"
        stroke="#315EF7"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M10.2 18.8A6.6 6.6 0 0 0 22.1 18.5"
        stroke="#17191D"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Core trace */}
      <path
        d="M16 12.8V16.6C16 18.5 14.8 20.1 13.1 20.8"
        stroke="#315EF7"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
