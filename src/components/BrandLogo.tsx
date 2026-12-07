import React, { useId } from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'h-10 w-10' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sb-bg-${uid}`;
  const q1Id = `sb-q1-${uid}`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={q1Id} x1="21" y1="7" x2="33" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
      </defs>

      {/* Rounded Executive Frame */}
      <rect width="40" height="40" rx="10" fill={`url(#${bgId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="9.25"
        stroke="#93C5FD"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />

      {/* Q2 Top-Left (Keep Satisfied - Amber) */}
      <rect
        x="7"
        y="7"
        width="11.5"
        height="11.5"
        rx="3"
        fill="#FBBF24"
        fillOpacity="0.28"
        stroke="#FCD34D"
        strokeOpacity="0.55"
        strokeWidth="1"
      />

      {/* Q1 Top-Right (Manage Closely - Luminous Sky/Cobalt) */}
      <rect x="21.5" y="7" width="11.5" height="11.5" rx="3" fill={`url(#${q1Id})`} />

      {/* Q4 Bottom-Left (Monitor - Cool Slate) */}
      <rect
        x="7"
        y="21.5"
        width="11.5"
        height="11.5"
        rx="3"
        fill="#94A3B8"
        fillOpacity="0.2"
        stroke="#CBD5E1"
        strokeOpacity="0.32"
        strokeWidth="1"
      />

      {/* Q3 Bottom-Right (Keep Informed - Teal) */}
      <rect
        x="21.5"
        y="21.5"
        width="11.5"
        height="11.5"
        rx="3"
        fill="#2DD4BF"
        fillOpacity="0.35"
        stroke="#5EEAD4"
        strokeOpacity="0.55"
        strokeWidth="1"
      />

      {/* Strategic Stakeholder Pins */}
      <circle cx="27.25" cy="12.75" r="2.75" fill="#0F172A" />
      <circle cx="27.25" cy="12.75" r="1.25" fill="#FFFFFF" />
      <circle cx="12.75" cy="12.75" r="1.65" fill="#FDE68A" />
      <circle cx="27.25" cy="27.25" r="1.65" fill="#99F6E4" />
    </svg>
  );
};
