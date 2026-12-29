import { useState } from 'react';
import { Film } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}

export function MediaFrame({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  fallbackLabel,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#E7E7E0] text-ink-secondary select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="w-6 h-6 opacity-50 mb-2" strokeWidth={1.25} />
        <span className="text-xs tracking-wide text-center px-4 max-w-[220px] truncate">
          {fallbackLabel ?? alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E7E7E0] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
