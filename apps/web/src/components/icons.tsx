import type { SVGProps } from "react";

/**
 * The handful of line glyphs that stay as SVG: small UI marks where a 128px
 * clay PNG would turn to mush. Anything with a subject — categories, features,
 * mascots — uses the app's clay icons instead, see components/clay-icon.tsx.
 */
const paths = {
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  chevronDown: <path d="m6 9.5 6 6 6-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.8V12l3.6 1.9" />
    </>
  ),
  currency: (
    <>
      <path d="M12 2.6v18.8" />
      <path d="M17 6.2H9.8a3.4 3.4 0 0 0 0 6.8h4.4a3.4 3.4 0 0 1 0 6.8H6.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
  ...props
}: { name: IconName; size?: number; strokeWidth?: number } & Omit<
  SVGProps<SVGSVGElement>,
  "name"
>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

export function StarIcon({
  filled = true,
  ...props
}: { filled?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path
        d="M12 2.6l2.6 5.9 6.4.6-4.8 4.3 1.4 6.3L12 16.4l-5.6 3.3 1.4-6.3L3 9.1l6.4-.6z"
        opacity={filled ? 1 : 0.25}
      />
    </svg>
  );
}

export function AppleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17.05 12.54c.01-2.2 1.79-3.25 1.87-3.3-1.02-1.5-2.61-1.7-3.17-1.73-1.35-.11-2.63.79-3.31.79-.7 0-1.75-.77-2.87-.75-1.48.02-2.84.86-3.6 2.18-1.53 2.66-.39 6.6 1.11 8.76.73 1.06 1.6 2.24 2.75 2.2 1.1-.05 1.52-.71 2.86-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.94-1.07 2.67-2.13.83-1.22 1.17-2.4 1.19-2.46-.03-.01-2.29-.88-2.31-3.49zM14.9 5.72c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.55 1.31-.56.64-1.05 1.68-.92 2.67.97.08 1.96-.49 2.57-1.22z" />
    </svg>
  );
}

export function PlayIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M3.6 2.4a1 1 0 0 0-.6.9v17.4a1 1 0 0 0 .6.9l9.1-9.6z" fill="#EA4335" />
      <path d="M16.3 8.1 12.7 12l3.6 3.9 4.3-2.9a1.3 1.3 0 0 0 0-2.1z" fill="#FBBC04" />
      <path d="M3.6 2.4 12.7 12l3.6-3.9L5.1 2.2a1.3 1.3 0 0 0-1.5.2z" fill="#34A853" />
      <path d="M3.6 21.6 12.7 12l3.6 3.9L5.1 21.8a1.3 1.3 0 0 1-1.5-.2z" fill="#4285F4" />
    </svg>
  );
}
