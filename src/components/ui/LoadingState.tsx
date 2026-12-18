import React from 'react';

export function LoadingState({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3"
        >
          <div className="h-4 w-1/3 rounded bg-[#E2E8F0]/70 animate-pulse" />
          <div className="h-3.5 w-full rounded bg-[#E2E8F0]/50 animate-pulse" />
          <div className="h-3.5 w-2/3 rounded bg-[#E2E8F0]/50 animate-pulse" />
        </div>
      ))}
    </div>
  );
}
