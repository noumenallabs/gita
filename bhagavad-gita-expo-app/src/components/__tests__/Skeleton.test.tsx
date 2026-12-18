import React from 'react';
import fs from 'fs';
import path from 'path';
import { render } from '@testing-library/react-native';
import {
  Skeleton,
  SkeletonChapterCard,
  SkeletonChapterPill,
  SkeletonDailyVerseContent,
  SkeletonVerseDetail,
} from '../Skeleton';

describe('Skeleton components', () => {
  it('contains zero hardcoded light hex colors in Skeleton.tsx', () => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'Skeleton.tsx'), 'utf8');
    expect(source).not.toMatch(/#e5e7eb/i);
    expect(source).not.toMatch(/#f9fafb/i);
    expect(source).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(source).toContain('colors.card');
    expect(source).toContain('colors.cardHover');
    expect(source).toContain('colors.border');
  });

  it('renders dark-themed dimension-reserved skeletons without crashing', () => {
    const { getByTestId } = render(
      <>
        <Skeleton width={100} height={16} />
        <SkeletonDailyVerseContent />
        <SkeletonChapterPill />
        <SkeletonChapterCard />
        <SkeletonVerseDetail />
      </>
    );

    expect(getByTestId('home-verse-skeleton')).toBeTruthy();
    expect(getByTestId('verse-detail-skeleton')).toBeTruthy();
  });
});
