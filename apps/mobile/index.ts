import './bootstrap/perfStart';
// HotUpdater has to be set up before the first render, so it sees this
// launch's result (README: OTA updates).
import './services/otaUpdates';
import 'react-native-gesture-handler';
import './bootstrap/logbox';
import './bootstrap/skiaViewIds';

import { registerRootComponent } from 'expo';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';

import App from './App';
import { installPerfFetchProbe, perfMark } from './utils/perfTrace';

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

perfMark('index_eval');
installPerfFetchProbe();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
