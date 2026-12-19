import React, { useId } from 'react';

interface LevelBadgeProps {
  level: number;
  size?: 'sm' | 'md' | 'lg';
  locked?: boolean;
}

export interface TierMeta {
  id: string;
  label: string;
  minLevel: number;
  maxLevel: number;
  fillTop: string;
  fillBottom: string;
  rim: string;
  text: string;
  gem: string;
}

export const LEVEL_TIERS: TierMeta[] = [
  {
    id: 'warmup',
    label: 'Warm-Up',
    minLevel: 1,
    maxLevel: 4,
    fillTop: '#5EEAD4',
    fillBottom: '#14B8A6',
    rim: '#115E59',
    text: '#FFFFFF',
    gem: '#FEF08A',
  },
  {
    id: 'clever',
    label: 'Clever',
    minLevel: 5,
    maxLevel: 15,
    fillTop: '#FFE685',
    fillBottom: '#F59E0B',
    rim: '#78350F',
    text: '#451A03',
    gem: '#FFFFFF',
  },
  {
    id: 'tricky',
    label: 'Tricky',
    minLevel: 16,
    maxLevel: 50,
    fillTop: '#FFA494',
    fillBottom: '#EA580C',
    rim: '#7C2D12',
    text: '#FFFFFF',
    gem: '#FEF08A',
  },
  {
    id: 'brainteaser',
    label: 'Brain-Teaser',
    minLevel: 51,
    maxLevel: 150,
    fillTop: '#93C5FD',
    fillBottom: '#2563EB',
    rim: '#1E3A8A',
    text: '#FFFFFF',
    gem: '#FEF08A',
  },
  {
    id: 'master',
    label: 'Master',
    minLevel: 151,
    maxLevel: 500,
    fillTop: '#D8B4FE',
    fillBottom: '#9333EA',
    rim: '#581C87',
    text: '#FFFFFF',
    gem: '#FDE68A',
  },
  {
    id: 'grandmaster',
    label: 'Grandmaster',
    minLevel: 501,
    maxLevel: 1200,
    fillTop: '#FDA4AF',
    fillBottom: '#E11D48',
    rim: '#881337',
    text: '#FFFFFF',
    gem: '#FEF08A',
  },
  {
    id: 'legend',
    label: 'Legend',
    minLevel: 1201,
    maxLevel: 2000,
    fillTop: '#FDE047',
    fillBottom: '#D97706',
    rim: '#451A03',
    text: '#451A03',
    gem: '#FFFBEB',
  },
];

export function getTierForLevel(level: number): TierMeta {
  for (const tier of LEVEL_TIERS) {
    if (level <= tier.maxLevel) return tier;
  }
  return LEVEL_TIERS[LEVEL_TIERS.length - 1];
}

export const LevelBadge: React.FC<LevelBadgeProps> = React.memo(({
  level,
  size = 'sm',
  locked = false,
}) => {
  const tier = getTierForLevel(level);
  const uid = useId();
  const gradId = `lvl-grad-${uid}`;
  const digits = String(level).length;

  const sizeClass =
    size === 'lg'
      ? 'w-14 h-14'
      : size === 'md'
      ? 'w-11 h-11'
      : 'w-9 h-9';

  const fontSize =
    digits >= 4
      ? '11.5'
      : digits === 3
      ? '13.5'
      : digits === 2
      ? '16'
      : '18';

  const fillTop = locked ? '#EDE5D5' : tier.fillTop;
  const fillBottom = locked ? '#CFC2AB' : tier.fillBottom;
  const rim = locked ? '#94816C' : tier.rim;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${sizeClass}`}
      aria-label={locked ? `Level ${level} locked` : `Level ${level}`}
      title={locked ? `Level ${level} (Locked)` : `Level ${level}`}
    >
      <svg
        viewBox="0 0 44 46"
        className={[
          'w-full h-full',
          locked
            ? 'drop-shadow-[0_1px_0_rgba(91,44,36,0.16)]'
            : 'drop-shadow-[0_2px_0_rgba(91,44,36,0.28)]',
        ].join(' ')}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>

        {/* Crowned shield crest */}
        <path
          d="M22 2.5 L26.5 6.8 L34.5 5.5 L37.5 11.5 L38 24.5 C38 33.5 30.2 40.2 22 43.5 C13.8 40.2 6 33.5 6 24.5 L6.5 11.5 L9.5 5.5 L17.5 6.8 Z"
          fill={`url(#${gradId})`}
          stroke={rim}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Top bevel highlight */}
        <path
          d="M10.5 11.5 C14.5 9.5 29.5 9.5 33.5 11.5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity={locked ? '0.4' : '0.55'}
        />

        {/* Top crest gem */}
        <circle
          cx="22"
          cy="7.5"
          r="2.1"
          fill={locked ? '#D6CBB8' : tier.gem}
          stroke={rim}
          strokeWidth="1.2"
        />

        {locked ? (
          /* Crisp integrated padlock emblem inside locked shield */
          <g>
            <path
              d="M17.5 20 V17 C17.5 14.3 19.5 12.5 22 12.5 C24.5 12.5 26.5 14.3 26.5 17 V20"
              fill="none"
              stroke="#6F5B48"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <rect
              x="14.5"
              y="19.5"
              width="15"
              height="12"
              rx="3.2"
              fill="#FFF8EA"
              stroke="#6F5B48"
              strokeWidth="2.2"
            />
            <circle cx="22" cy="24.5" r="1.7" fill="#6F5B48" />
            <path
              d="M22 25.5 V28.3"
              stroke="#6F5B48"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        ) : (
          /* Level Number inside Shield Icon */
          <text
            x="22"
            y="28.5"
            textAnchor="middle"
            fill={tier.text}
            stroke={tier.text === '#FFFFFF' ? rim : 'none'}
            strokeWidth={tier.text === '#FFFFFF' ? '0.7' : '0'}
            fontFamily="Fredoka, ui-rounded, sans-serif"
            fontWeight="700"
            fontSize={fontSize}
          >
            {level}
          </text>
        )}
      </svg>
    </div>
  );
});

LevelBadge.displayName = 'LevelBadge';

interface TierCrestIconProps {
  tier: TierMeta;
  locked?: boolean;
}

export const TierCrestIcon: React.FC<TierCrestIconProps> = React.memo(({ tier, locked = false }) => {
  const uid = useId();
  const gradId = `tier-grad-${uid}`;
  const fillTop = locked ? '#EDE5D5' : tier.fillTop;
  const fillBottom = locked ? '#CFC2AB' : tier.fillBottom;
  const rim = locked ? '#94816C' : tier.rim;

  return (
    <div className="relative w-7 h-7 shrink-0" aria-hidden="true">
      <svg viewBox="0 0 44 46" className="w-full h-full">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillTop} />
            <stop offset="100%" stopColor={fillBottom} />
          </linearGradient>
        </defs>

        <path
          d="M22 2.5 L26.5 6.8 L34.5 5.5 L37.5 11.5 L38 24.5 C38 33.5 30.2 40.2 22 43.5 C13.8 40.2 6 33.5 6 24.5 L6.5 11.5 L9.5 5.5 L17.5 6.8 Z"
          fill={`url(#${gradId})`}
          stroke={rim}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {locked ? (
          <g>
            <path
              d="M17.5 21 V18 C17.5 15.5 19.5 13.8 22 13.8 C24.5 13.8 26.5 15.5 26.5 18 V21"
              fill="none"
              stroke="#6F5B48"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="15"
              y="20.5"
              width="14"
              height="11"
              rx="2.8"
              fill="#FFF8EA"
              stroke="#6F5B48"
              strokeWidth="2.2"
            />
            <circle cx="22" cy="25.8" r="1.7" fill="#6F5B48" />
          </g>
        ) : tier.id === 'warmup' ? (
          <path
            d="M22 14 C26.5 15 28.5 19 27.5 24 C26.5 28.5 22 30.5 22 30.5 C22 30.5 17.5 28.5 16.5 24 C15.5 19 17.5 15 22 14 Z"
            fill="#FFFFFF"
            opacity="0.92"
          />
        ) : tier.id === 'clever' ? (
          <path
            d="M23.5 12.5 L15.5 24.5 H22 L20.5 33 L28.5 21 H22 Z"
            fill="#451A03"
            opacity="0.88"
          />
        ) : tier.id === 'tricky' ? (
          <path
            d="M22 13 L25 20 L31.5 23 L25 26 L22 33 L19 26 L12.5 23 L19 20 Z"
            fill="#FFFFFF"
            opacity="0.92"
          />
        ) : tier.id === 'brainteaser' ? (
          <path
            d="M22 13 L30 23 L22 33 L14 23 Z"
            fill="#FFFFFF"
            opacity="0.92"
          />
        ) : tier.id === 'master' ? (
          <path
            d="M13 28 L15.5 17 L22 22 L28.5 17 L31 28 Z"
            fill="#FFFFFF"
            strokeLinejoin="round"
            opacity="0.94"
          />
        ) : tier.id === 'grandmaster' ? (
          <path
            d="M22 13 L24.8 19.2 L31.5 20 L26.5 24.6 L27.8 31.2 L22 27.8 L16.2 31.2 L17.5 24.6 L12.5 20 L19.2 19.2 Z"
            fill="#FFFFFF"
            opacity="0.94"
          />
        ) : (
          <path
            d="M13.5 28 L15.5 16.5 L22 22 L28.5 16.5 L30.5 28 Z M13.5 30.5 H30.5"
            fill="#451A03"
            stroke="#451A03"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
});

TierCrestIcon.displayName = 'TierCrestIcon';
