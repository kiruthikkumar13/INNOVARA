import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  aspectClass?: string;
}

export function SafeImage({
  src,
  alt,
  title,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-gradient-to-br from-[#102A43] to-[#17415c] flex flex-col items-center justify-center p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="h-7 w-7 text-[#20B486] mb-2.5" aria-hidden="true" />
        {title && (
          <p className="text-xs font-medium text-white/90 max-w-[200px] leading-snug">{title}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#E2E8F0]/40 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
