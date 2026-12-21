import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { getCategoryGradient } from '../utils/format';

interface EventPosterProps {
  src?: string;
  alt: string;
  category: string;
  className?: string;
}

export function EventPoster({ src, alt, category, className = 'h-48 w-full' }: EventPosterProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${getCategoryGradient(
          category,
        )} flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_60%)]" />
        <Sparkles className="h-9 w-9 text-white/90 mb-2 relative z-10" />
        <span className="text-xs font-semibold uppercase tracking-widest text-white/90 relative z-10">
          {category}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
}
