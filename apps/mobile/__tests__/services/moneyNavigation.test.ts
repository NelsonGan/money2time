import {
  consumeMoneyPageRequest,
  requestOpenMoneyPage,
  subscribeMoneyPageRequest,
} from '~/services/moneyNavigation';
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

it('tells a page it is asked for before the tab opens', () => {
  const seen: string[] = [];
  const unsubscribeTab = subscribeOpenTabRequest(({ tab }) => seen.push(`tab ${tab}`));
  const unsubscribePage = subscribeMoneyPageRequest((page) => seen.push(`page ${page}`));

  requestOpenMoneyPage('budget');
  unsubscribePage();
  requestOpenMoneyPage('goals');
  unsubscribeTab();
  consumeMoneyPageRequest();

  expect(seen).toEqual(['page budget', 'tab accounts', 'tab accounts']);
});
