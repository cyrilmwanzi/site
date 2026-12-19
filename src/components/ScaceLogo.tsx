export const SCACE_LOGO_SRC = '/assets/aistudio/logo_bb241547.jpeg';

interface ScaceLogoProps {
  alt?: string;
  size?: 'md' | 'sm';
  tone?: 'light-surface' | 'dark-surface';
  className?: string;
}

/**
 * Displays the uploaded Scace logo as a compact square badge matching
 * the header and footer icon sizing.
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
        width={1024}
        height={1024}
        decoding="async"
        className="h-full w-full object-contain select-none"
      />
    </span>
  );
}
