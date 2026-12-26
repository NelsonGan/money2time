import {
  consumeMoneyPageRequest,
  openMoneyPageFromWidget,
  requestOpenMoneyPage,
  subscribeWidgetOpen,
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

it('tells a page that a widget opens it, before the tab does', () => {
  const seen: string[] = [];
  const unsubscribeTab = subscribeOpenTabRequest(({ tab }) => seen.push(`tab ${tab}`));
  const unsubscribeWidget = subscribeWidgetOpen((page) => seen.push(`widget ${page}`));

  openMoneyPageFromWidget('budget');
  requestOpenMoneyPage('budget');
  unsubscribeWidget();
  unsubscribeTab();

  expect(seen).toEqual(['widget budget', 'tab accounts', 'tab accounts']);
  expect(consumeMoneyPageRequest()).toBe('budget');
});
