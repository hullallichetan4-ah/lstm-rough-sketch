/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SequenceData {
  index: number;
  value: number;
  scaled: number;
}

export interface PredictionState {
  sequence: SequenceData[];
  prediction: number | null;
  scaledPrediction: number | null;
  step: 'ready' | 'scaling' | 'sequencing' | 'predicting' | 'finished';
}

export const DUMMY_RAW_DATA = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
export const TIME_STEPS = 3;

export function scaleValue(val: number, min: number, max: number) {
  return (val - min) / (max - min);
}

export function inverseScale(scaled: number, min: number, max: number) {
  return scaled * (max - min) + min;
}
