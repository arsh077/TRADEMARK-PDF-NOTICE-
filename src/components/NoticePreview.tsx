import { forwardRef, useState } from 'react';
import { DEFAULT_HEADER_LOGO } from '../data/presets';
import type { NoticeData } from '../types/notice';
import { getNoticeTitle, getRelevantProvision, interpolatePlaceholders } from '../utils/noticeLogic';
import { FormalThreeColNotice } from './FormalThreeColNotice';
import { LegalNoticePages } from './LegalNoticePages';

interface NoticePreviewProps {
  data: NoticeData;
}

const SEARCH_HEADER_TEXT = 'text-[#966C6C]';
const TABLE_BORDER = 'border-[#64748B]';

const CITED_COLUMNS = [
  { key: 'sr', label: 'SR. NO.', width: 'w-[6.4%]' },
  { key: 'appNo', label: 'APPLICATION\nNO.', width: 'w-[9.3%]' },
  { key: 'appDate', label: 'APPLICATION\nDATE', width: 'w-[9.6%]' },
  { key: 'cls', label: 'CLASS', width: 'w-[4.7%]' },
  { key: 'usedSince', label: 'USED\nSINCE', width: 'w-[8.8%]' },
  { key: 'validUpto', label: 'VALID\nUPTO', width: 'w-[8.8%]' },
  { key: 'jrnl', label: 'JOURNAL\nNO.', width: 'w-[6.7%]' },
  { key: 'mark', label: 'SIMILAR\nMARK', width: 'w-[12.2%]' },
  { key: 'prop', label: 'PROPRIETOR NAME &\nADDRESS', width: 'w-[19.8%]' },
  { key: 'status', label: 'CURRENT\nSTATUS', width: 'w-[8.5%]' },
  { key: 'img', label: 'TM\nIMAGE', width: 'w-[5.2%]' },
];

export const NoticePreview = forwardRef<HTMLDivElement, NoticePreviewProps>(({ data }, ref) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const isBilingual = data.languageMode === 'bilingual';
  const fontClass = data.fontStyle === 'serif' ? 'doc-font-serif' : 'doc-font-sans';
  const title = getNoticeTitle(data.noticeType);
  const provision = getRelevantProvision(data);
  const logoSrc = data.headerLogoUrl || DEFAULT_HEADER_LOGO;

  const feeLabelEn =
    data.financial.feeLabelType === 'government'
      ? 'Government Fee Charge'
      : 'Professional Service Charge';
  const feeLabelHi =
    data.financial.feeLabelType === 'government' ? 'सरकारी शुल्क' : 'पेशेवर सेवा शुल्क';

  const renderRunningTop = () => {
    if (!data.metadata.showRunningChrome) return null;
    return (
      <div className="doc-running-chrome mb-3.5 flex items-center justify-between">
        <span className="tabular-nums">{data.metadata.runningHeaderTimestamp}</span>
        <span className="absolute left-1/2 -translate-x-1/2">
          {data.metadata.runningHeaderTitle || 'Hearing Notice'}
        </span>
        <span className="w-12" />
      </div>
    );
  };

  const renderRunningBottom = (pageNum: number, totalPages: number) => {
    if (!data.metadata.showRunningChrome) return null;
    return (
      <div className="doc-running-chrome mt-3 flex items-center justify-between gap-4 pt-1">
        <span className="truncate">{data.metadata.portalUrlFooter}</span>
        <span className="shrink-0 tabular-nums">
          {pageNum}/{totalPages}
        </span>
      </div>
    );
  };

  const renderHeaderBanner = () => {
    if (!data.showHeaderLogo) return null;
    if (logoFailed) {
      return (
        <div className="mb-4 border-b border-black/40 pb-2 text-center text-[10pt] font-bold">
          GOVERNMENT OF INDIA · INTELLECTUAL PROPERTY INDIA
        </div>
      );
    }
    return (
      <div
        className={`flex justify-center ${
          data.headerLayout === 'compact_banner' ? 'mb-3' : 'mb-5'
        }`}
      >
        <img
          src={logoSrc}
          alt="Government of India - Intellectual Property India Official Header"
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)}
          className={`w-full object-contain object-center mix-blend-multiply brightness-[1.03] contrast-[1.05] ${
            data.headerLayout === 'compact_banner'
              ? 'max-h-[108px]'
              : 'max-h-[145px]'
          }`}
        />
      </div>
    );
  };

  const renderRecipientAndMeta = () => (
    <div className="text-[10.5pt] leading-[1.42]">
      {/* Exact top line: सेवा में/ To, ... Dated: DD-MM-YYYY */}
      <div className="mb-4 flex items-baseline justify-between gap-4 font-bold">
        <div className="whitespace-nowrap shrink-0">
          {isBilingual ? (
            <>
              <span className="doc-hi">सेवा में/</span> To,
            </>
          ) : (
            'To,'
          )}
        </div>
        <div className="tabular-nums whitespace-nowrap shrink-0">
          Dated: {data.metadata.dateOfIssuance}
        </div>
      </div>

      {/* Applicant Name & Address block */}
      <div className="mb-3.5 text-[10.2pt] leading-[1.38] text-[#111111]">
        <div className="uppercase">
          {data.applicant.applicantName || data.applicant.brandName || 'DEAR APPLICANT'}
        </div>
        {data.applicant.applicantAddress && (
          <div className="whitespace-pre-line">{data.applicant.applicantAddress}</div>
        )}
      </div>

      {/* Exact inline stacked metadata lines matching Objection_d6202505.pdf */}
      <div className="space-y-[1px] text-[10.2pt] leading-[1.38]">
        {data.noticeType !== 'EXAMINATION_REPORT' && (
          <div>
            {isBilingual && <span className="doc-hi">ब्रांड नाम/</span>}
            <span>Brand Name: </span>
            <strong className="uppercase">{data.applicant.brandName}</strong>
          </div>
        )}
        <div>
          {isBilingual && <span className="doc-hi">आवेदन संख्या/</span>}
          <span>Application No: </span>
          <strong className="tabular-nums">{data.applicant.applicationNumber}</strong>
        </div>
        <div>
          {isBilingual && <span className="doc-hi">वर्ग में/</span>}
          <span>In Class/Classes: </span>
          <strong className="tabular-nums">{data.applicant.trademarkClass || '—'}</strong>
        </div>
        <div>
          {isBilingual && <span className="doc-hi">आवेदन तिथि/</span>}
          <span>Application Date: </span>
          <strong className="tabular-nums">{data.applicant.applicationDate}</strong>
        </div>
        <div>
          {isBilingual && <span className="doc-hi">उपयोग की तिथि/</span>}
          <span>Used Since: </span>
          <strong className="uppercase">
            {data.applicant.usedSince}
          </strong>
        </div>
        <div>
          {isBilingual && <span className="doc-hi">आवेदक का नाम/</span>}
          <span>Name of Applicant: </span>
          <strong>
            {data.applicant.applicantName || data.applicant.brandName}
            {data.applicant.applicantAddress ? `, ${data.applicant.applicantAddress}` : ''}
          </strong>
        </div>

        {data.noticeType === 'SECTION_11_REVIEW' && (
          <>
            <div>
              {isBilingual && <span className="doc-hi">पूर्ववर्ती उल्लिखित ट्रेडमार्क/</span>}
              <span>Earlier Cited Trademark: </span>
              <strong className="uppercase">{data.section11.earlierCitedTrademark}</strong>
            </div>
            <div>
              {isBilingual && <span className="doc-hi">पूर्ववर्ती आवेदन संख्या/</span>}
              <span>Earlier Application No.: </span>
              <strong className="tabular-nums">{data.section11.earlierApplicationNumber}</strong>
            </div>
          </>
        )}

        {data.noticeType !== 'EXAMINATION_REPORT' && (
          <div>
            {isBilingual && <span className="doc-hi">संबंधित प्रावधान/</span>}
            <span>Relevant Provision: </span>
            <strong>{provision.en}</strong>
          </div>
        )}

        {data.noticeType === 'EXAMINER_APPROVAL' && (
          <div>
            {isBilingual && <span className="doc-hi">प्रक्रिया का अगला चरण/</span>}
            <span>Next Stage: </span>
            <strong>{data.approval.nextStageEn}</strong>
          </div>
        )}

        {(data.noticeType === 'SECTION_11_REVIEW' || data.noticeType === 'SECTION_9_REVIEW') &&
          data.financial.showAmount !== false && (
          <div>
            {isBilingual && <span className="doc-hi">{feeLabelHi}/</span>}
            <span>{feeLabelEn}: </span>
            <strong className="tabular-nums">
              {data.financial.amountFormatted} ({data.financial.chargeInWordsEn})
            </strong>
          </div>
        )}
      </div>

      {/* Exact salutation */}
      <div className="mt-3 text-[10.2pt]">
        {isBilingual ? (
          <>
            <span className="doc-hi">महोदय/महोदया </span>Sir/Madam,
          </>
        ) : (
          'Sir/Madam,'
        )}
      </div>
    </div>
  );

  const renderMisrYellowBox = () => {
    if (!data.examReport.showMisrBox) return null;
    return (
      <div className="avoid-break misr-note-bar mb-4 mt-1 space-y-2 text-[9.6pt] leading-[1.42] text-[#111111]">
        {isBilingual && (
          <p className="doc-hi">
            सूचना: कृपया ध्यान दें कि उत्तर कॉम्प्रिहेंसिव ई-फाइलिंग सर्विसेज के माध्यम से मिसलेनियस
            रिप्लाई --&gt; रिप्लाई टू एग्जाम रिपोर्ट (एमआईएस-आर) के माध्यम से &apos;परीक्षण रिपोर्ट का
            उत्तर&apos; विषय के साथ ऑनलाइन प्रस्तुत किया जाना चाहिए। यदि उत्तर के लिए टीएम-एम दाखिल
            करना आवश्यक है --&gt; लिपिकीय त्रुटि में सुधार या नियम 37 के अधीन संशोधन, इसके बाद में
            परीक्षा रिपोर्ट का उत्तर (एमआईएस-आर) भी दाखिल करना होगा।
          </p>
        )}
        <p>
          Note: The reply should be submitted online via Comprehensive eFiling Services through
          Miscellaneous Reply &gt; Reply to Examination Report (MIS-R) with the subject as &lsquo;REPLY
          TO EXAMINATION REPORT&rsquo;. If, reply requires filing of TM-M --&gt; Correction of
          Clerical Error for Amendments U/R 37 then, subsequently Reply to Examination Report
          (MIS-R) also to be filed.
        </p>
      </div>
    );
  };

  const renderExaminerBlock = () => {
    if (!data.examReport.showExaminerBlock) return null;
    return (
      <div className="avoid-break mb-4 text-right text-[9.8pt] leading-[1.32] text-black">
        <div className="uppercase">{data.examReport.examinerName}</div>
        {isBilingual && <div className="doc-hi">{data.examReport.examinerDesignationHi}</div>}
        <div className="uppercase">{data.examReport.examinerDesignationEn}</div>
        {isBilingual && <div className="doc-hi">(अधिनियम के 3(2) के तहत प्राधिकृत)</div>}
        <div>(Authorized under 3(2) of TM Act)</div>
      </div>
    );
  };

  const renderRegistrarFooter = () => {
    if (!data.examReport.showRegistrarFooter) return null;
    return (
      <div className="avoid-break mt-5 text-right text-[9.8pt] leading-[1.32]">
        <div>
          {isBilingual && <span className="doc-hi">कृते। </span>}For
        </div>
        <div>
          {isBilingual && <span className="doc-hi">पंजीकार व्यापार चिह्न/ </span>}Registrar of Trade Marks
        </div>
      </div>
    );
  };

  const renderTableColumnHeaderRow = () => (
    <tr className={`border-b ${TABLE_BORDER} text-left align-top`}>
      {CITED_COLUMNS.map((col, idx) => (
        <th
          key={col.key}
          className={`${col.width} ${idx < CITED_COLUMNS.length - 1 ? `border-r ${TABLE_BORDER}` : ''} px-[3px] py-1 text-[6.8pt] font-normal leading-[1.18] whitespace-pre-line ${SEARCH_HEADER_TEXT}`}
        >
          {col.label}
        </th>
      ))}
    </tr>
  );

  // Build exact Examination Search Report + Cited Marks + Associated Marks section
  const renderSearchReportTables = () => (
    <div className="avoid-break">
      <div className="mb-1.5 text-center text-[10pt] font-bold uppercase tracking-wide">
        EXAMINATION SEARCH REPORT
      </div>

      {/* Exact 3-row bordered Search Summary grid */}
      <table className={`mb-3.5 w-full border ${TABLE_BORDER} text-[9.2pt] leading-[1.25]`}>
        <tbody>
          <tr className={`border-b ${TABLE_BORDER}`}>
            <td className="w-[31%] px-2 py-1.5 align-top">
              <span className={SEARCH_HEADER_TEXT}>Application Number:</span>{' '}
              <strong className="tabular-nums">{data.applicant.applicationNumber}</strong>
            </td>
            <td className="w-[54%] px-2 py-1.5 text-center align-top">
              <span className={SEARCH_HEADER_TEXT}>Trademark:</span>{' '}
              <strong>{data.applicant.brandName}</strong>
            </td>
            <td className="w-[15%] px-2 py-1.5 text-right align-top">
              <span className={SEARCH_HEADER_TEXT}>Class:</span>{' '}
              <strong className="tabular-nums">{data.applicant.trademarkClass}</strong>
            </td>
          </tr>
          <tr className={`border-b ${TABLE_BORDER}`}>
            <td className="px-2 py-1.5 align-top">
              <span className={SEARCH_HEADER_TEXT}>Application Date:</span>{' '}
              <strong className="tabular-nums">{data.applicant.applicationDate}</strong>
            </td>
            <td className="px-2 py-1.5 text-center align-top" colSpan={2}>
              <span className={SEARCH_HEADER_TEXT}>Examination Report:</span>{' '}
              <strong>{data.metadata.examinationReportCode}</strong>
            </td>
          </tr>
          <tr>
            <td className="h-[5mm]" colSpan={3} />
          </tr>
        </tbody>
      </table>

      {/* Exact CLASS | GOODS DESCRIPTION table */}
      {data.applicant.goodsDescription && (
        <table className={`mb-3.5 w-full border ${TABLE_BORDER} text-[8.6pt] leading-[1.28]`}>
          <thead>
            <tr className={`border-b ${TABLE_BORDER} text-left`}>
              <th
                className={`w-[7%] border-r ${TABLE_BORDER} px-1.5 py-1 text-[8pt] font-normal ${SEARCH_HEADER_TEXT}`}
              >
                CLASS
              </th>
              <th className={`px-1.5 py-1 text-[8pt] font-normal ${SEARCH_HEADER_TEXT}`}>
                GOODS DESCRIPTION
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={`border-r ${TABLE_BORDER} px-1.5 py-1.5 align-middle tabular-nums`}>
                {data.applicant.trademarkClass}
              </td>
              <td className="px-1.5 py-1.5 align-top">{data.applicant.goodsDescription}</td>
            </tr>
          </tbody>
        </table>
      )}

      {/* Exact 11-column CITED MARKS table */}
      <div className="mb-1.5 text-center text-[9.2pt] font-bold uppercase underline">CITED MARKS</div>
      <table className={`mb-4 w-full table-fixed border ${TABLE_BORDER} text-[7.3pt] leading-[1.22]`}>
        <thead>{renderTableColumnHeaderRow()}</thead>
        <tbody>
          {data.examReport.citedMarks.length === 0 ? (
            <tr>
              <td colSpan={11} className="px-2 py-3 text-center text-[8.5pt] text-neutral-500">
                Nil
              </td>
            </tr>
          ) : (
            data.examReport.citedMarks.flatMap((row, idx) => [
              <tr key={row.id} className="avoid-break">
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top tabular-nums`}>
                  {idx + 1}.
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top tabular-nums whitespace-nowrap`}>
                  {row.applicationNo}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top tabular-nums whitespace-nowrap`}>
                  {row.applicationDate}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top tabular-nums`}>
                  {row.trademarkClass}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top break-words`}>
                  {row.usedSince}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top tabular-nums whitespace-nowrap`}>
                  {row.validUpto}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top tabular-nums whitespace-nowrap`}>
                  {row.journalNo}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top break-words`}>
                  {row.similarMark}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top break-words`}>
                  {row.proprietor}
                </td>
                <td className={`border-b border-r ${TABLE_BORDER} px-[3px] py-1 align-top break-words`}>
                  {row.currentStatus}
                </td>
                <td className={`border-b ${TABLE_BORDER} px-[3px] py-1 align-top text-center`} />
              </tr>,
              <tr key={`${row.id}-goods`} className={`border-b ${TABLE_BORDER}`}>
                <td
                  className={`border-r ${TABLE_BORDER} px-[3px] py-0.5 align-top text-[6.4pt] leading-[1.15] ${SEARCH_HEADER_TEXT}`}
                  colSpan={1}
                >
                  GOODS &amp; SERVICES
                </td>
                <td className="px-1.5 py-0.5 align-top text-[7.4pt] leading-[1.24]" colSpan={10}>
                  {row.goodsDescription}
                </td>
              </tr>,
            ])
          )}
        </tbody>
      </table>

      {/* Exact ASSOCIATED MARK DETAILS table matching Page 3 of Objection_d6202505.pdf */}
      {data.examReport.showAssociatedMarksTable && (
        <div className="avoid-break mt-3">
          <div className="mb-1.5 text-center text-[9.2pt] font-bold uppercase underline">
            ASSOCIATED MARK DETAILS
          </div>
          <table className={`w-full table-fixed border ${TABLE_BORDER} text-[7.8pt]`}>
            <thead>{renderTableColumnHeaderRow()}</thead>
          </table>
        </div>
      )}
    </div>
  );

  // Determine exact pages matching Objection_d6202505.pdf
  const isExamReport = data.noticeType === 'EXAMINATION_REPORT';
  const isObjectionNotice =
    data.noticeType === 'SECTION_11_REVIEW' || data.noticeType === 'SECTION_9_REVIEW';
  const hasClosingBlocks =
    data.examReport.showMisrBox || data.examReport.showExaminerBlock;
  const showExamPage2 =
    isExamReport &&
    (data.examReport.showSearchReport || hasClosingBlocks);
  const showNoticePage2 =
    isObjectionNotice && isBilingual && hasClosingBlocks;
  const showPage2 = showExamPage2 || showNoticePage2;
  const totalPages = showPage2 ? 2 : 1;

  const renderNoticeClosingBlocks = (isSection11: boolean) => (
    <div className={showNoticePage2 ? 'text-[10.2pt] leading-[1.46] text-black' : ''}>
      {data.financial.showAmount !== false && (
        <div className="mb-3">
          <div className="mb-0.5 font-bold underline">
            {isSection11 ? '3. Section 11 Charges :' : '3. Section 9 Charges :'}
          </div>
          <p className="tabular-nums">
            <strong>
              {data.financial.amountFormatted} ({data.financial.chargeInWordsEn})
            </strong>{' '}
            — {data.financial.paymentInstructionEn}
          </p>
          {isBilingual && (
            <p className="doc-hi text-[9.5pt]">
              {data.financial.chargeInWordsHi} ({data.financial.amountFormatted}) —{' '}
              {data.financial.paymentInstructionHi}
            </p>
          )}
        </div>
      )}

      {isSection11 && data.action.showAbandonmentNote !== false && (
        <div className="mb-3 space-y-1.5 text-[9.6pt]">
          {isBilingual && (
            <p className="doc-hi">{data.action.abandonmentNoteHi}</p>
          )}
          <p>{data.action.abandonmentNoteEn}</p>
        </div>
      )}

      {renderMisrYellowBox()}
      {renderExaminerBlock()}
      {renderRegistrarFooter()}
    </div>
  );

  if (data.templateStyle === 'formal_3col' && data.noticeType !== 'EXAMINATION_REPORT') {
    return (
      <div ref={ref} data-testid="notice-preview-sheet" className={`a4-sheet ${fontClass}`}>
        <FormalThreeColNotice data={data} />
      </div>
    );
  }

  if (
    data.noticeType === 'SECTION_29_INFRINGEMENT' ||
    data.noticeType === 'SECTION_27_PASSING_OFF'
  ) {
    return (
      <div ref={ref} data-testid="notice-preview-sheet" className={`a4-sheet ${fontClass}`}>
        <LegalNoticePages
          data={data}
          renderRunningTop={renderRunningTop}
          renderRunningBottom={renderRunningBottom}
          renderHeaderBanner={renderHeaderBanner}
        />
      </div>
    );
  }

  return (
    <div ref={ref} data-testid="notice-preview-sheet" className={`a4-sheet ${fontClass}`}>
      {/* PAGE 1 */}
      <div className="a4-page relative">
        <div>
          {renderRunningTop()}
          {renderHeaderBanner()}
          {renderRecipientAndMeta()}

          {/* Exact Objection Report Body */}
          {isExamReport && (
            <div className="mt-3 text-[10pt] leading-[1.42] text-black">
              {isBilingual && (
                <p className="doc-hi mb-1">
                  उपर्युक्त आवेदन का परीक्षण व्यापार चिह्न अधिनियम, 1999 और व्यापार चिह्न नियम, 2017 के
                  प्रावधानों के अधीन किया गया है और जिस व्यापार चिह्न के लिए आवेदन किया गया है उस पर
                  निम्नलिखित कारणों के आधार पर आपत्ति उठाई गई है:
                </p>
              )}
              <p className="mb-2">
                The above mentioned application has been examined under the provisions of Trade Marks
                Act,1999 and Trade Marks Rules, 2017 and the trade marks applied for is open to
                objection on the following grounds :
              </p>

              {data.examReport.showFormalitySection && data.examReport.formalityItems.length > 0 && (
                <div className="mb-2.5">
                  <div className="mb-0.5 font-bold underline">Formality Examination :</div>
                  <ol className="space-y-1 pl-0">
                    {data.examReport.formalityItems.map((item, idx) => (
                      <li key={`fm-${idx}`} className="tabular-nums">
                        {idx + 1}. {item}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="mb-2.5">
                <div className="mb-0.5 font-bold underline">Substantive Examination :</div>
                <ol className="space-y-1 pl-0">
                  {data.examReport.includeSection9Substantive && (
                    <li>
                      1. The objection is raised under {data.section9.subSection} of the Trade Marks
                      Act 1999, as {data.section9.lackOfDistinctivenessReason}
                    </li>
                  )}
                  {data.examReport.includeSection11Substantive && (
                    <li>
                      {data.examReport.includeSection9Substantive ? '2.' : '1.'} The objection is
                      raised under S 11 (1) of the Trade Marks Act, 1999, as the mark is identical
                      with or similar to earlier marks in respect of identical or similar description
                      of goods or services and because of such identity or similarity there exists a
                      likelihood of confusion on the part of the public.
                    </li>
                  )}
                </ol>
              </div>

              <div className="mb-2">
                <div className="font-bold underline">Prohibition Under Section :</div>
                <div>{data.examReport.prohibitionUnderSection || 'None'}</div>
              </div>

              <div className="mb-2">
                <div className="font-bold underline">
                  Other Objection/Requirement/Conditions/Restrictions :
                </div>
                <div>{data.examReport.otherObjection || 'None'}</div>
              </div>

              <div className="mb-4">
                <span className="font-bold underline">Objected Class :</span>{' '}
                <span>{data.examReport.objectedClass || 'NA'}</span>
              </div>

              <div className="space-y-2">
                {isBilingual && (
                  <p className="doc-hi">
                    अतः, उपर्युक्त आवेदन अस्वीकार किये जाने योग्य है। तदनुसार, आपसे अनुरोध है कि इस
                    परीक्षण रिपोर्ट की प्राप्ति की तारीख से{' '}
                    <strong>{data.action.responseTimeLimitHi}</strong> के भीतर सहायक दस्तावेजों के
                    साथ अपनी प्रतिक्रिया/प्रस्तुतिकरण, यदि कोई हो, प्रस्तुत करें या आप सुनवाई के लिए
                    आवेदन कर सकते हैं।
                  </p>
                )}
                <p>
                  Hence, the above application is liable to be refused. Accordingly, you are
                  requested to submit your response/submissions, if any, along-with supporting
                  documents,with in <strong>{data.action.responseTimeLimitEn}</strong> from the date
                  of receipt of this examination report or you may apply for a hearing.
                </p>
                {data.action.showAbandonmentNote !== false && (
                  <>
                    {isBilingual && (
                      <p className="doc-hi">{data.action.abandonmentNoteHi}</p>
                    )}
                    <p>{data.action.abandonmentNoteEn}</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Unified Objection PDF Format for Section 11 Review */}
          {data.noticeType === 'SECTION_11_REVIEW' && (
            <div className="mt-3 text-[10pt] leading-[1.42] text-black">
              <div className="mb-2 text-center">
                <span className="font-bold uppercase underline">{title.en}</span>
                {isBilingual && (
                  <div className="doc-hi mt-0.5 text-[9.5pt] font-bold">{title.hi}</div>
                )}
              </div>

              {isBilingual && (
                <p className="doc-hi mb-1.5">
                  यह आपको सूचित करने के लिए है कि ब्रांड नाम{' '}
                  <strong>&ldquo;{data.applicant.brandName}&rdquo;</strong> के तहत दायर ट्रेडमार्क
                  आवेदन संख्या <strong className="tabular-nums">{data.applicant.applicationNumber}</strong>{' '}
                  वर्तमान में परीक्षक समीक्षा के अधीन है। परीक्षण प्रक्रिया के दौरान पूर्ववर्ती ट्रेडमार्क{' '}
                  <strong>&ldquo;{data.section11.earlierCitedTrademark}&rdquo;</strong> (आवेदन संख्या{' '}
                  <strong className="tabular-nums">{data.section11.earlierApplicationNumber}</strong>) के
                  संबंध में संभावित <strong>{data.section11.similarityConcernHi}</strong> पाई गई है।
                </p>
              )}
              <p className="mb-2">
                This is to inform you that the trademark application filed under the brand name{' '}
                <strong>&ldquo;{data.applicant.brandName}&rdquo;</strong>, bearing Application No.{' '}
                <strong className="tabular-nums">{data.applicant.applicationNumber}</strong>, is
                currently under examiner review. During the examination process, a potential
                similarity concern has been identified in relation to the earlier trademark{' '}
                <strong>&ldquo;{data.section11.earlierCitedTrademark}&rdquo;</strong>, bearing
                Application No.{' '}
                <strong className="tabular-nums">{data.section11.earlierApplicationNumber}</strong>.
                The concern relates to the possible <strong>{data.section11.similarityConcern}</strong>{' '}
                between the two marks.
              </p>

              <div className="mb-2">
                <div className="mb-0.5 font-bold underline">
                  1. Section 11 – Relative Grounds for Refusal :
                </div>
                {isBilingual && (
                  <p className="doc-hi mb-0.5 text-[9.5pt]">
                    व्यापार चिह्न अधिनियम, 1999 की धारा 11 के तहत किसी ट्रेडमार्क आवेदन पर आपत्ति या
                    अस्वीकृति हो सकती है यदि प्रस्तावित चिह्न किसी पूर्ववर्ती ट्रेडमार्क के समान है और
                    उससे उपभोक्ताओं में भ्रम या संबंध की संभावना है।
                  </p>
                )}
                <p>
                  Under Section 11 of the Trade Marks Act, 1999, a trademark application may face an
                  objection or refusal where the proposed mark is identical or similar to an earlier
                  trademark and the similarity is likely to cause confusion or association among
                  consumers, particularly in relation to the relevant goods or services.
                </p>
              </div>

              <div className="mb-2">
                <div className="mb-0.5 font-bold underline">
                  2. Required Action From The Applicant :
                </div>
                {isBilingual && (
                  <p className="doc-hi mb-0.5 text-[9.5pt]">
                    स्वामी से अनुरोध है कि इस सूचना के जारी होने के{' '}
                    <strong>{data.action.responseTimeLimitHi}</strong> के भीतर प्रासंगिक सहायक दस्तावेज़
                    और स्पष्टीकरण प्रस्तुत करें।
                  </p>
                )}
                <p className="mb-1">
                  The proprietor of <strong>&ldquo;{data.applicant.brandName}&rdquo;</strong> is
                  requested to submit relevant supporting documents and clarification within{' '}
                  <strong>{data.action.responseTimeLimitEn}</strong> from the issuance of this notice
                  so that the potential similarity concern can be properly assessed and an appropriate
                  response may be prepared.
                </p>
                <ol className="space-y-0.5 pl-0">
                  {data.action.supportingDocuments.map((doc, idx) => (
                    <li key={doc.id}>
                      {idx + 1}. {interpolatePlaceholders(doc.en, data)}
                      {isBilingual && doc.hi && (
                        <div className="doc-hi pl-3.5 text-[9.2pt] text-neutral-800">
                          {interpolatePlaceholders(doc.hi, data)}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              {!showNoticePage2 && renderNoticeClosingBlocks(true)}
            </div>
          )}

          {/* Unified Objection PDF Format for Section 9 Notice */}
          {data.noticeType === 'SECTION_9_REVIEW' && (
            <div className="mt-3 text-[10pt] leading-[1.42] text-black">
              <div className="mb-2 text-center">
                <span className="font-bold uppercase underline">{title.en}</span>
                {isBilingual && (
                  <div className="doc-hi mt-0.5 text-[9.5pt] font-bold">{title.hi}</div>
                )}
              </div>

              {isBilingual && (
                <p className="doc-hi mb-1.5">
                  उपर्युक्त आवेदन संख्या{' '}
                  <strong className="tabular-nums">{data.applicant.applicationNumber}</strong> (ब्रांड
                  नाम <strong>&ldquo;{data.applicant.brandName}&rdquo;</strong>) का परीक्षण व्यापार
                  चिह्न अधिनियम, 1999 की धारा {data.section9.subSection} के अधीन किया गया है:{' '}
                  {data.section9.lackOfDistinctivenessReasonHi}
                </p>
              )}
              <p className="mb-2">
                During the examination process, an objection has been raised under{' '}
                <strong>{data.section9.subSection}</strong> of the Trade Marks Act, 1999 in relation to
                the trademark <strong>&ldquo;{data.applicant.brandName}&rdquo;</strong>, bearing
                Application No.{' '}
                <strong className="tabular-nums">{data.applicant.applicationNumber}</strong>, on the
                ground that {data.section9.lackOfDistinctivenessReason}
              </p>

              <div className="mb-2">
                <div className="mb-0.5 font-bold underline">
                  1. Section 9 – Absolute Grounds for Refusal :
                </div>
                <p>
                  Under Section 9 of the Trade Marks Act, 1999, a trademark which is devoid of any
                  distinctive character or consists exclusively of marks serving in trade to designate
                  kind, quality, intended purpose or geographical origin may be refused unless
                  distinctiveness is established through use.
                </p>
              </div>

              <div className="mb-2">
                <div className="mb-0.5 font-bold underline">
                  2. Required Action From The Applicant :
                </div>
                <p className="mb-1">
                  Submit written clarification and supporting evidence within{' '}
                  <strong>{data.action.responseTimeLimitEn}</strong>:
                </p>
                <ol className="space-y-0.5 pl-0">
                  {data.action.supportingDocuments.map((doc, idx) => (
                    <li key={doc.id}>
                      {idx + 1}. {interpolatePlaceholders(doc.en, data)}
                      {isBilingual && doc.hi && (
                        <div className="doc-hi pl-3.5 text-[9.2pt] text-neutral-800">
                          {interpolatePlaceholders(doc.hi, data)}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              {!showNoticePage2 && renderNoticeClosingBlocks(false)}
            </div>
          )}

          {/* Unified Objection PDF Format for Examiner Approval */}
          {data.noticeType === 'EXAMINER_APPROVAL' && (
            <div className="mt-2.5 text-[9.8pt] leading-[1.36] text-black">
              <div className="mb-2 text-center">
                <span className="font-bold uppercase underline">{title.en}</span>
                {isBilingual && (
                  <div className="doc-hi mt-0.5 text-[9.3pt] font-bold">{title.hi}</div>
                )}
              </div>

              {isBilingual && (
                <p className="doc-hi mb-1.5">
                  यह आपको औपचारिक रूप से सूचित करने के लिए है कि ब्रांड नाम{' '}
                  <strong>&ldquo;{data.applicant.brandName}&rdquo;</strong>, आवेदन संख्या{' '}
                  <strong className="tabular-nums">{data.applicant.applicationNumber}</strong>, का
                  परीक्षण व्यापार चिह्न अधिनियम, 1999 के प्रावधानों के अधीन पूर्ण हो चुका है और संबंधित
                  परीक्षक द्वारा आवेदन को <strong>अनुमोदित</strong> कर दिया गया है।
                </p>
              )}
              <p className="mb-1.5">
                This is to formally notify you that the trademark application filed under the brand
                name <strong>&ldquo;{data.applicant.brandName}&rdquo;</strong>, bearing application
                number <strong className="tabular-nums">{data.applicant.applicationNumber}</strong>, has
                successfully surpassed the applicable formal examination stages of the trademark
                registration process.
              </p>
              <p className="mb-2">
                Following the examination and verification of the application, the trademark has been
                approved by the concerned Examiner and is now eligible to proceed towards the
                remaining formalities of registration under the Trade Marks Act, 1999.
              </p>

              <div className="mb-3">
                <div className="mb-0.5 font-bold underline">1. Further Registration Formalities :</div>
                <p className="mb-1">
                  As per the applicable provisions of the Act and the Trade Marks Rules, 2017, the
                  application will now proceed through the subsequent stages required for completion of
                  the registration process, including:
                </p>
                <ol className="space-y-0.5 pl-0">
                  {data.approval.formalities.map((item, idx) => (
                    <li key={item.id}>
                      {idx + 1}. {item.en}
                      {isBilingual && item.hi && (
                        <div className="doc-hi pl-3.5 text-[9.1pt] text-neutral-800">{item.hi}</div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              {renderExaminerBlock()}
              {renderRegistrarFooter()}
            </div>
          )}
        </div>

        {renderRunningBottom(1, totalPages)}
      </div>

      {/* PAGE 2 (Examination Report Search Report OR Bilingual Notice Closing Page) */}
      {showPage2 && (
        <div className="a4-page a4-page-separator relative">
          <div>
            {renderRunningTop()}
            {showExamPage2 ? (
              <>
                {renderMisrYellowBox()}
                {renderExaminerBlock()}
                {data.examReport.showSearchReport && renderSearchReportTables()}
                {renderRegistrarFooter()}
              </>
            ) : (
              renderNoticeClosingBlocks(data.noticeType === 'SECTION_11_REVIEW')
            )}
          </div>
          {renderRunningBottom(2, totalPages)}
        </div>
      )}
    </div>
  );
});

NoticePreview.displayName = 'NoticePreview';
