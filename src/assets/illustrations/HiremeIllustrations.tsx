import React from 'react';

interface IllustrationProps {
  className?: string;
}

/**
 * Minimalist hero vector illustration celebrating flexible free-time skills
 * across digital & local Indian communities.
 */
export const HeroWorkforceIllustration: React.FC<IllustrationProps> = ({
  className = 'w-full h-auto',
}) => (
  <svg
    viewBox="0 0 520 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Flexible skills and earning opportunities illustration"
  >
    {/* Soft background organic shapes */}
    <circle cx="270" cy="200" r="165" fill="#EBF3EF" />
    <circle cx="415" cy="95" r="52" fill="#F0EDE5" />
    <circle cx="95" cy="300" r="44" fill="#FEF3C7" />

    {/* Floating Skill Card 1: Digital / Laptop */}
    <rect
      x="60"
      y="56"
      width="176"
      height="104"
      rx="20"
      fill="#FFFFFF"
      stroke="#E2DED4"
      strokeWidth="2"
    />
    <circle cx="96" cy="92" r="18" fill="#EBF3EF" />
    <path
      d="M88 92L94 98L105 86"
      stroke="#38765A"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="126" y="82" width="84" height="10" rx="5" fill="#242521" />
    <rect x="126" y="100" width="60" height="8" rx="4" fill="#9CA3AF" />
    <rect x="80" y="126" width="136" height="16" rx="8" fill="#38765A" />
    <text
      x="148"
      y="138"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="sans-serif"
      fontWeight="700"
      fontSize="10"
    >
      ₹350 / hr · Any Skill
    </text>

    {/* Central Person / Maker Figure */}
    <circle cx="265" cy="148" r="38" fill="#244E3B" />
    <circle cx="265" cy="146" r="26" fill="#F7D5B4" />
    <path
      d="M242 138C242 124 252 116 265 116C278 116 288 124 288 138C280 132 250 132 242 138Z"
      fill="#242521"
    />
    {/* Torso */}
    <path
      d="M204 270C204 222 230 194 265 194C300 194 326 222 326 270H204Z"
      fill="#38765A"
    />
    {/* Minimalist Laptop / Tablet in hands */}
    <rect
      x="218"
      y="232"
      width="94"
      height="56"
      rx="12"
      fill="#FFFFFF"
      stroke="#242521"
      strokeWidth="2.5"
    />
    <circle cx="265" cy="260" r="10" fill="#EBF3EF" />
    <path
      d="M261 260L264 263L270 257"
      stroke="#38765A"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Floating Availability Clock Card */}
    <rect
      x="312"
      y="148"
      width="162"
      height="112"
      rx="20"
      fill="#FFFFFF"
      stroke="#E2DED4"
      strokeWidth="2"
    />
    <circle cx="352" cy="190" r="20" fill="#FEF3C7" />
    <path
      d="M352 180V190L359 194"
      stroke="#D97706"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <rect x="384" y="178" width="68" height="10" rx="5" fill="#242521" />
    <rect x="384" y="196" width="50" height="8" rx="4" fill="#10B981" />
    <rect x="332" y="224" width="122" height="20" rx="10" fill="#EBF3EF" />
    <text
      x="393"
      y="238"
      textAnchor="middle"
      fill="#244E3B"
      fontFamily="sans-serif"
      fontWeight="700"
      fontSize="10"
    >
      Free Time: 5–8 PM
    </text>

    {/* Bottom Verified Escrow Pill */}
    <rect
      x="140"
      y="302"
      width="250"
      height="54"
      rx="27"
      fill="#242521"
    />
    <circle cx="172" cy="329" r="14" fill="#10B981" />
    <path
      d="M167 329L171 333L178 325"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text
      x="275"
      y="334"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="sans-serif"
      fontWeight="700"
      fontSize="13"
    >
      Escrow Protected · ₹0 Bid Fee
    </text>
  </svg>
);

/**
 * Minimalist illustration representing open, unrestricted skill tags.
 */
export const OpenSkillIllustration: React.FC<IllustrationProps> = ({
  className = 'w-full max-w-[260px] h-auto',
}) => (
  <svg
    viewBox="0 0 280 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Add any skill without restrictions"
  >
    <circle cx="140" cy="90" r="76" fill="#EBF3EF" />
    <rect x="42" y="34" width="96" height="36" rx="18" fill="#FFFFFF" stroke="#E2DED4" strokeWidth="2" />
    <text x="90" y="56" textAnchor="middle" fill="#242521" fontFamily="sans-serif" fontWeight="700" fontSize="12">
      Excel &amp; GST
    </text>
    <rect x="148" y="48" width="92" height="36" rx="18" fill="#38765A" />
    <text x="194" y="70" textAnchor="middle" fill="#FFFFFF" fontFamily="sans-serif" fontWeight="700" fontSize="12">
      Home Cook
    </text>
    <rect x="34" y="96" width="102" height="36" rx="18" fill="#FEF3C7" />
    <text x="85" y="118" textAnchor="middle" fill="#92400E" fontFamily="sans-serif" fontWeight="700" fontSize="12">
      Guitar Tutor
    </text>
    <rect x="144" y="108" width="98" height="36" rx="18" fill="#FFFFFF" stroke="#38765A" strokeWidth="2" />
    <text x="193" y="130" textAnchor="middle" fill="#38765A" fontFamily="sans-serif" fontWeight="700" fontSize="12">
      + Any Skill
    </text>
  </svg>
);

/**
 * Minimalist calendar & booking slot illustration.
 */
export const CalendarSyncIllustration: React.FC<IllustrationProps> = ({
  className = 'w-28 h-28',
}) => (
  <svg
    viewBox="0 0 140 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Availability calendar"
  >
    <circle cx="70" cy="70" r="62" fill="#EBF3EF" />
    <rect x="28" y="34" width="84" height="74" rx="16" fill="#FFFFFF" stroke="#E2DED4" strokeWidth="2.5" />
    <rect x="28" y="34" width="84" height="22" rx="12" fill="#38765A" />
    <circle cx="48" cy="74" r="6" fill="#EBF3EF" />
    <circle cx="70" cy="74" r="6" fill="#38765A" />
    <circle cx="92" cy="74" r="6" fill="#EBF3EF" />
    <rect x="42" y="90" width="56" height="8" rx="4" fill="#F0EDE5" />
  </svg>
);

/**
 * Minimalist escrow security shield illustration.
 */
export const EscrowShieldIllustration: React.FC<IllustrationProps> = ({
  className = 'w-24 h-24',
}) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Escrow protection shield"
  >
    <circle cx="60" cy="60" r="54" fill="#EBF3EF" />
    <path
      d="M60 22L88 34V58C88 76 76 90 60 98C44 90 32 76 32 58V34L60 22Z"
      fill="#38765A"
    />
    <path
      d="M49 60L57 68L73 50"
      stroke="#FFFFFF"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Minimalist calm empty-state illustration.
 */
export const EmptyStateIllustration: React.FC<IllustrationProps> = ({
  className = 'w-32 h-32',
}) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="No items yet"
  >
    <circle cx="80" cy="80" r="68" fill="#F0EDE5" />
    <rect x="42" y="48" width="76" height="64" rx="16" fill="#FFFFFF" stroke="#E2DED4" strokeWidth="2.5" />
    <rect x="56" y="68" width="48" height="8" rx="4" fill="#38765A" opacity="0.4" />
    <rect x="56" y="84" width="32" height="8" rx="4" fill="#E2DED4" />
  </svg>
);
