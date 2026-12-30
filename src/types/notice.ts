export type NoticeType =
  | 'SECTION_11_REVIEW'
  | 'EXAMINER_APPROVAL'
  | 'SECTION_9_REVIEW'
  | 'EXAMINATION_REPORT'
  | 'SECTION_29_INFRINGEMENT'
  | 'SECTION_27_PASSING_OFF';

export type LanguageMode = 'en' | 'bilingual';

export type DocFontStyle = 'sans' | 'serif';

export type TemplateStyle = 'registry_objection' | 'formal_3col';

export type FeeLabelType = 'government' | 'professional';

export interface SupportingDocItem {
  id: string;
  en: string;
  hi: string;
}

export interface CitedMarkRow {
  id: string;
  applicationNo: string;
  applicationDate: string;
  trademarkClass: string;
  usedSince: string;
  validUpto: string;
  journalNo: string;
  similarMark: string;
  proprietor: string;
  currentStatus: string;
  goodsDescription: string;
}

export interface NoticeData {
  noticeType: NoticeType;
  languageMode: LanguageMode;
  fontStyle: DocFontStyle;
  templateStyle: TemplateStyle;
  showHeaderLogo: boolean;
  headerLogoUrl: string;
  ipIndiaLogoUrl: string;
  govtEmblemUrl: string;
  headerLayout: 'full_banner' | 'compact_banner' | 'three_column_formal';

  metadata: {
    dateOfIssuance: string;
    registrarOffice: string;
    registrarOfficeHi: string;
    referenceNumber: string;
    examinationReportCode: string;
    portalUrlFooter: string;
    runningHeaderTimestamp: string;
    runningHeaderTitle: string;
    showRunningChrome: boolean;
  };

  applicant: {
    brandName: string;
    applicationNumber: string;
    trademarkClass: string;
    applicationDate: string;
    usedSince: string;
    usedSinceHi: string;
    applicantName: string;
    applicantAddress: string;
    goodsDescription: string;
  };

  section11: {
    earlierCitedTrademark: string;
    earlierApplicationNumber: string;
    similarityConcern: string;
    similarityConcernHi: string;
  };

  section9: {
    subSection: string;
    lackOfDistinctivenessReason: string;
    lackOfDistinctivenessReasonHi: string;
  };

  financial: {
    showAmount?: boolean;
    feeLabelType: FeeLabelType;
    amountNumeric: number;
    amountFormatted: string;
    autoGenerateWords: boolean;
    chargeInWordsEn: string;
    chargeInWordsHi: string;
    paymentInstructionEn: string;
    paymentInstructionHi: string;
  };

  action: {
    responseTimeLimitEn: string;
    responseTimeLimitHi: string;
    supportingDocuments: SupportingDocItem[];
    showAbandonmentNote?: boolean;
    abandonmentNoteEn: string;
    abandonmentNoteHi: string;
  };

  approval: {
    nextStageEn: string;
    nextStageHi: string;
    formalities: { id: string; en: string; hi: string }[];
  };

  examReport: {
    showFormalitySection: boolean;
    formalityItems: string[];
    includeSection9Substantive: boolean;
    includeSection11Substantive: boolean;
    prohibitionUnderSection: string;
    otherObjection: string;
    objectedClass: string;
    citedMarks: CitedMarkRow[];
    examinerName: string;
    examinerDesignationHi: string;
    examinerDesignationEn: string;
    showSearchReport: boolean;
    showMisrBox: boolean;
    showExaminerBlock: boolean;
    showAssociatedMarksTable: boolean;
    showRegistrarFooter: boolean;
  };

  legalNotice?: {
    oppositePartyName: string;
    oppositePartyAddress: string;
    registrationNumber: string;
    proprietorName: string;
    subject: string;
    subjectHi?: string;
    advocateName: string;
    officeName: string;
    advocateContact: string;
    complianceDays: string;
  };
}

export interface SavedDraft {
  id: string;
  label: string;
  savedAt: string;
  data: NoticeData;
}

export interface NoticePreset {
  id: string;
  label: string;
  subtitle: string;
  data: NoticeData;
}
