import fs from 'fs';
import path from 'path';
import type { Chapter, Commentary, Shloka } from '../src/types';

interface RawChapter {
  number: number;
  name: string;
  translation: string;
  verses: number;
  summary: { en: string; hi?: string } | string;
}

interface RawCommentary {
  authorKey: string;
  author: string;
  displayName: string;
  translations: {
    english?: string;
    hindi?: string;
    englishCommentary?: string;
    hindiCommentary?: string;
    sanskritCommentary?: string;
  };
}

interface RawShloka {
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  translations: {
    english: string;
    hindi?: string;
    wordByWord: string;
    commentary: string;
  };
  commentaries: RawCommentary[];
}

const CHAPTER_DISPLAY_META: Record<number, { name: string; translation: string }> = {
  1: { name: 'Arjuna Vishada Yoga', translation: "The Yoga of Arjuna's Dejection" },
  2: { name: 'Sankhya Yoga', translation: 'The Yoga of Knowledge' },
  3: { name: 'Karma Yoga', translation: 'The Yoga of Action' },
  4: { name: 'Jnana Karma Sanyasa Yoga', translation: 'The Yoga of Wisdom and Action' },
  5: { name: 'Karma Sanyasa Yoga', translation: 'The Yoga of Renunciation' },
  6: { name: 'Dhyana Yoga', translation: 'The Yoga of Meditation' },
  7: { name: 'Jnana Vijnana Yoga', translation: 'The Yoga of Knowledge and Wisdom' },
  8: { name: 'Akshara Brahma Yoga', translation: 'The Yoga of the Imperishable Brahman' },
  9: {
    name: 'Raja Vidya Raja Guhya Yoga',
    translation: 'The Yoga of Royal Knowledge and Secret',
  },
  10: { name: 'Vibhuti Yoga', translation: 'The Yoga of Divine Glories' },
  11: {
    name: 'Vishwaroopa Darshana Yoga',
    translation: 'The Yoga of the Cosmic Form',
  },
  12: { name: 'Bhakti Yoga', translation: 'The Yoga of Devotion' },
  13: {
    name: 'Kshetra Kshetrajna Vibhaga Yoga',
    translation: 'The Yoga of the Field and Knower',
  },
  14: { name: 'Gunatraya Vibhaga Yoga', translation: 'The Yoga of the Three Gunas' },
  15: { name: 'Purushottama Yoga', translation: 'The Yoga of the Supreme Person' },
  16: {
    name: 'Daivasura Sampad Vibhaga Yoga',
    translation: 'The Yoga of Divine and Demoniac Natures',
  },
  17: {
    name: 'Shraddhatraya Vibhaga Yoga',
    translation: 'The Yoga of the Threefold Faith',
  },
  18: {
    name: 'Moksha Sanyasa Yoga',
    translation: 'The Yoga of Liberation and Renunciation',
  },
};

function cleanWhitespace(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

function stripLeadingVerseNumber(text: string): string {
  return text.replace(/^\s*\d+\.\d+\.?\s*/, '').trim();
}

function formatWordByWord(rawWbw: string): string {
  const cleaned = stripLeadingVerseNumber(rawWbw)
    .replace(/\?\s*/g, '; ')
    .replace(/;\s*$/, '')
    .trim();
  return cleanWhitespace(cleaned);
}

function extractWordByWordAndCommentary(raw: RawShloka): {
  wordByWord: string;
  commentaryText: string;
  primaryCommentary: Commentary;
} {
  const siva = raw.commentaries.find((c) => c.authorKey === 'siva');
  const prabhu = raw.commentaries.find((c) => c.authorKey === 'prabhu');
  const sivaRaw = siva?.translations?.englishCommentary || '';

  let wordByWord = '';
  let sivaCommentary = '';

  const markerIdx = sivaRaw.indexOf('Commentary');
  if (markerIdx !== -1) {
    wordByWord = formatWordByWord(sivaRaw.slice(0, markerIdx));
    sivaCommentary = cleanWhitespace(
      sivaRaw.slice(markerIdx + 'Commentary'.length).replace(/^[\s:.-]+/, '')
    );
  } else if (sivaRaw.trim()) {
    wordByWord = formatWordByWord(sivaRaw);
  }

  const sivaEnglish = cleanWhitespace(
    stripLeadingVerseNumber(siva?.translations?.english || raw.translations.english || '')
  );

  // Use Swami Sivananda's commentary when available; fall back to Prabhupada's concise purport
  // for the 18 verses where Sivananda provides only word-by-word glosses.
  if (sivaCommentary) {
    return {
      wordByWord: wordByWord || sivaEnglish,
      commentaryText: sivaCommentary,
      primaryCommentary: {
        authorKey: 'siva',
        author: 'Swami Sivananda',
        displayName: 'Swami Sivananda',
        translations: {
          english: sivaEnglish,
          englishCommentary: sivaCommentary,
        },
      },
    };
  }

  const prabhuCommentary = cleanWhitespace(prabhu?.translations?.englishCommentary || '');
  const prabhuEnglish = cleanWhitespace(prabhu?.translations?.english || sivaEnglish);
  if (prabhuCommentary) {
    return {
      wordByWord: wordByWord || prabhuEnglish,
      commentaryText: prabhuCommentary,
      primaryCommentary: {
        authorKey: 'prabhu',
        author: 'A.C. Bhaktivedanta Swami Prabhupada',
        displayName: 'Swami Prabhupada',
        translations: {
          english: prabhuEnglish,
          englishCommentary: prabhuCommentary,
        },
      },
    };
  }

  const fallbackText = cleanWhitespace(raw.translations.commentary || sivaEnglish);
  return {
    wordByWord: wordByWord || sivaEnglish,
    commentaryText: fallbackText,
    primaryCommentary: {
      authorKey: 'siva',
      author: 'Swami Sivananda',
      displayName: 'Swami Sivananda',
      translations: {
        english: sivaEnglish,
        englishCommentary: fallbackText,
      },
    },
  };
}

async function main() {
  const sourcePath = process.argv[2] || '/tmp/gita-complete.ts';
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Source file not found: ${sourcePath}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require(path.resolve(sourcePath)) as {
    chapters: RawChapter[];
    slokas: RawShloka[];
  };

  const outputDir = path.resolve(__dirname, '../assets/data');
  fs.mkdirSync(outputDir, { recursive: true });

  const normalizedChapters: Chapter[] = mod.chapters.map((ch) => {
    const display = CHAPTER_DISPLAY_META[ch.number];
    const summary = typeof ch.summary === 'string' ? ch.summary : ch.summary?.en || '';
    return {
      number: ch.number,
      name: display?.name ?? ch.translation,
      translation: display?.translation ?? ch.translation,
      verses: ch.verses,
      summary: cleanWhitespace(summary),
    };
  });

  fs.writeFileSync(
    path.join(outputDir, 'chapters.json'),
    JSON.stringify(normalizedChapters)
  );

  let totalVerses = 0;
  let totalBytes = fs.statSync(path.join(outputDir, 'chapters.json')).size;

  for (const ch of normalizedChapters) {
    const chapterRaw = mod.slokas
      .filter((s) => s.chapter === ch.number && s.verse >= 1 && s.verse <= ch.verses)
      .sort((a, b) => a.verse - b.verse);

    const normalizedVerses: Shloka[] = chapterRaw.map((raw) => {
      const { wordByWord, commentaryText, primaryCommentary } =
        extractWordByWordAndCommentary(raw);
      const english = cleanWhitespace(
        stripLeadingVerseNumber(
          raw.translations.english ||
            primaryCommentary.translations.english ||
            ''
        )
      );

      return {
        id: `${raw.chapter}.${raw.verse}`,
        chapter: raw.chapter,
        verse: raw.verse,
        sanskrit: cleanWhitespace(raw.sanskrit),
        transliteration: cleanWhitespace(raw.transliteration),
        translations: {
          english,
          wordByWord,
          commentary: commentaryText,
        },
        commentaries: [primaryCommentary],
      };
    });

    const outPath = path.join(outputDir, `chapter-${ch.number}.json`);
    fs.writeFileSync(outPath, JSON.stringify(normalizedVerses));
    totalVerses += normalizedVerses.length;
    totalBytes += fs.statSync(outPath).size;
  }

  console.log(
    `Generated ${normalizedChapters.length} chapters and ${totalVerses} verses in ${outputDir} (${(
      totalBytes / 1024
    ).toFixed(1)} KB total).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
