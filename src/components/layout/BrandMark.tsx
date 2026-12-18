import React from 'react';

export function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="6"
          fill={inverted ? '#15966B' : '#102A43'}
        />
        <path
          d="M8.5 19.5V11.5L14 8L19.5 11.5V19.5"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 12.5V19.5"
          stroke={inverted ? '#FFFFFF' : '#20B486'}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle
          cx="14"
          cy="10.2"
          r="1.4"
          fill="#EAB308"
        />
      </svg>
      <span
        className={`font-display text-[17px] font-bold tracking-[-0.02em] ${
          inverted ? 'text-white' : 'text-[#102A43]'
        }`}
      >
        INNOVARA
      </span>
    </span>
  );
}
