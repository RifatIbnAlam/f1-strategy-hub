import { classifyPitWindow } from './pitBattle';

// Gap is positive when driver 2 is behind driver 1.
describe('classifyPitWindow', () => {
  it('driver 2 pits first and closes the gap: undercut won by driver 2', () => {
    // 2026 Abu Dhabi, GAS (1) vs ALO (2): ALO pits L15, GAS L16; gap 22.9 -> 17.1
    const w = classifyPitWindow({ gapBefore: 22.898, gapAfter: 17.127, firstPitter: 2 });
    expect(w.type).toBe('undercut');
    expect(w.winner).toBe(2);
    expect(w.gain).toBeCloseTo(5.771, 3);
  });

  it('driver 1 pits first and pulls away: undercut won by driver 1', () => {
    const w = classifyPitWindow({ gapBefore: 1.0, gapAfter: 3.0, firstPitter: 1 });
    expect(w).toMatchObject({ type: 'undercut', winner: 1 });
  });

  it('driver 1 pits first but driver 2 gains by staying out: overcut won by driver 2', () => {
    const w = classifyPitWindow({ gapBefore: 3.0, gapAfter: 1.0, firstPitter: 1 });
    expect(w).toMatchObject({ type: 'overcut', winner: 2 });
    expect(w.gain).toBeCloseTo(2);
  });

  it('driver 2 pits first and loses ground: overcut won by driver 1', () => {
    const w = classifyPitWindow({ gapBefore: 1.0, gapAfter: 2.5, firstPitter: 2 });
    expect(w).toMatchObject({ type: 'overcut', winner: 1 });
  });

  it('treats small changes as neutral', () => {
    expect(classifyPitWindow({ gapBefore: 1.0, gapAfter: 1.2, firstPitter: 1 })).toMatchObject({ type: 'neutral', winner: null });
  });
});
