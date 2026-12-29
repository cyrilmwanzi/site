export const SCACE_LOGO_SRC = '/assets/aistudio/logo_bb241547.jpeg';

interface ScaceLogoProps {
  alt?: string;
  size?: 'md' | 'sm';
  tone?: 'light-surface' | 'dark-surface';
  className?: string;
}

/**
 * Displays the uploaded scace.io wordmark logo cropped cleanly to its
 * horizontal band on a solid black badge for header and footer navigation.
 */
export function ScaceLogo({
  alt = 'Scace',
  size = 'md',
  tone = 'light-surface',
  className = '',
}: ScaceLogoProps) {
  const sizeClass = size === 'sm' ? 'h-7 w-[84px]' : 'h-8 w-[100px]';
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
        className="h-full w-full object-cover object-[50%_47%] select-none"
      />
    </span>
  );
}
