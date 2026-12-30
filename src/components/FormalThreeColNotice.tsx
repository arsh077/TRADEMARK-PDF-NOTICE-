import { useState } from 'react';
import { DEFAULT_GOVT_EMBLEM, DEFAULT_IP_INDIA_LOGO } from '../data/presets';
import type { NoticeData } from '../types/notice';
import { getNoticeTitle, getRelevantProvision, interpolatePlaceholders } from '../utils/noticeLogic';

interface FormalThreeColNoticeProps {
  data: NoticeData;
}

export function FormalThreeColNotice({ data }: FormalThreeColNoticeProps) {
  const [ipLogoFailed, setIpLogoFailed] = useState(false);
  const [emblemFailed, setEmblemFailed] = useState(false);

  const isBilingual = data.languageMode === 'bilingual';
  const title = getNoticeTitle(data.noticeType);
  const provision = getRelevantProvision(data);
  const ipLogoSrc = data.ipIndiaLogoUrl || DEFAULT_IP_INDIA_LOGO;
  const emblemSrc = data.govtEmblemUrl || DEFAULT_GOVT_EMBLEM;

  const isSection11 = data.noticeType === 'SECTION_11_REVIEW';
  const isSection9 = data.noticeType === 'SECTION_9_REVIEW';
  const isApproval = data.noticeType === 'EXAMINER_APPROVAL';
  const sectionLabel = isSection9 ? data.section9.subSection || 'Section 9' : 'Section 11';

  const detailRows: {
    hi: string;
    en: string;
    value: string;
    highlight?: boolean;
  }[] = [
    {
      hi: 'प्रति /',
      en: 'To:',
      value: data.applicant.applicantName || data.applicant.brandName || 'DEAR APPLICANT',
      highlight: true,
    },
    ...(data.applicant.applicantAddress
      ? [{ hi: 'पता /', en: 'Address:', value: data.applicant.applicantAddress }]
      : []),
    {
      hi: 'ब्रांड नाम /',
      en: 'Brand Name:',
      value: data.applicant.brandName,
      highlight: true,
    },
    {
      hi: 'आवेदन संख्या /',
      en: 'Application No:',
      value: data.applicant.applicationNumber,
      highlight: true,
    },
    {
      hi: 'वर्ग /',
      en: 'Class:',
      value: data.applicant.trademarkClass || '—',
    },
    {
      hi: 'आवेदन दिनांक /',
      en: 'Application Date:',
      value: data.applicant.applicationDate,
    },
    {
      hi: 'प्रयोग कब से /',
      en: 'Used Since:',
      value: isBilingual
        ? `${data.applicant.usedSinceHi || 'प्रस्तावित है'} / ${data.applicant.usedSince}`
        : data.applicant.usedSince,
    },
    {
      hi: 'प्रासंगिक प्रावधान /',
      en: 'Relevant Provision:',
      value: provision.en,
    },
    ...(isSection11
      ? [
          {
            hi: 'पहले का ट्रेडमार्क /',
            en: 'Earlier Cited Trademark:',
            value: data.section11.earlierCitedTrademark,
            highlight: true,
          },
          {
            hi: 'पहली आवेदन संख्या /',
            en: 'Earlier Application No:',
            value: data.section11.earlierApplicationNumber,
            highlight: true,
          },
        ]
      : []),
    ...(isApproval
      ? [
          {
            hi: 'प्रक्रिया का अगला चरण /',
            en: 'Next Stage:',
            value: data.approval.nextStageEn,
            highlight: true,
          },
        ]
      : []),
  ];

  const renderPageFooter = (pageNum: number, totalPages: number) => (
    <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-1.5 text-[8.5pt] text-[#333333]">
      <span className="truncate font-mono text-[7.8pt]">
        {data.metadata.referenceNumber
          ? `REF: ${data.metadata.referenceNumber} · ${data.applicant.brandName} (${data.applicant.applicationNumber})`
          : data.applicant.brandName}
      </span>
      <span className="shrink-0 tabular-nums font-semibold">
        Page {pageNum} of {totalPages}
      </span>
    </div>
  );

  const renderFormalHeader = () => (
    <div className="mb-4 flex items-center justify-between gap-2 border-b-2 border-[#003366] pb-3">
      {/* Left: IP India Logo */}
      <div className="flex w-[29%] items-center justify-start">
        {data.showHeaderLogo && !ipLogoFailed ? (
          <img
            src={ipLogoSrc}
            alt="Intellectual Property India"
            referrerPolicy="no-referrer"
            onError={() => setIpLogoFailed(true)}
            className="max-h-[96px] w-full object-contain object-left mix-blend-multiply brightness-[1.03] contrast-[1.06]"
          />
        ) : (
          <div className="text-left text-[10pt] font-bold leading-tight text-[#003366]">
            INTELLECTUAL
            <br />
            PROPERTY INDIA
            {isBilingual && (
              <div className="doc-hi mt-0.5 text-[7pt] font-normal">
                पेटेंट्स / अभिकल्प / व्यापार चिन्ह / भौगोलिक संकेतक
              </div>
            )}
          </div>
        )}
      </div>

      {/* Center: Government of India Emblem & Bilingual Address */}
      <div className="flex w-[51%] items-center justify-center px-1">
        {data.showHeaderLogo && !emblemFailed ? (
          <img
            src={emblemSrc}
            alt="Government of India - Intellectual Property Bhawan"
            referrerPolicy="no-referrer"
            onError={() => setEmblemFailed(true)}
            className="max-h-[104px] w-full object-contain object-center mix-blend-multiply brightness-[1.03] contrast-[1.06]"
          />
        ) : (
          <div className="text-center text-[9.5pt] font-bold leading-tight text-[#003366]">
            {isBilingual && <div className="doc-hi text-[8.5pt]">सत्यमेव जयते · भारत सरकार</div>}
            <div>GOVERNMENT OF INDIA</div>
            <div className="mt-0.5 text-[7.5pt] font-normal">
              Intellectual Property Bhawan, Plot No. 32, Sector 14, Dwarka, New Delhi - 110075
            </div>
          </div>
        )}
      </div>

      {/* Right: Date, Reference & Office */}
      <div className="w-[20%] shrink-0 text-right text-[8.5pt] leading-[1.45] text-[#000000]">
        <div>
          <span className="font-bold">DATE:</span>{' '}
          <span className="tabular-nums">{data.metadata.dateOfIssuance}</span>
        </div>
        {data.metadata.referenceNumber && (
          <div className="mt-1">
            <span className="font-bold">REF NO:</span>{' '}
            <span className="tabular-nums">{data.metadata.referenceNumber}</span>
          </div>
        )}
        <div className="mt-1">
          <span className="font-bold">OFFICE:</span>{' '}
          <span className="uppercase">{data.metadata.registrarOffice}</span>
          {isBilingual && data.metadata.registrarOfficeHi && (
            <div className="doc-hi text-[8pt] text-[#222222]">
              ({data.metadata.registrarOfficeHi})
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderFooterBlock = () => (
    <div className="mt-5 border-t-2 border-black pt-3">
      {!isApproval && (
        <div className="border border-dashed border-[#666666] bg-[#fafafa] px-3 py-2.5 text-[9pt] leading-[1.4] italic text-[#111111]">
          <p>
            <strong>Note:</strong> {data.action.abandonmentNoteEn}
          </p>
          {isBilingual && data.action.abandonmentNoteHi && (
            <p className="doc-hi mt-1.5 text-[8.6pt] not-italic">
              <strong>नोट:</strong> {data.action.abandonmentNoteHi}
            </p>
          )}
        </div>
      )}

      {data.examReport.showExaminerBlock && (
        <div className="mt-5 text-right leading-[1.35] text-black">
          <p className="text-[11pt] font-bold uppercase">{data.examReport.examinerName}</p>
          <p className="text-[9.3pt] uppercase">{data.examReport.examinerDesignationEn}</p>
          {isBilingual && (
            <p className="doc-hi text-[9pt]">{data.examReport.examinerDesignationHi}</p>
          )}
          <p className="mt-1 text-[8.4pt] text-[#333333]">(Authorized under Section 3(2) of TM Act)</p>
        </div>
      )}
    </div>
  );

  const renderChargesBox = () => {
    if (isApproval || data.financial.showAmount === false) return null;
    const feeHeading = `${isSection9 ? 'SECTION 9' : 'SECTION 11'} CHARGES${isBilingual ? ' / शुल्क' : ''}`;
    return (
      <div className="my-4 border border-black bg-[#f9f9f9] px-4 py-3.5 text-center">
        <div className="text-[11pt] font-bold uppercase tracking-wide">{feeHeading}</div>
        <div className="my-1.5 text-[14pt] font-bold tabular-nums text-black">
          {data.financial.amountFormatted}
        </div>
        <p className="text-[10pt]">({data.financial.chargeInWordsEn})</p>
        {isBilingual && (
          <p className="doc-hi mt-0.5 text-[9.5pt]">({data.financial.chargeInWordsHi})</p>
        )}
        <p className="mt-2.5 text-[9.5pt] font-medium">{data.financial.paymentInstructionEn}</p>
        {isBilingual && (
          <p className="doc-hi mt-0.5 text-[9.2pt]">{data.financial.paymentInstructionHi}</p>
        )}
      </div>
    );
  };

  return (
    <>
      {/* PAGE 1 */}
      <div className="a4-page relative">
        <div>
          {renderFormalHeader()}

          {/* Bilingual Notice Title */}
          <div className="mb-3.5 text-center">
            <h1 className="border-b border-black pb-1.5 text-[12.5pt] font-bold uppercase tracking-wide text-black">
              {title.en}
            </h1>
            {isBilingual && (
              <div className="doc-hi mt-1.5 text-[10.8pt] font-bold text-black">{title.hi}</div>
            )}
          </div>

          {/* Applicant Details Table with dotted borders */}
          <table className="mb-4 w-full border-collapse text-[10pt] leading-[1.35]">
            <tbody>
              {detailRows.map((row) => (
                <tr key={row.en} className="border-b border-dotted border-[#9ca3af]">
                  <td className="w-[45%] py-[5px] pr-2 align-top font-bold text-black">
                    {isBilingual && <span className="doc-hi mr-1 font-bold">{row.hi}</span>}
                    <span>{row.en}</span>
                  </td>
                  <td
                    className={`w-[55%] py-[5px] pl-2 align-top text-black tabular-nums ${
                      row.highlight ? 'font-bold underline' : ''
                    }`}
                  >
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Salutation & Intro */}
          <div className="space-y-2 text-[10.4pt] leading-[1.42] text-black">
            <p className="font-bold">
              Dear Applicant{isBilingual ? ' / प्रिय आवेदक' : ''},
            </p>

            {isApproval ? (
              <>
                <p className="text-justify">
                  This is to formally notify you that the trademark application filed under the brand
                  name <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong>,
                  bearing Application No.{' '}
                  <strong className="underline tabular-nums">{data.applicant.applicationNumber}</strong>,
                  has successfully surpassed the applicable formal examination stages and has been
                  approved by the concerned Examiner.
                </p>
                {isBilingual && (
                  <p className="doc-hi text-justify text-[9.8pt] leading-[1.42]">
                    यह आपको औपचारिक रूप से सूचित करने के लिए है कि ब्रांड नाम{' '}
                    <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong>,
                    आवेदन संख्या{' '}
                    <strong className="underline tabular-nums">{data.applicant.applicationNumber}</strong>,
                    का परीक्षण पूर्ण हो चुका है और संबंधित परीक्षक द्वारा इसे अनुमोदित कर दिया गया है।
                  </p>
                )}
              </>
            ) : isSection9 ? (
              <>
                <p className="text-justify">
                  This is to inform you that the trademark application filed under the brand name{' '}
                  <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong>,
                  bearing Application No.{' '}
                  <strong className="underline tabular-nums">{data.applicant.applicationNumber}</strong>,
                  is under examiner review. An objection has been raised under{' '}
                  <strong>{data.section9.subSection}</strong> on the ground that{' '}
                  {data.section9.lackOfDistinctivenessReason}
                </p>
                {isBilingual && (
                  <p className="doc-hi text-justify text-[9.8pt] leading-[1.42]">
                    यह आपको सूचित करने के लिए है कि ब्रांड नाम{' '}
                    <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong>{' '}
                    (आवेदन संख्या{' '}
                    <strong className="underline tabular-nums">{data.applicant.applicationNumber}</strong>)
                    पर {data.section9.subSection} के तहत आपत्ति उठाई गई है:{' '}
                    {data.section9.lackOfDistinctivenessReasonHi}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-justify">
                  This is to inform you that the trademark application filed under the brand name{' '}
                  <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong>,
                  bearing Application No.{' '}
                  <strong className="underline tabular-nums">{data.applicant.applicationNumber}</strong>,
                  is currently under examiner review.
                </p>
                {isBilingual && (
                  <p className="doc-hi text-justify text-[9.8pt] leading-[1.42]">
                    यह आपको सूचित करने के लिए है कि ब्रांड नाम{' '}
                    <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong> के
                    तहत दायर ट्रेडमार्क आवेदन, जिसकी आवेदन संख्या{' '}
                    <strong className="underline tabular-nums">{data.applicant.applicationNumber}</strong>{' '}
                    है, वर्तमान में परीक्षक समीक्षा के अधीन है।
                  </p>
                )}
                <p className="text-justify">
                  During the examination process, a potential similarity concern has been identified
                  in relation to the earlier trademark{' '}
                  <strong className="underline">&ldquo;{data.section11.earlierCitedTrademark}&rdquo;</strong>,
                  bearing Application No.{' '}
                  <strong className="underline tabular-nums">
                    {data.section11.earlierApplicationNumber}
                  </strong>
                  . The concern relates to the possible {data.section11.similarityConcern}
                </p>
                {isBilingual && (
                  <p className="doc-hi text-justify text-[9.8pt] leading-[1.42]">
                    परीक्षण प्रक्रिया के दौरान, पहले के ट्रेडमार्क{' '}
                    <strong className="underline">&ldquo;{data.section11.earlierCitedTrademark}&rdquo;</strong>,
                    जिसकी आवेदन संख्या{' '}
                    <strong className="underline tabular-nums">
                      {data.section11.earlierApplicationNumber}
                    </strong>{' '}
                    है, के संबंध में संभावित समानता चिंता की पहचान की गई है। यह चिंता संभावित रूप से{' '}
                    {data.section11.similarityConcernHi}
                  </p>
                )}
              </>
            )}

            {/* Section 1 */}
            <div className="pt-2">
              <div className="text-[11pt] font-bold uppercase text-black">
                {isApproval
                  ? '1. FURTHER REGISTRATION FORMALITIES'
                  : isSection9
                    ? '1. ABSOLUTE GROUNDS FOR REFUSAL'
                    : '1. RELATIVE GROUNDS FOR REFUSAL'}
              </div>
              {isBilingual && (
                <div className="doc-hi mb-1 text-[10pt] font-bold text-black">
                  {isApproval
                    ? 'आगे की पंजीकरण औपचारिकताएँ'
                    : isSection9
                      ? 'निरपेक्ष अस्वीकृति के आधार'
                      : 'सापेक्ष अस्वीकृति के आधार'}
                </div>
              )}

              {isApproval ? (
                <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-[10pt]">
                  {data.approval.formalities.map((item) => (
                    <li key={item.id}>
                      <div>{item.en}</div>
                      {isBilingual && item.hi && (
                        <div className="doc-hi text-[9.4pt] text-[#222222]">{item.hi}</div>
                      )}
                    </li>
                  ))}
                </ol>
              ) : isSection9 ? (
                <>
                  <p className="text-justify">
                    Under {sectionLabel} of the Trade Marks Act, 1999, a trademark devoid of
                    distinctive character or consisting exclusively of descriptive marks may be
                    refused registration unless distinctiveness is established through use.
                  </p>
                  {isBilingual && (
                    <p className="doc-hi mt-1 text-justify text-[9.6pt]">
                      भारतीय ट्रेडमार्क अधिनियम, 1999 की धारा 9 के तहत, विशिष्टता से रहित या पूर्णतः
                      वर्णनात्मक ट्रेडमार्क आवेदन को आपत्ति या अस्वीकृति का सामना करना पड़ सकता है।
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-justify">
                    Under Section 11 of the Trade Marks Act, 1999, a trademark application may face
                    an objection or refusal where the proposed mark is identical or similar to an
                    earlier trademark and the similarity is likely to cause confusion or association
                    among consumers, particularly in relation to the relevant goods or services.
                  </p>
                  {isBilingual && (
                    <p className="doc-hi mt-1 text-justify text-[9.6pt]">
                      भारतीय ट्रेडमार्क अधिनियम, 1999 की धारा 11 के तहत, एक ट्रेडमार्क आवेदन को
                      आपत्ति या अस्वीकृति का सामना करना पड़ सकता है यदि प्रस्तावित मार्क किसी पहले के
                      ट्रेडमार्क के समान या सर्वांगसम है और इस समानता से उपभोक्ताओं में भ्रम की संभावना
                      है, विशेष रूप से प्रासंगिक वस्तुओं या सेवाओं के संबंध में।
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {isApproval && renderFooterBlock()}
        </div>

        {renderPageFooter(1, isApproval ? 1 : 2)}
      </div>

      {/* PAGE 2 (Required Action, Documents, Charges Box & Legal Footer) */}
      {!isApproval && (
        <div className="a4-page a4-page-separator relative">
          <div>
            {/* Compact running header on Page 2 */}
            <div className="mb-4 flex items-center justify-between border-b border-[#003366] pb-1.5 text-[8.8pt] text-[#003366]">
              <span className="font-bold uppercase tracking-wide">{title.en}</span>
              <span className="tabular-nums">
                App No: <strong>{data.applicant.applicationNumber}</strong> · Date:{' '}
                <strong>{data.metadata.dateOfIssuance}</strong>
              </span>
            </div>

            {/* 2. Required Action */}
            <div className="space-y-2 text-[10.5pt] leading-[1.42] text-black">
              <div className="text-[11.5pt] font-bold uppercase text-black">
                2. REQUIRED ACTION FROM THE APPLICANT
              </div>
              {isBilingual && (
                <div className="doc-hi text-[10.2pt] font-bold text-black">
                  आवेदक से आवश्यक कार्रवाई
                </div>
              )}

              <p className="text-justify">
                The proprietor of{' '}
                <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong> is
                requested to submit relevant supporting documents and clarification within{' '}
                <strong className="underline">{data.action.responseTimeLimitEn}</strong> from the
                issuance of this notice, so that the potential similarity concern can be properly
                assessed and an appropriate response may be prepared.
              </p>
              {isBilingual && (
                <p className="doc-hi text-justify text-[9.9pt] leading-[1.42]">
                  <strong className="underline">&ldquo;{data.applicant.brandName}&rdquo;</strong> के
                  स्वामी से अनुरोध है कि इस सूचना के जारी होने के{' '}
                  <strong className="underline">{data.action.responseTimeLimitHi}</strong> के भीतर
                  प्रासंगिक सहायक दस्तावेज़ और स्पष्टीकरण प्रस्तुत करें, ताकि संभावित समानता चिंता का
                  उचित मूल्यांकन किया जा सके और एक उपयुक्त प्रतिक्रिया तैयार की जा सके।
                </p>
              )}

              <p className="pt-2 font-bold">
                Supporting Documents{isBilingual ? ' / सहायक दस्तावेज़' : ''}:
              </p>
              <ul className="list-disc space-y-1 pl-6 text-[10.2pt]">
                {data.action.supportingDocuments.map((doc) => (
                  <li key={`en-${doc.id}`}>{interpolatePlaceholders(doc.en, data)}</li>
                ))}
              </ul>
              {isBilingual && (
                <ul className="doc-hi list-disc space-y-1 pl-6 pt-1 text-[9.6pt]">
                  {data.action.supportingDocuments
                    .filter((d) => d.hi)
                    .map((doc) => (
                      <li key={`hi-${doc.id}`}>{interpolatePlaceholders(doc.hi, data)}</li>
                    ))}
                </ul>
              )}
            </div>

            {renderChargesBox()}
            {renderFooterBlock()}
          </div>

          {renderPageFooter(2, 2)}
        </div>
      )}
    </>
  );
}
