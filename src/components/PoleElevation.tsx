import React from 'react';
import { BlockSignalState, LED_STATE_CONFIG } from '../config/ledStates';

export interface PoleElevationProps {
  leftFaceState: BlockSignalState;
  rightFaceState: BlockSignalState;
  alt: string;
}

function getLedAnimationClass(mode: 'steady' | 'pulse' | 'flash'): string {
  if (mode === 'steady') return '';
  if (mode === 'pulse') return 'animate-pulse motion-reduce:animate-none';
  return 'animate-[pulse_0.65s_ease-in-out_infinite] motion-reduce:animate-none';
}

export const PoleElevation: React.FC<PoleElevationProps> = ({
  leftFaceState,
  rightFaceState,
  alt,
}) => {
  const renderPoleFace = (
    cx: number,
    state: BlockSignalState,
    faceLabel: string
  ) => {
    const cfg = LED_STATE_CONFIG[state];
    const animClass = getLedAnimationClass(cfg.animation);
    const stripXs = [cx - 6, cx - 1.5, cx + 3];

    return (
      <g>
        {/* Median Concrete Plinth */}
        <rect
          x={cx - 24}
          y="296"
          width="48"
          height="16"
          rx="2"
          fill="#CBD5E1"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        {/* Mast Base Flange */}
        <rect
          x={cx - 14}
          y="288"
          width="28"
          height="8"
          fill="#E2E8F0"
          stroke="#0E273C"
          strokeWidth="1.5"
        />

        {/* Cylindrical Brushed-Silver Mast (Flat Vector, No Enclosing Box) */}
        <rect
          x={cx - 9}
          y="88"
          width="18"
          height="200"
          fill="#E2E8F0"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        {/* Flat brushed-silver center highlight rib */}
        <rect x={cx - 2} y="89" width="4" height="198" fill="#F1F5F9" />

        {/* THREE Vertical LED Strips Mounted DIRECTLY on Mast Body */}
        {cfg.stripHexes.map((hex, sIdx) => (
          <rect
            key={sIdx}
            x={stripXs[sIdx]}
            y="148"
            width="3"
            height="68"
            rx="1"
            fill={hex}
            className={cfg.litStrips[sIdx] ? animClass : ''}
          />
        ))}

        {/* Small Camera & mmWave Radar Sensor Head Under Solar Canopy */}
        <rect
          x={cx - 13}
          y="74"
          width="26"
          height="14"
          rx="4"
          fill="#475569"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        <circle
          cx={cx}
          cy="81"
          r="3.2"
          fill="#0F172A"
          stroke="#CBD5E1"
          strokeWidth="1"
        />

        {/* Angled Solar Canopy on Top (Flat Technical Tilt) */}
        <polygon
          points={`${cx - 46},60 ${cx + 42},48 ${cx + 46},58 ${cx - 42},70`}
          fill="#1E293B"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        <line
          x1={cx - 16}
          y1="56"
          x2={cx - 13}
          y2="66"
          stroke="#64748B"
          strokeWidth="1"
        />
        <line
          x1={cx + 14}
          y1="52"
          x2={cx + 17}
          y2="62"
          stroke="#64748B"
          strokeWidth="1"
        />

        {/* Face Caption Below Ground Line */}
        <text
          x={cx}
          y="334"
          textAnchor="middle"
          fontFamily="Manrope, sans-serif"
          fontSize="11.5"
          fontWeight="700"
          fill="#0E273C"
        >
          {faceLabel}
        </text>
        <text
          x={cx}
          y="349"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="700"
          fill={cfg.badgeColor}
        >
          {cfg.shortLabel}
        </text>
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label={alt}
      className="w-full h-full block bg-[#F3F8F1]"
    >
      <title>{alt}</title>

      <rect x="0" y="0" width="640" height="360" fill="#F3F8F1" />

      {/* Top technical header */}
      <text
        x="24"
        y="28"
        fontFamily="JetBrains Mono, monospace"
        fontSize="11"
        fontWeight="700"
        fill="#0E273C"
      >
        POLE ELEVATION · SPLIT DIRECTIONAL FACES
      </text>
      <text
        x="616"
        y="28"
        textAnchor="end"
        fontFamily="JetBrains Mono, monospace"
        fontSize="10.5"
        fontWeight="600"
        fill="#64748B"
      >
        ONE MEDIAN POLE · ZERO SCREENS
      </text>

      {/* Center vertical split divider */}
      <line
        x1="320"
        y1="44"
        x2="320"
        y2="348"
        stroke="#CBD5E1"
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* Shared Highway Median Ground Line */}
      <line
        x1="36"
        y1="312"
        x2="604"
        y2="312"
        stroke="#0E273C"
        strokeWidth="1.5"
      />

      {/* Left & Right Face Elevations of the Same Single Pole */}
      {renderPoleFace(180, leftFaceState, 'Left Carriageway Face')}
      {renderPoleFace(460, rightFaceState, 'Right Carriageway Face')}

      {/* Technical Callout Labels (Left Margin) */}
      <g>
        <line
          x1="96"
          y1="62"
          x2="132"
          y2="62"
          stroke="#64748B"
          strokeWidth="1"
        />
        <text
          x="24"
          y="65"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fill="#475569"
        >
          Solar canopy
        </text>

        <line
          x1="96"
          y1="81"
          x2="165"
          y2="81"
          stroke="#64748B"
          strokeWidth="1"
        />
        <text
          x="24"
          y="84"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fill="#475569"
        >
          Sensor head
        </text>

        <line
          x1="124"
          y1="182"
          x2="168"
          y2="182"
          stroke="#64748B"
          strokeWidth="1"
        />
        <text
          x="24"
          y="185"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fill="#475569"
        >
          3 LED strips on mast
        </text>
      </g>

      {/* Technical Callout Labels (Right Margin) */}
      <g>
        <line
          x1="506"
          y1="118"
          x2="534"
          y2="118"
          stroke="#64748B"
          strokeWidth="1"
        />
        <text
          x="616"
          y="121"
          textAnchor="end"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fill="#475569"
        >
          Silver mast
        </text>

        <line
          x1="486"
          y1="304"
          x2="534"
          y2="304"
          stroke="#64748B"
          strokeWidth="1"
        />
        <text
          x="616"
          y="307"
          textAnchor="end"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fill="#475569"
        >
          Median divider
        </text>
      </g>
    </svg>
  );
};
