import { useEffect, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Upload } from 'lucide-react';
import type { NoticeData } from '../types/notice';
import { normalizeImportedJson, toMasterJson } from '../utils/noticeLogic';

interface JsonWorkbenchProps {
  data: NoticeData;
  onApplyJson: (next: NoticeData) => void;
}

export function JsonWorkbench({ data, onApplyJson }: JsonWorkbenchProps) {
  const [text, setText] = useState(() => JSON.stringify(toMasterJson(data), null, 2));
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setText(JSON.stringify(toMasterJson(data), null, 2));
    setError(null);
  }, [data]);

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  const handleApply = () => {
    const result = normalizeImportedJson(text, data);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    onApplyJson(result.data);
    showNotice('JSON applied to live notice preview.');
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(text);
      setText(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON syntax.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard access was denied by the browser.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeBrand = (data.applicant.brandName || 'notice')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.download = `trademark-notice-${safeBrand}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setText(reader.result);
        const result = normalizeImportedJson(reader.result, data);
        if (result.ok) {
          setError(null);
          onApplyJson(result.data);
          showNotice(`Imported ${file.name}.`);
        } else {
          setError(result.error);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-[#0F172A]">
            Master JSON Schema
          </h1>
          <p className="mt-1 text-[13px] text-slate-600">
            Paste either the <code className="font-mono text-[12px]">trademark_notice</code> or{' '}
            <code className="font-mono text-[12px]">notice_metadata</code> bilingual schema to
            populate the entire form and A4 document.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap">
            <Upload className="h-3.5 w-3.5" />
            Import .json
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={handleFormat}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Format
          </button>
          <button
            type="button"
            onClick={() => setText(JSON.stringify(toMasterJson(data), null, 2))}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-md bg-[#0B234A] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#133368] whitespace-nowrap"
          >
            Apply to Notice
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-3 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-800"
        >
          <strong>Validation error:</strong> {error}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[12.5px] text-emerald-800"
        >
          {statusMessage}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <textarea
          aria-label="Master JSON editor"
          spellCheck={false}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          className="min-h-[560px] w-full resize-y bg-[#0F172A] p-5 font-mono text-[12.5px] leading-relaxed text-slate-100 focus:outline-none"
        />
      </div>
    </div>
  );
}
