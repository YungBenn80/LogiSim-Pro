import React, { useId } from 'react';

interface LogiSimLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  decorative?: boolean;
}

const SIZE_MAP = {
  sm: 'h-7 w-7',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
} as const;

/**
 * Custom geometric brand emblem for LogiSim Pro.
 * Combines an isometric intermodal shipping container cube with a continuous
 * directional supply-chain routing ribbon and destination vector.
 */
export function LogiSimLogo({
  size = 'md',
  className = '',
  decorative = true,
}: LogiSimLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `logisim-bg-${uid}`;
  const glowId = `logisim-glow-${uid}`;
  const rimId = `logisim-rim-${uid}`;
  const topFaceId = `logisim-top-${uid}`;
  const rightFaceId = `logisim-right-${uid}`;
  const routeId = `logisim-route-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${SIZE_MAP[size]} shrink-0 select-none ${className}`}
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'LogiSim Pro Logo'}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="3" x2="44" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#177D74" />
          <stop offset="52%" stopColor="#0F5B56" />
          <stop offset="100%" stopColor="#092D2E" />
        </linearGradient>

        <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15 11) rotate(52) scale(34)">
          <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#14B8A6" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#092D2E" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={rimId} x1="6" y1="2" x2="42" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#99F6E4" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#2DD4BF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#042F2E" stopOpacity="0.45" />
        </linearGradient>

        <linearGradient id={topFaceId} x1="12" y1="10" x2="36" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0FDFA" />
          <stop offset="100%" stopColor="#99F6E4" />
        </linearGradient>

        <linearGradient id={rightFaceId} x1="24" y1="21" x2="38" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>

        <linearGradient id={routeId} x1="11" y1="34" x2="39" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
      </defs>

      {/* Architectural emblem plate */}
      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${bgId})`} />
      <rect x="2" y="2" width="44" height="44" rx="12" fill={`url(#${glowId})`} />
      <rect x="2.5" y="2.5" width="43" height="43" rx="11.5" stroke={`url(#${rimId})`} strokeWidth="1" />

      {/* Subtle technical precision grid ticks in corners */}
      <path
        d="M9 12.5V9.5H12M36 9.5H39V12.5M9 35.5V38.5H12M36 38.5H39V35.5"
        stroke="#99F6E4"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Isometric Intermodal Cargo Cube — Left Structural Plane */}
      <path
        d="M12.5 18.2L24 24.4V37.4L12.5 31.2V18.2Z"
        fill="#0A3A3A"
        fillOpacity="0.88"
        stroke="#5EEAD4"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Container ribbing on left plane */}
      <path
        d="M16.2 22.8V30.8M19.9 24.8V32.8"
        stroke="#5EEAD4"
        strokeOpacity="0.32"
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Isometric Intermodal Cargo Cube — Right Luminous Plane */}
      <path
        d="M35.5 18.2L24 24.4V37.4L35.5 31.2V18.2Z"
        fill={`url(#${rightFaceId})`}
        fillOpacity="0.92"
        stroke="#CCFBF1"
        strokeOpacity="0.38"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Isometric Intermodal Cargo Cube — Top Plane */}
      <path
        d="M24 11.8L35.5 18.2L24 24.4L12.5 18.2L24 11.8Z"
        fill={`url(#${topFaceId})`}
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Precision top container seam */}
      <path
        d="M18.6 14.9L29.6 21.1"
        stroke="#0F766E"
        strokeOpacity="0.32"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Forward Supply-Chain Route Vector (Origin → Hub → Destination) */}
      <path
        d="M11 33.4L21.5 27.6L26.2 30.1L36.2 21.6"
        stroke={`url(#${routeId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Directional Arrowhead */}
      <path
        d="M32.3 20.9L36.8 21.1L35.7 25.5"
        stroke="#FEF3C7"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Origin & Hub Waypoint Nodes */}
      <circle cx="11" cy="33.4" r="2.1" fill="#FBBF24" stroke="#092D2E" strokeWidth="1" />
      <circle cx="24" cy="24.4" r="1.8" fill="#FFFFFF" stroke="#0F5B56" strokeWidth="1" />
    </svg>
  );
}
