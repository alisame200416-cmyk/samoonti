import { useState } from 'react';
import { Wheat } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFEAE0] text-[#5C574D] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Wheat className="w-8 h-8 text-[#7A4B2A]/60 mb-1.5" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-xs font-medium px-3 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
