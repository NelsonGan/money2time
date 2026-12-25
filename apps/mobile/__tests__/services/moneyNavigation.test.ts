import { consumeMoneyPageRequest, requestOpenMoneyPage } from '~/services/moneyNavigation';
import { subscribeOpenTabRequest } from '~/services/tabNavigation';

it('opens the Accounts tab and hands over the page once', () => {
  const opened: string[] = [];
  const unsubscribe = subscribeOpenTabRequest(({ tab }) => opened.push(tab));
  expect(consumeMoneyPageRequest()).toBeNull();

  requestOpenMoneyPage('recurring');
  unsubscribe();

  expect(opened).toEqual(['accounts']);
  expect(consumeMoneyPageRequest()).toBe('recurring');
  expect(consumeMoneyPageRequest()).toBeNull();
});
