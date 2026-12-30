import { REGISTRY_OFFICES, STICKERCON_SECTION_11 } from '../data/presets';
import type { NoticeData, NoticeType } from '../types/notice';

const EN_ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const EN_TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

const HI_NUMBERS_0_99: string[] = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पांच', 'छह', 'सात', 'आठ', 'नौ',
  'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
  'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
  'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
  'साठ', 'इकसठ', 'बासठ', 'तिरेसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
  'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सतासी', 'अट्ठासी', 'नवासी',
  'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे',
];

function twoDigitEn(n: number): string {
  if (n === 0) return '';
  if (n < 20) return EN_ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o === 0 ? EN_TENS[t] : `${EN_TENS[t]} ${EN_ONES[o]}`;
}

export function numberToIndianWordsEn(value: number): string {
  const num = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  if (num === 0) return 'Rupees Zero Only';

  const parts: string[] = [];
  let remaining = num;

  const crore = Math.floor(remaining / 10000000);
  if (crore > 0) {
    parts.push(`${numberToPlainWordsEn(crore)} Crore`);
    remaining %= 10000000;
  }

  const lakh = Math.floor(remaining / 100000);
  if (lakh > 0) {
    parts.push(`${twoDigitEn(lakh)} Lakh`);
    remaining %= 100000;
  }

  const thousand = Math.floor(remaining / 1000);
  if (thousand > 0) {
    parts.push(`${twoDigitEn(thousand)} Thousand`);
    remaining %= 1000;
  }

  const hundred = Math.floor(remaining / 100);
  if (hundred > 0) {
    parts.push(`${EN_ONES[hundred]} Hundred`);
    remaining %= 100;
  }

  if (remaining > 0) {
    parts.push(twoDigitEn(remaining));
  }

  return `Rupees ${parts.join(' ')} Only`;
}

function numberToPlainWordsEn(num: number): string {
  const withAffix = numberToIndianWordsEn(num);
  return withAffix.replace(/^Rupees\s+/, '').replace(/\s+Only$/, '');
}

export function numberToIndianWordsHi(value: number): string {
  const num = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  if (num === 0) return 'शून्य रुपये मात्र';

  const parts: string[] = [];
  let remaining = num;

  const crore = Math.floor(remaining / 10000000);
  if (crore > 0) {
    parts.push(`${crore < 100 ? HI_NUMBERS_0_99[crore] : String(crore)} करोड़`);
    remaining %= 10000000;
  }

  const lakh = Math.floor(remaining / 100000);
  if (lakh > 0) {
    parts.push(`${HI_NUMBERS_0_99[lakh]} लाख`);
    remaining %= 100000;
  }

  const thousand = Math.floor(remaining / 1000);
  if (thousand > 0) {
    parts.push(`${HI_NUMBERS_0_99[thousand]} हजार`);
    remaining %= 1000;
  }

  const hundred = Math.floor(remaining / 100);
  if (hundred > 0) {
    parts.push(`${HI_NUMBERS_0_99[hundred]} सौ`);
    remaining %= 100;
  }

  if (remaining > 0) {
    parts.push(HI_NUMBERS_0_99[remaining]);
  }

  return `${parts.join(' ')} रुपये मात्र`;
}

export function formatINR(value: number): string {
  const num = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  const formatted = new Intl.NumberFormat('en-IN').format(num);
  return `₹${formatted}/-`;
}

export function parseAmountFromString(raw: string): number {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function interpolatePlaceholders(template: string, data: NoticeData): string {
  return String(template || '')
    .replace(/\[BRAND_NAME\]/g, data.applicant.brandName || 'BRAND')
    .replace(/\[APPLICATION_NUMBER\]/g, data.applicant.applicationNumber || '')
    .replace(/\[EARLIER_MARK\]/g, data.section11.earlierCitedTrademark || '')
    .replace(/\[EARLIER_APP_NO\]/g, data.section11.earlierApplicationNumber || '');
}

export function lookupOfficeHi(officeEn: string): string {
  const normalized = officeEn.trim().toUpperCase();
  const match = REGISTRY_OFFICES.find((o) => o.en === normalized);
  return match ? match.hi : officeEn;
}

export function getNoticeTitle(noticeType: NoticeType): { en: string; hi: string } {
  switch (noticeType) {
    case 'EXAMINER_APPROVAL':
      return {
        en: 'EXAMINER APPROVAL NOTICE',
        hi: 'परीक्षक अनुमोदन सूचना',
      };
    case 'SECTION_9_REVIEW':
      return {
        en: 'TRADEMARK EXAMINER REVIEW & SECTION 9 NOTICE',
        hi: 'ट्रेडमार्क परीक्षक समीक्षा और धारा 9 सूचना',
      };
    case 'EXAMINATION_REPORT':
      return {
        en: 'EXAMINATION REPORT',
        hi: 'परीक्षण रिपोर्ट',
      };
    case 'SECTION_29_INFRINGEMENT':
      return {
        en: 'LEGAL NOTICE',
        hi: 'TRADEMARK INFRINGEMENT NOTICE UNDER SECTION 29 – TRADE MARKS ACT, 1999',
      };
    case 'SECTION_27_PASSING_OFF':
      return {
        en: 'LEGAL NOTICE',
        hi: 'PASSING OFF NOTICE UNDER SECTION 27(2) – TRADE MARKS ACT, 1999',
      };
    case 'SECTION_11_REVIEW':
    default:
      return {
        en: 'TRADEMARK EXAMINER REVIEW & SECTION 11 NOTICE',
        hi: 'ट्रेडमार्क परीक्षक समीक्षा और धारा 11 सूचना',
      };
  }
}

export function getRelevantProvision(data: NoticeData): { en: string; hi: string } {
  switch (data.noticeType) {
    case 'EXAMINER_APPROVAL':
      return {
        en: 'Examiner Approval – Trade Marks Act, 1999',
        hi: 'परीक्षक अनुमोदन – व्यापार चिह्न अधिनियम, 1999',
      };
    case 'SECTION_9_REVIEW':
      return {
        en: `${data.section9.subSection || 'Section 9'} – Trade Marks Act, 1999`,
        hi: `${data.section9.subSection || 'धारा 9'} – व्यापार चिह्न अधिनियम, 1999`,
      };
    case 'EXAMINATION_REPORT':
      return {
        en:
          data.examReport.includeSection9Substantive && data.examReport.includeSection11Substantive
            ? 'Section 9(1)(b) & Section 11(1) – Trade Marks Act, 1999'
            : data.examReport.includeSection9Substantive
              ? 'Section 9(1)(b) – Trade Marks Act, 1999'
              : 'Section 11(1) – Trade Marks Act, 1999',
        hi: 'व्यापार चिह्न अधिनियम, 1999 एवं व्यापार चिह्न नियम, 2017',
      };
    case 'SECTION_29_INFRINGEMENT':
      return {
        en: 'Section 29 – Trade Marks Act, 1999',
        hi: 'धारा 29 – व्यापार चिह्न अधिनियम, 1999',
      };
    case 'SECTION_27_PASSING_OFF':
      return {
        en: 'Section 27(2) – Trade Marks Act, 1999',
        hi: 'धारा 27(2) – व्यापार चिह्न अधिनियम, 1999',
      };
    case 'SECTION_11_REVIEW':
    default:
      return {
        en: 'Section 11 – Trade Marks Act, 1999',
        hi: 'धारा 11 – व्यापार चिह्न अधिनियम, 1999',
      };
  }
}

export function getDefaultLegalSubjectEn(noticeType: NoticeType, brandName: string): string {
  const brand = brandName;
  if (noticeType === 'SECTION_27_PASSING_OFF') {
    return `FORMAL LEGAL NOTICE REGARDING PASSING OFF, MISREPRESENTATION AND UNAUTHORISED COMMERCIAL USE OF THE BRAND NAME “${brand}”`;
  }
  return `FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK – ${brand}`;
}

export function getDefaultLegalSubjectHi(noticeType: NoticeType, brandName: string): string {
  const brand = brandName;
  if (noticeType === 'SECTION_27_PASSING_OFF') {
    return `ब्रांड नाम “${brand}” के पासिंग ऑफ, गलत बयानी और अनधिकृत व्यावसायिक उपयोग के संबंध में औपचारिक कानूनी सूचना`;
  }
  return `समान या भ्रामक रूप से समान ट्रेडमार्क – ${brand} के अनधिकृत उपयोग के संबंध में औपचारिक कानूनी सूचना`;
}

export function isDefaultLegalSubject(subject: string): boolean {
  const trimmed = String(subject || '').trim();
  if (!trimmed) return true;
  return (
    /^FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK\s*[–—-]/i.test(
      trimmed,
    ) ||
    /^FORMAL LEGAL NOTICE REGARDING PASSING OFF, MISREPRESENTATION AND UNAUTHORISED COMMERCIAL USE OF THE BRAND NAME\s+[“"]/i.test(
      trimmed,
    ) ||
    /^समान या भ्रामक रूप से समान ट्रेडमार्क\s*[–—-].*औपचारिक कानूनी सूचना$/i.test(trimmed) ||
    /^ब्रांड नाम\s+[“"].*[”"]\s*के पासिंग ऑफ, गलत बयानी और अनधिकृत व्यावसायिक उपयोग के संबंध में औपचारिक कानूनी सूचना$/i.test(
      trimmed,
    )
  );
}

export function syncLegalSubjectWithBrand(
  subject: string,
  oldBrand: string,
  nextBrand: string,
  fallback = '',
): string {
  const raw = String(subject || '').trim();
  if (!raw) return fallback;

  // Match canonical legal notice subject patterns first so clearing brand char-by-char never desyncs
  if (
    /^FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK\s*[–—-]/i.test(
      raw,
    )
  ) {
    return `FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK – ${nextBrand}`;
  }
  if (
    /^FORMAL LEGAL NOTICE REGARDING PASSING OFF, MISREPRESENTATION AND UNAUTHORISED COMMERCIAL USE OF THE BRAND NAME\s+[“"][^“”"]*[”"]/i.test(
      raw,
    )
  ) {
    return `FORMAL LEGAL NOTICE REGARDING PASSING OFF, MISREPRESENTATION AND UNAUTHORISED COMMERCIAL USE OF THE BRAND NAME “${nextBrand}”`;
  }
  if (
    /^समान या भ्रामक रूप से समान ट्रेडमार्क\s*[–—-].*?के अनधिकृत उपयोग के संबंध में औपचारिक कानूनी सूचना$/i.test(
      raw,
    )
  ) {
    return `समान या भ्रामक रूप से समान ट्रेडमार्क – ${nextBrand} के अनधिकृत उपयोग के संबंध में औपचारिक कानूनी सूचना`;
  }
  if (
    /^ब्रांड नाम\s+[“"][^“”"]*[”"]\s*के पासिंग ऑफ, गलत बयानी और अनधिकृत व्यावसायिक उपयोग के संबंध में औपचारिक कानूनी सूचना$/i.test(
      raw,
    )
  ) {
    return `ब्रांड नाम “${nextBrand}” के पासिंग ऑफ, गलत बयानी और अनधिकृत व्यावसायिक उपयोग के संबंध में औपचारिक कानूनी सूचना`;
  }

  if (oldBrand && oldBrand.length >= 2) {
    const escaped = oldBrand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return subject.replace(new RegExp(escaped, 'gi'), nextBrand);
  }
  return subject;
}

export interface NoticeDateParts {
  day: string;
  month: string;
  year: string;
}

export function parseNoticeDateParts(raw: string): NoticeDateParts | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  // Match date prefix before optional comma/time (e.g., "26/12/2026, 15:04")
  const datePart = trimmed.split(/[\s,]+/)[0] || '';

  // DD-MM-YYYY, DD/MM/YYYY, or DD.MM.YYYY
  const dmyMatch = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(datePart);
  if (dmyMatch) {
    const dayNum = Number.parseInt(dmyMatch[1], 10);
    const monthNum = Number.parseInt(dmyMatch[2], 10);
    if (monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) return null;
    return {
      day: String(dayNum).padStart(2, '0'),
      month: String(monthNum).padStart(2, '0'),
      year: dmyMatch[3],
    };
  }

  // YYYY-MM-DD or YYYY/MM/DD
  const ymdMatch = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(datePart);
  if (ymdMatch) {
    const monthNum = Number.parseInt(ymdMatch[2], 10);
    const dayNum = Number.parseInt(ymdMatch[3], 10);
    if (monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) return null;
    return {
      day: String(dayNum).padStart(2, '0'),
      month: String(monthNum).padStart(2, '0'),
      year: ymdMatch[1],
    };
  }

  return null;
}

export function formatDateDdMmYyyy(parts: NoticeDateParts, sep: '-' | '/' = '-'): string {
  return `${parts.day}${sep}${parts.month}${sep}${parts.year}`;
}

export function replaceTimestampDatePart(
  currentTimestamp: string,
  parts: NoticeDateParts,
): string {
  const nextDate = formatDateDdMmYyyy(parts, '/');
  const trimmed = (currentTimestamp || '').trim();
  const suffixMatch = /^(?:[^,\s]+)([\s,]+.*)$/.exec(trimmed);
  if (suffixMatch) {
    return `${nextDate}${suffixMatch[1]}`;
  }
  return nextDate;
}

export function syncNoticeDates(
  data: NoticeData,
  rawInput: string,
  source: 'dateOfIssuance' | 'applicationDate' | 'runningHeaderTimestamp',
): NoticeData {
  const parts = parseNoticeDateParts(rawInput);

  if (!parts) {
    if (source === 'dateOfIssuance') {
      return {
        ...data,
        metadata: { ...data.metadata, dateOfIssuance: rawInput },
      };
    }
    if (source === 'applicationDate') {
      return {
        ...data,
        applicant: { ...data.applicant, applicationDate: rawInput },
      };
    }
    return {
      ...data,
      metadata: { ...data.metadata, runningHeaderTimestamp: rawInput },
    };
  }

  const dashedDate = formatDateDdMmYyyy(parts, '-');
  const nextTimestamp =
    source === 'runningHeaderTimestamp'
      ? rawInput
      : replaceTimestampDatePart(data.metadata.runningHeaderTimestamp, parts);

  return {
    ...data,
    metadata: {
      ...data.metadata,
      dateOfIssuance: source === 'dateOfIssuance' ? rawInput : dashedDate,
      runningHeaderTimestamp: nextTimestamp,
    },
    applicant: {
      ...data.applicant,
      applicationDate: source === 'applicationDate' ? rawInput : dashedDate,
    },
  };
}

export function toMasterJson(data: NoticeData): Record<string, unknown> {
  return {
    trademark_notice: {
      metadata: {
        notice_type: data.noticeType,
        language_mode: data.languageMode,
        date_of_issuance: data.metadata.dateOfIssuance,
        registrar_office: data.metadata.registrarOffice,
        registrar_office_hi: data.metadata.registrarOfficeHi,
        reference_number: data.metadata.referenceNumber,
      },
      application_details: {
        brand_name: data.applicant.brandName,
        application_number: data.applicant.applicationNumber,
        class: data.applicant.trademarkClass,
        application_date: data.applicant.applicationDate,
        used_since: data.applicant.usedSince,
        applicant_name: data.applicant.applicantName,
        applicant_address: data.applicant.applicantAddress,
        goods_description: data.applicant.goodsDescription,
        relevant_provision: getRelevantProvision(data).en,
      },
      section_11_specifics: {
        earlier_cited_trademark: data.section11.earlierCitedTrademark,
        earlier_application_number: data.section11.earlierApplicationNumber,
        similarity_concern: data.section11.similarityConcern,
        similarity_concern_hi: data.section11.similarityConcernHi,
        show_amount: data.financial.showAmount !== false,
        fee_label_type: data.financial.feeLabelType,
        professional_service_charge: data.financial.amountFormatted,
        charge_in_words: data.financial.chargeInWordsEn,
        charge_in_words_hi: data.financial.chargeInWordsHi,
        payment_instruction: data.financial.paymentInstructionEn,
        response_time_limit: data.action.responseTimeLimitEn,
        response_time_limit_hi: data.action.responseTimeLimitHi,
        show_abandonment_note: data.action.showAbandonmentNote !== false,
        abandonment_note: data.action.abandonmentNoteEn,
        abandonment_note_hi: data.action.abandonmentNoteHi,
      },
      section_9_specifics: {
        sub_section: data.section9.subSection,
        lack_of_distinctiveness_reason: data.section9.lackOfDistinctivenessReason,
        lack_of_distinctiveness_reason_hi: data.section9.lackOfDistinctivenessReasonHi,
      },
      approval_specifics: {
        next_stage: data.approval.nextStageEn,
        next_stage_hi: data.approval.nextStageHi,
      },
      legal_notice_specifics: data.legalNotice
        ? {
            opposite_party_name: data.legalNotice.oppositePartyName,
            opposite_party_address: data.legalNotice.oppositePartyAddress,
            registration_number: data.legalNotice.registrationNumber,
            proprietor_name: data.legalNotice.proprietorName,
            subject: data.legalNotice.subject,
            subject_hi: data.legalNotice.subjectHi || '',
            advocate_name: data.legalNotice.advocateName,
            office_name: data.legalNotice.officeName,
            advocate_contact: data.legalNotice.advocateContact,
            compliance_days: data.legalNotice.complianceDays,
          }
        : undefined,
      supporting_documents_required: data.action.supportingDocuments.map((d) => d.en),
      supporting_documents_required_hi: data.action.supportingDocuments.map((d) => d.hi),
    },
  };
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

function resolveNoticeType(raw: string, fallback: NoticeType): NoticeType {
  const upper = raw.toUpperCase();
  if (upper.includes('29') || upper.includes('INFRINGEMENT')) return 'SECTION_29_INFRINGEMENT';
  if (upper.includes('27') || upper.includes('PASSING')) return 'SECTION_27_PASSING_OFF';
  if (upper.includes('APPROVAL')) return 'EXAMINER_APPROVAL';
  if (upper.includes('REPORT') || upper.includes('EXAMINATION_REPORT')) return 'EXAMINATION_REPORT';
  if (upper.includes('9') || upper.includes('SECTION_9')) return 'SECTION_9_REVIEW';
  if (upper.includes('11') || upper.includes('SECTION_11')) return 'SECTION_11_REVIEW';
  return fallback;
}

export function normalizeImportedJson(
  jsonText: string,
  base: NoticeData = STICKERCON_SECTION_11,
): { ok: true; data: NoticeData } | { ok: false; error: string } {
  let parsed: Record<string, unknown>;
  try {
    const raw = JSON.parse(jsonText);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, error: 'JSON root must be an object.' };
    }
    parsed = raw as Record<string, unknown>;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    };
  }

  // Format A: { trademark_notice: { metadata, application_details, ... } }
  if (parsed.trademark_notice && typeof parsed.trademark_notice === 'object') {
    const tn = parsed.trademark_notice as Record<string, unknown>;
    const meta = (tn.metadata || {}) as Record<string, unknown>;
    const app = (tn.application_details || {}) as Record<string, unknown>;
    const s11 = (tn.section_11_specifics || {}) as Record<string, unknown>;
    const s9 = (tn.section_9_specifics || {}) as Record<string, unknown>;
    const appr = (tn.approval_specifics || {}) as Record<string, unknown>;

    const rawCharge = asString(
      s11.professional_service_charge,
      base.financial.amountFormatted,
    );
    const amountNum = parseAmountFromString(rawCharge) || base.financial.amountNumeric;
    const officeEn = asString(meta.registrar_office, base.metadata.registrarOffice).toUpperCase();
    const officeHi = asString(meta.registrar_office_hi, '') || lookupOfficeHi(officeEn);

    const enDocs = Array.isArray(tn.supporting_documents_required)
      ? tn.supporting_documents_required.map((d) => String(d))
      : base.action.supportingDocuments.map((d) => d.en);
    const hiDocs = Array.isArray(tn.supporting_documents_required_hi)
      ? tn.supporting_documents_required_hi.map((d) => String(d))
      : base.action.supportingDocuments.map((d) => d.hi);

    const noticeType = resolveNoticeType(asString(meta.notice_type, ''), base.noticeType);
    const langMode =
      meta.language_mode === 'en' || meta.language_mode === 'bilingual'
        ? meta.language_mode
        : base.languageMode;

    const nextIssuance = asString(meta.date_of_issuance, base.metadata.dateOfIssuance);
    const parsedIssuance = parseNoticeDateParts(nextIssuance);
    const hasExplicitAppDate =
      typeof app.application_date === 'string' && app.application_date.trim().length > 0;
    const syncedTimestamp = parsedIssuance
      ? replaceTimestampDatePart(base.metadata.runningHeaderTimestamp, parsedIssuance)
      : base.metadata.runningHeaderTimestamp;

    return {
      ok: true,
      data: {
        ...base,
        noticeType,
        languageMode: langMode,
        metadata: {
          ...base.metadata,
          dateOfIssuance: nextIssuance,
          runningHeaderTimestamp: syncedTimestamp,
          registrarOffice: officeEn,
          registrarOfficeHi: officeHi,
          referenceNumber: asString(meta.reference_number, base.metadata.referenceNumber),
        },
        applicant: {
          ...base.applicant,
          brandName: asString(app.brand_name, base.applicant.brandName),
          applicationNumber: asString(app.application_number, base.applicant.applicationNumber),
          trademarkClass: asString(app.class, base.applicant.trademarkClass),
          applicationDate: hasExplicitAppDate
            ? asString(app.application_date, base.applicant.applicationDate)
            : nextIssuance,
          usedSince: asString(app.used_since, base.applicant.usedSince),
          applicantName: asString(app.applicant_name, base.applicant.applicantName),
          applicantAddress: asString(app.applicant_address, base.applicant.applicantAddress),
          goodsDescription: asString(app.goods_description, base.applicant.goodsDescription),
        },
        section11: {
          earlierCitedTrademark: asString(
            s11.earlier_cited_trademark,
            base.section11.earlierCitedTrademark,
          ),
          earlierApplicationNumber: asString(
            s11.earlier_application_number,
            base.section11.earlierApplicationNumber,
          ),
          similarityConcern: asString(s11.similarity_concern, base.section11.similarityConcern),
          similarityConcernHi: asString(
            s11.similarity_concern_hi,
            base.section11.similarityConcernHi,
          ),
        },
        section9: {
          ...base.section9,
          subSection: asString(s9.sub_section, base.section9.subSection),
          lackOfDistinctivenessReason: asString(
            s9.lack_of_distinctiveness_reason,
            base.section9.lackOfDistinctivenessReason,
          ),
          lackOfDistinctivenessReasonHi: asString(
            s9.lack_of_distinctiveness_reason_hi,
            base.section9.lackOfDistinctivenessReasonHi,
          ),
        },
        financial: {
          ...base.financial,
          showAmount:
            typeof s11.show_amount === 'boolean' ? s11.show_amount : base.financial.showAmount,
          feeLabelType:
            s11.fee_label_type === 'government' || s11.fee_label_type === 'professional'
              ? s11.fee_label_type
              : base.financial.feeLabelType,
          amountNumeric: amountNum,
          amountFormatted: formatINR(amountNum),
          chargeInWordsEn: asString(s11.charge_in_words, numberToIndianWordsEn(amountNum)),
          chargeInWordsHi: asString(s11.charge_in_words_hi, numberToIndianWordsHi(amountNum)),
          paymentInstructionEn: asString(
            s11.payment_instruction,
            base.financial.paymentInstructionEn,
          ),
        },
        action: {
          ...base.action,
          responseTimeLimitEn: asString(s11.response_time_limit, base.action.responseTimeLimitEn),
          responseTimeLimitHi: asString(
            s11.response_time_limit_hi,
            base.action.responseTimeLimitHi,
          ),
          showAbandonmentNote:
            typeof s11.show_abandonment_note === 'boolean'
              ? s11.show_abandonment_note
              : base.action.showAbandonmentNote,
          abandonmentNoteEn: asString(s11.abandonment_note, base.action.abandonmentNoteEn),
          abandonmentNoteHi: asString(s11.abandonment_note_hi, base.action.abandonmentNoteHi),
          supportingDocuments: enDocs.map((en, idx) => ({
            id: `doc-${idx + 1}`,
            en,
            hi: hiDocs[idx] || '',
          })),
        },
        approval: {
          ...base.approval,
          nextStageEn: asString(appr.next_stage, base.approval.nextStageEn),
          nextStageHi: asString(appr.next_stage_hi, base.approval.nextStageHi),
        },
        legalNotice:
          tn.legal_notice_specifics && typeof tn.legal_notice_specifics === 'object'
            ? {
                oppositePartyName: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).opposite_party_name,
                  base.legalNotice?.oppositePartyName || '',
                ),
                oppositePartyAddress: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).opposite_party_address,
                  base.legalNotice?.oppositePartyAddress || '',
                ),
                registrationNumber: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).registration_number,
                  base.legalNotice?.registrationNumber || '',
                ),
                proprietorName: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).proprietor_name,
                  base.legalNotice?.proprietorName || '',
                ),
                subject: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).subject,
                  base.legalNotice?.subject || '',
                ),
                subjectHi: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).subject_hi,
                  base.legalNotice?.subjectHi || '',
                ),
                advocateName: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).advocate_name,
                  base.legalNotice?.advocateName || '',
                ),
                officeName: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).office_name,
                  base.legalNotice?.officeName || '',
                ),
                advocateContact: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).advocate_contact,
                  base.legalNotice?.advocateContact || '',
                ),
                complianceDays: asString(
                  (tn.legal_notice_specifics as Record<string, unknown>).compliance_days,
                  base.legalNotice?.complianceDays || '7 (Seven) days',
                ),
              }
            : base.legalNotice,
      },
    };
  }

  // Format B: { document_header?, notice_metadata, applicant_details, objection_details, financial_details, action_required, footer_details? }
  if (parsed.notice_metadata || parsed.applicant_details) {
    const hasDocHeader = !!(parsed.document_header && typeof parsed.document_header === 'object');
    const docHeader = (parsed.document_header || {}) as Record<string, unknown>;
    const ipLogoObj = (docHeader.ip_india_logo || {}) as Record<string, unknown>;
    const govtHeaderObj = (docHeader.government_header || {}) as Record<string, unknown>;
    const meta = (parsed.notice_metadata || {}) as Record<string, unknown>;
    const app = (parsed.applicant_details || {}) as Record<string, unknown>;
    const obj = (parsed.objection_details || {}) as Record<string, unknown>;
    const fin = (parsed.financial_details || {}) as Record<string, unknown>;
    const act = (parsed.action_required || {}) as Record<string, unknown>;
    const ftr = (parsed.footer_details || {}) as Record<string, unknown>;

    const rawOffice = asString(meta.registry_office, base.metadata.registrarOffice);
    const officeParts = rawOffice.split('/').map((s) => s.trim());
    const officeEn =
      officeParts.length > 1
        ? officeParts[officeParts.length - 1].toUpperCase()
        : rawOffice.toUpperCase();
    const officeHi =
      asString(meta.registry_office_hi, '') ||
      (officeParts.length > 1 ? officeParts[0] : lookupOfficeHi(officeEn));

    const amountNum =
      parseAmountFromString(asString(fin.professional_service_charge, '')) ||
      base.financial.amountNumeric;

    const usedRaw = asString(app.used_since, base.applicant.usedSince);
    const usedParts = usedRaw.split('/').map((s) => s.trim());
    const usedHi =
      asString(app.used_since_hi, '') ||
      (usedParts.length > 1 ? usedParts[0] : base.applicant.usedSinceHi);

    const enDocs = Array.isArray(act.documents_required_en)
      ? act.documents_required_en.map((d) => String(d))
      : base.action.supportingDocuments.map((d) => d.en);
    const hiDocs = Array.isArray(act.documents_required_hi)
      ? act.documents_required_hi.map((d) => String(d))
      : base.action.supportingDocuments.map((d) => d.hi);

    const ipLogoRaw = asString(ipLogoObj.logo_url, '');
    const govtEmblemRaw = asString(govtHeaderObj.emblem_url, '');
    const isUsableUrl = (u: string) =>
      u.startsWith('http://') ||
      u.startsWith('https://') ||
      u.startsWith('/') ||
      u.startsWith('data:image/');

    const chargeWordsEn =
      asString(fin.charge_in_words_en, '') ||
      asString(fin.charge_in_words, numberToIndianWordsEn(amountNum));
    const payInstrEn =
      asString(fin.payment_instruction_en, '') ||
      asString(fin.payment_instruction, base.financial.paymentInstructionEn);
    const payInstrHi =
      asString(fin.payment_instruction_hi, '') || base.financial.paymentInstructionHi;

    const timeLimitEn =
      asString(act.time_limit_en, '') ||
      asString(act.time_limit, base.action.responseTimeLimitEn);
    const timeLimitHi =
      asString(act.time_limit_hi, '') || base.action.responseTimeLimitHi;

    const nextIssuance = asString(meta.date_of_issuance, base.metadata.dateOfIssuance);
    const parsedIssuance = parseNoticeDateParts(nextIssuance);
    const hasExplicitAppDate =
      typeof app.application_date === 'string' && app.application_date.trim().length > 0;
    const syncedTimestamp = parsedIssuance
      ? replaceTimestampDatePart(base.metadata.runningHeaderTimestamp, parsedIssuance)
      : base.metadata.runningHeaderTimestamp;

    return {
      ok: true,
      data: {
        ...base,
        noticeType: resolveNoticeType(asString(meta.notice_type, ''), base.noticeType),
        languageMode: 'bilingual',
        templateStyle: 'registry_objection',
        headerLayout: 'compact_banner',
        showHeaderLogo: hasDocHeader ? true : base.showHeaderLogo,
        ipIndiaLogoUrl: isUsableUrl(ipLogoRaw) ? ipLogoRaw : base.ipIndiaLogoUrl,
        govtEmblemUrl: isUsableUrl(govtEmblemRaw) ? govtEmblemRaw : base.govtEmblemUrl,
        metadata: {
          ...base.metadata,
          dateOfIssuance: nextIssuance,
          runningHeaderTimestamp: syncedTimestamp,
          registrarOffice: officeEn,
          registrarOfficeHi: officeHi,
          referenceNumber: asString(meta.reference_no, base.metadata.referenceNumber),
        },
        applicant: {
          ...base.applicant,
          brandName: asString(app.brand_name, base.applicant.brandName),
          applicationNumber: asString(app.application_number, base.applicant.applicationNumber),
          trademarkClass: asString(app.class, base.applicant.trademarkClass),
          applicationDate: hasExplicitAppDate
            ? asString(app.application_date, base.applicant.applicationDate)
            : nextIssuance,
          usedSince: usedParts.length > 1 ? usedParts[usedParts.length - 1] : usedRaw,
          usedSinceHi: usedHi,
          applicantName: asString(app.applicant_name, base.applicant.applicantName),
          applicantAddress: asString(app.applicant_address, base.applicant.applicantAddress),
        },
        section11: {
          earlierCitedTrademark: asString(
            obj.earlier_cited_trademark,
            base.section11.earlierCitedTrademark,
          ),
          earlierApplicationNumber: asString(
            obj.earlier_application_number,
            base.section11.earlierApplicationNumber,
          ),
          similarityConcern: asString(obj.similarity_reason_en, base.section11.similarityConcern),
          similarityConcernHi: asString(
            obj.similarity_reason_hi,
            base.section11.similarityConcernHi,
          ),
        },
        section9: {
          ...base.section9,
          lackOfDistinctivenessReason: asString(
            obj.lack_of_distinctiveness_reason,
            base.section9.lackOfDistinctivenessReason,
          ),
        },
        financial: {
          ...base.financial,
          amountNumeric: amountNum,
          amountFormatted: formatINR(amountNum),
          chargeInWordsEn: chargeWordsEn,
          chargeInWordsHi: asString(fin.charge_in_words_hi, numberToIndianWordsHi(amountNum)),
          paymentInstructionEn: payInstrEn,
          paymentInstructionHi: payInstrHi,
        },
        action: {
          ...base.action,
          responseTimeLimitEn: timeLimitEn,
          responseTimeLimitHi: timeLimitHi,
          supportingDocuments: enDocs.map((en, idx) => ({
            id: `doc-${idx + 1}`,
            en,
            hi: hiDocs[idx] || '',
          })),
        },
        examReport: {
          ...base.examReport,
          examinerName: asString(ftr.examiner_name, base.examReport.examinerName),
          examinerDesignationEn: asString(
            ftr.examiner_designation_en,
            base.examReport.examinerDesignationEn,
          ),
          examinerDesignationHi: asString(
            ftr.examiner_designation_hi,
            base.examReport.examinerDesignationHi,
          ),
        },
      },
    };
  }

  return {
    ok: false,
    error:
      'Unrecognized schema. Provide either { "trademark_notice": { ... } } or { "notice_metadata": { ... }, "applicant_details": { ... } }.',
  };
}

export function generatePlainTextNotice(data: NoticeData): string {
  const title = getNoticeTitle(data.noticeType);
  const provision = getRelevantProvision(data);
  const feeLabel =
    data.financial.feeLabelType === 'government'
      ? 'Government Fee Charge'
      : 'Professional Service Charge';

  const lines: string[] = [
    `From: The Registrar of Trade Marks, ${data.metadata.registrarOffice}`,
    `DATE: ${data.metadata.dateOfIssuance}`,
    ...(data.metadata.referenceNumber ? [`Ref No.: ${data.metadata.referenceNumber}`] : []),
    '',
    'To,',
    data.applicant.applicantName ? data.applicant.applicantName : 'Dear Applicant,',
    ...(data.applicant.applicantAddress ? [data.applicant.applicantAddress] : []),
    '',
    `Brand Name: **${data.applicant.brandName}**`,
    `Trademark Application No.: **${data.applicant.applicationNumber}**`,
    ...(data.applicant.trademarkClass ? [`Class: ${data.applicant.trademarkClass}`] : []),
    ...(data.noticeType === 'SECTION_11_REVIEW'
      ? [
          `Earlier Cited Trademark: **${data.section11.earlierCitedTrademark}**`,
          `Earlier Application No.: **${data.section11.earlierApplicationNumber}**`,
        ]
      : []),
    `Relevant Provision: ${provision.en}`,
  ];

  if (data.noticeType === 'EXAMINER_APPROVAL') {
    lines.push(`Next Stage: ${data.approval.nextStageEn}`);
    lines.push('', `## **${title.en}**`, '', '**Dear Applicant,**', '');
    lines.push(
      `This is to formally notify you that the trademark application filed under the brand name **"${data.applicant.brandName}"**, bearing application number **${data.applicant.applicationNumber}**, has successfully surpassed the applicable formal examination stages of the trademark registration process.`,
      '',
      'Following the examination and verification of the application, the trademark has been **approved by the concerned Examiner** and is now eligible to proceed towards the remaining formalities of registration under the **Trade Marks Act, 1999**.',
      '',
      '### **1. FURTHER REGISTRATION FORMALITIES**',
      '',
      'As per the applicable provisions of the Act and the **Trade Marks Rules, 2017**, the application will now proceed through the subsequent stages required for completion of the registration process, including:',
      '',
    );
    data.approval.formalities.forEach((item, i) => {
      lines.push(`${i + 1}. ${item.en}`);
    });
  } else if (data.noticeType === 'SECTION_9_REVIEW') {
    if (data.financial.showAmount !== false) {
      lines.push(
        `${feeLabel}: **${data.financial.amountFormatted} (${data.financial.chargeInWordsEn})**`,
      );
    }
    lines.push(
      '',
      `## **${title.en}**`,
      '',
      '**Dear Applicant,**',
      '',
      `This is to inform you that the trademark application filed under the brand name **"${data.applicant.brandName}"**, bearing Application No. **${data.applicant.applicationNumber}**, is currently under examiner review.`,
      '',
      `During the examination process, an objection has been raised under **${data.section9.subSection}** on the ground that ${data.section9.lackOfDistinctivenessReason}`,
      '',
      '### **1. SECTION 9 – ABSOLUTE GROUNDS FOR REFUSAL**',
      '',
      'Under **Section 9 of the Trade Marks Act, 1999**, a trademark which is devoid of any distinctive character or consists exclusively of marks or indications serving to designate the kind, quality, quantity, intended purpose, values or geographical origin may be refused registration unless it has acquired a distinctive character through use.',
      '',
      '### **2. REQUIRED ACTION FROM THE APPLICANT**',
      '',
      `The proprietor of **"${data.applicant.brandName}"** is requested to submit relevant supporting documents and clarification within **${data.action.responseTimeLimitEn}** from the issuance of this notice.`,
      '',
    );
    data.action.supportingDocuments.forEach((d) => {
      lines.push(`- ${interpolatePlaceholders(d.en, data)}`);
    });
    if (data.financial.showAmount !== false) {
      lines.push(
        '',
        '### **3. SECTION 9 CHARGES**',
        '',
        `**${data.financial.amountFormatted} (${data.financial.chargeInWordsEn})**`,
        `**${data.financial.paymentInstructionEn}**`,
      );
    }
  } else if (data.noticeType === 'EXAMINATION_REPORT') {
    lines.push('', `## **${title.en} (${data.metadata.examinationReportCode})**`, '');
    lines.push('Dear Sir/Madam,', '');
    if (data.examReport.showFormalitySection && data.examReport.formalityItems.length > 0) {
      lines.push('### **Formality Examination:**');
      data.examReport.formalityItems.forEach((item, i) => lines.push(`${i + 1}. ${item}`));
      lines.push('');
    }
    lines.push('### **Substantive Examination:**');
    if (data.examReport.includeSection9Substantive) {
      lines.push(
        `1. Objection is raised under Section 9(1)(b) of the Trade Marks Act, 1999: ${data.section9.lackOfDistinctivenessReason}`,
      );
    }
    if (data.examReport.includeSection11Substantive) {
      lines.push(
        `${data.examReport.includeSection9Substantive ? '2' : '1'}. Objection is raised under Section 11(1) of the Trade Marks Act, 1999 as the mark is identical or similar to earlier cited marks.`,
      );
    }
    lines.push(
      '',
      `Please submit your response within **${data.action.responseTimeLimitEn}** from receipt of this Examination Report.`,
      '',
      `${data.examReport.examinerName}`,
      `${data.examReport.examinerDesignationEn}`,
    );
  } else if (data.noticeType === 'SECTION_29_INFRINGEMENT') {
    const ln = data.legalNotice;
    return [
      '# LEGAL NOTICE',
      '### TRADEMARK INFRINGEMENT NOTICE UNDER SECTION 29 – TRADE MARKS ACT, 1999',
      '',
      `Date: ${data.metadata.dateOfIssuance}`,
      '',
      'To,',
      ln?.oppositePartyName || '[Name of Opposite Party / Infringing Entity]',
      ln?.oppositePartyAddress || '[Complete Address]',
      '',
      `Brand Name: ${data.applicant.brandName}`,
      `Trademark Class: ${data.applicant.trademarkClass}`,
      `Trademark Registration No.: ${ln?.registrationNumber || data.applicant.applicationNumber}`,
      `Registered Proprietor: ${ln?.proprietorName || data.applicant.applicantName}`,
      `Relevant Provision: Section 29 – Trade Marks Act, 1999`,
      ...(data.financial.showAmount !== false
        ? [`Claim Amount: ${data.financial.amountFormatted} (${data.financial.chargeInWordsEn})`]
        : []),
      '',
      `Subject: ${(ln?.subject || getDefaultLegalSubjectEn('SECTION_29_INFRINGEMENT', data.applicant.brandName)).replace(/\[BRAND_NAME\]/g, data.applicant.brandName)}`,
      ...(data.languageMode === 'bilingual'
        ? [
            (ln?.subjectHi || getDefaultLegalSubjectHi('SECTION_29_INFRINGEMENT', data.applicant.brandName)).replace(/\[BRAND_NAME\]/g, data.applicant.brandName),
          ]
        : []),
      '',
      'महोदय/महोदया,',
      `This is to formally bring to your attention that the trademark “${data.applicant.brandName}”, falling under Class ${data.applicant.trademarkClass} of the Trade Marks Act, 1999, is associated with the legitimate commercial identity, business activities and goodwill of our client.`,
      '',
      ...(data.financial.showAmount !== false
        ? [
            `An amount of ${data.financial.amountFormatted} (${data.financial.chargeInWordsEn}) is hereby specified as the proposed monetary claim.`,
          ]
        : []),
      `Please respond within ${ln?.complianceDays || data.action.responseTimeLimitEn} from receipt of this notice.`,
      '',
      'For and on behalf of the Client',
      'Authorised Legal Representative',
      ln?.advocateName || '[Name of Advocate / Legal Representative]',
      ln?.officeName || '[Office / Organisation Name]',
      ln?.advocateContact || '[Address and Contact Details]',
      '',
      'End of Legal Notice',
    ].join('\n');
  } else if (data.noticeType === 'SECTION_27_PASSING_OFF') {
    const ln = data.legalNotice;
    return [
      '# LEGAL NOTICE',
      '### PASSING OFF NOTICE UNDER SECTION 27(2) – TRADE MARKS ACT, 1999',
      '',
      `Date: ${data.metadata.dateOfIssuance}`,
      '',
      'To,',
      ln?.oppositePartyName || '[Name of Opposite Party / Infringing Entity]',
      ln?.oppositePartyAddress || '[Complete Address]',
      '',
      `Brand Name: ${data.applicant.brandName}`,
      `Trademark Class: ${data.applicant.trademarkClass}`,
      `Prior User / Proprietor: ${ln?.proprietorName || data.applicant.applicantName}`,
      `Trademark Application No.: ${ln?.registrationNumber || data.applicant.applicationNumber}`,
      `Relevant Provision: Section 27(2) – Trade Marks Act, 1999`,
      ...(data.financial.showAmount !== false
        ? [`Claim Amount: ${data.financial.amountFormatted} (${data.financial.chargeInWordsEn})`]
        : []),
      '',
      `Subject: ${(ln?.subject || getDefaultLegalSubjectEn('SECTION_27_PASSING_OFF', data.applicant.brandName)).replace(/\[BRAND_NAME\]/g, data.applicant.brandName)}`,
      ...(data.languageMode === 'bilingual'
        ? [
            (ln?.subjectHi || getDefaultLegalSubjectHi('SECTION_27_PASSING_OFF', data.applicant.brandName)).replace(/\[BRAND_NAME\]/g, data.applicant.brandName),
          ]
        : []),
      '',
      'महोदय/महोदया,',
      `This is to formally notify you that our client claims prior commercial rights, goodwill and business reputation associated with the brand name “${data.applicant.brandName}”, in connection with commercial and business-related services falling under Class ${data.applicant.trademarkClass} of the Trade Marks Act, 1999.`,
      '',
      ...(data.financial.showAmount !== false
        ? [
            `An amount of ${data.financial.amountFormatted} (${data.financial.chargeInWordsEn}) is hereby specified as the proposed monetary claim.`,
          ]
        : []),
      `Please respond within ${ln?.complianceDays || data.action.responseTimeLimitEn} from receipt of this notice.`,
      '',
      'For and on behalf of the Client',
      'Authorised Legal Representative',
      ln?.advocateName || '[Name of Advocate / Legal Representative]',
      ln?.officeName || '[Office / Organisation Name]',
      ln?.advocateContact || '[Address and Contact Details]',
      '',
      'End of Legal Notice',
    ].join('\n');
  } else {
    if (data.financial.showAmount !== false) {
      lines.push(
        `${feeLabel}: **${data.financial.amountFormatted} (${data.financial.chargeInWordsEn})**`,
      );
    }
    lines.push(
      '',
      `## **${title.en}**`,
      '',
      '**Dear Applicant,**',
      '',
      `This is to inform you that the trademark application filed under the brand name **"${data.applicant.brandName}"**, bearing Application No. **${data.applicant.applicationNumber}**, is currently under examiner review.`,
      '',
      `During the examination process, a potential similarity concern has been identified in relation to the earlier trademark **"${data.section11.earlierCitedTrademark}"**, bearing Application No. **${data.section11.earlierApplicationNumber}**. The concern relates to the possible **${data.section11.similarityConcern}** between the two marks.`,
      '',
      '### **1. SECTION 11 – RELATIVE GROUNDS FOR REFUSAL**',
      '',
      'Under **Section 11 of the Trade Marks Act, 1999**, a trademark application may face an objection or refusal where the proposed mark is identical or similar to an earlier trademark and the similarity is likely to cause confusion or association among consumers, particularly in relation to the relevant goods or services.',
      '',
      '### **2. REQUIRED ACTION FROM THE APPLICANT**',
      '',
      `The proprietor of **"${data.applicant.brandName}"** is requested to submit relevant supporting documents and clarification within **${data.action.responseTimeLimitEn}** from the issuance of this notice so that the potential similarity concern can be properly assessed and an appropriate response may be prepared.`,
      '',
      'The supporting material may include:',
    );
    data.action.supportingDocuments.forEach((d) => {
      lines.push(`- ${interpolatePlaceholders(d.en, data)}`);
    });
    if (data.financial.showAmount !== false) {
      lines.push(
        '',
        '### **3. SECTION 11 CHARGES**',
        '',
        `**${data.financial.amountFormatted} (${data.financial.chargeInWordsEn})**`,
        `**${data.financial.paymentInstructionEn}**`,
      );
    }
  }

  return lines.join('\n');
}

export function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateStandaloneHtml(
  data: NoticeData,
  renderedInnerHtml: string,
  titleText: string,
): string {
  const fontClass =
    data.fontStyle === 'serif'
      ? "'Times New Roman', 'Liberation Serif', 'Source Serif 4', 'Noto Sans Devanagari', Georgia, serif"
      : "'Tahoma', 'Verdana', 'Noto Sans Devanagari', sans-serif";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(titleText)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&family=Source+Serif+4:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      background: #dce3ec;
      font-family: ${fontClass};
      color: #000000;
      line-height: 1.46;
    }
    .doc-hi { font-family: 'Noto Sans Devanagari', 'Mangal', sans-serif; }
    .doc-running-chrome { font-family: Arial, Helvetica, sans-serif; font-size: 9pt; line-height: 1.2; color: #111111; }
    .a4-page {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      background: #ffffff;
      padding: 8mm 13.5mm 9mm 13.5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: 0 4px 24px rgba(15, 23, 42, 0.14);
      position: relative;
    }
    .a4-page-separator { margin-top: 16px; }
    .misr-note-bar { border-left: 5px solid #ffd600; padding-left: 10px; }
    table { border-collapse: collapse; width: 100%; }
    img { max-width: 100%; height: auto; mix-blend-mode: multiply; }
    @media print {
      body { padding: 0; background: #ffffff; }
      .a4-page { width: 210mm; min-height: 296mm; margin: 0; box-shadow: none; }
      .a4-page-separator { margin-top: 0; page-break-before: always; break-before: page; }
    }
  </style>
</head>
<body>
  ${renderedInnerHtml}
</body>
</html>`;
}

export function generateFormalThreeColHtml(data: NoticeData, origin = ''): string {
  const title = getNoticeTitle(data.noticeType);
  const provision = getRelevantProvision(data);
  const isBilingual = data.languageMode === 'bilingual';
  const isSection11 = data.noticeType === 'SECTION_11_REVIEW';
  const isSection9 = data.noticeType === 'SECTION_9_REVIEW';
  const isApproval = data.noticeType === 'EXAMINER_APPROVAL';
  const resolveAsset = (u: string) =>
    u.startsWith('/') && origin ? `${origin}${u}` : u;

  const ipLogo = resolveAsset(data.ipIndiaLogoUrl || '/assets/ip_india_logo.png');
  const emblem = resolveAsset(data.govtEmblemUrl || '/assets/ashoka_emblem.png');

  const rows: [string, string, string, boolean][] = [
    ['प्रति /', 'To:', data.applicant.applicantName || data.applicant.brandName, true],
    ...(data.applicant.applicantAddress
      ? [['पता /', 'Address:', data.applicant.applicantAddress, false] as [string, string, string, boolean]]
      : []),
    ['ब्रांड नाम /', 'Brand Name:', data.applicant.brandName, true],
    ['आवेदन संख्या /', 'Application No:', data.applicant.applicationNumber, true],
    ['वर्ग /', 'Class:', data.applicant.trademarkClass || '—', false],
    ['आवेदन दिनांक /', 'Application Date:', data.applicant.applicationDate, false],
    [
      'प्रयोग कब से /',
      'Used Since:',
      isBilingual ? `${data.applicant.usedSinceHi} / ${data.applicant.usedSince}` : data.applicant.usedSince,
      false,
    ],
    ['प्रासंगिक प्रावधान /', 'Relevant Provision:', provision.en, false],
    ...(isSection11
      ? ([
          ['पहले का ट्रेडमार्क /', 'Earlier Cited Trademark:', data.section11.earlierCitedTrademark, true],
          ['पहली आवेदन संख्या /', 'Earlier Application No:', data.section11.earlierApplicationNumber, true],
        ] as [string, string, string, boolean][])
      : []),
  ];

  const rowsHtml = rows
    .map(
      ([hi, en, val, hiLight]) => `
        <tr>
          <td class="label">${isBilingual ? `<span class="label-hi">${escapeHtml(hi)}</span> ` : ''}${escapeHtml(en)}</td>
          <td class="value${hiLight ? ' highlight' : ''}">${escapeHtml(val)}</td>
        </tr>`,
    )
    .join('');

  const enDocsHtml = data.action.supportingDocuments
    .map((d) => `<li>${escapeHtml(interpolatePlaceholders(d.en, data))}</li>`)
    .join('\n');
  const hiDocsHtml = data.action.supportingDocuments
    .filter((d) => d.hi)
    .map((d) => `<li>${escapeHtml(interpolatePlaceholders(d.hi, data))}</li>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(`${data.applicant.brandName} - ${title.en}`)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm 15mm 15mm 15mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Times New Roman', 'Noto Sans Devanagari', serif; font-size: 11pt; line-height: 1.4; color: #000; padding: 14px; max-width: 210mm; margin: 0 auto; background: #fff; }
    .header-container { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-bottom: 2px solid #003366; padding-bottom: 12px; margin-bottom: 16px; }
    .ip-india-section { width: 29%; }
    .govt-section { width: 51%; text-align: center; }
    .ip-logo, .emblem { max-width: 100%; height: auto; max-height: 104px; object-fit: contain; mix-blend-mode: multiply; }
    .meta-section { width: 20%; text-align: right; font-size: 9pt; line-height: 1.45; }
    .date-label { font-weight: bold; }
    .notice-title { text-align: center; font-weight: bold; font-size: 13pt; margin: 14px 0 6px; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 6px; }
    .notice-title-hi { font-family: 'Noto Sans Devanagari', sans-serif; font-size: 11pt; font-weight: bold; text-align: center; margin-bottom: 14px; }
    .details-table { width: 100%; border-collapse: collapse; margin: 12px 0 16px; font-size: 10pt; }
    .details-table td { padding: 5px 8px; vertical-align: top; border-bottom: 1px dotted #999; }
    .details-table .label { font-weight: bold; width: 45%; }
    .details-table .value { width: 55%; }
    .label-hi, .paragraph-hi, .section-heading-hi, .document-list-hi, .legal-notice-hi { font-family: 'Noto Sans Devanagari', sans-serif; }
    .highlight { font-weight: bold; text-decoration: underline; }
    .section-heading { font-weight: bold; font-size: 11.5pt; margin: 14px 0 4px; text-transform: uppercase; }
    .section-heading-hi { font-weight: bold; font-size: 10.5pt; margin-bottom: 6px; }
    .paragraph { margin: 8px 0; text-align: justify; }
    .paragraph-hi { margin: 6px 0; text-align: justify; font-size: 10pt; }
    .document-list, .document-list-hi { margin: 8px 0 8px 26px; }
    .document-list li, .document-list-hi li { margin-bottom: 5px; }
    .charges-box { border: 1px solid #000; padding: 14px; margin: 18px 0; background: #f9f9f9; text-align: center; }
    .charges-title { font-weight: bold; font-size: 11.5pt; margin-bottom: 6px; text-transform: uppercase; }
    .charges-amount { font-size: 14pt; font-weight: bold; margin: 6px 0; }
    .footer-section { margin-top: 24px; border-top: 2px solid #000; padding-top: 12px; }
    .legal-notice { font-size: 9.2pt; font-style: italic; padding: 10px; border: 1px dashed #666; background: #fafafa; }
    .legal-notice-hi { font-size: 8.8pt; font-style: normal; margin-top: 6px; }
    .examiner-signature { text-align: right; margin-top: 22px; }
    .examiner-name { font-weight: bold; font-size: 11pt; }
    .examiner-designation { font-size: 9.5pt; }
    .page-break { page-break-before: always; break-before: page; }
  </style>
</head>
<body>
  <div class="header-container">
    <div class="ip-india-section"><img src="${escapeHtml(ipLogo)}" alt="IP India Logo" class="ip-logo" /></div>
    <div class="govt-section"><img src="${escapeHtml(emblem)}" alt="Government of India" class="emblem" /></div>
    <div class="meta-section">
      <div><span class="date-label">DATE:</span> ${escapeHtml(data.metadata.dateOfIssuance)}</div>
      ${data.metadata.referenceNumber ? `<div style="margin-top:6px"><span class="date-label">REF NO:</span> ${escapeHtml(data.metadata.referenceNumber)}</div>` : ''}
      <div style="margin-top:6px"><span class="date-label">OFFICE:</span> ${escapeHtml(data.metadata.registrarOffice)}</div>
    </div>
  </div>
  <div class="notice-title">${escapeHtml(title.en)}</div>
  ${isBilingual ? `<div class="notice-title-hi">${escapeHtml(title.hi)}</div>` : ''}
  <table class="details-table">${rowsHtml}</table>
  <p class="paragraph"><strong>Dear Applicant${isBilingual ? ' / प्रिय आवेदक' : ''},</strong></p>
  <p class="paragraph">This is to inform you that the trademark application filed under the brand name <span class="highlight">"${escapeHtml(data.applicant.brandName)}"</span>, bearing Application No. <span class="highlight">${escapeHtml(data.applicant.applicationNumber)}</span>, is currently under examiner review.${isSection11 ? ` A potential similarity concern has been identified in relation to earlier trademark <span class="highlight">"${escapeHtml(data.section11.earlierCitedTrademark)}"</span> (Application No. <span class="highlight">${escapeHtml(data.section11.earlierApplicationNumber)}</span>): ${escapeHtml(data.section11.similarityConcern)}` : ''}</p>
  ${isBilingual ? `<p class="paragraph-hi">यह आपको सूचित करने के लिए है कि ब्रांड नाम <span class="highlight">"${escapeHtml(data.applicant.brandName)}"</span> के तहत दायर ट्रेडमार्क आवेदन (आवेदन संख्या <span class="highlight">${escapeHtml(data.applicant.applicationNumber)}</span>) वर्तमान में परीक्षक समीक्षा के अधीन है।${isSection11 ? ` पहले के ट्रेडमार्क <span class="highlight">"${escapeHtml(data.section11.earlierCitedTrademark)}"</span> (आवेदन संख्या <span class="highlight">${escapeHtml(data.section11.earlierApplicationNumber)}</span>) के संबंध में ${escapeHtml(data.section11.similarityConcernHi)}` : ''}</p>` : ''}
  ${!isApproval ? `
  <div class="section-heading">1. ${isSection9 ? 'ABSOLUTE GROUNDS FOR REFUSAL' : 'RELATIVE GROUNDS FOR REFUSAL'}</div>
  ${isBilingual ? `<div class="section-heading-hi">${isSection9 ? 'निरपेक्ष अस्वीकृति के आधार' : 'सापेक्ष अस्वीकृति के आधार'}</div>` : ''}
  <p class="paragraph">Under ${isSection9 ? escapeHtml(data.section9.subSection || 'Section 9') : 'Section 11'} of the Trade Marks Act, 1999, a trademark application may face an objection or refusal where the statutory requirements for registration are not satisfied.</p>
  <div class="section-heading">2. REQUIRED ACTION FROM THE APPLICANT</div>
  ${isBilingual ? `<div class="section-heading-hi">आवेदक से आवश्यक कार्रवाई</div>` : ''}
  <p class="paragraph">The proprietor of <span class="highlight">"${escapeHtml(data.applicant.brandName)}"</span> is requested to submit supporting documents within <span class="highlight">${escapeHtml(data.action.responseTimeLimitEn)}</span>.</p>
  ${isBilingual ? `<p class="paragraph-hi"><span class="highlight">"${escapeHtml(data.applicant.brandName)}"</span> के स्वामी से अनुरोध है कि <span class="highlight">${escapeHtml(data.action.responseTimeLimitHi)}</span> के भीतर सहायक दस्तावेज़ प्रस्तुत करें।</p>` : ''}
  <p class="paragraph"><strong>Supporting Documents${isBilingual ? ' / सहायक दस्तावेज़' : ''}:</strong></p>
  <ul class="document-list">${enDocsHtml}</ul>
  ${isBilingual ? `<ul class="document-list-hi">${hiDocsHtml}</ul>` : ''}
  ${data.financial.showAmount !== false ? `<div class="charges-box">
    <div class="charges-title">${isSection9 ? 'SECTION 9' : 'SECTION 11'} CHARGES${isBilingual ? ' / शुल्क' : ''}</div>
    <div class="charges-amount">${escapeHtml(data.financial.amountFormatted)}</div>
    <p>(${escapeHtml(data.financial.chargeInWordsEn)})</p>
    ${isBilingual ? `<p class="paragraph-hi" style="text-align:center">(${escapeHtml(data.financial.chargeInWordsHi)})</p>` : ''}
    <p style="margin-top:10px">${escapeHtml(data.financial.paymentInstructionEn)}</p>
    ${isBilingual ? `<p class="paragraph-hi" style="text-align:center">${escapeHtml(data.financial.paymentInstructionHi)}</p>` : ''}
  </div>` : ''}` : ''}
  <div class="footer-section">
    ${!isApproval ? `<div class="legal-notice"><p><strong>Note:</strong> ${escapeHtml(data.action.abandonmentNoteEn)}</p>${isBilingual ? `<p class="legal-notice-hi"><strong>नोट:</strong> ${escapeHtml(data.action.abandonmentNoteHi)}</p>` : ''}</div>` : ''}
    <div class="examiner-signature">
      <p class="examiner-name">${escapeHtml(data.examReport.examinerName)}</p>
      <p class="examiner-designation">${escapeHtml(data.examReport.examinerDesignationEn)}</p>
      ${isBilingual ? `<p class="examiner-designation" style="font-family:'Noto Sans Devanagari',sans-serif">${escapeHtml(data.examReport.examinerDesignationHi)}</p>` : ''}
      <p style="font-size:8.5pt;margin-top:6px">(Authorized under Section 3(2) of TM Act)</p>
    </div>
  </div>
</body>
</html>`;
}

