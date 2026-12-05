import { getStateFromPath } from '@react-navigation/native';
import * as Linking from 'expo-linking';

const sections = {
  Home: {
    path: 'azkar',
    parse: { showFavorites: value => value === 'true' },
  },
  Tasbih: 'tasbih',
  Quran: 'quran/:page?',
  Books: 'books/:bookId?/:view?',
  Radio: 'radio',
  PrayerTimes: 'prayer-times',
  Qibla: 'qibla',
  IslamicCalendar: 'islamic-calendar',
  WirdPlanner: 'wird-planner',
  HifzTracker: 'hifz-tracker',
  Settings: 'settings',
};

const pages = {
  AzkarDetail: 'azkar/category/:name?',
  Contribute: 'contribute',
  About: 'about',
  Credits: 'credits',
  Telemetry: 'telemetry',
  UnifiedPrayerSettings: 'settings/prayer',
  ThemeManager: 'settings/themes',
  ThemeEditor: 'settings/themes/edit/:themeId?',
};

const legacyPaths = new Map([
  ['root/home', ''],
  ['root/home/HomeGrid', ''],
  ['root/settings', 'settings'],
  ...Object.entries(sections).map(([name, config]) => [
    'root/home/' + name, (config.path ?? config).split('/:')[0],
  ]),
  ...Object.entries(pages).map(([name, path]) => ['root/' + name, path.split('/:')[0]]),
]);

export default function linkingOptions(navMode) {
  return {
    prefixes: [Linking.createURL('/')],
    config: {
      screens: {
        Home: { path: '', screens: navMode === 'cards' ? { HomeGrid: '', ...sections } : sections },
        ...pages,
      },
    },
    getStateFromPath(path, config) {
      const pathname = path.split(/[?#]/, 1)[0];
      const legacy = legacyPaths.get(pathname.replace(/^\/|\/$/g, ''));
      return getStateFromPath(legacy === undefined ? path : '/' + legacy + path.slice(pathname.length), config);
    },
  };
}
