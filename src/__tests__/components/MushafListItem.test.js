import React from 'react';
import { render } from '@testing-library/react-native';
import MushafListItem from '@/components/quran/MushafListItem';

jest.mock('@/components/quran/MushafPage', () => ({
  PageView: ({ page }) => {
    const { Text } = require('react-native');
    return <Text>{page.page}</Text>;
  },
}));

it('lays out a spread from the right, with the earlier page first', () => {
  const spread = render(
    <MushafListItem
      isPaired
      windowWidth={800}
      item={{ rightPage: { page: 3 }, leftPage: { page: 4 } }}
    />
  );
  expect(spread.root).toHaveStyle({ direction: 'rtl', flexDirection: 'row' });
  expect(spread.getAllByText(/^[34]$/).map(page => page.props.children)).toEqual([3, 4]);
});
