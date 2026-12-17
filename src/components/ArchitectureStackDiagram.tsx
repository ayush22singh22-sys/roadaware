import React from 'react';

const STACK_NODES = [
  {
    step: '01',
    title: 'Sensors',
    fill: '#FFFFFF',
    stroke: '#DCE8D8',
    text: '#0E273C',
  },
  {
    step: '02',
    title: 'Edge AI',
    fill: '#E6F1E3',
    stroke: '#B9D6B4',
    text: '#0E273C',
  },
  {
    step: '03',
    title: 'LED Warning System',
    fill: '#FFFBEB',
    stroke: '#FDE68A',
    text: '#0E273C',
  },
  {
    step: '04',
    title: 'Cloud Platform',
    fill: '#FFFFFF',
    stroke: '#DCE8D8',
    text: '#0E273C',
  },
  {
    step: '05',
    title: 'Centralised Authority Dashboard',
    fill: '#1F4D2B',
    stroke: '#173D22',
    text: '#FFFFFF',
  },
] as const;

export const ArchitectureStackDiagram: React.FC = () => {
  return (
    <div className="rounded-xl border border-[#DCE8D8] bg-white p-5">
      <svg
        viewBox="0 0 640 330"
        role="img"
        aria-label="RoadAware multi-layer stack: Sensors to Edge AI, LED Warning System, Cloud Platform, and Centralised Authority Dashboard"
        className="w-full h-auto"
      >
        <title>
          RoadAware Multi-Layer Architecture Stack: Sensors, Edge AI, LED Warning System, Cloud Platform, Centralised Authority Dashboard
        </title>

        {STACK_NODES.map((node, idx) => {
          const y = 8 + idx * 64;
          const isDark = node.fill === '#1F4D2B';
          return (
            <g key={node.step}>
              <rect
                x="12"
                y={y}
                width="616"
                height="46"
                rx="8"
                fill={node.fill}
                stroke={node.stroke}
                strokeWidth="1.5"
              />
              <text
                x="34"
                y={y + 28}
                fontFamily="JetBrains Mono, monospace"
                fontSize="12.5"
                fontWeight="700"
                fill={isDark ? '#86EFAC' : '#3D7A37'}
              >
                {node.step}
              </text>
              <text
                x="72"
                y={y + 28}
                fontFamily="Manrope, sans-serif"
                fontSize="15.5"
                fontWeight="800"
                fill={node.text}
              >
                {node.title}
              </text>

              {idx < STACK_NODES.length - 1 && (
                <g>
                  <line
                    x1="320"
                    y1={y + 46}
                    x2="320"
                    y2={y + 60}
                    stroke="#64748B"
                    strokeWidth="1.75"
                  />
                  <polygon
                    points={`315,${y + 56} 325,${y + 56} 320,${y + 62}`}
                    fill="#64748B"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
