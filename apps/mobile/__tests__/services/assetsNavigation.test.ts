import { consumeInvestmentsRequest, requestOpenInvestments } from '~/services/assetsNavigation';
import { subscribeOpenTabRequest } from '~/services/tabNavigation';

it('opens the Accounts tab and hands over the Investments request once', () => {
  const opened: string[] = [];
  const unsubscribe = subscribeOpenTabRequest(({ tab }) => opened.push(tab));
  expect(consumeInvestmentsRequest()).toBe(false);

  requestOpenInvestments();
  unsubscribe();

  expect(opened).toEqual(['accounts']);
  expect(consumeInvestmentsRequest()).toBe(true);
  expect(consumeInvestmentsRequest()).toBe(false);
});
