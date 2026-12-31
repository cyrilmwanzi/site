export const SCACE_LOGO_SRC = '/scace-logo.jpeg';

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
  size: _size = 'md',
  tone: _tone = 'light-surface',
  className: _className = '',
}: ScaceLogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm`}
    >
      <img
        src={SCACE_LOGO_SRC}
        alt={alt}
        width={40}
        height={120}
        decoding="async"
        className="block object-contain object-center select-none"
      />
    </span>
  );
}
