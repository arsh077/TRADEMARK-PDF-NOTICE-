import { useRef, useState } from 'react';
import { ChevronDown, Languages, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import {
  DEFAULT_GOVT_EMBLEM,
  DEFAULT_HEADER_LOGO,
  DEFAULT_IP_INDIA_LOGO,
  REGISTRY_OFFICES,
} from '../data/presets';
import type { CitedMarkRow, NoticeData, NoticeType } from '../types/notice';
import {
  autoFillAllHindiFields,
  translateAbandonmentNoteToHi,
  translateFormalityToHi,
  translateLegalTextToHi,
  translateNextStageToHi,
  translateOfficeToHi,
  translatePaymentInstructionToHi,
  translateSection9ReasonToHi,
  translateSimilarityToHi,
  translateSupportingDocToHi,
  translateTimeLimitToHi,
} from '../utils/hindiGenerator';
import {
  formatINR,
  getDefaultLegalSubjectEn,
  getDefaultLegalSubjectHi,
  isDefaultLegalSubject,
  numberToIndianWordsEn,
  numberToIndianWordsHi,
  syncLegalSubjectWithBrand,
  syncNoticeDates,
} from '../utils/noticeLogic';

interface NoticeFormProps {
  data: NoticeData;
  onChange: (next: NoticeData) => void;
}

const NOTICE_TYPE_OPTIONS: { value: NoticeType; label: string; hint: string }[] = [
  { value: 'SECTION_11_REVIEW', label: 'Section 11 Review', hint: 'Similar earlier mark' },
  { value: 'EXAMINER_APPROVAL', label: 'Examiner Approval', hint: 'Journal publication' },
  { value: 'SECTION_9_REVIEW', label: 'Section 9 Objection', hint: 'Distinctiveness issue' },
  { value: 'EXAMINATION_REPORT', label: 'Full Exam Report', hint: 'Multi-page + cited marks' },
  { value: 'SECTION_29_INFRINGEMENT', label: 'Section 29 Notice', hint: 'Infringement notice' },
  { value: 'SECTION_27_PASSING_OFF', label: 'Section 27(2) Notice', hint: 'Passing off notice' },
];

const inputCls =
  'w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0044B8] focus:outline-none focus:ring-2 focus:ring-[#0044B8]/15';

const labelCls = 'mb-1 block text-[12px] font-medium text-slate-700';

export function NoticeForm({ data, onChange }: NoticeFormProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    format: true,
    metadata: true,
    applicant: true,
    grounds: true,
    financial: true,
    documents: false,
    exam: true,
  });
  const [autoHindi, setAutoHindi] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ipLogoInputRef = useRef<HTMLInputElement | null>(null);
  const emblemInputRef = useRef<HTMLInputElement | null>(null);

  const AutoHindiButton = ({
    onClick,
    ariaLabel,
  }: {
    onClick: () => void;
    ariaLabel: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title="Generate Hindi automatically from English (offline dictionary)"
      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10.5px] font-medium text-[#0B234A] transition-colors hover:border-[#0044B8]/40 hover:bg-[#0044B8]/5"
    >
      <Languages className="h-3 w-3" />
      Auto
    </button>
  );

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateMeta = (patch: Partial<NoticeData['metadata']>) => {
    onChange({ ...data, metadata: { ...data.metadata, ...patch } });
  };

  const updateApplicant = (patch: Partial<NoticeData['applicant']>) => {
    onChange({ ...data, applicant: { ...data.applicant, ...patch } });
  };

  const handleDateChange = (
    source: 'dateOfIssuance' | 'applicationDate' | 'runningHeaderTimestamp',
    rawValue: string,
  ) => {
    onChange(syncNoticeDates(data, rawValue, source));
  };

  const updateSection11 = (patch: Partial<NoticeData['section11']>) => {
    onChange({ ...data, section11: { ...data.section11, ...patch } });
  };

  const updateSection9 = (patch: Partial<NoticeData['section9']>) => {
    onChange({ ...data, section9: { ...data.section9, ...patch } });
  };

  const isLegalNotice =
    data.noticeType === 'SECTION_29_INFRINGEMENT' ||
    data.noticeType === 'SECTION_27_PASSING_OFF';

  const updateLegalNotice = (patch: Partial<NonNullable<NoticeData['legalNotice']>>) => {
    const current: NonNullable<NoticeData['legalNotice']> = {
      oppositePartyName: data.legalNotice?.oppositePartyName || '',
      oppositePartyAddress: data.legalNotice?.oppositePartyAddress || '',
      registrationNumber: data.legalNotice?.registrationNumber || '',
      proprietorName: data.legalNotice?.proprietorName || '',
      subject: data.legalNotice?.subject || '',
      subjectHi: data.legalNotice?.subjectHi || '',
      advocateName: data.legalNotice?.advocateName || '',
      officeName: data.legalNotice?.officeName || '',
      advocateContact: data.legalNotice?.advocateContact || '',
      complianceDays: data.legalNotice?.complianceDays || '7 (Seven) days',
    };
    onChange({ ...data, legalNotice: { ...current, ...patch } });
  };

  const handleLegalBrandChange = (nextBrand: string) => {
    const oldBrand = data.applicant.brandName || '';
    const current = data.legalNotice;
    onChange({
      ...data,
      applicant: { ...data.applicant, brandName: nextBrand },
      legalNotice: current
        ? {
            ...current,
            subject: syncLegalSubjectWithBrand(
              current.subject,
              oldBrand,
              nextBrand,
              getDefaultLegalSubjectEn(data.noticeType, nextBrand),
            ),
            subjectHi: syncLegalSubjectWithBrand(
              current.subjectHi || '',
              oldBrand,
              nextBrand,
              getDefaultLegalSubjectHi(data.noticeType, nextBrand),
            ),
          }
        : undefined,
    });
  };

  const updateAmount = (rawValue: string) => {
    const numeric = Number.parseInt(rawValue.replace(/[^\d]/g, ''), 10) || 0;
    onChange({
      ...data,
      financial: {
        ...data.financial,
        amountNumeric: numeric,
        amountFormatted: formatINR(numeric),
        chargeInWordsEn: data.financial.autoGenerateWords
          ? numberToIndianWordsEn(numeric)
          : data.financial.chargeInWordsEn,
        chargeInWordsHi: data.financial.autoGenerateWords
          ? numberToIndianWordsHi(numeric)
          : data.financial.chargeInWordsHi,
      },
    });
  };

  const handleLogoUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'headerLogoUrl' | 'ipIndiaLogoUrl' | 'govtEmblemUrl' = 'headerLogoUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ ...data, showHeaderLogo: true, [target]: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const addSupportingDoc = () => {
    const id = `doc-${Date.now()}`;
    onChange({
      ...data,
      action: {
        ...data.action,
        supportingDocuments: [...data.action.supportingDocuments, { id, en: '', hi: '' }],
      },
    });
  };

  const updateSupportingDoc = (id: string, field: 'en' | 'hi', value: string) => {
    onChange({
      ...data,
      action: {
        ...data.action,
        supportingDocuments: data.action.supportingDocuments.map((d) => {
          if (d.id !== id) return d;
          if (field === 'en') {
            return {
              ...d,
              en: value,
              hi: autoHindi ? translateSupportingDocToHi(value) : d.hi,
            };
          }
          return { ...d, hi: value };
        }),
      },
    });
  };

  const removeSupportingDoc = (id: string) => {
    onChange({
      ...data,
      action: {
        ...data.action,
        supportingDocuments: data.action.supportingDocuments.filter((d) => d.id !== id),
      },
    });
  };

  const addFormalityItem = () => {
    onChange({
      ...data,
      examReport: {
        ...data.examReport,
        formalityItems: [...data.examReport.formalityItems, ''],
      },
    });
  };

  const updateFormalityItem = (index: number, value: string) => {
    const next = [...data.examReport.formalityItems];
    next[index] = value;
    onChange({
      ...data,
      examReport: { ...data.examReport, formalityItems: next },
    });
  };

  const removeFormalityItem = (index: number) => {
    onChange({
      ...data,
      examReport: {
        ...data.examReport,
        formalityItems: data.examReport.formalityItems.filter((_, i) => i !== index),
      },
    });
  };

  const addCitedMark = () => {
    const newRow: CitedMarkRow = {
      id: `cm-${Date.now()}`,
      applicationNo: '',
      applicationDate: '',
      trademarkClass: data.applicant.trademarkClass || '41',
      usedSince: 'Proposed to be used',
      validUpto: '',
      journalNo: 'NA',
      similarMark: '',
      proprietor: '',
      currentStatus: 'Registered',
      goodsDescription: '',
    };
    onChange({
      ...data,
      examReport: {
        ...data.examReport,
        citedMarks: [...data.examReport.citedMarks, newRow],
      },
    });
  };

  const updateCitedMark = (id: string, patch: Partial<CitedMarkRow>) => {
    onChange({
      ...data,
      examReport: {
        ...data.examReport,
        citedMarks: data.examReport.citedMarks.map((r) =>
          r.id === id ? { ...r, ...patch } : r,
        ),
      },
    });
  };

  const removeCitedMark = (id: string) => {
    onChange({
      ...data,
      examReport: {
        ...data.examReport,
        citedMarks: data.examReport.citedMarks.filter((r) => r.id !== id),
      },
    });
  };

  const addApprovalStep = () => {
    onChange({
      ...data,
      approval: {
        ...data.approval,
        formalities: [
          ...data.approval.formalities,
          { id: `frm-${Date.now()}`, en: '', hi: '' },
        ],
      },
    });
  };

  const updateApprovalStep = (id: string, field: 'en' | 'hi', value: string) => {
    onChange({
      ...data,
      approval: {
        ...data.approval,
        formalities: data.approval.formalities.map((f) => {
          if (f.id !== id) return f;
          if (field === 'en') {
            return {
              ...f,
              en: value,
              hi: autoHindi ? translateFormalityToHi(value) : f.hi,
            };
          }
          return { ...f, hi: value };
        }),
      },
    });
  };

  const removeApprovalStep = (id: string) => {
    onChange({
      ...data,
      approval: {
        ...data.approval,
        formalities: data.approval.formalities.filter((f) => f.id !== id),
      },
    });
  };

  const SectionHeader = ({
    id,
    title,
    subtitle,
  }: {
    id: string;
    title: string;
    subtitle: string;
  }) => {
    const isOpen = !!openSections[id];
    return (
      <button
        type="button"
        onClick={() => toggleSection(id)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between py-3.5 text-left transition-colors hover:text-[#0B234A]"
      >
        <div>
          <div className="text-[13.5px] font-semibold text-[#0F172A]">{title}</div>
          <div className="text-[11.5px] text-slate-500">{subtitle}</div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-slate-700' : ''
          }`}
        />
      </button>
    );
  };

  return (
    <div className="divide-y divide-slate-200 bg-white px-5 pb-8">
      {/* 1. Format & Header Logo */}
      <section>
        <SectionHeader
          id="format"
          title="1. Notice Format & Header Logo"
          subtitle="Select official template, language, typography, and letterhead"
        />
        {openSections.format && (
          <div className="space-y-4 pb-5 pt-1">
            <div>
              <div className={labelCls}>Notice Type</div>
              <div className="grid grid-cols-2 gap-2">
                {NOTICE_TYPE_OPTIONS.map((opt) => {
                  const active = data.noticeType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        const isNextLegal =
                          opt.value === 'SECTION_29_INFRINGEMENT' ||
                          opt.value === 'SECTION_27_PASSING_OFF';
                        const nextFont =
                          opt.value === 'EXAMINATION_REPORT' || isNextLegal
                            ? 'serif'
                            : data.fontStyle;
                        const currentLn = data.legalNotice;
                        const nextLegalNotice = isNextLegal
                          ? {
                              oppositePartyName: currentLn?.oppositePartyName || '',
                              oppositePartyAddress: currentLn?.oppositePartyAddress || '',
                              registrationNumber: currentLn?.registrationNumber || '',
                              proprietorName: currentLn?.proprietorName || '',
                              subject: isDefaultLegalSubject(currentLn?.subject || '')
                                ? getDefaultLegalSubjectEn(opt.value, data.applicant.brandName)
                                : currentLn?.subject || '',
                              subjectHi: isDefaultLegalSubject(currentLn?.subjectHi || '')
                                ? getDefaultLegalSubjectHi(opt.value, data.applicant.brandName)
                                : currentLn?.subjectHi || '',
                              advocateName: currentLn?.advocateName || '',
                              officeName: currentLn?.officeName || '',
                              advocateContact: currentLn?.advocateContact || '',
                              complianceDays: currentLn?.complianceDays || '7 (Seven) days',
                            }
                          : currentLn;
                        onChange({
                          ...data,
                          noticeType: opt.value,
                          fontStyle: nextFont,
                          templateStyle: isNextLegal ? 'registry_objection' : data.templateStyle,
                          metadata: isNextLegal
                            ? {
                                ...data.metadata,
                                runningHeaderTitle:
                                  opt.value === 'SECTION_29_INFRINGEMENT'
                                    ? 'Legal Notice – Section 29'
                                    : 'Legal Notice – Section 27(2)',
                              }
                            : data.metadata,
                          legalNotice: nextLegalNotice,
                        });
                      }}
                      className={`rounded-md border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#0B234A] bg-[#0B234A] text-white'
                          : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-[12.5px] font-semibold leading-tight">{opt.label}</div>
                      <div
                        className={`mt-0.5 text-[11px] leading-tight ${
                          active ? 'text-slate-200' : 'text-slate-500'
                        }`}
                      >
                        {opt.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className={labelCls}>Language Mode</div>
                <div className="flex rounded-md bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, languageMode: 'en' })}
                    className={`flex-1 rounded px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                      data.languageMode === 'en'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, languageMode: 'bilingual' })}
                    className={`flex-1 rounded px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                      data.languageMode === 'bilingual'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    EN + हिंदी
                  </button>
                </div>
              </div>

              <div>
                <div className={labelCls}>Document Font</div>
                <div className="flex rounded-md bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, fontStyle: 'sans' })}
                    className={`flex-1 rounded px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                      data.fontStyle === 'sans'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Official Sans
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, fontStyle: 'serif' })}
                    className={`flex-1 rounded px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                      data.fontStyle === 'serif'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Registry Serif
                  </button>
                </div>
              </div>
            </div>

            {data.languageMode === 'bilingual' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2">
                <label className="flex items-center gap-2 text-[12px] font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={autoHindi}
                    onChange={(e) => setAutoHindi(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#0B234A]"
                  />
                  Auto Hindi while typing (offline)
                </label>
                <button
                  type="button"
                  onClick={() => onChange(autoFillAllHindiFields(data))}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11.5px] font-medium text-[#0B234A] transition-colors hover:bg-slate-100 whitespace-nowrap"
                >
                  <Languages className="h-3.5 w-3.5" />
                  Fill All Hindi
                </button>
              </div>
            )}

            {data.noticeType !== 'EXAMINATION_REPORT' && !isLegalNotice && (
              <div>
                <div className={labelCls}>Template Layout</div>
                <div className="flex rounded-md bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        templateStyle: 'registry_objection',
                        headerLayout: 'compact_banner',
                      })
                    }
                    className={`flex-1 rounded px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                      data.templateStyle !== 'formal_3col'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Official Registry
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        templateStyle: 'formal_3col',
                        headerLayout: 'three_column_formal',
                        showHeaderLogo: true,
                      })
                    }
                    className={`flex-1 rounded px-2.5 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                      data.templateStyle === 'formal_3col'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Formal 3-Col
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-[12.5px] font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={data.showHeaderLogo}
                    onChange={(e) => onChange({ ...data, showHeaderLogo: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0B234A]"
                  />
                  Show Official Header Logos
                </label>
                {!(data.templateStyle === 'formal_3col' && data.noticeType !== 'EXAMINATION_REPORT') && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11.5px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Replace
                    </button>
                    {data.headerLogoUrl !== DEFAULT_HEADER_LOGO && (
                      <button
                        type="button"
                        onClick={() => onChange({ ...data, headerLogoUrl: DEFAULT_HEADER_LOGO })}
                        title="Reset to default IP India header"
                        aria-label="Reset header logo to default"
                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11.5px] font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLogoUpload(e, 'headerLogoUrl')}
                  className="hidden"
                />
                <input
                  ref={ipLogoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLogoUpload(e, 'ipIndiaLogoUrl')}
                  className="hidden"
                />
                <input
                  ref={emblemInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLogoUpload(e, 'govtEmblemUrl')}
                  className="hidden"
                />
              </div>

              {data.showHeaderLogo &&
                (data.templateStyle === 'formal_3col' &&
                data.noticeType !== 'EXAMINATION_REPORT' ? (
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded border border-slate-200 bg-white p-2">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[10.5px] font-semibold text-slate-600">
                          Left: IP India
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => ipLogoInputRef.current?.click()}
                            className="text-[10.5px] font-medium text-[#0044B8] hover:underline"
                          >
                            Upload
                          </button>
                          {data.ipIndiaLogoUrl !== DEFAULT_IP_INDIA_LOGO && (
                            <button
                              type="button"
                              onClick={() =>
                                onChange({ ...data, ipIndiaLogoUrl: DEFAULT_IP_INDIA_LOGO })
                              }
                              aria-label="Reset IP India logo"
                              className="text-slate-400 hover:text-slate-700"
                            >
                              <RotateCcw className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <img
                        src={data.ipIndiaLogoUrl || DEFAULT_IP_INDIA_LOGO}
                        alt="IP India logo preview"
                        className="mx-auto h-10 w-auto object-contain"
                      />
                    </div>
                    <div className="rounded border border-slate-200 bg-white p-2">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[10.5px] font-semibold text-slate-600">
                          Center: Govt Emblem
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => emblemInputRef.current?.click()}
                            className="text-[10.5px] font-medium text-[#0044B8] hover:underline"
                          >
                            Upload
                          </button>
                          {data.govtEmblemUrl !== DEFAULT_GOVT_EMBLEM && (
                            <button
                              type="button"
                              onClick={() =>
                                onChange({ ...data, govtEmblemUrl: DEFAULT_GOVT_EMBLEM })
                              }
                              aria-label="Reset Government emblem"
                              className="text-slate-400 hover:text-slate-700"
                            >
                              <RotateCcw className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <img
                        src={data.govtEmblemUrl || DEFAULT_GOVT_EMBLEM}
                        alt="Government emblem preview"
                        className="mx-auto h-10 w-auto object-contain"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <img
                      src={data.headerLogoUrl || DEFAULT_HEADER_LOGO}
                      alt="Header logo preview"
                      className="h-11 w-auto max-w-[230px] rounded border border-slate-200 bg-white object-contain p-0.5"
                    />
                    <select
                      aria-label="Header banner size"
                      value={data.headerLayout === 'full_banner' ? 'full_banner' : 'compact_banner'}
                      onChange={(e) =>
                        onChange({
                          ...data,
                          headerLayout: e.target.value as 'full_banner' | 'compact_banner',
                        })
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1.5 text-[12px] text-slate-700"
                    >
                      <option value="full_banner">Standard Height</option>
                      <option value="compact_banner">Compact Height</option>
                    </select>
                  </div>
                ))}
            </div>
          </div>
        )}
      </section>

      {/* 2. Office & Notice Metadata */}
      <section>
        <SectionHeader
          id="metadata"
          title="2. Registry Office & Dates"
          subtitle="Issuing office, notice date, and internal reference number"
        />
        {openSections.metadata && (
          <div className="grid grid-cols-2 items-end gap-3 pb-5 pt-1">
            <div>
              <label htmlFor="date-issuance" className={labelCls}>
                Date of Issuance{' '}
                <span className="font-normal text-slate-400">(all synced)</span>
              </label>
              <input
                id="date-issuance"
                type="text"
                value={data.metadata.dateOfIssuance}
                onChange={(e) => handleDateChange('dateOfIssuance', e.target.value)}
                placeholder="DD-MM-YYYY"
                className={`${inputCls} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="ref-number" className={labelCls}>
                Reference No.
              </label>
              <input
                id="ref-number"
                type="text"
                value={data.metadata.referenceNumber}
                onChange={(e) => updateMeta({ referenceNumber: e.target.value })}
                placeholder="TAT/2026/00123"
                className={`${inputCls} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="registry-office" className={labelCls}>
                Registry Office (EN)
              </label>
              <input
                id="registry-office"
                list="registry-office-list"
                type="text"
                value={data.metadata.registrarOffice}
                onChange={(e) => {
                  const nextEn = e.target.value.toUpperCase();
                  updateMeta({
                    registrarOffice: nextEn,
                    registrarOfficeHi: autoHindi
                      ? translateOfficeToHi(nextEn)
                      : data.metadata.registrarOfficeHi,
                  });
                }}
                placeholder="MUMBAI"
                className={inputCls}
              />
              <datalist id="registry-office-list">
                {REGISTRY_OFFICES.map((o) => (
                  <option key={o.en} value={o.en} />
                ))}
              </datalist>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label htmlFor="registry-office-hi" className="text-[12px] font-medium text-slate-700">
                  Registry Office (हिंदी)
                </label>
                <AutoHindiButton
                  ariaLabel="Auto-generate Hindi registry office"
                  onClick={() =>
                    updateMeta({
                      registrarOfficeHi: translateOfficeToHi(data.metadata.registrarOffice),
                    })
                  }
                />
              </div>
              <input
                id="registry-office-hi"
                type="text"
                value={data.metadata.registrarOfficeHi}
                onChange={(e) => updateMeta({ registrarOfficeHi: e.target.value })}
                placeholder="मुंबई"
                className={`${inputCls} doc-hi`}
              />
            </div>

            <div>
              <label htmlFor="running-timestamp" className={labelCls}>
                Top Timestamp
              </label>
              <input
                id="running-timestamp"
                type="text"
                value={data.metadata.runningHeaderTimestamp}
                onChange={(e) => handleDateChange('runningHeaderTimestamp', e.target.value)}
                placeholder="26/12/2026, 15:04"
                className={`${inputCls} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="running-title" className={labelCls}>
                Top Page Title
              </label>
              <input
                id="running-title"
                type="text"
                value={data.metadata.runningHeaderTitle}
                onChange={(e) => updateMeta({ runningHeaderTitle: e.target.value })}
                placeholder="Hearing Notice"
                className={inputCls}
              />
            </div>

            <div className="col-span-2">
              <label htmlFor="portal-url-footer" className={labelCls}>
                Bottom Portal URL
              </label>
              <input
                id="portal-url-footer"
                type="text"
                value={data.metadata.portalUrlFooter}
                onChange={(e) => updateMeta({ portalUrlFooter: e.target.value })}
                placeholder="https://tmrsearch.ipindia.gov.in/..."
                className={`${inputCls} font-mono text-[11.5px]`}
              />
            </div>

            <div className="col-span-2">
              <label htmlFor="global-examiner-name" className={labelCls}>
                Examiner Name (Signature Block)
              </label>
              <input
                id="global-examiner-name"
                type="text"
                value={data.examReport.examinerName}
                onChange={(e) =>
                  onChange({
                    ...data,
                    examReport: { ...data.examReport, examinerName: e.target.value },
                  })
                }
                placeholder="SUNIL S VARNEKAR"
                className={inputCls}
              />
            </div>

            <div className="col-span-2 grid grid-cols-2 gap-2 pt-1 text-[12px] text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.metadata.showRunningChrome}
                  onChange={(e) => updateMeta({ showRunningChrome: e.target.checked })}
                  className="h-3.5 w-3.5 accent-[#0B234A]"
                />
                Header / Footer Line
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.examReport.showMisrBox}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      examReport: { ...data.examReport, showMisrBox: e.target.checked },
                    })
                  }
                  className="h-3.5 w-3.5 accent-[#0B234A]"
                />
                MIS-R Yellow Bar
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.examReport.showExaminerBlock}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      examReport: { ...data.examReport, showExaminerBlock: e.target.checked },
                    })
                  }
                  className="h-3.5 w-3.5 accent-[#0B234A]"
                />
                Examiner Signature
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.examReport.showAssociatedMarksTable}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      examReport: {
                        ...data.examReport,
                        showAssociatedMarksTable: e.target.checked,
                      },
                    })
                  }
                  className="h-3.5 w-3.5 accent-[#0B234A]"
                />
                Associated Marks Table
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={data.action.showAbandonmentNote !== false}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      action: { ...data.action, showAbandonmentNote: e.target.checked },
                    })
                  }
                  className="h-3.5 w-3.5 accent-[#0B234A]"
                />
                Section 132 Note
              </label>
            </div>
          </div>
        )}
      </section>

      {/* 3. Applicant & Application Details */}
      <section>
        <SectionHeader
          id="applicant"
          title="3. Application & Brand Details"
          subtitle="Brand name, application number, class, and applicant address"
        />
        {openSections.applicant && (
          <div className="space-y-3 pb-5 pt-1">
            <div>
              <label htmlFor="brand-name" className={labelCls}>
                Brand Name
              </label>
              <input
                id="brand-name"
                type="text"
                value={data.applicant.brandName}
                onChange={(e) =>
                  isLegalNotice
                    ? handleLegalBrandChange(e.target.value)
                    : updateApplicant({ brandName: e.target.value })
                }
                placeholder="STICKERCON"
                className={`${inputCls} font-semibold`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="app-number" className={labelCls}>
                  Application Number
                </label>
                <input
                  id="app-number"
                  type="text"
                  value={data.applicant.applicationNumber}
                  onChange={(e) => updateApplicant({ applicationNumber: e.target.value })}
                  placeholder="8193063"
                  className={`${inputCls} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="tm-class" className={labelCls}>
                  Trademark Class (1–45)
                </label>
                <input
                  id="tm-class"
                  type="text"
                  value={data.applicant.trademarkClass}
                  onChange={(e) => updateApplicant({ trademarkClass: e.target.value })}
                  placeholder="35"
                  className={`${inputCls} tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="app-date" className={labelCls}>
                  Application Date
                </label>
                <input
                  id="app-date"
                  type="text"
                  value={data.applicant.applicationDate}
                  onChange={(e) => handleDateChange('applicationDate', e.target.value)}
                  placeholder="DD-MM-YYYY"
                  className={`${inputCls} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="used-since" className={labelCls}>
                  Used Since
                </label>
                <input
                  id="used-since"
                  type="text"
                  value={data.applicant.usedSince}
                  onChange={(e) => updateApplicant({ usedSince: e.target.value })}
                  placeholder="PROPOSED TO BE USED"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="applicant-name" className={labelCls}>
                Applicant / Proprietor Name <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="applicant-name"
                type="text"
                value={data.applicant.applicantName}
                onChange={(e) => updateApplicant({ applicantName: e.target.value })}
                placeholder="Leave blank to show 'Dear Applicant,'"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="applicant-address" className={labelCls}>
                Applicant Address <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="applicant-address"
                rows={2}
                value={data.applicant.applicantAddress}
                onChange={(e) => updateApplicant({ applicantAddress: e.target.value })}
                placeholder="123, Business Park, New Delhi - 110001"
                className={inputCls}
              />
            </div>

            {data.noticeType === 'EXAMINATION_REPORT' && (
              <div>
                <label htmlFor="goods-desc" className={labelCls}>
                  Goods / Services Description
                </label>
                <textarea
                  id="goods-desc"
                  rows={3}
                  value={data.applicant.goodsDescription}
                  onChange={(e) => updateApplicant({ goodsDescription: e.target.value })}
                  className={inputCls}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. Conditional Section Details */}
      {data.noticeType === 'SECTION_11_REVIEW' && (
        <section>
          <SectionHeader
            id="grounds"
            title="4. Section 11 — Cited Trademark"
            subtitle="Earlier conflicting trademark and similarity grounds"
          />
          {openSections.grounds && (
            <div className="space-y-3 pb-5 pt-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="earlier-mark" className={labelCls}>
                    Earlier Cited Trademark
                  </label>
                  <input
                    id="earlier-mark"
                    type="text"
                    value={data.section11.earlierCitedTrademark}
                    onChange={(e) => updateSection11({ earlierCitedTrademark: e.target.value })}
                    placeholder="STICKEROO"
                    className={`${inputCls} font-semibold`}
                  />
                </div>
                <div>
                  <label htmlFor="earlier-app-no" className={labelCls}>
                    Earlier Application No.
                  </label>
                  <input
                    id="earlier-app-no"
                    type="text"
                    value={data.section11.earlierApplicationNumber}
                    onChange={(e) => updateSection11({ earlierApplicationNumber: e.target.value })}
                    placeholder="6999461"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="similarity-en" className={labelCls}>
                  Similarity Concern (EN)
                </label>
                <input
                  id="similarity-en"
                  type="text"
                  value={data.section11.similarityConcern}
                  onChange={(e) => {
                    const nextEn = e.target.value;
                    updateSection11({
                      similarityConcern: nextEn,
                      similarityConcernHi: autoHindi
                        ? translateSimilarityToHi(nextEn)
                        : data.section11.similarityConcernHi,
                    });
                  }}
                  className={inputCls}
                />
              </div>
              {data.languageMode === 'bilingual' && (
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="similarity-hi" className="text-[12px] font-medium text-slate-700">
                      समानता का आधार (हिंदी)
                    </label>
                    <AutoHindiButton
                      ariaLabel="Auto-generate Hindi similarity concern"
                      onClick={() =>
                        updateSection11({
                          similarityConcernHi: translateSimilarityToHi(
                            data.section11.similarityConcern,
                          ),
                        })
                      }
                    />
                  </div>
                  <textarea
                    id="similarity-hi"
                    rows={2}
                    value={data.section11.similarityConcernHi}
                    onChange={(e) => updateSection11({ similarityConcernHi: e.target.value })}
                    className={`${inputCls} doc-hi`}
                  />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {data.noticeType === 'SECTION_9_REVIEW' && (
        <section>
          <SectionHeader
            id="grounds"
            title="4. Section 9 — Absolute Grounds"
            subtitle="Sub-section and lack of distinctiveness reasoning"
          />
          {openSections.grounds && (
            <div className="space-y-3 pb-5 pt-1">
              <div>
                <label htmlFor="sec9-sub" className={labelCls}>
                  Sub-Section
                </label>
                <select
                  id="sec9-sub"
                  value={data.section9.subSection}
                  onChange={(e) => updateSection9({ subSection: e.target.value })}
                  className={inputCls}
                >
                  <option value="Section 9(1)(a)">Section 9(1)(a) — Devoid of distinctive character</option>
                  <option value="Section 9(1)(b)">Section 9(1)(b) — Descriptive / Geographical</option>
                  <option value="Section 9(1)(c)">Section 9(1)(c) — Customary in trade</option>
                </select>
              </div>
              <div>
                <label htmlFor="sec9-reason-en" className={labelCls}>
                  Lack of Distinctiveness Reason (EN)
                </label>
                <textarea
                  id="sec9-reason-en"
                  rows={3}
                  value={data.section9.lackOfDistinctivenessReason}
                  onChange={(e) => {
                    const nextEn = e.target.value;
                    updateSection9({
                      lackOfDistinctivenessReason: nextEn,
                      lackOfDistinctivenessReasonHi: autoHindi
                        ? translateSection9ReasonToHi(nextEn)
                        : data.section9.lackOfDistinctivenessReasonHi,
                    });
                  }}
                  className={inputCls}
                />
              </div>
              {data.languageMode === 'bilingual' && (
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="sec9-reason-hi" className="text-[12px] font-medium text-slate-700">
                      आपत्ति का कारण (हिंदी)
                    </label>
                    <AutoHindiButton
                      ariaLabel="Auto-generate Hindi Section 9 reason"
                      onClick={() =>
                        updateSection9({
                          lackOfDistinctivenessReasonHi: translateSection9ReasonToHi(
                            data.section9.lackOfDistinctivenessReason,
                          ),
                        })
                      }
                    />
                  </div>
                  <textarea
                    id="sec9-reason-hi"
                    rows={3}
                    value={data.section9.lackOfDistinctivenessReasonHi}
                    onChange={(e) =>
                      updateSection9({ lackOfDistinctivenessReasonHi: e.target.value })
                    }
                    className={`${inputCls} doc-hi`}
                  />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {data.noticeType === 'EXAMINER_APPROVAL' && (
        <section>
          <SectionHeader
            id="grounds"
            title="4. Approval & Next Stage"
            subtitle="Journal publication stage and registration formalities list"
          />
          {openSections.grounds && (
            <div className="space-y-3 pb-5 pt-1">
              <div>
                <label htmlFor="next-stage" className={labelCls}>
                  Next Stage (EN)
                </label>
                <input
                  id="next-stage"
                  type="text"
                  value={data.approval.nextStageEn}
                  onChange={(e) => {
                    const nextEn = e.target.value;
                    onChange({
                      ...data,
                      approval: {
                        ...data.approval,
                        nextStageEn: nextEn,
                        nextStageHi: autoHindi
                          ? translateNextStageToHi(nextEn)
                          : data.approval.nextStageHi,
                      },
                    });
                  }}
                  className={inputCls}
                />
              </div>

              {data.languageMode === 'bilingual' && (
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="next-stage-hi" className="text-[12px] font-medium text-slate-700">
                      अगला चरण (हिंदी)
                    </label>
                    <AutoHindiButton
                      ariaLabel="Auto-generate Hindi next stage"
                      onClick={() =>
                        onChange({
                          ...data,
                          approval: {
                            ...data.approval,
                            nextStageHi: translateNextStageToHi(data.approval.nextStageEn),
                          },
                        })
                      }
                    />
                  </div>
                  <input
                    id="next-stage-hi"
                    type="text"
                    value={data.approval.nextStageHi}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        approval: { ...data.approval, nextStageHi: e.target.value },
                      })
                    }
                    className={`${inputCls} doc-hi`}
                  />
                </div>
              )}

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-slate-700">
                    Formalities Checklist
                  </span>
                  <button
                    type="button"
                    onClick={addApprovalStep}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0044B8] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add step
                  </button>
                </div>
                {data.approval.formalities.map((step, i) => (
                  <div key={step.id} className="space-y-1.5 rounded border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500">
                        Item {i + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeApprovalStep(step.id)}
                        aria-label={`Remove formality step ${i + 1}`}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={step.en}
                      onChange={(e) => updateApprovalStep(step.id, 'en', e.target.value)}
                      placeholder="English formality text"
                      className={inputCls}
                    />
                    {data.languageMode === 'bilingual' && (
                      <div>
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-slate-500">
                            हिंदी अनुवाद
                          </span>
                          <AutoHindiButton
                            ariaLabel={`Auto-generate Hindi for formality step ${i + 1}`}
                            onClick={() =>
                              updateApprovalStep(step.id, 'hi', translateFormalityToHi(step.en))
                            }
                          />
                        </div>
                        <input
                          type="text"
                          value={step.hi}
                          onChange={(e) => updateApprovalStep(step.id, 'hi', e.target.value)}
                          placeholder="हिंदी अनुवाद"
                          className={`${inputCls} doc-hi`}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {data.noticeType === 'EXAMINATION_REPORT' && (
        <section>
          <SectionHeader
            id="exam"
            title="4. Examination Report & Cited Marks"
            subtitle="Formality requirements, examiner details, and search report table"
          />
          {openSections.exam && (
            <div className="space-y-4 pb-5 pt-1">
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-[12.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={data.examReport.includeSection9Substantive}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        examReport: {
                          ...data.examReport,
                          includeSection9Substantive: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#0B234A]"
                  />
                  Include Sec 9(1)(b)
                </label>
                <label className="flex items-center gap-2 text-[12.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={data.examReport.includeSection11Substantive}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        examReport: {
                          ...data.examReport,
                          includeSection11Substantive: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#0B234A]"
                  />
                  Include Sec 11(1)
                </label>
                <label className="flex items-center gap-2 text-[12.5px] text-slate-800">
                  <input
                    type="checkbox"
                    checked={data.examReport.showSearchReport}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        examReport: {
                          ...data.examReport,
                          showSearchReport: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#0B234A]"
                  />
                  Search Report Page
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="examiner-name" className={labelCls}>
                    Examiner Name
                  </label>
                  <input
                    id="examiner-name"
                    type="text"
                    value={data.examReport.examinerName}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        examReport: { ...data.examReport, examinerName: e.target.value },
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="exam-code" className={labelCls}>
                    Report Code
                  </label>
                  <input
                    id="exam-code"
                    type="text"
                    value={data.metadata.examinationReportCode}
                    onChange={(e) => updateMeta({ examinationReportCode: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-slate-700">
                    Formality Requirements
                  </span>
                  <button
                    type="button"
                    onClick={addFormalityItem}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0044B8] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add item
                  </button>
                </div>
                {data.examReport.formalityItems.map((item, idx) => (
                  <div key={`fi-${idx}`} className="flex items-start gap-1.5">
                    <textarea
                      rows={2}
                      value={item}
                      onChange={(e) => updateFormalityItem(idx, e.target.value)}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() => removeFormalityItem(idx)}
                      aria-label={`Remove formality item ${idx + 1}`}
                      className="mt-2 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-slate-700">
                    Cited Marks Table ({data.examReport.citedMarks.length})
                  </span>
                  <button
                    type="button"
                    onClick={addCitedMark}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0044B8] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add mark
                  </button>
                </div>
                {data.examReport.citedMarks.map((row, idx) => (
                  <div key={row.id} className="space-y-2 rounded border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-600">
                        Cited Mark #{idx + 1}: {row.similarMark || 'New'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCitedMark(row.id)}
                        aria-label={`Remove cited mark ${idx + 1}`}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Similar Mark"
                        value={row.similarMark}
                        onChange={(e) => updateCitedMark(row.id, { similarMark: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        type="text"
                        placeholder="App No."
                        value={row.applicationNo}
                        onChange={(e) => updateCitedMark(row.id, { applicationNo: e.target.value })}
                        className={`${inputCls} tabular-nums`}
                      />
                      <input
                        type="text"
                        placeholder="App Date"
                        value={row.applicationDate}
                        onChange={(e) => updateCitedMark(row.id, { applicationDate: e.target.value })}
                        className={`${inputCls} tabular-nums`}
                      />
                      <input
                        type="text"
                        placeholder="Status"
                        value={row.currentStatus}
                        onChange={(e) => updateCitedMark(row.id, { currentStatus: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Proprietor Name & Address"
                      value={row.proprietor}
                      onChange={(e) => updateCitedMark(row.id, { proprietor: e.target.value })}
                      className={inputCls}
                    />
                    <textarea
                      rows={2}
                      placeholder="Goods & Services Description"
                      value={row.goodsDescription}
                      onChange={(e) => updateCitedMark(row.id, { goodsDescription: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {isLegalNotice && (
        <section>
          <SectionHeader
            id="grounds"
            title={
              data.noticeType === 'SECTION_29_INFRINGEMENT'
                ? '4. Section 29 — Infringement Notice Details'
                : '4. Section 27(2) — Passing Off Notice Details'
            }
            subtitle="Opposite party, registration/prior user details, subject, and advocate signature"
          />
          {openSections.grounds && (
            <div className="space-y-3 pb-5 pt-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ln-brand-name" className={labelCls}>
                    Brand Name (e.g. ROVONO)
                  </label>
                  <input
                    id="ln-brand-name"
                    type="text"
                    value={data.applicant.brandName}
                    onChange={(e) => handleLegalBrandChange(e.target.value)}
                    placeholder="ROVONO"
                    className={`${inputCls} font-semibold`}
                  />
                </div>
                <div>
                  <label htmlFor="ln-tm-class" className={labelCls}>
                    Trademark Class
                  </label>
                  <input
                    id="ln-tm-class"
                    type="text"
                    value={data.applicant.trademarkClass}
                    onChange={(e) => updateApplicant({ trademarkClass: e.target.value })}
                    placeholder="35"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ln-opposite-name" className={labelCls}>
                  Opposite Party / Infringing Entity
                </label>
                <input
                  id="ln-opposite-name"
                  type="text"
                  value={data.legalNotice?.oppositePartyName || ''}
                  onChange={(e) => updateLegalNotice({ oppositePartyName: e.target.value })}
                  placeholder="[Name of Opposite Party / Infringing Entity]"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="ln-opposite-addr" className={labelCls}>
                  Opposite Party Address
                </label>
                <textarea
                  id="ln-opposite-addr"
                  rows={2}
                  value={data.legalNotice?.oppositePartyAddress || ''}
                  onChange={(e) => updateLegalNotice({ oppositePartyAddress: e.target.value })}
                  placeholder="[Complete Address]"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ln-reg-no" className={labelCls}>
                    {data.noticeType === 'SECTION_29_INFRINGEMENT'
                      ? 'Registration No.'
                      : 'Application No. (Optional)'}
                  </label>
                  <input
                    id="ln-reg-no"
                    type="text"
                    value={data.legalNotice?.registrationNumber || ''}
                    onChange={(e) => updateLegalNotice({ registrationNumber: e.target.value })}
                    placeholder={
                      data.noticeType === 'SECTION_29_INFRINGEMENT'
                        ? '[Registration Number]'
                        : '[If Applicable]'
                    }
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="ln-compliance" className={labelCls}>
                    Time for Compliance
                  </label>
                  <input
                    id="ln-compliance"
                    type="text"
                    value={data.legalNotice?.complianceDays || ''}
                    onChange={(e) => updateLegalNotice({ complianceDays: e.target.value })}
                    placeholder="7 (Seven) days"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ln-proprietor" className={labelCls}>
                  {data.noticeType === 'SECTION_29_INFRINGEMENT'
                    ? 'Registered Proprietor / Client Name'
                    : 'Prior User / Proprietor Name'}
                </label>
                <input
                  id="ln-proprietor"
                  type="text"
                  value={data.legalNotice?.proprietorName || ''}
                  onChange={(e) => updateLegalNotice({ proprietorName: e.target.value })}
                  placeholder="[Client / Applicant Name]"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="ln-subject" className={labelCls}>
                  Subject Line (EN)
                </label>
                <textarea
                  id="ln-subject"
                  rows={2}
                  value={data.legalNotice?.subject || ''}
                  onChange={(e) => {
                    const nextEn = e.target.value;
                    updateLegalNotice({
                      subject: nextEn,
                      subjectHi: autoHindi
                        ? translateLegalTextToHi(nextEn)
                        : data.legalNotice?.subjectHi,
                    });
                  }}
                  className={inputCls}
                />
              </div>

              {data.languageMode === 'bilingual' && (
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="ln-subject-hi" className="text-[12px] font-medium text-slate-700">
                      विषय (हिंदी)
                    </label>
                    <AutoHindiButton
                      ariaLabel="Auto-generate Hindi subject line"
                      onClick={() =>
                        updateLegalNotice({
                          subjectHi: translateLegalTextToHi(data.legalNotice?.subject || ''),
                        })
                      }
                    />
                  </div>
                  <textarea
                    id="ln-subject-hi"
                    rows={2}
                    value={data.legalNotice?.subjectHi || ''}
                    onChange={(e) => updateLegalNotice({ subjectHi: e.target.value })}
                    className={`${inputCls} doc-hi`}
                  />
                </div>
              )}

              <div className="border-t border-slate-200 pt-3 space-y-2.5">
                <div className="text-[12px] font-semibold text-slate-800">
                  Authorised Legal Representative
                </div>
                <div>
                  <label htmlFor="ln-advocate" className={labelCls}>
                    Name of Advocate / Representative
                  </label>
                  <input
                    id="ln-advocate"
                    type="text"
                    value={data.legalNotice?.advocateName || ''}
                    onChange={(e) => updateLegalNotice({ advocateName: e.target.value })}
                    placeholder="[Name of Advocate / Legal Representative]"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="ln-office" className={labelCls}>
                    Office / Organisation Name
                  </label>
                  <input
                    id="ln-office"
                    type="text"
                    value={data.legalNotice?.officeName || ''}
                    onChange={(e) => updateLegalNotice({ officeName: e.target.value })}
                    placeholder="[Office / Organisation Name]"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="ln-contact" className={labelCls}>
                    Address and Contact Details
                  </label>
                  <textarea
                    id="ln-contact"
                    rows={2}
                    value={data.legalNotice?.advocateContact || ''}
                    onChange={(e) => updateLegalNotice({ advocateContact: e.target.value })}
                    placeholder="[Address and Contact Details]"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 5. Financial & Deadline Details */}
      {data.noticeType !== 'EXAMINER_APPROVAL' && (
        <section>
          <SectionHeader
            id="financial"
            title={
              data.noticeType === 'EXAMINATION_REPORT'
                ? '5. Response Timeline'
                : isLegalNotice
                  ? '5. Claim Amount & Response Timeline'
                  : '5. Charges & Response Timeline'
            }
            subtitle="Auto-converts rupees into official English and Hindi words"
          />
          {openSections.financial && (
            <div className="space-y-3 pb-5 pt-1">
              {data.noticeType !== 'EXAMINATION_REPORT' && (
                <>
                  <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2">
                    <label
                      htmlFor="toggle-show-amount"
                      className="cursor-pointer text-[12.5px] font-medium text-slate-800"
                    >
                      {isLegalNotice ? 'Show Claim Amount in PDF' : 'Show Amount / Charges in PDF'}
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-[11.5px] font-medium text-slate-600">
                        {data.financial.showAmount !== false ? 'On' : 'Off'}
                      </span>
                      <button
                        id="toggle-show-amount"
                        type="button"
                        role="switch"
                        aria-checked={data.financial.showAmount !== false}
                        aria-label={
                          isLegalNotice
                            ? 'Show Claim Amount in PDF'
                            : 'Show Amount / Charges in PDF'
                        }
                        onClick={() =>
                          onChange({
                            ...data,
                            financial: {
                              ...data.financial,
                              showAmount: data.financial.showAmount === false,
                            },
                          })
                        }
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#0044B8]/25 ${
                          data.financial.showAmount !== false ? 'bg-[#0B234A]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                            data.financial.showAmount !== false
                              ? 'translate-x-[18px]'
                              : 'translate-x-[3px]'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {data.financial.showAmount !== false && (
                    <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="fee-amount" className={labelCls}>
                        Fee Amount (₹)
                      </label>
                      <input
                        id="fee-amount"
                        type="text"
                        inputMode="numeric"
                        value={String(data.financial.amountNumeric)}
                        onChange={(e) => updateAmount(e.target.value)}
                        className={`${inputCls} font-semibold tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor="fee-label-type" className={labelCls}>
                        Fee Label
                      </label>
                      <select
                        id="fee-label-type"
                        value={data.financial.feeLabelType}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            financial: {
                              ...data.financial,
                              feeLabelType: e.target.value as 'government' | 'professional',
                            },
                          })
                        }
                        className={inputCls}
                      >
                        <option value="professional">Professional Service Charge</option>
                        <option value="government">Government Fee Charge</option>
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-[12px] text-slate-700">
                    <input
                      type="checkbox"
                      checked={data.financial.autoGenerateWords}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        onChange({
                          ...data,
                          financial: {
                            ...data.financial,
                            autoGenerateWords: checked,
                            chargeInWordsEn: checked
                              ? numberToIndianWordsEn(data.financial.amountNumeric)
                              : data.financial.chargeInWordsEn,
                            chargeInWordsHi: checked
                              ? numberToIndianWordsHi(data.financial.amountNumeric)
                              : data.financial.chargeInWordsHi,
                          },
                        });
                      }}
                      className="h-4 w-4 accent-[#0B234A]"
                    />
                    Auto-convert amount into English &amp; Hindi words
                  </label>

                  <div>
                    <label htmlFor="charge-words-en" className={labelCls}>
                      Amount in Words (EN)
                    </label>
                    <input
                      id="charge-words-en"
                      type="text"
                      value={data.financial.chargeInWordsEn}
                      onChange={(e) =>
                        onChange({
                          ...data,
                          financial: {
                            ...data.financial,
                            autoGenerateWords: false,
                            chargeInWordsEn: e.target.value,
                          },
                        })
                      }
                      className={inputCls}
                    />
                  </div>

                  {data.languageMode === 'bilingual' && (
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <label htmlFor="charge-words-hi" className="text-[12px] font-medium text-slate-700">
                          राशि शब्दों में (हिंदी)
                        </label>
                        <AutoHindiButton
                          ariaLabel="Auto-generate Hindi amount in words"
                          onClick={() =>
                            onChange({
                              ...data,
                              financial: {
                                ...data.financial,
                                chargeInWordsHi: numberToIndianWordsHi(
                                  data.financial.amountNumeric,
                                ),
                              },
                            })
                          }
                        />
                      </div>
                      <input
                        id="charge-words-hi"
                        type="text"
                        value={data.financial.chargeInWordsHi}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            financial: {
                              ...data.financial,
                              autoGenerateWords: false,
                              chargeInWordsHi: e.target.value,
                            },
                          })
                        }
                        className={`${inputCls} doc-hi`}
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="payment-instruction" className={labelCls}>
                      Payment Instruction (EN)
                    </label>
                    <input
                      id="payment-instruction"
                      type="text"
                      value={data.financial.paymentInstructionEn}
                      onChange={(e) => {
                        const nextEn = e.target.value;
                        onChange({
                          ...data,
                          financial: {
                            ...data.financial,
                            paymentInstructionEn: nextEn,
                            paymentInstructionHi: autoHindi
                              ? translatePaymentInstructionToHi(nextEn)
                              : data.financial.paymentInstructionHi,
                          },
                        });
                      }}
                      className={inputCls}
                    />
                  </div>

                  {data.languageMode === 'bilingual' && (
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <label htmlFor="payment-instruction-hi" className="text-[12px] font-medium text-slate-700">
                          भुगतान निर्देश (हिंदी)
                        </label>
                        <AutoHindiButton
                          ariaLabel="Auto-generate Hindi payment instruction"
                          onClick={() =>
                            onChange({
                              ...data,
                              financial: {
                                ...data.financial,
                                paymentInstructionHi: translatePaymentInstructionToHi(
                                  data.financial.paymentInstructionEn,
                                ),
                              },
                            })
                          }
                        />
                      </div>
                      <input
                        id="payment-instruction-hi"
                        type="text"
                        value={data.financial.paymentInstructionHi}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            financial: {
                              ...data.financial,
                              paymentInstructionHi: e.target.value,
                            },
                          })
                        }
                        className={`${inputCls} doc-hi`}
                      />
                    </div>
                  )}
                    </>
                  )}
                </>
              )}

              <div className="grid grid-cols-2 items-end gap-3">
                <div>
                  <label htmlFor="time-limit-en" className={labelCls}>
                    Response Time Limit (EN)
                  </label>
                  <input
                    id="time-limit-en"
                    type="text"
                    value={data.action.responseTimeLimitEn}
                    onChange={(e) => {
                      const nextEn = e.target.value;
                      onChange({
                        ...data,
                        action: {
                          ...data.action,
                          responseTimeLimitEn: nextEn,
                          responseTimeLimitHi: autoHindi
                            ? translateTimeLimitToHi(nextEn)
                            : data.action.responseTimeLimitHi,
                        },
                      });
                    }}
                    placeholder="24 hours"
                    className={inputCls}
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="time-limit-hi" className="text-[12px] font-medium text-slate-700">
                      समय सीमा (हिंदी)
                    </label>
                    <AutoHindiButton
                      ariaLabel="Auto-generate Hindi response time limit"
                      onClick={() =>
                        onChange({
                          ...data,
                          action: {
                            ...data.action,
                            responseTimeLimitHi: translateTimeLimitToHi(
                              data.action.responseTimeLimitEn,
                            ),
                          },
                        })
                      }
                    />
                  </div>
                  <input
                    id="time-limit-hi"
                    type="text"
                    value={data.action.responseTimeLimitHi}
                    onChange={(e) =>
                      onChange({
                        ...data,
                        action: { ...data.action, responseTimeLimitHi: e.target.value },
                      })
                    }
                    placeholder="24 घंटे"
                    className={`${inputCls} doc-hi`}
                  />
                </div>
              </div>

              {!isLegalNotice && (
                <div className="space-y-2.5 rounded-md border border-slate-200 bg-slate-50/70 p-3">
                  <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-slate-800">
                    <span className="flex items-center gap-2">
                      <input
                        id="toggle-abandonment-note"
                        type="checkbox"
                        checked={data.action.showAbandonmentNote !== false}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            action: { ...data.action, showAbandonmentNote: e.target.checked },
                          })
                        }
                        className="h-4 w-4 accent-[#0B234A]"
                      />
                      Section 132 Abandonment Warning Note
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {data.action.showAbandonmentNote !== false ? 'On' : 'Off'}
                    </span>
                  </label>

                  {data.action.showAbandonmentNote !== false && (
                    <div className="space-y-2.5 pt-1">
                      <div>
                        <label htmlFor="abandonment-note-en" className={labelCls}>
                          Warning Note (EN)
                        </label>
                        <textarea
                          id="abandonment-note-en"
                          rows={3}
                          value={data.action.abandonmentNoteEn}
                          onChange={(e) => {
                            const nextEn = e.target.value;
                            onChange({
                              ...data,
                              action: {
                                ...data.action,
                                abandonmentNoteEn: nextEn,
                                abandonmentNoteHi: autoHindi
                                  ? translateAbandonmentNoteToHi(nextEn)
                                  : data.action.abandonmentNoteHi,
                              },
                            });
                          }}
                          className={inputCls}
                        />
                      </div>
                      {data.languageMode === 'bilingual' && (
                        <div>
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <label
                              htmlFor="abandonment-note-hi"
                              className="text-[12px] font-medium text-slate-700"
                            >
                              चेतावनी नोट (हिंदी)
                            </label>
                            <AutoHindiButton
                              ariaLabel="Auto-generate Hindi Section 132 warning note"
                              onClick={() =>
                                onChange({
                                  ...data,
                                  action: {
                                    ...data.action,
                                    abandonmentNoteHi: translateAbandonmentNoteToHi(
                                      data.action.abandonmentNoteEn,
                                    ),
                                  },
                                })
                              }
                            />
                          </div>
                          <textarea
                            id="abandonment-note-hi"
                            rows={3}
                            value={data.action.abandonmentNoteHi}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                action: { ...data.action, abandonmentNoteHi: e.target.value },
                              })
                            }
                            className={`${inputCls} doc-hi`}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 6. Supporting Documents Checklist */}
      {(data.noticeType === 'SECTION_11_REVIEW' || data.noticeType === 'SECTION_9_REVIEW') && (
        <section>
          <SectionHeader
            id="documents"
            title="6. Supporting Documents"
            subtitle="Editable checklist · supports [BRAND_NAME] auto-replacement"
          />
          {openSections.documents && (
            <div className="space-y-2.5 pb-5 pt-1">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={addSupportingDoc}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0044B8] hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add document requirement
                </button>
              </div>
              {data.action.supportingDocuments.map((doc, idx) => (
                <div key={doc.id} className="space-y-1.5 rounded border border-slate-200 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Bullet {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSupportingDoc(doc.id)}
                      aria-label={`Remove supporting document ${idx + 1}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={doc.en}
                    onChange={(e) => updateSupportingDoc(doc.id, 'en', e.target.value)}
                    placeholder="English requirement (use [BRAND_NAME] for auto-fill)"
                    className={inputCls}
                  />
                  {data.languageMode === 'bilingual' && (
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-slate-500">
                          हिंदी अनुवाद
                        </span>
                        <AutoHindiButton
                          ariaLabel={`Auto-generate Hindi for document ${idx + 1}`}
                          onClick={() =>
                            updateSupportingDoc(doc.id, 'hi', translateSupportingDocToHi(doc.en))
                          }
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={doc.hi}
                        onChange={(e) => updateSupportingDoc(doc.id, 'hi', e.target.value)}
                        placeholder="हिंदी अनुवाद"
                        className={`${inputCls} doc-hi`}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
