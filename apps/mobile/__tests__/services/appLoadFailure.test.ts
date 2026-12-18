// PostHog 01a1893c / 01a14b3a: a background launch found the database
// unreadable ("disk I/O error", "Could not open database") and the failed load
// was reported, though AppContext retries it in front and that heals it. Only a
// load that fails with the app on screen (or out of view but not backgrounded)
// is reported now.

const mockAppState = { currentState: 'active' };
const mockReportError = jest.fn();
const mockAddErrorStep = jest.fn();

jest.mock('react-native', () => ({
  AppState: {
    get currentState() {
      return mockAppState.currentState;
    },
  },
}));
jest.mock('~/services/errorReporting', () => ({
  reportError: (...args: unknown[]) => mockReportError(...args),
  addErrorStep: (...args: unknown[]) => mockAddErrorStep(...args),
}));

import { reportAppLoadFailure } from '~/services/appLoadFailure';

const diskError = new Error('disk I/O error');

describe('reportAppLoadFailure', () => {
  beforeEach(() => {
    mockReportError.mockClear();
    mockAddErrorStep.mockClear();
  });

  it('reports a load that failed with the app in front', () => {
    mockAppState.currentState = 'active';
    reportAppLoadFailure(diskError);

    expect(mockReportError).toHaveBeenCalledWith(diskError, { scope: 'app_load' });
    expect(mockAddErrorStep).not.toHaveBeenCalled();
  });

  it('leaves only a step for a load that failed in the background', () => {
    mockAppState.currentState = 'background';
    reportAppLoadFailure(diskError);

    expect(mockReportError).not.toHaveBeenCalled();
    expect(mockAddErrorStep).toHaveBeenCalledWith('Data load failed in the background', {
      message: 'disk I/O error',
    });
  });

  it('still reports a load that failed while inactive', () => {
    // Inactive is the app on screen with something over it (a call, Control
    // Center), or mid-launch: the user is there, so it is reported as before.
    mockAppState.currentState = 'inactive';
    reportAppLoadFailure(diskError);

    expect(mockReportError).toHaveBeenCalledWith(diskError, { scope: 'app_load' });
  });

  it('reports a retry that fails in front after the background failure', () => {
    mockAppState.currentState = 'background';
    reportAppLoadFailure(diskError);
    mockAppState.currentState = 'active';
    const stillFailing = new Error('Could not open database');
    reportAppLoadFailure(stillFailing);

    expect(mockAddErrorStep).toHaveBeenCalledTimes(1);
    expect(mockReportError).toHaveBeenCalledTimes(1);
    expect(mockReportError).toHaveBeenCalledWith(stillFailing, { scope: 'app_load' });
  });
});
