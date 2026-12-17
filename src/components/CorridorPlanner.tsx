import React, { useState } from 'react';
import { ChevronDown, Compass } from 'lucide-react';

type CorridorProfile = 'standard' | 'wildlife' | 'ghat';

const PROFILE_CONFIG: Record<
  CorridorProfile,
  {
    label: string;
    recommendedSpacingM: number;
    spacingDisplay: string;
    sensorEmphasis: string;
  }
> = {
  standard: {
    label: 'Standard Stretch',
    recommendedSpacingM: 1000,
    spacingDisplay: '1 km',
    sensorEmphasis: '360° Panoramic + mmWave Radar + GPS/GNSS',
  },
  wildlife: {
    label: 'Wildlife Zone',
    recommendedSpacingM: 300,
    spacingDisplay: '300 m',
    sensorEmphasis: 'Thermal Camera + Panoramic Vision + Forest Alert Feed',
  },
  ghat: {
    label: 'Ghat Curve Section',
    recommendedSpacingM: 300,
    spacingDisplay: '300 m',
    sensorEmphasis: '360° Panoramic + mmWave Radar + Two-Faced LEDs',
  },
};

export const CorridorPlanner: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [lengthKm, setLengthKm] = useState<number>(10);
  const [profile, setProfile] = useState<CorridorProfile>('standard');

  const cfg = PROFILE_CONFIG[profile];
  const poleCount = Math.max(
    2,
    Math.ceil((lengthKm * 1000) / cfg.recommendedSpacingM) + 1
  );
  const telemetryChannels = poleCount * 4;

  return (
    <div id="planner" className="rounded-xl border border-[#DCE8D8] bg-white">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE8D8] bg-[#F3F8F1] text-[#3D7A37]">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#0E273C]">
              Corridor Spacing &amp; Pole Estimator
            </h3>
            <p className="text-xs text-[#64748B]">
              Calculate pole count and telemetry channels for any stretch length.
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#3D7A37] bg-white px-4 py-2 text-xs font-semibold text-[#3D7A37] hover:bg-[#F3F8F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
        >
          <span>{isOpen ? 'Close Planner' : 'Open Planner'}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-[#DCE8D8] bg-[#F3F8F1]/60 p-5 rounded-b-xl grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0E273C]">
                <label htmlFor="corridor-length">Target Highway Stretch</label>
                <span className="font-mono tabular-nums text-[#3D7A37]">
                  {lengthKm} km
                </span>
              </div>
              <input
                id="corridor-length"
                type="range"
                min={2}
                max={50}
                step={1}
                value={lengthKm}
                onChange={(e) => setLengthKm(Number(e.target.value))}
                className="mt-2 w-full accent-[#3D7A37] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(Object.keys(PROFILE_CONFIG) as CorridorProfile[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProfile(key)}
                  className={`rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37] ${
                    profile === key
                      ? 'border-[#3D7A37] bg-[#3D7A37] text-white'
                      : 'border-[#DCE8D8] bg-white text-[#334155] hover:bg-[#E6F1E3]'
                  }`}
                >
                  <div className="font-semibold truncate">{PROFILE_CONFIG[key].label}</div>
                  <div className="font-mono text-[11px] opacity-85">
                    {PROFILE_CONFIG[key].spacingDisplay}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-[#DCE8D8] bg-white p-3.5">
              <div className="text-[11px] text-[#64748B]">Median Poles</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-[#0E273C] tabular-nums">
                {poleCount}
              </div>
            </div>
            <div className="rounded-lg border border-[#DCE8D8] bg-white p-3.5">
              <div className="text-[11px] text-[#64748B]">Spacing</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-[#3D7A37] tabular-nums">
                {cfg.spacingDisplay}
              </div>
            </div>
            <div className="rounded-lg border border-[#DCE8D8] bg-white p-3.5">
              <div className="text-[11px] text-[#64748B]">Channels</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-[#0E273C] tabular-nums">
                {telemetryChannels}
              </div>
            </div>
            <div className="sm:col-span-3 text-xs text-[#334155]">
              <span className="font-semibold text-[#0E273C]">Sensor suite:</span>{' '}
              {cfg.sensorEmphasis}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
