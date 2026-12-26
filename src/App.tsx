import { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  FileCode2,
  Loader2,
  Printer,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DraftsPanel } from './components/DraftsPanel';
import { JsonWorkbench } from './components/JsonWorkbench';
import { NoticeForm } from './components/NoticeForm';
import { NoticePreview } from './components/NoticePreview';
import { PdfSecurityModal } from './components/PdfSecurityModal';
import {
  NOTICE_PRESETS,
  STICKERCON_SECTION_11,
  ZOARF_BILINGUAL_PRESET,
} from './data/presets';
import type { NoticeData, SavedDraft } from './types/notice';
import {
  generateFormalThreeColHtml,
  generatePlainTextNotice,
  generateStandaloneHtml,
  getNoticeTitle,
} from './utils/noticeLogic';
import { buildPdfFileName, exportNoticeToPdf, type ExportPdfResult } from './utils/pdfExport';
import {
  DEFAULT_PDF_SECURITY_CONFIG,
  loadIntegrityRecords,
  type PdfIntegrityRecord,
  type PdfSecurityConfig,
} from './utils/pdfSecurity';

type ActiveTab = 'builder' | 'json' | 'drafts';
type MobilePane = 'form' | 'preview';

const STORAGE_ACTIVE_KEY = 'trademarkapply_active_notice_v4';
const STORAGE_DRAFTS_KEY = 'trademarkapply_drafts_v1';

function loadInitialNotice(): NoticeData {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (!raw) return ZOARF_BILINGUAL_PRESET;
    const parsed = JSON.parse(raw) as Partial<NoticeData>;
    if (!parsed || !parsed.metadata || !parsed.applicant) return ZOARF_BILINGUAL_PRESET;
    return {
      ...STICKERCON_SECTION_11,
      ...parsed,
      metadata: { ...STICKERCON_SECTION_11.metadata, ...parsed.metadata },
      applicant: { ...STICKERCON_SECTION_11.applicant, ...parsed.applicant },
      section11: { ...STICKERCON_SECTION_11.section11, ...parsed.section11 },
      section9: { ...STICKERCON_SECTION_11.section9, ...parsed.section9 },
      financial: { ...STICKERCON_SECTION_11.financial, ...parsed.financial },
      action: { ...STICKERCON_SECTION_11.action, ...parsed.action },
      approval: { ...STICKERCON_SECTION_11.approval, ...parsed.approval },
      examReport: { ...STICKERCON_SECTION_11.examReport, ...parsed.examReport },
      legalNotice: { ...STICKERCON_SECTION_11.legalNotice!, ...parsed.legalNotice },
    };
  } catch {
    return ZOARF_BILINGUAL_PRESET;
  }
}

function loadInitialDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedDraft[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [notice, setNotice] = useState<NoticeData>(loadInitialNotice);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('zoarf-bilingual');
  const [drafts, setDrafts] = useState<SavedDraft[]>(loadInitialDrafts);
  const [activeTab, setActiveTab] = useState<ActiveTab>('builder');
  const [mobilePane, setMobilePane] = useState<MobilePane>('form');
  const [zoom, setZoom] = useState<number>(0.78);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [toast, setToast] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfSecurityConfig, setPdfSecurityConfig] = useState<PdfSecurityConfig>(
    DEFAULT_PDF_SECURITY_CONFIG,
  );
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [latestPdfExport, setLatestPdfExport] = useState<ExportPdfResult | null>(null);
  const [integrityRecords, setIntegrityRecords] = useState<PdfIntegrityRecord[]>(
    loadIntegrityRecords,
  );

  const previewRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(notice));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [notice]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRAFTS_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [drafts]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const flashToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  const handleSaveDraft = () => {
    const now = new Date();
    const formatted = now.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    const draft: SavedDraft = {
      id: `draft-${Date.now()}`,
      label: notice.applicant.brandName || 'Untitled Notice',
      savedAt: formatted,
      data: structuredClone(notice),
    };
    setDrafts((prev) => [draft, ...prev]);
    flashToast(`Saved "${draft.label}" to Drafts.`);
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    flashToast('Draft deleted.');
  };

  const handleLoadData = (next: NoticeData) => {
    setNotice(structuredClone(next));
    setActiveTab('builder');
    setMobilePane('preview');
    flashToast(`Loaded ${next.applicant.brandName || 'template'}.`);
  };

  const handleCopyText = async () => {
    const text = generatePlainTextNotice(notice);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      flashToast('Formatted notice text copied.');
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      flashToast('Clipboard permission blocked.');
    }
  };

  const handleDownloadHtml = () => {
    const titleText = `${notice.applicant.brandName || 'Trademark'} - ${getNoticeTitle(notice.noticeType).en}`;
    let html: string;
    if (notice.templateStyle === 'formal_3col' && notice.noticeType !== 'EXAMINATION_REPORT') {
      html = generateFormalThreeColHtml(notice, window.location.origin);
    } else {
      const inner = previewRef.current?.innerHTML || '';
      if (!inner) {
        setActiveTab('builder');
        flashToast('Switch to Builder to export HTML.');
        return;
      }
      html = generateStandaloneHtml(notice, inner, titleText);
    }
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeBrand = (notice.applicant.brandName || 'notice')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.download = `trademark-notice-${safeBrand}.html`;
    a.click();
    URL.revokeObjectURL(url);
    flashToast('HTML document downloaded.');
  };

  const handlePrint = () => {
    if (activeTab !== 'builder') {
      setActiveTab('builder');
      window.setTimeout(() => window.print(), 140);
      return;
    }
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (generatingPdf) return;
    if (activeTab !== 'builder') {
      setActiveTab('builder');
      await new Promise((r) => window.setTimeout(r, 180));
    }
    const target = previewRef.current;
    if (!target) {
      flashToast('Preview not ready yet. Please try again.');
      return;
    }
    // Temporarily reveal preview container on mobile while capturing if hidden
    const previewSection = target.closest<HTMLElement>('[aria-label="Live A4 notice preview"]');
    const wasHidden = previewSection?.classList.contains('hidden');
    if (wasHidden && previewSection) {
      previewSection.classList.remove('hidden');
      previewSection.style.position = 'fixed';
      previewSection.style.left = '-9999px';
      previewSection.style.top = '0';
      previewSection.style.display = 'block';
    }

    setGeneratingPdf(true);
    try {
      const fileName = buildPdfFileName(notice);
      const titleInfo = getNoticeTitle(notice.noticeType);
      const result = await exportNoticeToPdf(target, fileName, {
        securityConfig: pdfSecurityConfig,
        noticeTitle: `${notice.applicant.brandName || 'Trademark'} — ${titleInfo.en}`,
        noticeSubject: notice.legalNotice?.subject || titleInfo.en,
      });
      setLatestPdfExport(result);
      setIntegrityRecords(loadIntegrityRecords());
      flashToast(
        pdfSecurityConfig.enabled
          ? `Downloaded ${fileName} (protected · ${result.record.documentId})`
          : `Downloaded ${fileName}`,
      );
    } catch {
      flashToast('Could not generate PDF. Opening print dialog instead.');
      window.print();
    } finally {
      if (wasHidden && previewSection) {
        previewSection.classList.add('hidden');
        previewSection.style.position = '';
        previewSection.style.left = '';
        previewSection.style.top = '';
        previewSection.style.display = '';
      }
      setGeneratingPdf(false);
    }
  };

  const handlePresetChange = (presetId: string) => {
    const preset = NOTICE_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setSelectedPresetId(preset.id);
      setNotice(structuredClone(preset.data));
      flashToast(`Loaded ${preset.label}.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#E9EEF4] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200 bg-[#0B234A] px-3 py-3 text-white sm:gap-8 sm:px-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('builder');
          }}
          className="text-[15px] font-bold tracking-tight text-white whitespace-nowrap shrink-0 sm:text-[17px]"
        >
          Trademarkapply
        </a>

        <nav aria-label="Workspace navigation" className="flex items-center gap-3 sm:gap-7">
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 sm:text-[13.5px] ${
              activeTab === 'builder'
                ? 'text-white underline decoration-2 underline-offset-8'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Builder
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('json')}
            className={`text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 sm:text-[13.5px] ${
              activeTab === 'json'
                ? 'text-white underline decoration-2 underline-offset-8'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            JSON<span className="hidden sm:inline"> Schema</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('drafts')}
            className={`text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 sm:text-[13.5px] ${
              activeTab === 'drafts'
                ? 'text-white underline decoration-2 underline-offset-8'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Drafts
            {drafts.length > 0 && (
              <span className="ml-1 font-mono text-[11px] text-slate-300 tabular-nums">
                ({drafts.length})
              </span>
            )}
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handlePrint}
            aria-label="Print notice"
            title="Print A4 Notice"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/30 bg-transparent px-2 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 sm:px-3 sm:py-2 sm:text-[12.5px]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={generatingPdf}
            className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#0B234A] transition-colors hover:bg-slate-100 disabled:opacity-70 whitespace-nowrap shrink-0 sm:px-3.5 sm:py-2 sm:text-[12.5px]"
          >
            {generatingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {generatingPdf ? 'Generating...' : 'Download PDF'}
            </span>
            <span className="sm:hidden">{generatingPdf ? '...' : 'PDF'}</span>
          </button>
        </div>
      </header>

      {/* Builder View */}
      {activeTab === 'builder' && (
        <>
          {/* Secondary Workspace Action Bar */}
          <div className="no-print border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
                <label htmlFor="preset-select" className="text-[12px] font-medium text-slate-600 whitespace-nowrap">
                  Sample Template:
                </label>
                <select
                  id="preset-select"
                  value={selectedPresetId}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="w-full min-w-0 max-w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[12.5px] font-medium text-slate-800 focus:border-[#0044B8] focus:outline-none sm:w-auto"
                >
                  {NOTICE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} — {p.subtitle}
                    </option>
                  ))}
                </select>

                {toast && (
                  <span role="status" className="text-[12px] font-medium text-[#0044B8]">
                    {toast}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  {copiedText ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy Text
                </button>
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  Export HTML
                </button>
                <button
                  type="button"
                  onClick={() => setSecurityModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#0B234A] hover:bg-slate-50 whitespace-nowrap"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  PDF Security
                </button>

                <div className="hidden items-center gap-1 border-l border-slate-200 pl-2 lg:flex">
                  <button
                    type="button"
                    aria-label="Zoom out preview"
                    onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
                    className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-11 text-center font-mono text-[12px] text-slate-700 tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in preview"
                    onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
                    className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Pane Switcher */}
            <div className="mt-2.5 flex rounded-md bg-slate-100 p-0.5 lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePane('form')}
                className={`flex-1 rounded py-1.5 text-[12.5px] font-medium transition-colors ${
                  mobilePane === 'form'
                    ? 'bg-white text-[#0B234A] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Edit Form
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('preview')}
                className={`flex-1 rounded py-1.5 text-[12.5px] font-medium transition-colors ${
                  mobilePane === 'preview'
                    ? 'bg-white text-[#0B234A] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Preview A4 Notice
              </button>
            </div>
          </div>

          {/* 2-Column Split Workbench */}
          <main className="lg:flex lg:h-[calc(100vh-108px)] lg:overflow-hidden">
            {/* Left: Detailed Notice Editor Form */}
            <aside
              aria-label="Notice editor form"
              className={`no-print border-r border-slate-200 bg-white lg:block lg:h-full lg:w-[460px] lg:shrink-0 lg:overflow-y-auto xl:w-[500px] ${
                mobilePane === 'form' ? 'block' : 'hidden'
              }`}
            >
              <NoticeForm data={notice} onChange={setNotice} />
            </aside>

            {/* Right: Live Official A4 Document Canvas */}
            <section
              aria-label="Live A4 notice preview"
              className={`print-only-container flex-1 overflow-x-hidden overflow-y-auto bg-[#DCE3EC] p-3 sm:p-6 lg:block lg:h-full lg:overflow-auto ${
                mobilePane === 'preview' ? 'block' : 'hidden'
              }`}
            >
              <div className="mx-auto flex justify-center">
                <div
                  className="print-zoom-reset origin-top shadow-[0_12px_32px_rgba(15,23,42,0.14)]"
                  style={
                    isDesktop
                      ? {
                          transform: `scale(${zoom})`,
                          marginBottom: `${(zoom - 1) * 1122}px`,
                        }
                      : {
                          transform: 'scale(0.45)',
                          marginBottom: '-610px',
                        }
                  }
                >
                  <NoticePreview ref={previewRef} data={notice} />
                </div>
              </div>
            </section>
          </main>
        </>
      )}

      {/* JSON Schema View */}
      {activeTab === 'json' && (
        <main className="min-h-[calc(100vh-56px)] bg-[#F4F6F9]">
          <JsonWorkbench
            data={notice}
            onApplyJson={(next) => {
              setNotice(next);
              flashToast('JSON applied.');
            }}
          />
        </main>
      )}

      {/* Saved Drafts & Templates View */}
      {activeTab === 'drafts' && (
        <main className="min-h-[calc(100vh-56px)] bg-[#F4F6F9]">
          <DraftsPanel
            drafts={drafts}
            onLoadDraft={handleLoadData}
            onDeleteDraft={handleDeleteDraft}
            onSaveCurrent={handleSaveDraft}
          />
        </main>
      )}

      <PdfSecurityModal
        open={securityModalOpen}
        onClose={() => setSecurityModalOpen(false)}
        config={pdfSecurityConfig}
        onConfigChange={setPdfSecurityConfig}
        latestExport={latestPdfExport}
        integrityRecords={integrityRecords}
      />
    </div>
  );
}
