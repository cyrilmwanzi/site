export const SCACE_LOGO_SRC = '/scace-logo.png';

interface ScaceLogoProps {
  alt?: string;
  size?: 'md' | 'sm';
  tone?: 'light-surface' | 'dark-surface';
  className?: string;
}

/**
 * Displays the cropped scace.io wordmark logo (512x160, 3.2:1) from
 * /scace-logo.png centered inside a black rounded badge.
 */
export function ScaceLogo({
  alt = 'Scace',
  size = 'md',
  tone = 'light-surface',
  className = '',
}: ScaceLogoProps) {
  const sizeClass = size === 'sm' ? 'h-7 w-[90px]' : 'h-8 w-[102px]';
  const ringClass = tone === 'dark-surface' ? 'ring-1 ring-white/10' : '';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm bg-black ${sizeClass} ${ringClass} ${className}`}
    >
      <img
        src={SCACE_LOGO_SRC}
        alt={alt}
        width={512}
        height={160}
        decoding="async"
        className="block h-full w-full object-contain object-center select-none"
      />
    </span>
  );
}
