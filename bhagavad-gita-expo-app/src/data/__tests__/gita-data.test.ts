import { chapters, shlokas } from '../gita-data';
import summary from '../summary.json';
import { validateChapter, validateShloka } from '../../utils/validation';

describe('Offline gita-data bundle', () => {
  it('includes all 18 chapter headers matching summary.json', () => {
    expect(chapters).toHaveLength(18);
    expect(summary.chapterStats).toHaveLength(18);

    summary.chapterStats.forEach((stat, index) => {
      const chapter = chapters[index];
      expect(chapter.number).toBe(stat.chapter);
      expect(chapter.verses).toBe(stat.verses);
      expect(validateChapter(chapter).isValid).toBe(true);
    });
  });

  it('bundles verse 1 for every chapter from 1 to 18', () => {
    for (let chapterNum = 1; chapterNum <= 18; chapterNum += 1) {
      const firstVerse = shlokas.find(s => s.chapter === chapterNum && s.verse === 1);
      expect(firstVerse).toBeDefined();
      expect(firstVerse?.id).toBe(`${chapterNum}.1`);
    }
  });

  it('preserves all original sample verses', () => {
    const originalIds = ['1.1', '2.20', '2.47', '3.21', '3.27', '4.7', '4.8', '5.10', '6.5', '6.35'];
    originalIds.forEach(id => {
      expect(shlokas.some(s => s.id === id)).toBe(true);
    });
  });

  it('validates every bundled shloka against Sanskrit, IAST, and translation rules', () => {
    shlokas.forEach(shloka => {
      const result = validateShloka(shloka);
      expect({ id: shloka.id, errors: result.errors }).toEqual({
        id: shloka.id,
        errors: [],
      });
    });
  });
});
