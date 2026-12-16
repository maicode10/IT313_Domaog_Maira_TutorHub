import { hasConflict } from '@/utils/hasConflict';
import { calculus, dataStructures, webDev } from '@/testing/sampleData';

describe('hasConflict', () => {
  it('finds an overlap on the same day', () => {
    // Data Structures Mon 15:00-16:30 vs Calculus 1 Mon 15:30-17:00
    expect(hasConflict(calculus, [dataStructures])).toBe(dataStructures);
  });

  it('does not count touching times as a conflict', () => {
    const afterWebDev = { ...webDev, id: 9, start_time: '14:30', end_time: '16:00' };
    expect(hasConflict(afterWebDev, [webDev])).toBeNull();
  });

  it('ignores sessions on different days', () => {
    const tuesdayCalculus = { ...calculus, day: 'Tue' as const, start_time: '09:00', end_time: '10:00' };
    expect(hasConflict(tuesdayCalculus, [dataStructures])).toBeNull();
  });

  it('returns null for an empty list', () => {
    expect(hasConflict(calculus, [])).toBeNull();
  });
});
