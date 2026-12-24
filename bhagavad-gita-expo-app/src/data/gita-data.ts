export interface Shloka {
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  translations: {
    english: string;
    wordByWord: string;
    commentary: string;
  };
}

export interface Chapter {
  number: number;
  name: string;
  translation: string;
  verses: number;
  summary: string;
}

export const chapters: Chapter[] = [
  {
    number: 1,
    name: 'Arjuna Vishada Yoga',
    translation: "The Yoga of Arjuna's Dejection",
    verses: 47,
    summary: "Arjuna's moral dilemma on the battlefield of Kurukshetra",
  },
  {
    number: 2,
    name: 'Sankhya Yoga',
    translation: 'The Yoga of Knowledge',
    verses: 72,
    summary: 'Krishna begins his teachings on the immortal soul and dharma',
  },
  {
    number: 3,
    name: 'Karma Yoga',
    translation: 'The Yoga of Action',
    verses: 43,
    summary: 'The path of selfless action and duty',
  },
  {
    number: 4,
    name: 'Jnana Karma Sanyasa Yoga',
    translation: 'The Yoga of Wisdom and Action',
    verses: 42,
    summary: 'The divine incarnation and the knowledge of action',
  },
  {
    number: 5,
    name: 'Karma Sanyasa Yoga',
    translation: 'The Yoga of Renunciation',
    verses: 29,
    summary: 'The balance between renunciation and action',
  },
  {
    number: 6,
    name: 'Dhyana Yoga',
    translation: 'The Yoga of Meditation',
    verses: 47,
    summary: 'The practice of meditation and self-control',
  },
  {
    number: 7,
    name: 'Jnana Vijnana Yoga',
    translation: 'The Yoga of Knowledge and Wisdom',
    verses: 30,
    summary: 'Understanding the Supreme Reality through spiritual wisdom and realization',
  },
  {
    number: 8,
    name: 'Akshara Brahma Yoga',
    translation: 'The Yoga of the Imperishable Brahman',
    verses: 28,
    summary: 'The imperishable Absolute, cosmic cycles, and remembrance at the time of departure',
  },
  {
    number: 9,
    name: 'Raja Vidya Raja Guhya Yoga',
    translation: 'The Yoga of Royal Knowledge and Royal Secret',
    verses: 34,
    summary: 'The sovereign wisdom of devotion and the all-pervading presence of the Divine',
  },
  {
    number: 10,
    name: 'Vibhuti Yoga',
    translation: 'The Yoga of Divine Glories',
    verses: 42,
    summary: 'Krishna reveals his infinite opulences and manifestations throughout creation',
  },
  {
    number: 11,
    name: 'Vishwarupa Darshana Yoga',
    translation: 'The Yoga of the Vision of the Universal Form',
    verses: 55,
    summary: 'Arjuna beholds the awe-inspiring cosmic form of the Supreme Lord',
  },
  {
    number: 12,
    name: 'Bhakti Yoga',
    translation: 'The Yoga of Devotion',
    verses: 20,
    summary: 'The path of loving devotion and the qualities of a true devotee',
  },
  {
    number: 13,
    name: 'Kshetra Kshetrajna Vibhaga Yoga',
    translation: 'The Yoga of the Field and the Knower of the Field',
    verses: 35,
    summary: 'Distinguishing between the material body as the field and the conscious soul as its knower',
  },
  {
    number: 14,
    name: 'Gunatraya Vibhaga Yoga',
    translation: 'The Yoga of the Division of the Three Gunas',
    verses: 27,
    summary: 'How the three modes of nature bind the soul and how to transcend them',
  },
  {
    number: 15,
    name: 'Purushottama Yoga',
    translation: 'The Yoga of the Supreme Person',
    verses: 20,
    summary: 'The cosmic tree of existence and the Supreme Spirit beyond the perishable and imperishable',
  },
  {
    number: 16,
    name: 'Daivasura Sampad Vibhaga Yoga',
    translation: 'The Yoga of the Division between the Divine and Demoniacal',
    verses: 24,
    summary: 'Contrasting noble spiritual virtues with destructive tendencies of the ego',
  },
  {
    number: 17,
    name: 'Shraddhatraya Vibhaga Yoga',
    translation: 'The Yoga of the Division of Threefold Faith',
    verses: 28,
    summary: 'How faith, food, worship, austerity, and charity express the three modes of nature',
  },
  {
    number: 18,
    name: 'Moksha Sanyasa Yoga',
    translation: 'The Yoga of Liberation and Renunciation',
    verses: 78,
    summary: 'The culmination of the Gita uniting true renunciation, duty, devotion, and liberation',
  },
];

// Bundled offline shlokas: verse 1 for all 18 chapters plus key sample verses
export const shlokas: Shloka[] = [
  {
    id: '1.1',
    chapter: 1,
    verse: 1,
    sanskrit:
      'धृतराष्ट्र उवाच | धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः | मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय ||',
    transliteration:
      'dhṛitarāśhtra uvācha dharma-kṣhetre kuru-kṣhetre samavetā yuyutsavaḥ māmakāḥ pāṇḍavāśh chaiva kim akurvata sañjaya',
    translations: {
      english:
        'Dhritarashtra said: O Sanjaya, after gathering on the holy field of Kurukshetra, and desiring to fight, what did my sons and the sons of Pandu do?',
      wordByWord:
        'dhṛitarāśhtraḥ uvācha—Dhritarashtra said; dharma-kṣhetre—the land of dharma; kuru-kṣhetre—at Kurukshetra; samavetāḥ—having gathered; yuyutsavaḥ—desiring to fight; māmakāḥ—my sons; pāṇḍavāḥ—the sons of Pandu; cha—and; eva—certainly; kim—what; akurvata—did they do; sañjaya—Sanjay',
      commentary:
        'The Bhagavad Gita begins with King Dhritarashtra asking his minister Sanjaya about the events on the battlefield. The blind king is anxious to know what happened when his sons and the Pandavas assembled to fight.',
    },
  },
  {
    id: '2.1',
    chapter: 2,
    verse: 1,
    sanskrit:
      'सञ्जय उवाच | तं तथा कृपयाविष्टमश्रुपूर्णाकुलेक्षणम् | विषीदन्तमिदं वाक्यमुवाच मधुसूदनः ||',
    transliteration:
      'sañjaya uvācha taṃ tathā kṛpayāviṣṭam aśrupūrṇākulekṣaṇam viṣīdantam idaṃ vākyam uvācha madhusūdanaḥ',
    translations: {
      english:
        'Sanjaya said: Seeing Arjuna thus overwhelmed with compassion, his eyes filled with tears and bewildered in sorrow, Lord Krishna spoke these words.',
      wordByWord:
        'sañjayaḥ uvācha—Sanjaya said; tam—to him; tathā—thus; kṛpayā āviṣṭam—overwhelmed by compassion; aśru-pūrṇa-ākula-īkṣaṇam—whose eyes were filled with tears and distressed; viṣīdantam—grieving; idam—these; vākyam—words; uvācha—spoke; madhusūdanaḥ—Lord Krishna',
      commentary:
        'Chapter 2 opens with Sanjaya describing Arjuna overcome by grief on the battlefield. Seeing his dear friend paralyzed by sorrow, Krishna begins the timeless philosophical counsel of the Bhagavad Gita.',
    },
  },
  {
    id: '2.20',
    chapter: 2,
    verse: 20,
    sanskrit:
      'न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः | अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे ||',
    transliteration:
      "na jāyate mriyate vā kadāchin nāyaṃ bhūtvā bhavitā vā na bhūyaḥ ajo nityaḥ śhāśhvato 'yaṃ purāṇo na hanyate hanyamāne śharīre",
    translations: {
      english:
        'The soul is never born and never dies. It is unborn, eternal, ever-existing, and primeval. It is not slain when the body is slain.',
      wordByWord:
        'na—never; jāyate—takes birth; mriyate—dies; vā—or; kadāchit—at any time; na—not; ayam—this; bhūtvā—having once existed; bhavitā—will be; vā—or; na—not; bhūyaḥ—further; ajaḥ—unborn; nityaḥ—eternal; śhāśhvataḥ—immortal; ayam—this; purāṇaḥ—primordial; na hanyate—is not destroyed; hanyamāne—is destroyed; śharīre—when the body',
      commentary:
        'One of the foundational verses on the nature of the soul. It establishes that the soul is eternal and indestructible, beyond birth and death. This knowledge removes the fear of death and grief.',
    },
  },
  {
    id: '2.47',
    chapter: 2,
    verse: 47,
    sanskrit: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन | मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ||',
    transliteration:
      "karmaṇy-evādhikāras te mā phaleṣhu kadāchana mā karma-phala-hetur bhūr mā te saṅgo 'stvakarmaṇi",
    translations: {
      english:
        'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results of your activities, nor be attached to inaction.',
      wordByWord:
        'karmaṇi—in prescribed duties; eva—only; adhikāraḥ—right; te—your; mā—not; phaleṣhu—in the fruits; kadāchana—at any time; mā—never; karma-phala—results of the activities; hetuḥ—cause; bhūḥ—be; mā—not; te—your; saṅgaḥ—attachment; astu—must be; akarmaṇi—in inaction',
      commentary:
        "This is one of the most important verses of the Gita. It teaches the principle of Nishkama Karma - performing one's duty without attachment to results. This verse emphasizes focusing on the action itself rather than being motivated by its fruits.",
    },
  },
  {
    id: '3.1',
    chapter: 3,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | ज्यायसी चेत्कर्मणस्ते मता बुद्धिर्जनार्दन | तत्किं कर्मणि घोरे मां नियोजयसि केशव ||',
    transliteration:
      'arjuna uvācha jyāyasī chet karmaṇas te matā buddhir janārdana tat kiṃ karmaṇi ghore māṃ niyojayasi keśava',
    translations: {
      english:
        'Arjuna said: O Janardana, if You consider knowledge to be superior to action, then why, O Keshava, are You urging me to engage in this terrible battle?',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; jyāyasī—superior; chet—if; karmaṇaḥ—than action; te—by You; matā—is considered; buddhiḥ—knowledge; janārdana—O Krishna; tat—then; kim—why; karmaṇi—in action; ghore—terrible; mām—me; niyojayasi—do You engage; keśava—O Keshava',
      commentary:
        'Arjuna voices an honest confusion between the path of contemplative knowledge and the call to active duty. This question prompts Krishna to expound Karma Yoga, the discipline of selfless action.',
    },
  },
  {
    id: '3.21',
    chapter: 3,
    verse: 21,
    sanskrit: 'यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः | स यत्प्रमाणं कुरुते लोकस्तदनुवर्तते ||',
    transliteration:
      'yad yad ācharati śhreṣhṭhas tat tad evetaro janaḥ sa yat pramāṇaṃ kurute lokas tad anuvartate',
    translations: {
      english:
        'Whatever actions great persons perform, common people follow. Whatever standards they set, the world pursues.',
      wordByWord:
        'yat yat—whatever; ācharati—does; śhreṣhṭhaḥ—the best; tat tat—that (alone); eva—certainly; itaraḥ—common; janaḥ—people; saḥ—they; yat—whichever; pramāṇam—standard; kurute—perform; lokaḥ—world; tat—that; anuvartate—follows',
      commentary:
        'This verse emphasizes the responsibility of leaders and exemplary individuals. People naturally follow the examples set by those they respect. Therefore, those in positions of influence must conduct themselves with integrity.',
    },
  },
  {
    id: '3.27',
    chapter: 3,
    verse: 27,
    sanskrit: 'प्रकृतेः क्रियमाणानि गुणैः कर्माणि सर्वशः | अहङ्कारविमूढात्मा कर्ताहमिति मन्यते ||',
    transliteration:
      'prakṛiteḥ kriyamāṇāni guṇaiḥ karmāṇi sarvaśhaḥ ahankāra-vimūḍhātmā kartāham iti manyate',
    translations: {
      english:
        'All actions are performed by the modes of material nature. But due to illusion, the soul, deluded by false ego, thinks itself to be the doer.',
      wordByWord:
        'prakṛiteḥ—of material nature; kriyamāṇāni—carried out; guṇaiḥ—by the three modes; karmāṇi—activities; sarvaśhaḥ—all kinds of; ahankāra-vimūḍha-ātmā—those who are bewildered by the ego and misidentify themselves with the body; kartā—the doer; aham—I; iti—thus; manyate—thinks',
      commentary:
        "This verse explains that all activities are actually carried out by the three modes of material nature. However, those who are deluded by false ego think 'I am the doer' and thus become bound by karma.",
    },
  },
  {
    id: '4.1',
    chapter: 4,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | इमं विवस्वते योगं प्रोक्तवानहमव्ययम् | विवस्वान्मनवे प्राह मनुरिक्ष्वाकवेऽब्रवीत् ||',
    transliteration:
      "śrī bhagavān uvācha imaṃ vivasvate yogaṃ proktavān aham avyayam vivasvān manave prāha manur ikṣvākave 'bravīt",
    translations: {
      english:
        'The Blessed Lord said: I taught this imperishable yoga to Vivasvan, the sun-god; Vivasvan taught it to Manu, and Manu imparted it to Ikshvaku.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; imam—this; vivasvate—to the sun-god; yogam—yoga; proktavān—taught; aham—I; avyayam—imperishable; vivasvān—Vivasvan; manave—to Manu; prāha—spoke; manuḥ—Manu; ikṣvākave—to Ikshvaku; abravīt—told',
      commentary:
        'Krishna establishes the ancient, unbroken lineage of this spiritual wisdom. Karma Yoga is not a new invention, but an eternal discipline handed down across ages for the welfare of humanity.',
    },
  },
  {
    id: '4.7',
    chapter: 4,
    verse: 7,
    sanskrit: 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत | अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ||',
    transliteration:
      'yadā yadā hi dharmasya glānir bhavati bhārata abhyutthānam adharmasya tadātmānaṃ sṛijāmyaham',
    translations: {
      english:
        'Whenever there is a decline in righteousness and a rise in unrighteousness, O Arjuna, at that time I manifest Myself on earth.',
      wordByWord:
        'yadā yadā—whenever; hi—certainly; dharmasya—of righteousness; glāniḥ—decline; bhavati—occurs; bhārata—Arjuna; abhyutthānam—rise; adharmasya—of unrighteousness; tadā—then; ātmānam—self; sṛijāmi—manifest; aham—I',
      commentary:
        'Lord Krishna explains the purpose of divine incarnation. Whenever dharma declines and adharma rises, the Lord incarnates to restore balance and protect the righteous.',
    },
  },
  {
    id: '4.8',
    chapter: 4,
    verse: 8,
    sanskrit: 'परित्राणाय साधूनां विनाशाय च दुष्कृताम् | धर्मसंस्थापनार्थाय सम्भवामि युगे युगे ||',
    transliteration:
      'paritrāṇāya sādhūnāṃ vināśhāya cha duṣhkṛitām dharma-sansthāpanārthāya sambhavāmi yuge yuge',
    translations: {
      english:
        'To deliver the pious and to annihilate the miscreants, as well as to reestablish the principles of dharma, I advent Myself age after age.',
      wordByWord:
        'paritrāṇāya—for the protection; sādhūnām—of the righteous; vināśhāya—for the annihilation; cha—and; duṣhkṛitām—of the wicked; dharma—the eternal religion; sansthāpana-arthāya—to reestablish; sambhavāmi—I appear; yuge yuge—age after age',
      commentary:
        'This verse continues the theme of divine incarnation, stating the three purposes: protecting the good, destroying evil, and establishing dharma. The Lord appears in every age to fulfill these objectives.',
    },
  },
  {
    id: '5.1',
    chapter: 5,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | संन्यासं कर्मणां कृष्ण पुनर्योगं च शंससि | यच्छ्रेय एतयोरेकं तन्मे ब्रूहि सुनिश्चितम् ||',
    transliteration:
      'arjuna uvācha sannyāsaṃ karmaṇāṃ kṛṣṇa punar yogaṃ cha śaṃsasi yach chhreya etayor ekaṃ tan me brūhi suniśchitam',
    translations: {
      english:
        'Arjuna said: O Krishna, You praise the renunciation of actions and again You praise the yoga of action. Tell me decisively which one of the two is better.',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; sannyāsam—renunciation; karmaṇām—of actions; kṛṣṇa—O Krishna; punaḥ—again; yogam—yoga of action; cha—and; śaṃsasi—You praise; yat—which; śreyaḥ—better; etayoḥ—of these two; ekam—one; tat—that; me—to me; brūhi—tell; suniśchitam—decisively',
      commentary:
        'Arjuna asks Krishna to resolve the apparent tension between renouncing action and performing action in yoga. Krishna goes on to reveal that both paths lead to the same supreme liberation.',
    },
  },
  {
    id: '5.10',
    chapter: 5,
    verse: 10,
    sanskrit:
      'ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः | लिप्यते न स पापेन पद्मपत्रमिवाम्भसा ||',
    transliteration:
      'brahmaṇy ādhāya karmāṇi saṅgaṃ tyaktvā karoti yaḥ lipyate na sa pāpena padma-patram ivāmbhasā',
    translations: {
      english:
        'One who performs their duties without attachment, dedicating them to the Supreme, is not tainted by sin, just as a lotus leaf is untouched by water.',
      wordByWord:
        'brahmaṇi—to the Supreme; ādhāya—dedicating; karmāṇi—all actions; saṅgam—attachment; tyaktvā—abandoning; karoti—performs; yaḥ—who; lipyate—is affected; na—not; saḥ—that person; pāpena—by sin; padma-patram—a lotus leaf; iva—like; ambhasā—by water',
      commentary:
        'This beautiful analogy compares the karma yogi to a lotus leaf. Just as water does not stick to a lotus leaf, sin does not attach to one who works without selfish desires, offering all actions to the Divine.',
    },
  },
  {
    id: '6.1',
    chapter: 6,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | अनाश्रितः कर्मफलं कार्यं कर्म करोति यः | स संन्यासी च योगी च न निरग्निर्न चाक्रियः ||',
    transliteration:
      'śrī bhagavān uvācha anāśritaḥ karma-phalaṃ kāryaṃ karma karoti yaḥ sa sannyāsī cha yogī cha na niragnir na chākriyaḥ',
    translations: {
      english:
        'The Blessed Lord said: One who performs obligatory duty without depending on the fruits of action is both a true renunciant and a yogi, not one who merely abstains from sacred fire or action.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; anāśritaḥ—not depending on; karma-phalam—fruits of action; kāryam—obligatory; karma—duty; karoti—performs; yaḥ—who; saḥ—that person; sannyāsī—renunciant; cha—and; yogī—yogi; na—not; niragniḥ—without sacred fire; na—not; cha—and; akriyaḥ—without action',
      commentary:
        'Krishna defines true renunciation as an inner attitude of non-attachment rather than outward abandonment of duty. Selfless action prepares the mind for steady meditation.',
    },
  },
  {
    id: '6.5',
    chapter: 6,
    verse: 5,
    sanskrit: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत् | आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ||',
    transliteration:
      'uddhared ātmanātmānaṃ nātmānam avasādayet ātmaiva hyātmano bandhur ātmaiva ripur ātmanaḥ',
    translations: {
      english:
        'Elevate yourself through the power of your mind, and not degrade yourself, for the mind can be the friend and also the enemy of the self.',
      wordByWord:
        'uddharet—elevate; ātmanā—through the mind; ātmānam—the self; na—not; ātmānam—the self; avasādayet—degrade; ātmā—the mind; eva—certainly; hi—indeed; ātmanaḥ—of the self; bandhuḥ—friend; ātmā—the mind; eva—certainly; ripuḥ—enemy; ātmanaḥ—of the self',
      commentary:
        'This verse emphasizes self-responsibility and the dual nature of the mind. Through discipline and right understanding, the mind becomes our greatest ally. Through neglect and wrong pursuits, it becomes our worst enemy.',
    },
  },
  {
    id: '6.35',
    chapter: 6,
    verse: 35,
    sanskrit:
      'श्रीभगवानुवाच | असंशयं महाबाहो मनो दुर्निग्रहं चलम् | अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ||',
    transliteration:
      'śhrī bhagavān uvācha asanśhayaṃ mahā-bāho mano durnigrahaṃ chalam abhyāsena tu kaunteya vairāgyeṇa cha gṛihyate',
    translations: {
      english:
        'The Blessed Lord said: Undoubtedly, O mighty-armed one, the mind is restless and difficult to control. But it can be controlled, O son of Kunti, through practice and detachment.',
      wordByWord:
        'śhrī-bhagavān uvācha—the Supreme Lord said; asanśhayam—undoubtedly; mahā-bāho—mighty-armed one; manaḥ—the mind; durnigraham—difficult to restrain; chalam—restless; abhyāsena—by practice; tu—but; kaunteya—Arjun, the son of Kunti; vairāgyeṇa—by detachment; cha—and; gṛihyate—can be controlled',
      commentary:
        "Lord Krishna acknowledges Arjuna's concern about the restless mind but offers hope. Through consistent practice (abhyasa) and cultivating detachment (vairagya), even the turbulent mind can be brought under control.",
    },
  },
  {
    id: '7.1',
    chapter: 7,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | मय्यासक्तमनाः पार्थ योगं युञ्जन्मदाश्रयः | असंशयं समग्रं मां यथा ज्ञास्यसि तच्छृणु ||',
    transliteration:
      'śrī bhagavān uvācha mayy āsakta-manāḥ pārtha yogaṃ yuñjan mad-āśrayaḥ asaṃśayaṃ samagraṃ māṃ yathā jñāsyasi tach chhṛṇu',
    translations: {
      english:
        'The Blessed Lord said: O son of Pritha, hear how, with your mind attached to Me, practicing yoga and taking refuge in Me, you shall know Me in full and without doubt.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; mayi—in Me; āsakta-manāḥ—with mind attached; pārtha—O Arjuna; yogam—yoga; yuñjan—practicing; mat-āśrayaḥ—taking refuge in Me; asaṃśayam—without doubt; samagram—completely; mām—Me; yathā—how; jñāsyasi—you shall know; tat—that; śṛṇu—hear',
      commentary:
        'Opening the middle six chapters of the Gita, Krishna shifts focus to direct knowledge and loving realization of the Divine through steady devotion and refuge in the Supreme.',
    },
  },
  {
    id: '8.1',
    chapter: 8,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | किं तद्ब्रह्म किमध्यात्मं किं कर्म पुरुषोत्तम | अधिभूतं च किं प्रोक्तमधिदैवं किमुच्यते ||',
    transliteration:
      'arjuna uvācha kiṃ tad brahma kim adhyātmaṃ kiṃ karma puruṣottama adhibhūtaṃ cha kiṃ proktam adhidaivaṃ kim uchyate',
    translations: {
      english:
        'Arjuna said: O Supreme Person, what is Brahman, what is the individual self, and what is action? What is called the realm of material elements, and what is called the divine realm?',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; kim—what; tat—that; brahma—Brahman; kim—what; adhyātmam—the self; kim—what; karma—action; puruṣa-uttama—O Supreme Person; adhibhūtam—material existence; cha—and; kim—what; proktam—is declared; adhidaivam—the divine; kim—what; uchyate—is called',
      commentary:
        'Arjuna asks seven incisive philosophical questions about the Absolute, the soul, karma, and the cosmos, inviting Krishna to clarify the spiritual architecture of reality.',
    },
  },
  {
    id: '9.1',
    chapter: 9,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | इदं तु ते गुह्यतमं प्रवक्ष्याम्यनसूयवे | ज्ञानं विज्ञानसहितं यज्ज्ञात्वा मोक्ष्यसेऽशुभात् ||',
    transliteration:
      "śrī bhagavān uvācha idaṃ tu te guhyatamaṃ pravakṣyāmy anasūyave jñānaṃ vijñāna-sahitaṃ yaj jñātvā mokṣyase 'śubhāt",
    translations: {
      english:
        'The Blessed Lord said: Because you are free from envy, I shall declare to you this most profound knowledge combined with direct realization, knowing which you shall be liberated from all sorrow.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; idam—this; tu—indeed; te—to you; guhyatamam—most confidential; pravakṣyāmi—I shall speak; anasūyave—to one free from envy; jñānam—knowledge; vijñāna-sahitam—combined with realization; yat—which; jñātvā—knowing; mokṣyase—you will be freed; aśubhāt—from misfortune',
      commentary:
        'Krishna introduces the sovereign secret of devotion, emphasizing that an open, non-envious heart is the key qualification for receiving liberating spiritual realization.',
    },
  },
  {
    id: '10.1',
    chapter: 10,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | भूय एव महाबाहो शृणु मे परमं वचः | यत्तेऽहं प्रीयमाणाय वक्ष्यामि हितकाम्यया ||',
    transliteration:
      "śrī bhagavān uvācha bhūya eva mahā-bāho śṛṇu me paramaṃ vachaḥ yat te 'haṃ prīyamāṇāya vakṣyāmi hita-kāmyayā",
    translations: {
      english:
        'The Blessed Lord said: Listen again, O mighty-armed Arjuna, to My supreme word, which I shall speak to you out of desire for your well-being, because you are dear to Me.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; bhūyaḥ—again; eva—certainly; mahā-bāho—O mighty-armed one; śṛṇu—hear; me—My; paramam—supreme; vachaḥ—word; yat—which; te—to you; aham—I; prīyamāṇāya—who delight in hearing; vakṣyāmi—I will speak; hita-kāmyayā—wishing your welfare',
      commentary:
        'With warmth and compassion, Krishna prepares to reveal His divine manifestations across the universe so that Arjuna can perceive the sacred in all of creation.',
    },
  },
  {
    id: '11.1',
    chapter: 11,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | मदनुग्रहाय परमं गुह्यमध्यात्मसंज्ञितम् | यत्त्वयोक्तं वचस्तेन मोहोऽयं विगतो मम ||',
    transliteration:
      "arjuna uvācha mad-anugrahāya paramaṃ guhyam adhyātma-saṃjñitam yat tvayoktaṃ vachas tena moho 'yaṃ vigato mama",
    translations: {
      english:
        'Arjuna said: Out of compassion for me, You have spoken the supreme secret concerning the Self, and by Your words this delusion of mine has been dispelled.',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; mat-anugrahāya—out of grace for me; paramam—supreme; guhyam—secret; adhyātma-saṃjñitam—concerning the Self; yat—which; tvayā—by You; uktam—spoken; vachaḥ—words; tena—by that; mohaḥ—delusion; ayam—this; vigataḥ—is gone; mama—my',
      commentary:
        'Having heard Krishna describe His cosmic glories, Arjuna acknowledges that his intellectual confusion has cleared, and he is now ready to ask for a direct vision of the Universal Form.',
    },
  },
  {
    id: '12.1',
    chapter: 12,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | एवं सततयुक्ता ये भक्तास्त्वां पर्युपासते | ये चाप्यक्षरमव्यक्तं तेषां के योगवित्तमाः ||',
    transliteration:
      'arjuna uvācha evaṃ satata-yuktā ye bhaktās tvāṃ paryupāsate ye chāpy akṣaram avyaktaṃ teṣāṃ ke yoga-vittamāḥ',
    translations: {
      english:
        'Arjuna said: Between those devotees who steadfastly worship You with devotion and those who meditate on the imperishable unmanifest Absolute, who are the most accomplished in yoga?',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; evam—thus; satata-yuktāḥ—ever steadfast; ye—those who; bhaktāḥ—devotees; tvām—You; paryupāsate—worship; ye—those who; cha api—and also; akṣaram—the imperishable; avyaktam—the unmanifest; teṣām—of them; ke—who; yoga-vittamāḥ—most versed in yoga',
      commentary:
        'Arjuna compares personal devotion to the Supreme with contemplation of the formless Absolute. Krishna uses this opening to extol the accessibility and power of Bhakti Yoga.',
    },
  },
  {
    id: '13.1',
    chapter: 13,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | प्रकृतिं पुरुषं चैव क्षेत्रं क्षेत्रज्ञमेव च | एतद्वेदितुमिच्छामि ज्ञानं ज्ञेयं च केशव ||',
    transliteration:
      'arjuna uvācha prakṛtiṃ puruṣaṃ chaiva kṣetraṃ kṣetrajñam eva cha etad veditum ichchhāmi jñānaṃ jñeyaṃ cha keśava',
    translations: {
      english:
        'Arjuna said: O Keshava, I wish to understand nature and spirit, the field and the knower of the field, as well as knowledge and the object of knowledge.',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; prakṛtim—nature; puruṣam—spirit; cha eva—and also; kṣetram—the field; kṣetra-jñam—the knower of the field; eva cha—and indeed; etat—this; veditum—to know; ichchhāmi—I wish; jñānam—knowledge; jñeyam—the object of knowledge; cha—and; keśava—O Keshava',
      commentary:
        'Beginning the final six chapters focused on discriminative wisdom, Arjuna asks for clarity on six foundational concepts that distinguish body and matter from pure consciousness.',
    },
  },
  {
    id: '14.1',
    chapter: 14,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | परं भूयः प्रवक्ष्यामि ज्ञानानां ज्ञानमुत्तमम् | यज्ज्ञात्वा मुनयः सर्वे परां सिद्धिमितो गताः ||',
    transliteration:
      'śrī bhagavān uvācha paraṃ bhūyaḥ pravakṣyāmi jñānānāṃ jñānam uttamam yaj jñātvā munayaḥ sarve parāṃ siddhim ito gatāḥ',
    translations: {
      english:
        'The Blessed Lord said: Again I shall declare to you the supreme wisdom, the highest of all knowledge, knowing which all the sages have attained ultimate perfection beyond this world.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; param—supreme; bhūyaḥ—again; pravakṣyāmi—I shall declare; jñānānām—of all knowledges; jñānam—knowledge; uttamam—highest; yat—which; jñātvā—having known; munayaḥ—sages; sarve—all; parām—supreme; siddhim—perfection; itaḥ—from this world; gatāḥ—attained',
      commentary:
        'Krishna introduces the teaching on the three gunas—sattva, rajas, and tamas—explaining how understanding these forces of nature enables a seeker to rise beyond bondage.',
    },
  },
  {
    id: '15.1',
    chapter: 15,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | ऊर्ध्वमूलमधःशाखमश्वत्थं प्राहुरव्ययम् | छन्दांसि यस्य पर्णानि यस्तं वेद स वेदवित् ||',
    transliteration:
      'śrī bhagavān uvācha ūrdhva-mūlam adhaḥ-śākham aśvatthaṃ prāhur avyayam chhandāṃsi yasya parṇāni yas taṃ veda sa veda-vit',
    translations: {
      english:
        'The Blessed Lord said: They speak of an imperishable banyan tree with its roots above and branches below; its leaves are the Vedic hymns, and one who knows this tree truly knows the Vedas.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; ūrdhva-mūlam—roots above; adhaḥ-śākham—branches below; aśvattham—banyan tree; prāhuḥ—they speak of; avyayam—imperishable; chhandāṃsi—Vedic hymns; yasya—whose; parṇāni—leaves; yaḥ—who; tam—that; veda—knows; saḥ—that person; veda-vit—knower of the Vedas',
      commentary:
        'Using the striking metaphor of an inverted cosmic banyan tree rooted in the Supreme, Krishna illustrates the vastness of material existence and how detachment leads back to the source.',
    },
  },
  {
    id: '16.1',
    chapter: 16,
    verse: 1,
    sanskrit:
      'श्रीभगवानुवाच | अभयं सत्त्वसंशुद्धिर्ज्ञानयोगव्यवस्थितिः | दानं दमश्च यज्ञश्च स्वाध्यायस्तप आर्जवम् ||',
    transliteration:
      'śrī bhagavān uvācha abhayaṃ sattva-saṃśuddhir jñāna-yoga-vyavasthitiḥ dānaṃ damaś cha yajñaś cha svādhyāyas tapa ārjavam',
    translations: {
      english:
        'The Blessed Lord said: Fearlessness, purity of heart, steadfastness in spiritual knowledge, charity, self-restraint, sacrifice, study of scripture, austerity, and uprightness are the marks of divine nature.',
      wordByWord:
        'śrī bhagavān uvācha—the Blessed Lord said; abhayam—fearlessness; sattva-saṃśuddhiḥ—purity of heart; jñāna-yoga-vyavasthitiḥ—steadfastness in knowledge and yoga; dānam—charity; damaḥ—self-control; cha—and; yajñaḥ—sacrifice; svādhyāyaḥ—self-study; tapaḥ—austerity; ārjavam—straightforwardness',
      commentary:
        'Krishna opens Chapter 16 by listing the luminous ethical and spiritual qualities that cultivate inner freedom, beginning with fearlessness born of truthfulness and inner purity.',
    },
  },
  {
    id: '17.1',
    chapter: 17,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | ये शास्त्रविधिमुत्सृज्य यजन्ते श्रद्धयान्विताः | तेषां निष्ठा तु का कृष्ण सत्त्वमाहो रजस्तमः ||',
    transliteration:
      'arjuna uvācha ye śāstra-vidhim utsṛjya yajante śraddhayānvitāḥ teṣāṃ niṣṭhā tu kā kṛṣṇa sattvam āho rajas tamaḥ',
    translations: {
      english:
        'Arjuna said: O Krishna, what is the spiritual standing of those who set aside scriptural injunctions yet worship with faith? Is their disposition in sattva, rajas, or tamas?',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; ye—those who; śāstra-vidhim—scriptural injunctions; utsṛjya—setting aside; yajante—worship; śraddhayā anvitāḥ—endowed with faith; teṣām—their; niṣṭhā—standing; tu—indeed; kā—what; kṛṣṇa—O Krishna; sattvam—goodness; āho—or; rajaḥ—passion; tamaḥ—inertia',
      commentary:
        'Arjuna raises a practical question about sincere faith outside formal ritual rules, prompting Krishna to explain how the quality of faith shapes every aspect of human character.',
    },
  },
  {
    id: '18.1',
    chapter: 18,
    verse: 1,
    sanskrit:
      'अर्जुन उवाच | संन्यासस्य महाबाहो तत्त्वमिच्छामि वेदितुम् | त्यागस्य च हृषीकेश पृथक्केशिनिषूदन ||',
    transliteration:
      'arjuna uvācha sannyāsasya mahā-bāho tattvam ichchhāmi veditum tyāgasya cha hṛṣīkeśa pṛthak keśi-niṣūdana',
    translations: {
      english:
        'Arjuna said: O mighty-armed Hrishikesha, slayer of Keshi, I desire to know distinctly the true nature of renunciation (sannyasa) and of relinquishment (tyaga).',
      wordByWord:
        'arjunaḥ uvācha—Arjuna said; sannyāsasya—of renunciation; mahā-bāho—O mighty-armed one; tattvam—the truth; ichchhāmi—I wish; veditum—to know; tyāgasya—of relinquishment; cha—and; hṛṣīkeśa—O Lord of the senses; pṛthak—separately; keśi-niṣūdana—O slayer of Keshi',
      commentary:
        'In the final chapter of the Bhagavad Gita, Arjuna asks for a clear distinction between formal renunciation and inner relinquishment, leading to Krishna’s grand synthesis of the entire teaching.',
    },
  },
];

export const gitaData = {
  chapters,
  shlokas,
};

