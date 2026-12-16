import { CHECK_IN_RADIUS_M, distanceM } from '@/utils/distance';

describe('distanceM', () => {
  it('is 0 for the same point', () => {
    expect(distanceM(8.4542, 124.6319, 8.4542, 124.6319)).toBe(0);
  });

  it('measures about 111 m for 0.001 degree of latitude', () => {
    const meters = distanceM(8.4542, 124.6319, 8.4552, 124.6319);
    expect(meters).toBeGreaterThan(105);
    expect(meters).toBeLessThan(117);
    expect(meters).toBeLessThan(CHECK_IN_RADIUS_M); // close enough to check in
  });

  it('is far more than 200 m between two campus buildings 1 km apart', () => {
    expect(distanceM(8.4542, 124.6319, 8.4632, 124.6319)).toBeGreaterThan(CHECK_IN_RADIUS_M);
  });
});
