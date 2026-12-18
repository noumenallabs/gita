import { Chapter, Shloka } from '../types';

export const SAMPLE_SHLOKA: Shloka = {
  id: '2.47',
  chapter: 2,
  verse: 47,
  sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
  transliteration:
    'karmaṇy evādhikāras te mā phaleṣu kadācana\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi',
  translations: {
    english:
      'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results of your activities, nor be attached to inaction.',
    wordByWord:
      'karmaṇi — in prescribed duties; eva — certainly; adhikāraḥ — right; te — of you; mā — never; phaleṣu — in the fruits; kadācana — at any time.',
    commentary:
      'Verse 2.47 encapsulates Karma Yoga: full dedication to rightful action without anxious attachment to outcomes or retreat into inertia.',
  },
};

export const SAMPLE_CHAPTER: Chapter = {
  number: 2,
  name: 'Sāṅkhya Yoga',
  translation: 'The Yoga of Transcendental Knowledge',
  verses: 72,
  summary:
    'Krishna summarizes the entire Gita, distinguishing the eternal Self from the temporary body and teaching equanimity in duty.',
};

export const TYPOGRAPHY_STRESS_SPECIMENS = {
  primaryDevanagari: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
  primaryIast:
    'karmaṇy evādhikāras te mā phaleṣu kadācana\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi',
  primaryEnglish:
    '“You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results of your activities, nor be attached to inaction.”',
  stackedConjuncts: 'क्ष्ण · द्व्य · त्त्व · ङ्क्त · श्रृङ्गार · ब्राह्मण्य · सङ्गोऽस्त्वकर्मणि · बुद्धियुक्तो',
  diacriticAlphabet: 'ā ī ū ṛ ṝ ḷ ṁ ḥ ṅ ñ ṭ ḍ ṇ ś ṣ ’ — Sāṅkhya · Kṛṣṇa · Arjuna · Bhīṣma · Śrīmad',
  longVerseDevanagari:
    'पश्यामि देवांस्तव देव देहे सर्वांस्तथा भूतविशेषसङ्घान्।\nब्रह्माणमीशं कमलासनस्थमृषींश्च सर्वानुरगांश्च दिव्यान्॥',
  longVerseRef: 'BG 11.15 · Viśvarūpa Darśana Yoga (Long Verse Wrapping & Conjunct Stress)',
};

export interface SpringPreset {
  key: 'verseCardEntrance' | 'tabPress' | 'actionButtonPress';
  label: string;
  description: string;
  stiffness: number;
  damping: number;
  mass: number;
  velocity: number;
}

export const SPRING_PRESETS: SpringPreset[] = [
  {
    key: 'verseCardEntrance',
    label: 'Verse Entrance',
    description: 'VERSE CARD ENTRANCE',
    stiffness: 280,
    damping: 24,
    mass: 1.0,
    velocity: 0,
  },
  {
    key: 'tabPress',
    label: 'Tab Press',
    description: 'TRANSLATION TAB SPRING',
    stiffness: 320,
    damping: 15,
    mass: 1.0,
    velocity: 0,
  },
  {
    key: 'actionButtonPress',
    label: 'Action Press',
    description: 'ACTION BUTTON SPRING',
    stiffness: 360,
    damping: 15,
    mass: 0.9,
    velocity: 0,
  },
];
