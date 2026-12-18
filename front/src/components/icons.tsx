import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function IconArrowLeft({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M9.5 3.5 5 8l4.5 4.5" />
      <path d="M5.5 8H13" />
    </svg>
  );
}

export function IconCopy({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="5" y="5" width="7.5" height="8.5" rx="1.5" />
      <path d="M3.5 10.5V4A1.5 1.5 0 0 1 5 2.5h5" />
    </svg>
  );
}

export function IconCheck({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="m3 8.5 3.2 3.2L13 4.8" />
    </svg>
  );
}
