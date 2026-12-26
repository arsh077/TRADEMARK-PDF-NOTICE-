import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCheck2,
  FileWarning,
  Lock,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  AI_SCRAPING_DECLARATIONS,
  SECURITY_LIMITATIONS,
  buildIntegrityReportText,
  buildSecurityReportJson,
  verifyPdfBytesIntegrity,
  type IntegrityVerificationResult,
  type PdfIntegrityRecord,
  type PdfSecurityConfig,
} from '../utils/pdfSecurity';
import { triggerBytesDownload, type ExportPdfResult } from '../utils/pdfExport';

interface PdfSecurityModalProps {
  open: boolean;
  onClose: () => void;
  config: PdfSecurityConfig;
  onConfigChange: (next: PdfSecurityConfig) => void;
  latestExport: ExportPdfResult | null;
  integrityRecords: PdfIntegrityRecord[];
}

export function PdfSecurityModal({
  open,
  onClose,
  config,
  onConfigChange,
  latestExport,
  integrityRecords,
}: PdfSecurityModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<IntegrityVerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleVerifyFile = async (file: File | null) => {
    if (!file) return;
    setVerifying(true);
    try {
      const buf = await file.arrayBuffer();
      const result = await verifyPdfBytesIntegrity(buf, file.name, integrityRecords);
      setVerifyResult(result);
    } finally {
      setVerifying(false);
    }
  };

  const downloadTextFile = (content: string, fileName: string, mimeType: string) => {
    const bytes = new TextEncoder().encode(content);
    triggerBytesDownload(bytes, fileName, mimeType);
  };

  const baseName = latestExport?.fileName.replace(/\.pdf$/i, '') || 'document';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-security-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-[#0B234A] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-blue-200" />
            <div>
              <h2 id="pdf-security-title" className="text-[15px] font-semibold leading-tight">
                PDF Background Security &amp; Integrity
              </h2>
              <p className="text-[11.5px] text-slate-300">
                Invisible metadata, permissions, and SHA-256 verification — zero visual changes
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close PDF security panel"
            className="rounded-md p-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-[13px] text-slate-700">
          {/* Toggle & Permissions */}
          <section className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
            <label className="flex cursor-pointer items-center gap-2.5 font-semibold text-slate-900">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => onConfigChange({ ...config, enabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-[#0B234A]"
              />
              Apply invisible background security automatically on PDF download
            </label>

            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={config.restrictCopy}
                  disabled={!config.enabled}
                  onChange={(e) => onConfigChange({ ...config, restrictCopy: e.target.checked })}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0B234A]"
                />
                Restrict copying &amp; extraction
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={config.restrictModify}
                  disabled={!config.enabled}
                  onChange={(e) => onConfigChange({ ...config, restrictModify: e.target.checked })}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0B234A]"
                />
                Restrict modification
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={config.restrictAnnotForms}
                  disabled={!config.enabled}
                  onChange={(e) =>
                    onConfigChange({ ...config, restrictAnnotForms: e.target.checked })
                  }
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0B234A]"
                />
                Restrict page / form editing
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[12.5px]">
                <input
                  type="checkbox"
                  checked={config.restrictPrint}
                  disabled={!config.enabled}
                  onChange={(e) => onConfigChange({ ...config, restrictPrint: e.target.checked })}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0B234A]"
                />
                Restrict unauthorised printing
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pdf-sec-author"
                  className="mb-1 block text-[11.5px] font-medium text-slate-600"
                >
                  Author / Owner Metadata (optional)
                </label>
                <input
                  id="pdf-sec-author"
                  type="text"
                  value={config.author}
                  onChange={(e) => onConfigChange({ ...config, author: e.target.value })}
                  placeholder="Leave blank to avoid adding author"
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#0044B8] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="pdf-sec-owner-pw"
                  className="mb-1 block text-[11.5px] font-medium text-slate-600"
                >
                  Owner Password (optional, memory only)
                </label>
                <input
                  id="pdf-sec-owner-pw"
                  type="password"
                  value={config.ownerPassword}
                  disabled={!config.enabled}
                  onChange={(e) => onConfigChange({ ...config, ownerPassword: e.target.value })}
                  placeholder="Auto-generated per export if blank"
                  className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-[#0044B8] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Latest Export Deliverables */}
          {latestExport && (
            <section className="space-y-3 rounded-lg border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Lock className="h-4 w-4 text-[#0B234A]" />
                  Latest Export Deliverables
                </div>
                <span className="font-mono text-[11.5px] text-slate-600">
                  {latestExport.record.documentId}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    triggerBytesDownload(latestExport.originalBytes, `${baseName}_original.pdf`)
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  1. Original PDF (Preserved)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerBytesDownload(latestExport.securedBytes, latestExport.fileName)
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0B234A] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#133266]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  2. Security-Enhanced PDF
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      buildSecurityReportJson(latestExport.record),
                      `${baseName}_security_report.json`,
                      'application/json;charset=utf-8',
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  3. Security Report (JSON)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      buildIntegrityReportText(latestExport.record),
                      `${baseName}_sha256_integrity.txt`,
                      'text/plain;charset=utf-8',
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  4. SHA-256 Report (TXT)
                </button>
              </div>

              {latestExport.generatedOwnerPassword && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-950">
                  <div className="min-w-0">
                    <span className="font-semibold">One-time owner password: </span>
                    <code className="font-mono">{latestExport.generatedOwnerPassword}</code>
                    <span className="ml-2 text-[11px] text-amber-800">
                      (shown only now, not saved)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue('ownerPw', latestExport.generatedOwnerPassword || '')}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-300 bg-white px-2 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                  >
                    {copiedKey === 'ownerPw' ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    Copy
                  </button>
                </div>
              )}

              <div className="space-y-1.5 rounded-md border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-700">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    <strong className="font-sans text-slate-900">Original SHA-256: </strong>
                    {latestExport.record.originalSha256}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue('origHash', latestExport.record.originalSha256)}
                    aria-label="Copy original SHA-256 hash"
                    className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                  >
                    {copiedKey === 'origHash' ? (
                      <Check className="h-3 w-3 text-emerald-700" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    <strong className="font-sans text-slate-900">Secured SHA-256: </strong>
                    {latestExport.record.securedSha256}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue('secHash', latestExport.record.securedSha256)}
                    aria-label="Copy secured SHA-256 hash"
                    className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                  >
                    {copiedKey === 'secHash' ? (
                      <Check className="h-3 w-3 text-emerald-700" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Verify Any PDF File */}
          <section className="space-y-2.5 rounded-lg border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-slate-900">SHA-256 File Integrity Check</div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleVerifyFile(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                disabled={verifying}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-slate-800 hover:bg-slate-50"
              >
                <Upload className="h-3.5 w-3.5" />
                {verifying ? 'Checking...' : 'Verify PDF File'}
              </button>
            </div>
            <p className="text-[12px] text-slate-600">
              Checks a PDF locally in your browser against {integrityRecords.length} saved integrity
              record{integrityRecords.length === 1 ? '' : 's'}. No files are uploaded.
            </p>
            {verifyResult && (
              <div
                className={`flex items-start gap-2 rounded-md border px-3 py-2 text-[12px] ${
                  verifyResult.status === 'no_match'
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-950'
                }`}
              >
                {verifyResult.status === 'no_match' ? (
                  <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                ) : (
                  <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                )}
                <div className="min-w-0">
                  <div className="font-semibold">
                    {verifyResult.status === 'secured_match' &&
                      `Authentic Security-Enhanced PDF (${verifyResult.matchedRecord?.documentId})`}
                    {verifyResult.status === 'original_match' &&
                      `Authentic Preserved Original PDF (${verifyResult.matchedRecord?.documentId})`}
                    {verifyResult.status === 'no_match' &&
                      'No matching integrity record found (file may have been modified or exported elsewhere)'}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[10.5px] opacity-80">
                    SHA-256: {verifyResult.sha256}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Embedded Declarations & Honest Limitations */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="mb-1.5 text-[12px] font-semibold text-slate-900">
                Invisible XMP / AI Declarations
              </div>
              <ul className="list-disc space-y-1 pl-4 text-[11.5px] text-slate-600">
                <li>Copyright: {config.copyrightNotice}</li>
                <li>TDM Reservation: 1 (W3C TDMRep)</li>
                {AI_SCRAPING_DECLARATIONS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="mb-1.5 text-[12px] font-semibold text-slate-900">
                Technical Limitations
              </div>
              <ul className="list-disc space-y-1 pl-4 text-[11.5px] text-slate-600">
                {SECURITY_LIMITATIONS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#0B234A] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#133266]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
