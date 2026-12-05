jest.mock('expo-linking', () => ({ createURL: path => 'myapp://' + path }));

let getPathFromState;
let linkingOptions;
beforeAll(async () => {
  const core = await import('@react-navigation/core');
  getPathFromState = core.getPathFromState;
  jest.doMock('@react-navigation/native', () => core);
  linkingOptions = require('@/navigation/useLinking').default;
});

describe.each(['drawer', 'cards'])('%s navigation links', mode => {


  it.each([
    ['/books/nawawi40/read?entry=3', ['Home', 'Books'], '/books/nawawi40/read?entry=3'],
    ['/quran/2?verse=2%3A1', ['Home', 'Quran'], '/quran/2?verse=2%3A1'],
    ['/quran', ['Home', 'Quran'], '/quran'],
    ['/root/home/Quran', ['Home', 'Quran'], '/quran'],
    ['/root/home/HomeGrid', mode === 'cards' ? ['Home', 'HomeGrid'] : ['Home'], '/'],
    ['/settings/prayer', ['UnifiedPrayerSettings'], '/settings/prayer'],
    ['/root/AzkarDetail?name=test', ['AzkarDetail'], '/azkar/category/test'],
    ['/azkar?showFavorites=false', ['Home', 'Home'], '/azkar?showFavorites=false'],
  ])('resolves %s and generates its canonical URL', (path, names, canonical) => {
    const links = linkingOptions(mode);
    const state = links.getStateFromPath(path, links.config);
    const actual = [];
    for (let current = state; current; current = current.routes[0].state) {
      actual.push(current.routes[0].name);
    }
    expect(actual).toEqual(names);
    expect(getPathFromState(state, links.config)).toBe(canonical);
  });
});
