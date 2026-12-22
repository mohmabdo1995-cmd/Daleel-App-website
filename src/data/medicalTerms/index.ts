import { MEDICAL_TERMS_PART_1, type RawExpandedMedicalTerm } from './part1';
import { MEDICAL_TERMS_PART_2 } from './part2';
import { MEDICAL_TERMS_PART_3 } from './part3';
import { MEDICAL_TERMS_PART_4 } from './part4';
import { MEDICAL_TERMS_PART_5 } from './part5';
import { MEDICAL_TERMS_PART_6 } from './part6';
import { MEDICAL_TERMS_PART_7 } from './part7';
import { MEDICAL_TERMS_PART_8_TUPLES, type CompactMedicalTermTuple } from './part8';
import { MEDICAL_TERMS_PART_9_TUPLES } from './part9';
import { MEDICAL_TERMS_PART_10_TUPLES } from './part10';
import { MEDICAL_TERMS_PART_11_TUPLES } from './part11';
import { MEDICAL_TERMS_PART_12_TUPLES } from './part12';

export type { RawExpandedMedicalTerm };

const EXPANSION_VERIFIED_DATE = '2026-12-21';

function hydrateCompactTuple(row: CompactMedicalTermTuple): RawExpandedMedicalTerm {
  const [id, term_en, term_ar, synonyms, pronunciation, ipa, english_definition, arabic_definition, specialty, refCode] = row;

  const sources = refCode.startsWith('W:')
    ? [
        {
          name: `Wikipedia (EN) – ${term_en}`,
          url: `https://en.wikipedia.org/wiki/${refCode.slice(2)}`,
          accessedAt: EXPANSION_VERIFIED_DATE,
        },
        {
          name: `ويكيبيديا العربية – ${term_ar}`,
          url: `https://ar.wikipedia.org/wiki/${encodeURIComponent(term_ar.replace(/ /g, '_'))}`,
          accessedAt: EXPANSION_VERIFIED_DATE,
        },
      ]
    : [
        {
          name: `NLM MeSH – ${term_en}`,
          url: `https://id.nlm.nih.gov/mesh/${refCode}.html`,
          accessedAt: EXPANSION_VERIFIED_DATE,
        },
        {
          name: `ويكيبيديا العربية – ${term_ar}`,
          url: `https://ar.wikipedia.org/wiki/${encodeURIComponent(term_ar.replace(/ /g, '_'))}`,
          accessedAt: EXPANSION_VERIFIED_DATE,
        },
      ];

  return {
    id,
    term_en,
    term_ar,
    synonyms: synonyms.includes(term_ar) ? synonyms : [...synonyms, term_ar],
    pronunciation,
    ipa,
    english_definition,
    arabic_definition,
    specialty,
    sources,
  };
}

const COMPACT_EXPANDED_TERMS: RawExpandedMedicalTerm[] = [
  ...MEDICAL_TERMS_PART_8_TUPLES,
  ...MEDICAL_TERMS_PART_9_TUPLES,
  ...MEDICAL_TERMS_PART_10_TUPLES,
  ...MEDICAL_TERMS_PART_11_TUPLES,
  ...MEDICAL_TERMS_PART_12_TUPLES,
].map(hydrateCompactTuple);

export const EXPANDED_MEDICAL_TERMS: RawExpandedMedicalTerm[] = [
  ...MEDICAL_TERMS_PART_1,
  ...MEDICAL_TERMS_PART_2,
  ...MEDICAL_TERMS_PART_3,
  ...MEDICAL_TERMS_PART_4,
  ...MEDICAL_TERMS_PART_5,
  ...MEDICAL_TERMS_PART_6,
  ...MEDICAL_TERMS_PART_7,
  ...COMPACT_EXPANDED_TERMS,
];
