export const SCACE_LOGO_SRC = '/apple-touch-icon.png';

interface ScaceLogoProps {
  alt?: string;
  size?: 'md' | 'sm';
  tone?: 'light-surface' | 'dark-surface';
  className?: string;
}

/**
 * Displays the Scace "S" app icon as a compact square badge matching
 * the site favicons and header/footer icon sizing.
 */
export function ScaceLogo({
  alt = 'Scace',
  size = 'md',
  tone = 'light-surface',
  className = '',
}: ScaceLogoProps) {
  const sizeClass = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const ringClass = tone === 'dark-surface' ? 'ring-1 ring-white/10' : '';

  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden rounded-sm bg-black ${sizeClass} ${ringClass} ${className}`}
    >
      <img
        src={SCACE_LOGO_SRC}
        alt={alt}
        width={180}
        height={180}
        decoding="async"
        className="h-full w-full object-cover select-none"
      />
    </span>
  );
}
