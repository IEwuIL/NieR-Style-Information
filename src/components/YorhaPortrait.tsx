import { useEffect, useState } from 'react';
import { User } from 'lucide-react';

interface YorhaPortraitProps {
  src: string;
  alt: string;
  unitId: string;
  monochrome?: boolean;
  className?: string;
}

export function YorhaPortrait({
  src,
  alt,
  unitId,
  monochrome = false,
  className = '',
}: YorhaPortraitProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showFallback = !src || hasError;

  return (
    <div
      className={`relative overflow-hidden bg-[#cfc8ae] border border-[#4a473e]/45 ${className}`}
    >
      {/* Geometric YoRHa corner brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-2 border-l-2 border-[#2c2a24]/70 z-10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-2 border-r-2 border-[#2c2a24]/70 z-10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b-2 border-l-2 border-[#2c2a24]/70 z-10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b-2 border-r-2 border-[#2c2a24]/70 z-10"
      />

      {showFallback ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#d4ceb3] text-[#4a473e]">
          <User className="w-10 h-10 mb-2 opacity-60" strokeWidth={1.5} />
          <span className="font-mono-tabular text-xs tracking-wider text-[#4a473e]/80 truncate max-w-full">
            {unitId || 'NO IMAGE'}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-[filter] duration-200 ${
            monochrome ? 'grayscale sepia-[0.22] contrast-110' : ''
          }`}
        />
      )}
    </div>
  );
}
