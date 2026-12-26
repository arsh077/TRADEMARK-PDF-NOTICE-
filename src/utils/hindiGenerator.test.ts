import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autoFillAllHindiFields,
  translateAbandonmentNoteToHi,
  translateLegalTextToHi,
  translateOfficeToHi,
  translateSection9ReasonToHi,
  translateSimilarityToHi,
  translateSupportingDocToHi,
  translateTimeLimitToHi,
} from './hindiGenerator';
import {
  ROVONO_SECTION_27_PRESET,
  ROVONO_SECTION_29_PRESET,
  STICKERCON_SECTION_11,
  ZOARF_BILINGUAL_PRESET,
} from '../data/presets';

test('translates registry offices deterministically without AI', () => {
  assert.equal(translateOfficeToHi('MUMBAI'), 'मुंबई');
  assert.equal(translateOfficeToHi('new delhi'), 'नई दिल्ली');
  assert.equal(translateOfficeToHi('AHMEDABAD'), 'अहमदाबाद');
  assert.equal(translateOfficeToHi('CHENNAI'), 'चेन्नई');
  assert.equal(translateOfficeToHi('KOLKATA'), 'कोलकाता');
});

test('translates response time limits accurately', () => {
  assert.equal(translateTimeLimitToHi('24 hours'), '24 घंटे');
  assert.equal(translateTimeLimitToHi('ONE MONTH'), 'एक महीने');
  assert.equal(translateTimeLimitToHi('15 days'), '15 दिन');
  assert.equal(translateTimeLimitToHi('ONE MONTH from the date of receipt'), 'प्राप्ति की तारीख से एक महीने के भीतर');
  assert.equal(translateTimeLimitToHi('N/A'), 'लागू नहीं');
});

test('translates similarity, Section 9, and supporting docs while preserving placeholders and quotes', () => {
  assert.equal(
    translateSimilarityToHi('phonetic, visual or structural similarity'),
    'ध्वन्यात्मक, दृश्य या संरचनात्मक समानता',
  );
  assert.match(
    translateSupportingDocToHi('Evidence of independent adoption and use of the [BRAND_NAME] brand.'),
    /\[BRAND_NAME\]/,
  );
  assert.match(
    translateSection9ReasonToHi(
      'the mark consists exclusively of geographical name "DELHI" and descriptive words "FRESH FOODS" which may serve in trade.',
    ),
    /"DELHI"/,
  );
});

test('translates Section 132 abandonment warning note and preserves custom section numbers', () => {
  const full = translateAbandonmentNoteToHi(STICKERCON_SECTION_11.action.abandonmentNoteEn);
  assert.match(full, /धारा 132/);
  assert.match(full, /कंप्यूटर डेटाबेस/);

  const short = translateAbandonmentNoteToHi(ZOARF_BILINGUAL_PRESET.action.abandonmentNoteEn);
  assert.match(short, /धारा 132/);
  assert.match(short, /छोड़ा हुआ माना जाएगा/);
});

test('autoFillAllHindiFields populates all Hindi fields from English deterministically', () => {
  const cleared = {
    ...ZOARF_BILINGUAL_PRESET,
    metadata: { ...ZOARF_BILINGUAL_PRESET.metadata, registrarOfficeHi: '' },
    section11: { ...ZOARF_BILINGUAL_PRESET.section11, similarityConcernHi: '' },
    financial: {
      ...ZOARF_BILINGUAL_PRESET.financial,
      chargeInWordsHi: '',
      paymentInstructionHi: '',
    },
    action: {
      ...ZOARF_BILINGUAL_PRESET.action,
      responseTimeLimitHi: '',
      abandonmentNoteHi: '',
      supportingDocuments: ZOARF_BILINGUAL_PRESET.action.supportingDocuments.map((d) => ({
        ...d,
        hi: '',
      })),
    },
  };

  const filled = autoFillAllHindiFields(cleared);
  assert.equal(filled.metadata.registrarOfficeHi, 'मुंबई');
  assert.equal(filled.financial.chargeInWordsHi, 'बारह हजार रुपये मात्र');
  assert.equal(filled.action.responseTimeLimitHi, '24 घंटे');
  assert.ok(filled.section11.similarityConcernHi.length > 0);
  assert.ok(filled.financial.paymentInstructionHi.length > 0);
  assert.ok(filled.action.abandonmentNoteHi.includes('धारा 132'));
  assert.ok(filled.action.supportingDocuments.every((d) => d.hi.length > 0));
});

test('translates Section 29 and Section 27(2) legal notice subjects accurately without AI', () => {
  const s29Hi = translateLegalTextToHi(
    'FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK – APEX',
  );
  assert.equal(
    s29Hi,
    'समान या भ्रामक रूप से समान ट्रेडमार्क – APEX के अनधिकृत उपयोग के संबंध में औपचारिक कानूनी सूचना',
  );

  const s27Hi = translateLegalTextToHi(
    'FORMAL LEGAL NOTICE REGARDING PASSING OFF, MISREPRESENTATION AND UNAUTHORISED COMMERCIAL USE OF THE BRAND NAME “APEX”',
  );
  assert.equal(
    s27Hi,
    'ब्रांड नाम “APEX” के पासिंग ऑफ, गलत बयानी और अनधिकृत व्यावसायिक उपयोग के संबंध में औपचारिक कानूनी सूचना',
  );

  const clearedS29 = {
    ...ROVONO_SECTION_29_PRESET,
    legalNotice: { ...ROVONO_SECTION_29_PRESET.legalNotice!, subjectHi: '' },
  };
  assert.equal(
    autoFillAllHindiFields(clearedS29).legalNotice?.subjectHi,
    ROVONO_SECTION_29_PRESET.legalNotice?.subjectHi,
  );

  const clearedS27 = {
    ...ROVONO_SECTION_27_PRESET,
    legalNotice: { ...ROVONO_SECTION_27_PRESET.legalNotice!, subjectHi: '' },
  };
  assert.equal(
    autoFillAllHindiFields(clearedS27).legalNotice?.subjectHi,
    ROVONO_SECTION_27_PRESET.legalNotice?.subjectHi,
  );
});
