/** The first canvas number a JS runtime hands out, as after a cold start or a reload. */
function firstIdOfNewRuntime(): number {
  let id = 0;
  jest.isolateModules(() => {
    require('~/bootstrap/skiaViewIds');
    id = require('@shopify/react-native-skia/src/views/SkiaViewNativeId').SkiaViewNativeId.current;
  });
  return id;
}

describe('skiaViewIds', () => {
  afterEach(() => jest.restoreAllMocks());

  it('starts a reloaded app from other canvas numbers than the app before it', () => {
    jest.spyOn(Math, 'random').mockReturnValueOnce(0.25).mockReturnValueOnce(0.75);
    const before = firstIdOfNewRuntime();
    const after = firstIdOfNewRuntime();
    expect(Math.abs(after - before)).toBeGreaterThan(1_000_000);
  });

  it.each([0, 0.999999999999])('stays a whole 32-bit number (random %p)', (random) => {
    jest.spyOn(Math, 'random').mockReturnValue(random);
    const id = firstIdOfNewRuntime();
    expect(Number.isInteger(id)).toBe(true);
    expect(id).toBeGreaterThanOrEqual(1000);
    expect(id + 1_000_000).toBeLessThan(2 ** 31);
  });
});
