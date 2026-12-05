jest.mock('expo-linking', () => ({
  createURL: jest.fn((path) => `myapp://${path}`),
}));

jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }) => children,
}));

jest.mock('@react-navigation/stack', () => {
  const React = require('react');
  return {
    createStackNavigator: () => ({
      Navigator: ({ children, screenListeners }) => React.createElement('Navigator', { screenListeners, testID: 'stack' }, children),
      Screen: (props) => React.createElement('Screen', props),
    }),
  };
});

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { statusBarHeight: 20 },
}));

jest.mock('@/navigation/DrawerNavigation', () => ({ DrawerNavigation: () => null }));
jest.mock('@/navigation/TabNavigation', () => ({ TabNavigation: () => null }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/screens/azkar/AzkarDetailScreen', () => () => null);
jest.mock('@/screens/ContributeScreen', () => () => null);
jest.mock('@/screens/prayer/UnifiedPrayerSettingsScreen', () => () => null);
jest.mock('@/screens/SettingsScreen', () => () => null);
jest.mock('@/screens/TelemetryScreen', () => () => null);
jest.mock('@/utils/firebase/events', () => ({ __esModule: true, default: jest.fn() }));

import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import LogEvent from '@/utils/firebase/events';
import { AppContainer } from '@/navigation/Main';

describe('navigation/Main', () => {
  it('renders without crashing', async () => {
    const tree = render(<AppContainer />);
    await waitFor(() => expect(tree.toJSON()).toBeTruthy());
  });
});

it('tracks direct links while the nested navigator is initializing', async () => {
  const { findByTestId } = render(<AppContainer />);
  const listener = (await findByTestId('stack')).props.screenListeners.state;
  listener({ data: { state: { routes: [{ name: 'Home', state: { routes: [] } }] } } });
  expect(LogEvent).not.toHaveBeenCalled();
  listener({ data: { state: { routes: [{ name: 'Home', state: { routes: [{ name: 'Books' }] } }] } } });
  expect(LogEvent).toHaveBeenCalledWith('screen_view', { screen_name: 'Books', screen_class: 'Books' });
});
