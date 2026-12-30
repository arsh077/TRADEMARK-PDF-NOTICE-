import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatINR,
  generateFormalThreeColHtml,
  generatePlainTextNotice,
  getDefaultLegalSubjectEn,
  getDefaultLegalSubjectHi,
  getNoticeTitle,
  interpolatePlaceholders,
  normalizeImportedJson,
  numberToIndianWordsEn,
  numberToIndianWordsHi,
  parseAmountFromString,
  parseNoticeDateParts,
  syncLegalSubjectWithBrand,
  syncNoticeDates,
  toMasterJson,
} from './noticeLogic';
import {
  ABZ_APPROVAL_PRESET,
  ROVONO_SECTION_27_PRESET,
  ROVONO_SECTION_29_PRESET,
  STICKERCON_SECTION_11,
} from '../data/presets';

test('converts Indian rupee amounts to English words accurately', () => {
  assert.equal(numberToIndianWordsEn(0), 'Rupees Zero Only');
  assert.equal(numberToIndianWordsEn(9000), 'Rupees Nine Thousand Only');
  assert.equal(numberToIndianWordsEn(12000), 'Rupees Twelve Thousand Only');
  assert.equal(numberToIndianWordsEn(125500), 'Rupees One Lakh Twenty Five Thousand Five Hundred Only');
  assert.equal(numberToIndianWordsEn(20000000), 'Rupees Two Crore Only');
});

test('converts Indian rupee amounts to Hindi words accurately', () => {
  assert.equal(numberToIndianWordsHi(12000), 'बारह हजार रुपये मात्र');
  assert.equal(numberToIndianWordsHi(9000), 'नौ हजार रुपये मात्र');
  assert.equal(numberToIndianWordsHi(150000), 'एक लाख पचास हजार रुपये मात्र');
});

test('formats and parses INR strings', () => {
  assert.equal(formatINR(12000), '₹12,000/-');
  assert.equal(formatINR(125000), '₹1,25,000/-');
  assert.equal(parseAmountFromString('₹12,000/-'), 12000);
  assert.equal(parseAmountFromString('9500'), 9500);
});

test('interpolates brand and application placeholders', () => {
  const result = interpolatePlaceholders(
    'Evidence of independent adoption of the [BRAND_NAME] brand (App [APPLICATION_NUMBER]).',
    STICKERCON_SECTION_11,
  );
  assert.equal(result, 'Evidence of independent adoption of the STICKERCON brand (App 8193063).');
});

test('imports trademark_notice JSON schema correctly', () => {
  const raw = JSON.stringify({
    trademark_notice: {
      metadata: {
        notice_type: 'EXAMINER_APPROVAL',
        date_of_issuance: '22-12-2026',
        registrar_office: 'DELHI',
      },
      application_details: {
        brand_name: 'NOVA LABS',
        application_number: '9988776',
      },
      section_11_specifics: {
        professional_service_charge: '₹9,500/-',
      },
    },
  });

  const parsed = normalizeImportedJson(raw, STICKERCON_SECTION_11);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.noticeType, 'EXAMINER_APPROVAL');
    assert.equal(parsed.data.applicant.brandName, 'NOVA LABS');
    assert.equal(parsed.data.applicant.applicationNumber, '9988776');
    assert.equal(parsed.data.financial.amountNumeric, 9500);
    assert.equal(parsed.data.financial.amountFormatted, '₹9,500/-');
  }
});

test('imports bilingual notice_metadata JSON schema correctly', () => {
  const raw = JSON.stringify({
    notice_metadata: {
      notice_type: 'SECTION_11_OBJECTION',
      date_of_issuance: '26-12-2026',
      registry_office: 'मुंबई / MUMBAI',
    },
    applicant_details: {
      brand_name: 'ZOARF',
      application_number: '8168043',
      class: '41',
      used_since: 'प्रस्तावित है / PROPOSED TO BE USED',
    },
    objection_details: {
      earlier_cited_trademark: 'ZARF',
      earlier_application_number: '3226928',
    },
    financial_details: {
      professional_service_charge: '₹15,000/-',
      charge_in_words: 'Rupees Fifteen Thousand Only',
    },
  });

  const parsed = normalizeImportedJson(raw, STICKERCON_SECTION_11);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.noticeType, 'SECTION_11_REVIEW');
    assert.equal(parsed.data.languageMode, 'bilingual');
    assert.equal(parsed.data.metadata.registrarOffice, 'MUMBAI');
    assert.equal(parsed.data.metadata.registrarOfficeHi, 'मुंबई');
    assert.equal(parsed.data.section11.earlierCitedTrademark, 'ZARF');
    assert.equal(parsed.data.financial.amountNumeric, 15000);
  }
});

test('rejects invalid JSON syntax gracefully', () => {
  const res = normalizeImportedJson('{ broken json');
  assert.equal(res.ok, false);
});

test('round-trips toMasterJson and generates clean notice text', () => {
  const exported = toMasterJson(ABZ_APPROVAL_PRESET);
  const reimported = normalizeImportedJson(JSON.stringify(exported), STICKERCON_SECTION_11);
  assert.equal(reimported.ok, true);
  if (reimported.ok) {
    assert.equal(reimported.data.noticeType, 'EXAMINER_APPROVAL');
    assert.equal(reimported.data.applicant.brandName, 'ABZ (INDIA)');
  }

  const text = generatePlainTextNotice(STICKERCON_SECTION_11);
  assert.match(text, /STICKERCON/);
  assert.match(text, /STICKEROO/);
  assert.match(text, /8193063/);
  assert.equal(getNoticeTitle('EXAMINER_APPROVAL').en, 'EXAMINER APPROVAL NOTICE');
});

test('imports formal 3-column document_header JSON schema cleanly', () => {
  const raw = JSON.stringify({
    document_header: {
      ip_india_logo: { logo_url: 'ip_india_logo.png' },
      government_header: { emblem_url: 'ashoka_emblem.png' },
    },
    notice_metadata: {
      notice_type: 'SECTION_11_OBJECTION',
      date_of_issuance: '26-12-2026',
      registry_office: 'MUMBAI',
      registry_office_hi: 'मुंबई',
      reference_no: 'TAT/2026/00123',
    },
    applicant_details: {
      brand_name: 'ZOARF',
      application_number: '8168043',
      class: '41',
      used_since: 'PROPOSED TO BE USED',
      used_since_hi: 'प्रस्तावित है',
    },
    financial_details: {
      professional_service_charge: '₹12,000/-',
      charge_in_words_en: 'Rupees Twelve Thousand Only',
      charge_in_words_hi: 'बारह हजार रुपये मात्र',
      payment_instruction_en: 'Needs to be submitted through assigned attorney code.',
      payment_instruction_hi: 'निर्दिष्ट अटॉर्नी कोड के माध्यम से जमा किया जाना है।',
    },
    action_required: {
      time_limit_en: '24 hours',
      time_limit_hi: '24 घंटे',
      documents_required_en: ['Doc A'],
      documents_required_hi: ['दस्तावेज़ A'],
    },
    footer_details: {
      examiner_name: 'SUNIL S VARNEKAR',
      examiner_designation_en: 'EXAMINER OF TRADE MARKS, GI & COPYRIGHT',
      examiner_designation_hi: 'व्यापार चिन्ह, भौगोलिक संकेतक और कॉपीराइट परीक्षक',
    },
  });

  const parsed = normalizeImportedJson(raw, STICKERCON_SECTION_11);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.data.templateStyle, 'registry_objection');
    assert.equal(parsed.data.headerLayout, 'compact_banner');
    assert.equal(parsed.data.showHeaderLogo, true);
    assert.equal(parsed.data.metadata.registrarOfficeHi, 'मुंबई');
    assert.equal(parsed.data.applicant.usedSinceHi, 'प्रस्तावित है');
    assert.equal(parsed.data.financial.chargeInWordsEn, 'Rupees Twelve Thousand Only');
    assert.equal(parsed.data.action.responseTimeLimitEn, '24 hours');
    assert.equal(parsed.data.examReport.examinerName, 'SUNIL S VARNEKAR');
    // Relative filenames fall back safely to bundled default assets
    assert.equal(parsed.data.ipIndiaLogoUrl, '/assets/ip_india_logo.png');
    assert.equal(parsed.data.govtEmblemUrl, '/assets/ashoka_emblem.png');
  }
});

test('supports Section 29 Infringement and Section 27(2) Passing Off legal notices', () => {
  const s29Text = generatePlainTextNotice(ROVONO_SECTION_29_PRESET);
  assert.match(s29Text, /SECTION 29/);
  assert.match(s29Text, /ROVONO/);
  assert.match(s29Text, /₹43,000\/-/);
  assert.match(s29Text, /समान या भ्रामक रूप से समान ट्रेडमार्क – ROVONO/);

  const s27Text = generatePlainTextNotice(ROVONO_SECTION_27_PRESET);
  assert.match(s27Text, /SECTION 27\(2\)/);
  assert.match(s27Text, /ROVONO/);
  assert.match(s27Text, /₹35,000\/-/);
  assert.match(s27Text, /ब्रांड नाम “ROVONO” के पासिंग ऑफ/);

  const roundTrip29 = normalizeImportedJson(
    JSON.stringify(toMasterJson(ROVONO_SECTION_29_PRESET)),
    STICKERCON_SECTION_11,
  );
  assert.equal(roundTrip29.ok, true);
  if (roundTrip29.ok) {
    assert.equal(roundTrip29.data.noticeType, 'SECTION_29_INFRINGEMENT');
    assert.equal(roundTrip29.data.applicant.brandName, 'ROVONO');
    assert.equal(roundTrip29.data.financial.amountNumeric, 43000);
    assert.equal(roundTrip29.data.legalNotice?.complianceDays, '7 (Seven) days');
    assert.match(roundTrip29.data.legalNotice?.subjectHi || '', /ROVONO/);
  }

  const roundTrip27 = normalizeImportedJson(
    JSON.stringify(toMasterJson(ROVONO_SECTION_27_PRESET)),
    STICKERCON_SECTION_11,
  );
  assert.equal(roundTrip27.ok, true);
  if (roundTrip27.ok) {
    assert.equal(roundTrip27.data.noticeType, 'SECTION_27_PASSING_OFF');
    assert.equal(roundTrip27.data.financial.amountNumeric, 35000);
    assert.match(roundTrip27.data.legalNotice?.subjectHi || '', /ब्रांड नाम “ROVONO”/);
  }

  // Verify clearing brand to empty and retyping keeps EN & HI subjects synced
  const clearedEn = syncLegalSubjectWithBrand(
    getDefaultLegalSubjectEn('SECTION_29_INFRINGEMENT', 'ROVONO'),
    'ROVONO',
    '',
  );
  const retypedEn = syncLegalSubjectWithBrand(clearedEn, '', 'APEX');
  assert.match(retypedEn, /TRADEMARK – APEX$/);

  const clearedHi = syncLegalSubjectWithBrand(
    getDefaultLegalSubjectHi('SECTION_27_PASSING_OFF', 'ROVONO'),
    'ROVONO',
    '',
  );
  const retypedHi = syncLegalSubjectWithBrand(clearedHi, '', 'APEX');
  assert.match(retypedHi, /ब्रांड नाम “APEX”/);
});

test('showAmount: false hides fees, charges, and claims while preserving saved values and JSON round-trip', () => {
  const s11Hidden = {
    ...STICKERCON_SECTION_11,
    financial: {
      ...STICKERCON_SECTION_11.financial,
      showAmount: false,
    },
  };
  const s11Text = generatePlainTextNotice(s11Hidden);
  assert.doesNotMatch(s11Text, /₹12,000\/-/);
  assert.doesNotMatch(s11Text, /Section 11 Charges/);
  assert.match(s11Text, /STICKERCON/);

  const s11Html = generateFormalThreeColHtml(s11Hidden);
  assert.doesNotMatch(s11Html, /class="charges-box"/);
  assert.doesNotMatch(s11Html, /₹12,000\/-/);

  const s29Hidden = {
    ...ROVONO_SECTION_29_PRESET,
    financial: {
      ...ROVONO_SECTION_29_PRESET.financial,
      showAmount: false,
    },
  };
  const s29Text = generatePlainTextNotice(s29Hidden);
  assert.doesNotMatch(s29Text, /Claim Amount:/);
  assert.doesNotMatch(s29Text, /Monetary Claim/);
  assert.doesNotMatch(s29Text, /₹43,000\/-/);
  assert.match(s29Text, /ROVONO/);

  const s27Hidden = {
    ...ROVONO_SECTION_27_PRESET,
    financial: {
      ...ROVONO_SECTION_27_PRESET.financial,
      showAmount: false,
    },
  };
  const s27Text = generatePlainTextNotice(s27Hidden);
  assert.doesNotMatch(s27Text, /Claim Amount:/);
  assert.doesNotMatch(s27Text, /Monetary Claim/);
  assert.doesNotMatch(s27Text, /₹35,000\/-/);

  const roundTrip = normalizeImportedJson(JSON.stringify(toMasterJson(s11Hidden)), STICKERCON_SECTION_11);
  assert.equal(roundTrip.ok, true);
  if (roundTrip.ok) {
    assert.equal(roundTrip.data.financial.showAmount, false);
    assert.equal(roundTrip.data.financial.amountNumeric, 12000);
  }
});

test('syncs Date of Issuance, Application Date, and Top Timestamp together from any field', () => {
  // Parse formats including timestamp and ISO YYYY-MM-DD
  assert.deepEqual(parseNoticeDateParts('05-01-2027'), { day: '05', month: '01', year: '2027' });
  assert.deepEqual(parseNoticeDateParts('5/1/2027, 18:45'), { day: '05', month: '01', year: '2027' });
  assert.deepEqual(parseNoticeDateParts('2027-02-14'), { day: '14', month: '02', year: '2027' });
  assert.equal(parseNoticeDateParts('29-1'), null);
  assert.equal(parseNoticeDateParts('32-13-2027'), null);

  // Edit Date of Issuance -> updates Application Date and Top Timestamp date while preserving time
  const fromIssuance = syncNoticeDates(STICKERCON_SECTION_11, '05-01-2027', 'dateOfIssuance');
  assert.equal(fromIssuance.metadata.dateOfIssuance, '05-01-2027');
  assert.equal(fromIssuance.applicant.applicationDate, '05-01-2027');
  assert.equal(fromIssuance.metadata.runningHeaderTimestamp, '05/01/2027, 15:04');

  // Edit Application Date -> updates Date of Issuance and Top Timestamp date
  const fromAppDate = syncNoticeDates(fromIssuance, '12/03/2027', 'applicationDate');
  assert.equal(fromAppDate.applicant.applicationDate, '12/03/2027');
  assert.equal(fromAppDate.metadata.dateOfIssuance, '12-03-2027');
  assert.equal(fromAppDate.metadata.runningHeaderTimestamp, '12/03/2027, 15:04');

  // Edit Top Timestamp (with new time) -> preserves new time and updates both notice dates
  const fromTimestamp = syncNoticeDates(
    fromAppDate,
    '19/08/2027, 09:30',
    'runningHeaderTimestamp',
  );
  assert.equal(fromTimestamp.metadata.runningHeaderTimestamp, '19/08/2027, 09:30');
  assert.equal(fromTimestamp.metadata.dateOfIssuance, '19-08-2027');
  assert.equal(fromTimestamp.applicant.applicationDate, '19-08-2027');

  // Partial typing keeps edited value without corrupting the other synced fields
  const partial = syncNoticeDates(fromTimestamp, '20-0', 'dateOfIssuance');
  assert.equal(partial.metadata.dateOfIssuance, '20-0');
  assert.equal(partial.applicant.applicationDate, '19-08-2027');
  assert.equal(partial.metadata.runningHeaderTimestamp, '19/08/2027, 09:30');

  // JSON import with only date_of_issuance syncs runningHeaderTimestamp and applicationDate
  const imported = normalizeImportedJson(
    JSON.stringify({
      trademark_notice: {
        metadata: {
          date_of_issuance: '01-04-2027',
        },
        application_details: {
          brand_name: 'SYNC TEST',
        },
      },
    }),
    STICKERCON_SECTION_11,
  );
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.data.metadata.dateOfIssuance, '01-04-2027');
    assert.equal(imported.data.applicant.applicationDate, '01-04-2027');
    assert.equal(imported.data.metadata.runningHeaderTimestamp, '01/04/2027, 15:04');
  }
});



