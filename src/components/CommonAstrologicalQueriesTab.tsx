import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface ResearchQueryResult {
  question: string;
  category: string;
  answer: string;
  researchCitations: string[];
  keyTakeaways: string[];
}

interface PrebuiltQuery {
  id: string;
  category: string;
  question: string;
  snippet: string;
  defaultAnswer: string;
  citations: string[];
  takeaways: string[];
}

const PREBUILT_QUERIES: PrebuiltQuery[] = [
  {
    id: 'dasha-gochar',
    category: 'Dasha & Transits',
    question: 'How do Mahadasha and Gochar (Transits) interact to deliver concrete life events?',
    snippet: 'Understanding the macro-micro relationship between Vimshottari sub-periods and planetary transits.',
    defaultAnswer: `In classical Vedic astrology (Brihat Parashara Hora Shastra & Dr. B.V. Raman's laws), the **Mahadasha** establishes the overarching karmic environment (the "seed"), while **Gochar (Planetary Transits)** acts as the time-keeper (the "trigger").

A planet during its Mahadasha or Antardasha holds primary executive authority to deliver the fruits of the houses it rules and occupies in the natal chart. However, the concrete timing of event manifestation requires a supportive Gochar.

For instance, marriage, career promotion, or property acquisition promises in the Dasha will manifest precisely when major transiting benefic Grahas—specifically **Guru (Jupiter)** and **Shani (Saturn)**—form a Double-Transit aspect on the relevant house or house lord (e.g., 7th house for marriage, 10th house for career). Without a supportive Dasha, transits produce temporary passing moods; without a supportive transit, Dasha promises remain dormant potential.`,
    citations: ['Brihat Parashara Hora Shastra (Ch. 47-50)', 'Dr. B.V. Raman - How to Judge a Horoscope', 'K.N. Rao - Planets and Children'],
    takeaways: [
      'Mahadasha provides the environment and potential; Gochar provides the exact timing trigger.',
      'Guru (Jupiter) expands and blesses, while Shani (Saturn) consolidates and makes permanent.',
      'Double-Transit of Jupiter & Saturn over a house activates its core fruits.',
    ],
  },
  {
    id: 'sade-sati',
    category: 'Dasha & Transits',
    question: 'Why is Shani Sade Sati widely misunderstood and what is its authentic Vedic purpose?',
    snippet: 'Demystifying the 7.5-year Saturn transit over Janma Rasi.',
    defaultAnswer: `Shani Sade Sati refers to the 7.5-year transit of **Shani (Saturn)** through the 12th, 1st, and 2nd houses from the natal **Janma Rasi (Moon sign)**. Contrary to popular fear, Sade Sati is not an unconditional curse; it is a profound cosmic crucible designed for karmic auditing, emotional maturity, and spiritual refinement.

In Maharishi Parashara's system, the Moon represents the mind (*Manas*) and emotional security. When Saturn transits adjacent to and over the Moon, it strips away superficial illusions, ego vanity, and unviable commitments.

If Saturn is a functional benefic for your Lagna (e.g., Taurus, Libra, Capricorn, Aquarius) or if Saturn occupies strong Ashtakavarga points (30+ points in Rasi), Sade Sati frequently delivers major professional authority, lasting real estate acquisitions, political power, and deep spiritual grounding. It demands three virtues: honesty, hard work, and humility.`,
    citations: ['Phaladeepika by Mantreswara (Ch. 17)', 'Bhrigu Samhita', 'Dr. B.V. Raman - Planets and the Next World'],
    takeaways: [
      'Sade Sati audits past karmas and builds unshakeable emotional resilience.',
      'Benefic Saturn for Taurus, Libra, Capricorn & Aquarius Lagnas brings high status during Sade Sati.',
      'Remedies emphasize selfless service (Seva), Hanuman Chalisa japa, and integrity.',
    ],
  },
  {
    id: 'raja-yogas',
    category: 'Yogas & Doshas',
    question: 'What makes a Raja Yoga fruitful versus dormant in a birth chart?',
    snippet: 'Evaluating Kendra-Trikona lordships, Avasthas, and Dasha timing.',
    defaultAnswer: `A **Raja Yoga** is classically formed by the mutual association (conjunction, mutual aspect, or sign exchange) between a **Kendra lord** (Houses 1, 4, 7, 10 — Vishnu Sthanas representing action & power) and a **Trikona lord** (Houses 1, 5, 9 — Lakshmi Sthanas representing grace & fortune).

However, a Raja Yoga can remain dormant or produce muted results under three key conditions:
1. **Dasha Non-Activation**: If the native does not run the Mahadasha or Antardasha of the participating planets during their active working years.
2. **Combustion or Debilitation**: If participating planets are combust (*Astha*) by the Sun, severely afflicted by Rahu/Ketu, or debilitated (*Neecha*) without Neecha Bhanga.
3. **Shadbala Deficit**: If the planets lack required positional and directional strength (*Digbala*).

When activated by Dasha and supported by Shadbala, Raja Yogas elevate the native to executive authority, widespread honor, and financial prosperity.`,
    citations: ['Brihat Parashara Hora Shastra (Ch. 41 - Raja Yoga Adhyaya)', 'Saravali by Kalyana Varma'],
    takeaways: [
      'Kendra (Vishnu) + Trikona (Lakshmi) lordships create supreme Raja Yogas.',
      'Dasha activation during prime working years is required for full physical manifestation.',
      'Neecha Bhanga (Cancellation of Debilitation) converts early struggles into legendary success.',
    ],
  },
  {
    id: 'manglik-dosha',
    category: 'Yogas & Doshas',
    question: 'What is Manglik Dosha and what are its classical cancellations (Bhanga)?',
    snippet: 'Authentic Parashari rules on Mars placement in houses 1, 2, 4, 7, 8, 12.',
    defaultAnswer: `**Kuja / Manglik Dosha** occurs when **Mangal (Mars)** occupies the 1st, 2nd, 4th, 7th, 8th, or 12th house from the Lagna, Moon, or Venus. Mars is a fiery planet of energy, initiative, and assertion; in partnership houses (7th, 8th, 4th), unchanneled Martian energy can trigger temperament clashes or impatience.

However, classical Vedic texts list extensive **Cancellations (Bhanga)** that invalidate Kuja Dosha in over 85% of charts:
1. Mars in own sign (Aries, Scorpio) or exalted sign (Capricorn).
2. Mars in the 2nd house in Gemini/Virgo, or 4th house in Aries/Scorpio, or 7th house in Cancer/Capricorn.
3. Conjunction or strong aspect from **Guru (Jupiter)**—Jupiter's divine gaze neutralizes Martian aggression completely.
4. Mars in Saturnian signs (Capricorn, Aquarius) or conjoint Saturn/Rahu.
5. Both partners having Kuja Dosha creates mutual energy balance (*Dosha Samyam*).`,
    citations: ['Brihat Parashara Hora Shastra', 'Muhurta Chintamani', 'Dr. B.V. Raman - Muhurta / Electional Astrology'],
    takeaways: [
      'Manglik Dosha is cancelled by Jupiterian aspects or Mars in own/exalted sign.',
      'Age 28+ naturally matures Martian energy for harmonious relationships.',
      'Matching charts through Ashtakoota & Bhava Maitri ensures long-term companionship.',
    ],
  },
  {
    id: 'd9-navamsha',
    category: 'Divisional Charts',
    question: 'Why is the Navamsha (D9) chart considered the soul chart and backbone of prediction?',
    snippet: 'How D9 reveals inner strength, spousal nature, and late-life dharma.',
    defaultAnswer: `In Vedic astrology, the **D1 (Rasi Chart)** represents the physical tree, while the **D9 (Navamsha Chart)** represents the inner fruit and root strength. Every 30° Rasi sign is divided into 9 equal parts of 3°20' (matching the 108 Nakshatra Padas).

The Navamsha serves three critical predictive purposes:
1. **Planetary Confirmation (*Vargottama & Bala*)**: A planet exalted in D1 but debilitated in D9 loses its true capacity to deliver. Conversely, a planet weak in D1 that gains strength in D9 (*Vargottama* or exalted) produces enduring success.
2. **Marriage & Spousal Temperament**: The 7th house of D9 and the Navamsha lord of the 7th house reveal the true character, spiritual alignment, and background of the spouse.
3. **Dharmic Destiny in Second Half of Life**: As a person matures past age 30-36, life experiences align increasingly with the D9 blueprint.`,
    citations: ['Brihat Parashara Hora Shastra (Dasha Varga Adhyaya)', 'Jaimini Sutramritam', 'K.N. Rao - Predicting through Navamsha'],
    takeaways: [
      'D1 shows physical circumstances; D9 reveals inner capacity and true strength.',
      'Vargottama planets (same sign in D1 & D9) grant high confidence and royal results.',
      'D9 confirms the permanent quality of marriage and spiritual dharma.',
    ],
  },
  {
    id: 'ayanamsha',
    category: 'Astronomy vs Astrology',
    question: 'What is Ayanamsha and why does Sidereal (Vedic) differ from Tropical (Western) astrology?',
    snippet: 'The precession of equinoxes (24° offset) and Chitra Paksha (Lahiri) precision.',
    defaultAnswer: `The fundamental difference between **Sidereal (Vedic / Nirayana)** and **Tropical (Western / Sayana)** astrology lies in the reference point used to fix 0° Aries:

- **Tropical System**: Fixes 0° Aries at the Vernal Equinox (the spring equinox point). Because the Earth’s rotational axis wobbles slowly (Precession of Equinoxes at ~50.29 arcseconds per year), the equinox point shifts backward against the fixed star background.
- **Sidereal System**: Fixes 0° Aries against the observable physical star constellation (specifically opposite the star Spica / Chitra at 180°).

The angular difference between these two systems is called **Ayanamsha**. Currently (in 2026), the Ayanamsha is approximately **24° 14'**. 

Vedic astrology uses the Sidereal zodiac because planetary positions align with the true physical constellations in the night sky. The most widely accepted Ayanamsha in Indian research is **Chitra Paksha Ayanamsha (Lahiri)**, standardized by the Indian Calendar Reform Committee.`,
    citations: ['Suriya Siddhanta', 'Indian Ephemeris & Nautical Almanac', 'Dr. B.V. Raman - Planetary Influences on Human Affairs'],
    takeaways: [
      'Ayanamsha (~24° 14\') compensates for Earth’s axial precession over ~25,772 years.',
      'Vedic astrology uses Sidereal positions matched to observable night sky constellations.',
      'Chitra Paksha (Lahiri) Ayanamsha is the standard for Sidereal planetary calculations.',
    ],
  },
  {
    id: 'vedic-remedies',
    category: 'Vedic Remedies',
    question: 'How do Vedic Remedies (Mantras, Gemstones, Daan, Seva) scientifically and spiritually work?',
    snippet: 'Harmonizing planetary ray frequencies, subconscious sound resonance, and karmic balance.',
    defaultAnswer: `In Maharishi Parashara's framework, planetary Grahas are not external punishers; they are cosmic mirrors reflecting our past *Samskaras* (subconscious impressions). Remedies (**Upayas**) work through three distinct modalities:

1. **Mantra Japa (Sound Resonance)**: Sanskrit mantras are precise acoustic formulas. Chanting planetary seed mantras (*Beeja Mantras*) at specific frequencies creates sympathetic resonance in the nervous system, calming brainwaves and harmonizing emotional turbulence.
2. **Daan & Seva (Karmic Balancing)**: Giving specific items (e.g. food, sesame oil, copper, green moong) or service on a planet's day neutralizes *Karmic Rina* (debts). Action creates an opposing positive karma that dissipates friction.
3. **Ratna / Gemstones (Light Frequency)**: Natural untreated gemstones act as optical filters that concentrate specific cosmic color frequencies (*Rays*) through skin contact into the energetic subtle body (*Pranamaya Kosha*). Gemstones should only be worn for functional benefic planets.`,
    citations: ['Brihat Samhita by Varahamihira', 'Phaladeepika (Upaya Adhyaya)', 'Dr. B.V. Raman - Astrology and Remedies'],
    takeaways: [
      'Mantras re-tune subconscious nervous system frequencies through sound resonance.',
      'Charity (Daan) directly neutralizes specific past karmic debts.',
      'Gemstones amplify functional benefic planet rays and should be prescribed with care.',
    ],
  },
];

export function CommonAstrologicalQueriesTab() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeQuery, setActiveQuery] = useState<PrebuiltQuery | null>(PREBUILT_QUERIES[0]);
  const [customQuestion, setCustomQuestion] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<ResearchQueryResult | null>(null);

  const categories = [
    'All',
    'Dasha & Transits',
    'Yogas & Doshas',
    'Divisional Charts',
    'Astronomy vs Astrology',
    'Vedic Remedies',
  ];

  const filteredQueries = PREBUILT_QUERIES.filter(
    (q) => selectedCategory === 'All' || q.category === selectedCategory
  );

  const handleSelectQuery = (query: PrebuiltQuery) => {
    setActiveQuery(query);
    setAiResponse(null);
    setAiError(null);
  };

  const handleAskCustomQuery = async (queryText?: string, categoryText?: string) => {
    const qToAsk = queryText || customQuestion;
    if (!qToAsk.trim()) return;

    setIsLoadingAi(true);
    setAiError(null);

    try {
      const res = await fetch('/api/astrology/common-queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: qToAsk,
          category: categoryText || selectedCategory || 'Vedic Concepts',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch AI research answer');
      }

      setAiResponse(data);
    } catch (err: any) {
      setAiError(err.message || 'Unable to connect to AI research engine right now.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* Header */}
      <div className="pb-3 border-b border-stone-200">
        <h2 className="text-[18px] font-vedic font-bold text-stone-950">
          Common Astrological Queries
        </h2>
        <p className="text-[13px] text-stone-600">
          Research-backed answers grounded in classical Jyotish texts (Parashara, Phaladeepika, B.V. Raman, K.N. Rao)
        </p>
      </div>

      {/* Ask Question Input */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="custom-astrology-question"
            type="text"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAskCustomQuery();
            }}
            placeholder="Ask any Vedic astrology question (e.g. How does Ashtakavarga work in transits?)"
            className="flex-1 px-3 py-2 rounded-lg border border-stone-300 text-[13px] focus:outline-none focus:border-[#D46B62]"
          />
          <button
            type="button"
            onClick={() => handleAskCustomQuery()}
            disabled={isLoadingAi || !customQuestion.trim()}
            className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-[13px] transition-colors cursor-pointer disabled:opacity-50 shrink-0 inline-flex items-center justify-center gap-1.5"
          >
            {isLoadingAi ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FFDCD5]" />
                <span>Researching...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#FFDCD5]" />
                <span>Ask AI Scholar</span>
              </>
            )}
          </button>
        </div>

        {/* Folder-style Category Tabs */}
        <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {aiError && <p className="text-[13px] text-rose-700">{aiError}</p>}

      {/* Two-Column Content: Query List + Answer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Clean Topic List */}
        <div className="lg:col-span-4 border border-stone-200 rounded-lg divide-y divide-stone-200">
          {filteredQueries.map((q) => {
            const isSelected = activeQuery?.id === q.id && !aiResponse;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuery(q)}
                className={`w-full text-left p-3 cursor-pointer transition-colors block ${
                  isSelected ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'
                }`}
              >
                <div className="text-[11px] font-semibold text-[#9E2A33]">{q.category}</div>
                <div className={`text-[13.5px] leading-snug mt-0.5 ${isSelected ? 'font-bold text-stone-950' : 'font-medium text-stone-800'}`}>
                  {q.question}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Clean Unboxed Reading View */}
        <div className="lg:col-span-8 space-y-4">
          {aiResponse ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2 border-b border-stone-200">
                <div>
                  <div className="text-[12px] font-semibold text-[#9E2A33]">
                    {aiResponse.category} · AI Research
                  </div>
                  <h3 className="font-vedic font-bold text-stone-950 text-[17px] mt-0.5">
                    {aiResponse.question}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAiResponse(null)}
                  className="text-[12px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer shrink-0"
                >
                  Clear AI Answer
                </button>
              </div>

              <div className="text-[14px] text-stone-800 leading-relaxed whitespace-pre-line">
                {aiResponse.answer}
              </div>

              {aiResponse.keyTakeaways && aiResponse.keyTakeaways.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-stone-100">
                  <strong className="text-[13.5px] text-stone-950 block">Key Takeaways</strong>
                  <ul className="list-disc pl-5 space-y-1 text-[13.5px] text-stone-700">
                    {aiResponse.keyTakeaways.map((t, tidx) => (
                      <li key={tidx}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              {aiResponse.researchCitations && aiResponse.researchCitations.length > 0 && (
                <p className="text-[12.5px] text-stone-600 pt-1">
                  <strong className="text-stone-900">Classical Sources:</strong>{' '}
                  {aiResponse.researchCitations.join(' · ')}
                </p>
              )}
            </div>
          ) : activeQuery ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2 border-b border-stone-200">
                <div>
                  <div className="text-[12px] font-semibold text-[#9E2A33]">
                    {activeQuery.category}
                  </div>
                  <h3 className="font-vedic font-bold text-stone-950 text-[17px] mt-0.5">
                    {activeQuery.question}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => handleAskCustomQuery(activeQuery.question, activeQuery.category)}
                  disabled={isLoadingAi}
                  className="inline-flex items-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white text-[12px] font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FFDCD5]" />
                  <span>Deep AI Research</span>
                </button>
              </div>

              <div className="text-[14px] text-stone-800 leading-relaxed whitespace-pre-line">
                {activeQuery.defaultAnswer}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-stone-100">
                <strong className="text-[13.5px] text-stone-950 block">Key Takeaways</strong>
                <ul className="list-disc pl-5 space-y-1 text-[13.5px] text-stone-700">
                  {activeQuery.takeaways.map((t, tidx) => (
                    <li key={tidx}>{t}</li>
                  ))}
                </ul>
              </div>

              <p className="text-[12.5px] text-stone-600 pt-1">
                <strong className="text-stone-900">Classical Sources:</strong>{' '}
                {activeQuery.citations.join(' · ')}
              </p>
            </div>
          ) : (
            <p className="text-stone-600 text-[13.5px] py-6">
              Select a topic from the list or ask a custom question above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
