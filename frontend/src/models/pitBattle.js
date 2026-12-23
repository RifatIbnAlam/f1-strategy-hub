/**
 * Classify a pit-stop battle between two drivers.
 *
 * `gapBefore` / `gapAfter` are the on-track gap in seconds, positive when
 * driver 2 is behind driver 1, measured the lap before the first stop and
 * after the second stop. `firstPitter` is 1 or 2.
 *
 * - undercut: the driver who pitted first gained time
 * - overcut:  the driver who stayed out longer gained time
 * - neutral:  less than `threshold` seconds either way
 *
 * `gain` is the time the winning driver gained (always >= 0), and
 * `firstPitterGain` the signed gain of whoever pitted first.
 */
export function classifyPitWindow({ gapBefore, gapAfter, firstPitter, threshold = 0.3 }) {
  const gapChange = gapAfter - gapBefore; // > 0: driver 1 gained on driver 2
  const firstPitterGain = firstPitter === 1 ? gapChange : -gapChange;
  const type = firstPitterGain > threshold ? 'undercut'
    : firstPitterGain < -threshold ? 'overcut'
    : 'neutral';
  const winner = type === 'neutral' ? null
    : type === 'undercut' ? firstPitter
    : (firstPitter === 1 ? 2 : 1);
  return { type, winner, gapChange, firstPitterGain, gain: Math.abs(firstPitterGain) };
}
