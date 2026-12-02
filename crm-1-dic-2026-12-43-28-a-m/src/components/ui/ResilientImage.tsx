import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackType?: 'logo' | 'terrain' | 'hardware';
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackType = 'terrain',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    if (fallbackType === 'logo') {
      return (
        <div
          className={`flex items-center justify-center rounded bg-secondary text-on-secondary shrink-0 ${className}`}
          aria-label={alt}
        >
          <span className="material-symbols-outlined text-[20px]">shield_with_heart</span>
        </div>
      );
    }

    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-primary via-primary-container to-secondary flex flex-col items-center justify-center text-on-primary p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="absolute inset-0 w-full h-full opacity-20"
          viewBox="0 0 400 200"
          preserveAspectRatio="none"
        >
          <path
            d="M0 140 Q 80 90 160 120 T 320 80 T 400 110"
            fill="none"
            stroke="#8ad5fe"
            strokeWidth="2"
          />
          <path
            d="M0 165 Q 100 125 200 145 T 400 130"
            fill="none"
            stroke="#71dba1"
            strokeWidth="1.5"
          />
        </svg>
        <span className="material-symbols-outlined text-[32px] text-secondary-fixed mb-1 relative z-10">
          {fallbackType === 'hardware' ? 'settings_input_antenna' : 'terrain'}
        </span>
        {fallbackLabel && (
          <span className="font-mono text-xs text-secondary-fixed/90 relative z-10 text-center">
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
      className={className}
      onError={() => setFailed(true)}
    />
  );
};
