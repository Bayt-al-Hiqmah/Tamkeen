/* ========================================================= */
/* BAYT AL-HIKMAH — AQEEDAH SCHOOLS & QUIZZES DATA           */
/* ========================================================= */

export const aqeedahSchoolsData = [
    {
        id: 'ashari',
        badge: '01 • Sunni School of Creed',
        name: 'The Ash\'ari School',
        subtitle: 'The Scholastic Synthesizer',
        arabic: 'المَدْرَسَةُ الأَشْعَرِيَّة',
        founder: 'Imam Abu al-Hasan al-Ash\'ari (874–936 CE / 260–324 AH)',
        origin: 'Basra and Baghdad, Iraq',
        spread: 'The dominant creed of the Muslim world today. Found heavily in Southeast Asia (Shafi\'i), North/West Africa (Maliki), the Levant, and Egypt (Al-Azhar).',
        intro: 'Imam Al-Ash\'ari was originally a master of the Mu\'tazilite school (a highly rationalist group that stripped God of physical attributes to preserve absolute monotheism). He famously repented from them and sought a middle path that used rationalist tools to defend traditionalist beliefs.',
        aspects: [
            { title: 'Reason Subservient to Revelation', body: 'Ash\'aris use formal logic (Kalam) and speculative philosophy to defend the text. They argue that while reason can prove the existence of God, it cannot independently determine moral truths without revelation.' },
            { title: 'Interpretation of Divine Attributes (Ta\'wil)', body: 'When the Quran mentions concepts like the "Hand" or "Face" of God, Ash\'aris generally utilize Ta\'wil—metaphorically interpreting these terms (e.g., "Hand" means God\'s Power or Grace) to avoid anthropomorphism (Tashbih).' },
            { title: 'Acquisition (Kasb)', body: 'To resolve the debate between absolute free will and absolute predestination, they formulated the concept of Kasb. God creates all actions, but human beings "acquire" them through their intentions, making humans morally accountable.' }
        ],
        terms: [
            { term: 'Kalam', ar: 'كَلَام', root: 'ك - ل - م', desc: 'Formal logic and speculative theology used to defend creed' },
            { term: 'Ta\'wil', ar: 'تَأْوِيل', root: 'أ - و - ل', desc: 'Metaphorical interpretation of ambiguous attributes' },
            { term: 'Tashbih', ar: 'تَشْبِيه', root: 'ش - ب - هـ', desc: 'Anthropomorphism / physical likeness (avoided via Ta\'wil)' },
            { term: 'Kasb', ar: 'كَسْب', root: 'ك - س - ب', desc: 'Human acquisition of created acts through intention' }
        ]
    },
    {
        id: 'maturidi',
        badge: '02 • Sunni School of Creed',
        name: 'The Maturidi School',
        subtitle: 'The Rationalist-Traditionalist Balance',
        arabic: 'المَدْرَسَةُ المَاتُرِيدِيَّة',
        founder: 'Imam Abu Mansur al-Maturidi (853–944 CE / 238–333 AH)',
        origin: 'Samarkand (Modern-day Uzbekistan)',
        spread: 'Strictly bound to the Hanafi school of jurisprudence. Dominant in Central Asia, Turkey, South Asia (Pakistan, India, Bangladesh), and parts of China.',
        intro: 'Developing concurrently with the Ash\'ari school but in transoxiana (Central Asia), the Maturidi school was deeply influenced by the legal framework of Abu Hanifa. It grants a slightly higher authority to human intellect than the Ash\'ari school.',
        aspects: [
            { title: 'The Power of Reason', body: 'Maturidis argue that the human intellect is powerful enough to recognize the existence of God and basic moral truths (like the evil of murder or theft) entirely on its own, even if a prophet or revelation had never reached that society.' },
            { title: 'God\'s Wisdom (Hikmah)', body: "They emphasize that all of God's actions are bound to an inherent, ultimate wisdom. Ash'aris, by contrast, emphasize absolute divine will, arguing that something is \"just\" simply because God wills it, not because of an intrinsic property." },
            { title: 'The Attribute of Creation (Takwin)', body: 'Maturidis classify Takwin (the active power of bringing things into existence) as an eternal, independent attribute of God\'s essence, whereas Ash\'aris view it as a manifestation of God\'s power in time.' }
        ],
        terms: [
            { term: 'Hikmah', ar: 'حِكْمَة', root: 'ح - ك - م', desc: 'Inherent, ultimate wisdom bound to all of God\'s actions' },
            { term: 'Takwin', ar: 'تَكْوِين', root: 'ك - و - ن', desc: 'Eternal attribute of actively bringing things into existence' },
            { term: 'Mashi\'ah', ar: 'مَشِيئَة', root: 'ش - ي - أ', desc: 'Effective, real human choice granted by God' },
            { term: 'Tafwid', ar: 'تَفْوِيض', root: 'ف - و - ض', desc: 'Consigning the exact meaning of an attribute to God' }
        ]
    },
    {
        id: 'athari',
        badge: '03 • Sunni School of Creed',
        name: 'The Athari School',
        subtitle: 'The Traditionalist / Literalist Creed',
        arabic: 'المَدْرَسَةُ الأَثَرِيَّة',
        founder: 'Championed historically by Imam Ahmad ibn Hanbal; later systemized by Ibn Taymiyyah (1263–1328 CE)',
        origin: 'Baghdad, Iraq (with a major intellectual revival centuries later in Damascus and the Arabian Peninsula)',
        spread: 'Saudi Arabia, Qatar, and among contemporary global Salafi movements.',
        intro: 'The Athari (derived from Athar, meaning "narrations" or "remnants") school fiercely rejects the use of speculative philosophy (Kalam) or rationalizing theological matters.',
        aspects: [
            { title: 'Literal Affirmation Without Modality (Bila Kayf)', body: 'Atharis affirm exactly what is written in scripture regarding God\'s attributes (e.g., God establishing Himself over the Throne) literally, but they state that the modality (the "how") is completely unknown to humans.' },
            { title: 'Rejection of Metaphorical Interpretation', body: 'They strictly reject the Ash\'ari practice of Ta\'wil. They argue that translating "Hand" to "Power" is altering the word of God based on human guesswork.' },
            { title: 'Rejection of Philosophy', body: 'They believe that early Muslims (the Salaf) did not need Greek logic to understand their faith, and therefore, introducing philosophy corrupts the pristine, intuitive nature of Islam.' }
        ],
        terms: [
            { term: 'Athar', ar: 'أَثَر', root: 'أ - ث - ر', desc: 'Narrations or remnants from early Islamic tradition' },
            { term: 'Bila Kayf', ar: 'بِلَا كَيْف', root: 'ك - ي - ف', desc: 'Literal affirmation without asking or defining modality ("how")' },
            { term: 'As-Salaf', ar: 'السَّلَف', root: 'س - ل - ف', desc: 'Early Muslims who understood creed without Greek logic' }
        ]
    },
    {
        id: 'shia',
        badge: '04 • Shia Theology',
        name: 'Shia Theology (Imamiyyah & Zaydiyyah)',
        subtitle: 'Integrating Legal Theory & Theology Under the Imamate',
        arabic: 'العَقِيدَةُ الشِّيعِيَّة (الإِمَامِيَّة وَالزَّيْدِيَّة)',
        founder: 'Ja\'fari/Twelver formalized by Imam Ja\'far al-Sadiq (702–765 CE); Zaydi founded by Zayd ibn Ali',
        origin: 'Medina and Kufa (Ja\'fari); Kufa / Yemen (Zaydi)',
        spread: 'Ja\'fari/Twelver in Iran, Iraq, and Lebanon; Zaydi in Yemen.',
        intro: 'Unlike Sunni Islam, Shia schools integrate legal theory and theology under the umbrella of the Imamate (divine leadership).',
        aspects: [
            { title: 'Ja\'fari / Twelver Theology (Iran, Iraq, Lebanon)', body: 'Formalized by Imam Ja\'far al-Sadiq (702–765 CE) in Medina and Kufa. Highly rationalistic, adopting many philosophical frameworks from the early Mu\'tazilites, with a massive emphasis on Divine Justice (Adl)—arguing God cannot do anything objectively evil or unjust—and strict rejection of anthropomorphism, viewing divine attributes as completely unified with God\'s absolute essence.' },
            { title: 'Zaydi Theology (Yemen)', body: 'Originating in Kufa/Yemen and founded by Zayd ibn Ali. Known as the closest Shia branch to Sunni Islam; theologically almost entirely rationalist-Mu\'tazilite, prioritizing human free will and rejecting literal or anthropomorphic descriptions of God.' }
        ],
        terms: [
            { term: 'Imamate', ar: 'إِمَامَة', root: 'أ - م - م', desc: 'Divine leadership uniting theology and legal theory in Shia thought' },
            { term: 'Adl', ar: 'عَدْل', root: 'ع - د - ل', desc: 'Divine Justice; God cannot act unjustly or do objective evil' }
        ]
    },
    {
        id: 'ibadi',
        badge: '05 • Ibadi Theology',
        name: 'Ibadi Theology',
        subtitle: 'Distinct Early Rational & Scriptural Synthesis',
        arabic: 'العَقِيدَةُ الإِبَاضِيَّة',
        founder: 'Developed out of early 7th-century political splits',
        origin: 'Basra, Iraq',
        spread: 'Oman.',
        intro: 'Originating in Basra, Iraq out of early 7th-century political splits, Ibadi theology shares certain rational principles with Shia and Mu\'tazilite thought while remaining strictly distinct.',
        aspects: [
            { title: 'Vision in the Afterlife', body: 'Ibadis maintain that God cannot be seen visually in the afterlife (contrary to Sunni belief, which states believers will see God).' },
            { title: 'Attributes & Created Quran', body: "They interpret God's physical attributes metaphorically and hold that the Quran was \"created\" in time rather than being the uncreated, eternal speech of God." }
        ],
        terms: [
            { term: 'Afterlife Vision', ar: 'رُؤْيَةُ اللَّه', root: 'ر - أ - ي', desc: 'Held as impossible visually in the afterlife in Ibadi theology' },
            { term: 'Createdness of Quran', ar: 'خَلْقُ القُرْآن', root: 'خ - ل - ق', desc: 'Held as created in time rather than uncreated eternal speech' }
        ]
    }
];

export const aqeedahQuizQuestions = [
    {
        q: 'Which Sunni school holds that human intellect can independently recognize basic moral truths even without revelation?',
        options: ['The Athari School', 'The Ash\'ari School', 'The Maturidi School'],
        correct: 2,
        explanation: 'Maturidis argue that human intellect can independently recognize God\'s existence and basic moral truths (such as the evil of murder or theft) prior to revelation.'
    },
    {
        q: 'Which methodology affirms scriptural attributes literally while passing over the "how" (modality)?',
        options: ['Bila Kayf (Athari)', 'Ta\'wil (Ash\'ari)', 'Imamate (Shia)'],
        correct: 0,
        explanation: 'The Athari school affirms what is written literally while holding that the modality (Bila Kayf) is unknown to humans.'
    },
    {
        q: 'Which distinct position is held in Ibadi theology?',
        options: [
            'God cannot be seen visually in the afterlife and the Quran was created in time',
            'Moral obligation is determined solely by Greek syllogisms',
            'Divine attributes are identical to physical bodies'
        ],
        correct: 0,
        explanation: 'Ibadi theology holds that God cannot be seen visually in the afterlife and that the Quran was created in time.'
    }
];
