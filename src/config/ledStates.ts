export type BlockSignalState = 'green' | 'singleYellow' | 'doubleYellow' | 'red';
export type LedAnimationMode = 'steady' | 'pulse' | 'flash';

export interface LedStateVisualConfig {
  id: BlockSignalState;
  label: string;
  shortLabel: string;
  meaning: string;
  /** Left, Middle, Right vertical LED strip hex colours for one pole face */
  stripHexes: readonly [string, string, string];
  /** Whether each of the 3 vertical strips is illuminated (vs dim) */
  litStrips: readonly [boolean, boolean, boolean];
  animation: LedAnimationMode;
  badgeColor: string;
}

export const LED_DIM_HEX = '#1E293B';
export const LED_GREEN_HEX = '#22C55E';
export const LED_AMBER_HEX = '#FFB020';
export const LED_RED_HEX = '#FF2A36';

export const LED_STATE_CONFIG: Record<BlockSignalState, LedStateVisualConfig> = {
  green: {
    id: 'green',
    label: 'Green',
    shortLabel: 'GREEN',
    meaning: 'Proceed — all 3 strips steady green',
    stripHexes: [LED_GREEN_HEX, LED_GREEN_HEX, LED_GREEN_HEX],
    litStrips: [true, true, true],
    animation: 'steady',
    badgeColor: LED_GREEN_HEX,
  },
  singleYellow: {
    id: 'singleYellow',
    label: 'Single Yellow',
    shortLabel: 'SINGLE YELLOW',
    meaning: 'Caution — middle strip amber, outer strips dim',
    stripHexes: [LED_DIM_HEX, LED_AMBER_HEX, LED_DIM_HEX],
    litStrips: [false, true, false],
    animation: 'steady',
    badgeColor: '#D97706',
  },
  doubleYellow: {
    id: 'doubleYellow',
    label: 'Double Yellow',
    shortLabel: 'DOUBLE YELLOW',
    meaning: 'Attention — two strips amber, pulsing',
    stripHexes: [LED_AMBER_HEX, LED_DIM_HEX, LED_AMBER_HEX],
    litStrips: [true, false, true],
    animation: 'pulse',
    badgeColor: '#EA580C',
  },
  red: {
    id: 'red',
    label: 'Red',
    shortLabel: 'RED',
    meaning: 'Stop / Danger — all 3 strips red, flashing',
    stripHexes: [LED_RED_HEX, LED_RED_HEX, LED_RED_HEX],
    litStrips: [true, true, true],
    animation: 'flash',
    badgeColor: '#E5383B',
  },
};

export function getLedPulseMultiplier(
  animation: LedAnimationMode,
  elapsedSec: number,
  phaseOffset: number,
  reducedMotion: boolean
): number {
  if (animation === 'steady' || reducedMotion) {
    return 1.0;
  }
  if (animation === 'pulse') {
    return 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsedSec * 4.2 + phaseOffset));
  }
  // 'flash': crisp alternating hazard flash on all 3 Red strips
  return Math.sin(elapsedSec * 8.5 + phaseOffset) > -0.15 ? 1.15 : 0.18;
}
