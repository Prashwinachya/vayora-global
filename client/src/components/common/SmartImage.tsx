import { useRef, useState, type CSSProperties } from 'react';
import { resolveImageSource } from '../../lib/media';
import { cn } from '../../lib/utils';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  /** Aspect ratio using Tailwind's arbitrary value, e.g. "aspect-[4/3]". */
  ratio?: string;
  priority?: boolean;
  sizes?: string;
  style?: CSSProperties;
  onLoad?: () => void;
}

/**
 * Image with a soft fade-in, lazy loading and a graceful branded fallback
 * when no source is available or the asset fails to load.
 */
export function SmartImage({
  src,
  alt,
  className,
  wrapperClassName,
  ratio = 'aspect-[4/3]',
  priority = false,
  style,
  onLoad,
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const imageSrc = resolveImageSource(src);

  const showFallback = !imageSrc || failed;
  // React 18 expects the lowercase DOM attribute name for fetch priority.
  const priorityAttrs = priority ? ({ fetchpriority: 'high' } as Record<string, string>) : undefined;

  return (
    <div className={cn('relative overflow-hidden bg-ivory-300', ratio, wrapperClassName)}>
      {showFallback ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(135deg,#101D32_0%,#1c2f4d_55%,#101D32_100%)]">
          <span
            aria-hidden
            className="font-serif text-[13px] uppercase tracking-[0.42em] text-gold-400/55"
          >
            VAYORA
          </span>
        </div>
      ) : (
        <img
          ref={ref}
          src={imageSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          {...priorityAttrs}
          onLoad={() => {
            setLoaded(true);
            onLoad?.();
          }}
          onError={() => setFailed(true)}
          style={style}
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[900ms] ease-luxe',
            loaded ? 'opacity-100' : 'opacity-0',
            className,
          )}
        />
      )}
    </div>
  );
}

export default SmartImage;
