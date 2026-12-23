import { createStillness } from '~/features/settings/components/recurringCalendar/stillness';

describe('createStillness', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('waits until nothing has moved for a moment', () => {
    const { stir, whenStill } = createStillness();
    const task = jest.fn();
    whenStill(task);
    jest.advanceTimersByTime(700);
    stir();
    jest.advanceTimersByTime(700);
    expect(task).not.toHaveBeenCalled();
    jest.advanceTimersByTime(400);
    expect(task).toHaveBeenCalledTimes(1);
  });

  it('never runs under a finger or during a glide', () => {
    const { scrollProps, whenStill } = createStillness();
    const task = jest.fn();
    whenStill(task);
    scrollProps.onTouchStart();
    jest.advanceTimersByTime(5000);
    scrollProps.onTouchEnd();
    scrollProps.onMomentumScrollBegin();
    jest.advanceTimersByTime(5000);
    expect(task).not.toHaveBeenCalled();
    scrollProps.onMomentumScrollEnd();
    jest.advanceTimersByTime(2000);
    expect(task).toHaveBeenCalledTimes(1);
  });

  it('is not stuck by a glide that a touch cut short', () => {
    const { scrollProps, whenStill } = createStillness();
    const task = jest.fn();
    whenStill(task);
    scrollProps.onMomentumScrollBegin();
    scrollProps.onTouchStart();
    scrollProps.onTouchEnd();
    jest.advanceTimersByTime(2000);
    expect(task).toHaveBeenCalledTimes(1);
  });

  it('can be called off', () => {
    const task = jest.fn();
    createStillness().whenStill(task)();
    jest.advanceTimersByTime(5000);
    expect(task).not.toHaveBeenCalled();
  });
});
