import {Link} from '@tanstack/react-router';
import type {AnchorHTMLAttributes, ReactNode} from 'react';
import {isExternalHref, isSafeHref} from '@/sanity/merge';

export interface SmartLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'children'
> {
  href?: string | null;
  children?: ReactNode;
  openExternalInNewTab?: boolean;
}

/**
 * Renders a TanStack Router <Link> for internal paths starting with `/`
 * and a safe <a> with `rel="noopener noreferrer"` for `https://` URLs.
 * Returns null cleanly when href or children are missing/unsafe.
 */
export function SmartLink({
  href,
  children,
  openExternalInNewTab = false,
  rel,
  target,
  ...rest
}: SmartLinkProps) {
  if (!children || !isSafeHref(href)) {
    return null;
  }

  const trimmed = href.trim();

  if (isExternalHref(trimmed)) {
    const resolvedTarget = target ?? (openExternalInNewTab ? '_blank' : undefined);
    const resolvedRel = rel ?? 'noopener noreferrer';
    return (
      <a href={trimmed} target={resolvedTarget} rel={resolvedRel} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <Link to={trimmed as '/'} {...rest}>
      {children}
    </Link>
  );
}
