import { FileText, Plus, Trash2 } from 'lucide-react';
import { NOTICE_PRESETS } from '../data/presets';
import type { NoticeData, SavedDraft } from '../types/notice';
import { getNoticeTitle } from '../utils/noticeLogic';

interface DraftsPanelProps {
  drafts: SavedDraft[];
  onLoadDraft: (data: NoticeData) => void;
  onDeleteDraft: (id: string) => void;
  onSaveCurrent: () => void;
}

export function DraftsPanel({
  drafts,
  onLoadDraft,
  onDeleteDraft,
  onSaveCurrent,
}: DraftsPanelProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6">
      {/* Saved Drafts Table */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-[#0F172A]">
              Saved Notice Drafts
            </h1>
            <p className="mt-1 text-[13px] text-slate-600">
              Saved locally in your browser so you can reopen, edit, or print any notice later.
            </p>
          </div>
          <button
            type="button"
            onClick={onSaveCurrent}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0B234A] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#133368] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Save Current Notice
          </button>
        </div>

        {drafts.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300" />
            <div className="mt-3 text-[14px] font-semibold text-slate-800">No saved drafts yet</div>
            <p className="mx-auto mt-1 max-w-md text-[12.5px] text-slate-500">
              Save your current working notice to keep a snapshot you can reload or print at any
              time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[12px] font-semibold text-slate-600">
                  <th className="px-4 py-3">Brand / Applicant</th>
                  <th className="px-4 py-3">Notice Type</th>
                  <th className="px-4 py-3">App No.</th>
                  <th className="px-4 py-3">Saved</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {drafts.map((draft) => (
                  <tr key={draft.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {draft.data.applicant.brandName || draft.label}
                      </div>
                      <div className="text-[11.5px] text-slate-500">
                        {draft.data.metadata.registrarOffice} · {draft.data.metadata.dateOfIssuance}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {getNoticeTitle(draft.data.noticeType).en
                        .replace('TRADEMARK EXAMINER REVIEW & ', '')
                        .replace(' NOTICE', '')}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-slate-700 tabular-nums">
                      {draft.data.applicant.applicationNumber || '—'}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-slate-500 tabular-nums">
                      {draft.savedAt}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadDraft(draft.data)}
                          className="rounded border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-[#0B234A] hover:bg-slate-100"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDraft(draft.id)}
                          aria-label={`Delete draft ${draft.data.applicant.brandName || draft.label}`}
                          className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Official Template Presets */}
      <section>
        <div className="mb-3">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">Ready-to-Use Templates</h2>
          <p className="text-[12.5px] text-slate-500">
            Load any official sample matching the Trade Marks Act, 1999 notice formats.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NOTICE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadDraft(preset.data)}
              className="rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-[#0B234A] hover:bg-slate-50/50"
            >
              <div className="text-[13.5px] font-semibold text-[#0F172A]">{preset.label}</div>
              <div className="mt-0.5 text-[12px] text-slate-500">{preset.subtitle}</div>
              <div className="mt-2.5 text-[11.5px] font-medium text-[#0044B8]">
                Load template →
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
