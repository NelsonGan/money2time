import { formatAppVersion } from '~/utils/appVersionLabel';

describe('formatAppVersion', () => {
  it('shows the store version and its build number', () => {
    expect(formatAppVersion({ version: '1.10.4', build: '245', otaRelease: null })).toBe(
      '1.10.4 (245)',
    );
  });

  it('adds the OTA release running on top of the store build', () => {
    expect(formatAppVersion({ version: '1.10.4', build: '245', otaRelease: 12 })).toBe(
      '1.10.4 (245) · v12',
    );
  });

  it('leaves out a missing build number or one that repeats the version', () => {
    expect(formatAppVersion({ version: '1.10.4', build: null, otaRelease: null })).toBe('1.10.4');
    expect(formatAppVersion({ version: '1.10.4', build: '1.10.4', otaRelease: 3 })).toBe(
      '1.10.4 · v3',
    );
  });

  it('shows nothing without a version', () => {
    expect(formatAppVersion({ version: null, build: '245', otaRelease: 12 })).toBeNull();
  });
});
