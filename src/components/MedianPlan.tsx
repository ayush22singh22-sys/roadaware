import React from 'react';
import { BlockSignalState, LED_STATE_CONFIG } from '../config/ledStates';
import { HazardSideId } from './simulator/simulatorConfig';

export type TechnicalDrawingHazard =
  | 'vehicle'
  | 'wildlife'
  | 'stray'
  | 'accident'
  | 'pedestrian'
  | 'pothole'
  | 'flooding'
  | 'fog'
  | 'hardware'
  | 'edge-ai'
  | 'led-system'
  | 'cloud';

export interface MedianPlanProps {
  hazard: TechnicalDrawingHazard;
  hazardSide: HazardSideId;
  leftFaceState: BlockSignalState;
  rightFaceState: BlockSignalState;
  spacingMode?: '1km' | '300m';
  alt: string;
}

const STATE_SOLID_COLOR: Record<BlockSignalState, string> = {
  green: '#22C55E',
  singleYellow: '#FFB020',
  doubleYellow: '#FF7A1A',
  red: '#E5383B',
};

function getCascadeState(
  peak: BlockSignalState,
  distanceSteps: number
): BlockSignalState {
  if (peak === 'green') return 'green';
  if (distanceSteps === 0) return peak;
  if (distanceSteps === 1) {
    return peak === 'red' ? 'doubleYellow' : 'singleYellow';
  }
  if (distanceSteps === 2 && peak === 'red') {
    return 'singleYellow';
  }
  return 'green';
}

export const MedianPlan: React.FC<MedianPlanProps> = ({
  hazard,
  hazardSide,
  leftFaceState,
  rightFaceState,
  spacingMode = '1km',
  alt,
}) => {
  const poleXs =
    spacingMode === '300m' ? [110, 210, 310, 410, 510] : [115, 250, 385, 520];
  const scaleText = spacingMode === '300m' ? '300 m zone' : '1 km spacing';
  const focusPoleX = poleXs[Math.floor(poleXs.length / 2)];
  const hazardIdx = Math.floor(poleXs.length / 2);

  const showLeftHazard = hazardSide === 'left' || hazardSide === 'both';
  const showRightHazard = hazardSide === 'right' || hazardSide === 'both';

  const renderHazardMarker = (yCenter: number, side: 'left' | 'right') => {
    const xCenter = focusPoleX + (side === 'right' ? 36 : -36);

    if (hazard === 'fog' || hazard === 'flooding' || hazard === 'pothole') {
      const fill =
        hazard === 'fog'
          ? '#94A3B8'
          : hazard === 'flooding'
            ? '#64748B'
            : '#D97706';
      const label =
        hazard === 'fog'
          ? 'FOG POCKET'
          : hazard === 'flooding'
            ? 'WATERLOGGED'
            : 'SURFACE DEFECT';

      return (
        <g key={`hz-${side}`}>
          <rect
            x={xCenter - 46}
            y={yCenter - 16}
            width="92"
            height="32"
            rx="6"
            fill={fill}
            fillOpacity="0.22"
            stroke="#0E273C"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text
            x={xCenter}
            y={yCenter + 4}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
            fontWeight="700"
            fill="#0E273C"
          >
            {label}
          </text>
        </g>
      );
    }

    if (hazard === 'wildlife' || hazard === 'stray' || hazard === 'pedestrian') {
      const badgeFill = hazard === 'pedestrian' ? '#E5383B' : '#FF7A1A';
      const markerLabel =
        hazard === 'wildlife'
          ? 'WILDLIFE'
          : hazard === 'stray'
            ? 'STRAY'
            : 'PEDESTRIAN';

      return (
        <g key={`hz-${side}`}>
          <rect
            x={xCenter - 38}
            y={yCenter - 14}
            width="76"
            height="28"
            rx="14"
            fill={badgeFill}
            fillOpacity="0.18"
            stroke={badgeFill}
            strokeWidth="1.75"
          />
          <circle cx={xCenter - 22} cy={yCenter} r="4.5" fill={badgeFill} />
          <text
            x={xCenter + 6}
            y={yCenter + 3.5}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
            fontWeight="700"
            fill="#0E273C"
          >
            {markerLabel}
          </text>
        </g>
      );
    }

    if (hazard === 'hardware' || hazard === 'edge-ai' || hazard === 'cloud' || hazard === 'led-system') {
      return (
        <g key={`hz-${side}`}>
          <rect
            x={xCenter - 28}
            y={yCenter - 11}
            width="56"
            height="22"
            rx="5"
            fill="#FFFFFF"
            stroke="#0E273C"
            strokeWidth="1.5"
          />
          <text
            x={xCenter}
            y={yCenter + 3.5}
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="8.5"
            fontWeight="600"
            fill="#0E273C"
          >
            TRACKED
          </text>
        </g>
      );
    }

    const isCrash = hazard === 'accident';
    const boxFill = isCrash ? '#FEE2E2' : '#FEF3C7';
    const boxStroke = isCrash ? '#E5383B' : '#D97706';
    return (
      <g key={`hz-${side}`}>
        <rect
          x={xCenter - 32}
          y={yCenter - 13}
          width="64"
          height="26"
          rx="5"
          fill={boxFill}
          stroke={boxStroke}
          strokeWidth="1.75"
        />
        <rect
          x={xCenter + (side === 'right' ? -25 : 14)}
          y={yCenter - 9}
          width="11"
          height="18"
          rx="2"
          fill="#0E273C"
        />
        <text
          x={xCenter + (side === 'right' ? 8 : -8)}
          y={yCenter + 3.5}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="8.5"
          fontWeight="700"
          fill="#0E273C"
        >
          {isCrash ? 'CRASH' : 'STALLED'}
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

      {/* Subtle architectural sheet frame */}
      <rect x="0" y="0" width="640" height="360" fill="#F3F8F1" />

      {/* Top technical header strip */}
      <text
        x="24"
        y="30"
        fontFamily="JetBrains Mono, monospace"
        fontSize="11"
        fontWeight="700"
        fill="#0E273C"
      >
        TOP-DOWN MEDIAN CORRIDOR PLAN
      </text>
      <text
        x="616"
        y="30"
        textAnchor="end"
        fontFamily="JetBrains Mono, monospace"
        fontSize="11"
        fontWeight="600"
        fill="#3D7A37"
      >
        LEFT: {LED_STATE_CONFIG[leftFaceState].shortLabel} · RIGHT:{' '}
        {LED_STATE_CONFIG[rightFaceState].shortLabel}
      </text>

      {/* Road Corridor Surface (Flat Vector) */}
      <rect
        x="24"
        y="62"
        width="592"
        height="236"
        rx="6"
        fill="#FFFFFF"
        stroke="#0E273C"
        strokeWidth="1.5"
      />

      {/* Left Carriageway Band (Top: Traffic moves Left -> Right) */}
      <rect x="25" y="63" width="590" height="96" fill="#F1F5F9" />
      <line
        x1="36"
        y1="111"
        x2="604"
        y2="111"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeDasharray="14 10"
      />

      {/* Right Carriageway Band (Bottom: Traffic moves Right -> Left) */}
      <rect x="25" y="201" width="590" height="96" fill="#F1F5F9" />
      <line
        x1="36"
        y1="249"
        x2="604"
        y2="249"
        stroke="#94A3B8"
        strokeWidth="1.5"
        strokeDasharray="14 10"
      />

      {/* Translucent Green Sensor Coverage Band */}
      <rect
        x={focusPoleX - 108}
        y="68"
        width="216"
        height="224"
        rx="12"
        fill="#3D7A37"
        fillOpacity="0.12"
        stroke="#3D7A37"
        strokeWidth="1.25"
        strokeDasharray="5 4"
      />

      {/* Center Median Divider */}
      <rect
        x="25"
        y="163"
        width="590"
        height="34"
        fill="#E6F1E3"
        stroke="#0E273C"
        strokeWidth="1.25"
      />
      <line
        x1="34"
        y1="180"
        x2="606"
        y2="180"
        stroke="#3D7A37"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />

      {/* Traffic Flow Direction Labels & Arrows */}
      <g>
        <text
          x="36"
          y="83"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fontWeight="600"
          fill="#475569"
        >
          LEFT CARRIAGEWAY
        </text>
        <line
          x1="158"
          y1="79"
          x2="206"
          y2="79"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        <polygon points="202,75 210,79 202,83" fill="#0E273C" />

        <text
          x="604"
          y="286"
          textAnchor="end"
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fontWeight="600"
          fill="#475569"
        >
          RIGHT CARRIAGEWAY
        </text>
        <line
          x1="474"
          y1="282"
          x2="426"
          y2="282"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        <polygon points="430,278 422,282 430,286" fill="#0E273C" />
      </g>

      {/* Hazard Marker(s) */}
      {showLeftHazard && renderHazardMarker(132, 'left')}
      {showRightHazard && renderHazardMarker(228, 'right')}

      {/* Median Pole Markers with Directional Face Tints */}
      {poleXs.map((px, idx) => {
        // Left carriageway flows left-to-right, so upstream poles are idx <= hazardIdx
        const leftSteps = hazardIdx - idx;
        const leftPoleState =
          leftSteps >= 0
            ? getCascadeState(leftFaceState, leftSteps)
            : 'green';

        // Right carriageway flows right-to-left, so upstream poles are idx >= hazardIdx
        const rightSteps = idx - hazardIdx;
        const rightPoleState =
          rightSteps >= 0
            ? getCascadeState(rightFaceState, rightSteps)
            : 'green';

        const leftColor = STATE_SOLID_COLOR[leftPoleState];
        const rightColor = STATE_SOLID_COLOR[rightPoleState];

        return (
          <g key={px}>
            {/* Left-facing LED indicator arc/tab (top half of pole facing Left Carriageway) */}
            <path
              d={`M ${px - 9} 180 A 9 9 0 0 1 ${px + 9} 180 Z`}
              fill={leftColor}
              stroke="#0E273C"
              strokeWidth="1.4"
            />
            {/* Right-facing LED indicator arc/tab (bottom half of pole facing Right Carriageway) */}
            <path
              d={`M ${px - 9} 180 A 9 9 0 0 0 ${px + 9} 180 Z`}
              fill={rightColor}
              stroke="#0E273C"
              strokeWidth="1.4"
            />
            {/* Center mast pin */}
            <circle cx={px} cy="180" r="2.8" fill="#0E273C" />
            <text
              x={px}
              y="194"
              textAnchor="middle"
              fontFamily="JetBrains Mono, monospace"
              fontSize="8"
              fontWeight="600"
              fill="#0E273C"
            >
              P{idx + 1}
            </text>
          </g>
        );
      })}

      {/* Bottom Scale Bar & Sensor Coverage Legend */}
      <g>
        <circle
          cx="32"
          cy="326"
          r="5"
          fill="#3D7A37"
          fillOpacity="0.22"
          stroke="#3D7A37"
          strokeWidth="1.2"
        />
        <text
          x="44"
          y="330"
          fontFamily="Inter, sans-serif"
          fontSize="11"
          fill="#475569"
        >
          Median sensor coverage band
        </text>

        <line
          x1={poleXs[0]}
          y1="326"
          x2={poleXs[1]}
          y2="326"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        <line
          x1={poleXs[0]}
          y1="321"
          x2={poleXs[0]}
          y2="331"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        <line
          x1={poleXs[1]}
          y1="321"
          x2={poleXs[1]}
          y2="331"
          stroke="#0E273C"
          strokeWidth="1.5"
        />
        <text
          x={(poleXs[0] + poleXs[1]) / 2}
          y="343"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="700"
          fill="#0E273C"
        >
          {scaleText}
        </text>

        <text
          x="616"
          y="330"
          textAnchor="end"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fill="#64748B"
        >
          Two-faced median poles · No screens
        </text>
      </g>
    </svg>
  );
};
