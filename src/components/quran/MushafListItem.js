import * as React from 'react';
import { View } from 'react-native';
import { PageView, PageViewContinuous } from '@/components/quran/MushafPage';

export default function MushafListItem({ item, isPaired, isContinuous, fitEnabled, windowWidth, maxWidthForFit, sharedProps }) {
  if (isPaired) {
    const basePageWidth = windowWidth / 2;
    const effectivePageWidth = fitEnabled ? Math.min(basePageWidth, maxWidthForFit) : basePageWidth;
    const makeSlot = (pageData) => (
      <View style={{ flex: 1, alignItems: 'center' }}>
        {pageData && <PageView page={pageData} pageWidth={effectivePageWidth} {...sharedProps} />}
      </View>
    );
    return (
      <View style={{ width: windowWidth, flex: 1, direction: 'rtl', flexDirection: 'row' }}>
        {makeSlot(item.rightPage)}
        {makeSlot(item.leftPage)}
      </View>
    );
  }
  if (!isContinuous) {
    const effectivePageWidth = fitEnabled ? Math.min(windowWidth, maxWidthForFit) : windowWidth;
    return (
      <View style={{ width: windowWidth, flex: 1, direction: 'rtl', alignItems: 'center' }}>
        <PageView page={item} pageWidth={effectivePageWidth} {...sharedProps} />
      </View>
    );
  }
  return <PageViewContinuous page={item} {...sharedProps} />;
}
