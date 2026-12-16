import { filterSessions } from '@/utils/filterSessions';
import { allSessions } from '@/testing/sampleData';

describe('filterSessions', () => {
  it('returns everything for an empty search and All', () => {
    expect(filterSessions(allSessions, '', 'All')).toHaveLength(3);
  });

  it('searches the subject and the tutor without caring about letter case', () => {
    expect(filterSessions(allSessions, 'CALCULUS', 'All').map((s) => s.id)).toEqual([2]);
    expect(filterSessions(allSessions, 'lea ramos', 'All').map((s) => s.id)).toEqual([3]);
  });

  it('combines the search with the category chip', () => {
    expect(filterSessions(allSessions, 'data', 'Programming').map((s) => s.id)).toEqual([1]);
    expect(filterSessions(allSessions, 'data', 'Math')).toEqual([]);
  });
});
