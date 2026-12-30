import type { ReactNode } from 'react';
import type { NoticeData } from '../types/notice';
import {
  getDefaultLegalSubjectEn,
  getDefaultLegalSubjectHi,
  numberToIndianWordsHi,
} from '../utils/noticeLogic';

interface LegalNoticePagesProps {
  data: NoticeData;
  renderRunningTop: () => ReactNode;
  renderRunningBottom: (pageNum: number, totalPages: number) => ReactNode;
  renderHeaderBanner: () => ReactNode;
}

function replaceBrandToken(text: string, brand: string): string {
  return String(text || '').replace(/\[BRAND_NAME\]/g, brand);
}

export function LegalNoticePages({
  data,
  renderRunningTop,
  renderRunningBottom,
  renderHeaderBanner,
}: LegalNoticePagesProps) {
  const isBilingual = data.languageMode === 'bilingual';
  const isSection29 = data.noticeType === 'SECTION_29_INFRINGEMENT';
  const brand = data.applicant.brandName || 'ROVONO';
  const tmClass = data.applicant.trademarkClass || '35';
  const ln = data.legalNotice;

  const oppositePartyName = ln?.oppositePartyName || '[Name of Opposite Party / Infringing Entity]';
  const oppositePartyAddress = ln?.oppositePartyAddress || '[Complete Address]';
  const regNo =
    ln?.registrationNumber ||
    data.applicant.applicationNumber ||
    (isSection29 ? '[Registration Number]' : '[If Applicable]');
  const proprietorName =
    ln?.proprietorName ||
    data.applicant.applicantName ||
    (isSection29 ? '[Client / Applicant Name]' : '[Client Name]');
  const showAmount = data.financial.showAmount !== false;
  const claimFormatted = data.financial.amountFormatted || (isSection29 ? '₹43,000/-' : '₹35,000/-');
  const claimWordsEn =
    data.financial.chargeInWordsEn ||
    (isSection29 ? 'Rupees Forty-Three Thousand Only' : 'Rupees Thirty-Five Thousand Only');
  const claimWordsHi =
    data.financial.chargeInWordsHi ||
    numberToIndianWordsHi(data.financial.amountNumeric || (isSection29 ? 43000 : 35000));
  const complianceDaysEn = ln?.complianceDays || data.action.responseTimeLimitEn || '7 (Seven) days';
  const complianceDaysHi = data.action.responseTimeLimitHi || '7 (सात) दिन';

  const subjectEn = replaceBrandToken(
    ln?.subject || getDefaultLegalSubjectEn(data.noticeType, brand),
    brand,
  );

  const subjectHi = replaceBrandToken(
    ln?.subjectHi || getDefaultLegalSubjectHi(data.noticeType, brand),
    brand,
  );

  const advocateName = ln?.advocateName || '[Name of Advocate / Legal Representative]';
  const officeName = ln?.officeName || '[Office / Organisation Name]';
  const advocateContact = ln?.advocateContact || '[Address and Contact Details]';

  // Exact ZOARF_8168043__3__329ed92b.pdf recipient & metadata block
  const renderRecipientAndMeta = () => (
    <div className="text-[10pt] leading-[1.38] text-black">
      <div className="mb-3 flex items-baseline justify-between gap-4 font-bold">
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

      <div className="mb-2.5 text-[9.8pt] leading-[1.34] text-[#111111]">
        <div className="uppercase">{oppositePartyName}</div>
        <div className="whitespace-pre-line">{oppositePartyAddress}</div>
      </div>

      <div className="space-y-[1px] text-[9.6pt] leading-[1.34]">
        <div>
          {isBilingual && <span className="doc-hi">ब्रांड नाम/</span>}
          <span>Brand Name: </span>
          <strong className="uppercase">{brand}</strong>
        </div>
        <div>
          {isBilingual && <span className="doc-hi">वर्ग में/</span>}
          <span>Trademark Class: </span>
          <strong className="tabular-nums">{tmClass}</strong>
        </div>
        {isSection29 ? (
          <>
            <div>
              {isBilingual && <span className="doc-hi">ट्रेडमार्क पंजीकरण संख्या/</span>}
              <span>Trademark Registration No.: </span>
              <strong className="tabular-nums">{regNo}</strong>
            </div>
            <div>
              {isBilingual && <span className="doc-hi">पंजीकृत स्वामी/</span>}
              <span>Registered Proprietor: </span>
              <strong>{proprietorName}</strong>
            </div>
            <div>
              {isBilingual && <span className="doc-hi">संबंधित प्रावधान/</span>}
              <span>Relevant Provision: </span>
              <strong>Section 29 – Trade Marks Act, 1999</strong>
            </div>
          </>
        ) : (
          <>
            <div>
              {isBilingual && <span className="doc-hi">पूर्ववर्ती उपयोगकर्ता/</span>}
              <span>Prior User / Proprietor: </span>
              <strong>{proprietorName}</strong>
            </div>
            <div>
              {isBilingual && <span className="doc-hi">ट्रेडमार्क आवेदन संख्या/</span>}
              <span>Trademark Application No.: </span>
              <strong className="tabular-nums">{regNo}</strong>
            </div>
            <div>
              {isBilingual && <span className="doc-hi">संबंधित प्रावधान/</span>}
              <span>Relevant Provision: </span>
              <strong>Section 27(2) – Trade Marks Act, 1999</strong>
            </div>
          </>
        )}
        {showAmount && (
          <div>
            {isBilingual && <span className="doc-hi">दावा राशि/</span>}
            <span>Claim Amount: </span>
            <strong className="tabular-nums">
              {claimFormatted} ({claimWordsEn})
            </strong>
          </div>
        )}
      </div>

      {/* Selected Subject Block (CSS selector 1) */}
      <div className="mt-2.5 text-[9.4pt] leading-[1.32]">
        <div className="font-bold">
          {isBilingual && <span className="doc-hi">विषय/</span>}
          <span>Subject: {subjectEn}</span>
        </div>
        {isBilingual && (
          <div className="doc-hi mt-0.5 text-[9pt] font-semibold text-neutral-900">
            {subjectHi}
          </div>
        )}
      </div>

      <div className="mt-2.5 text-[9.8pt]">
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

  const renderSignatureBlock = () => (
    <div className="avoid-break mt-5 text-[9.6pt] leading-[1.38] text-black">
      <div className="text-right">
        <div className="font-bold">
          {isBilingual && <span className="doc-hi">ग्राहक की ओर से/ </span>}
          For and on behalf of the Client
        </div>
        <div className="mt-5 font-semibold">Authorised Legal Representative</div>
        {isBilingual && <div className="doc-hi text-[9pt]">अधिकृत कानूनी प्रतिनिधि</div>}
        <div>{advocateName}</div>
        <div>{officeName}</div>
        <div className="whitespace-pre-line">{advocateContact}</div>
      </div>
      <div className="mt-5 border-t border-black/30 pt-1.5 text-center text-[9pt] font-bold">
        End of Legal Notice{isBilingual ? ' / कानूनी सूचना समाप्त' : ''}
      </div>
    </div>
  );

  const renderBilingualItem = (
    marker: string,
    en: ReactNode,
    hi: ReactNode,
  ) => (
    <li>
      <div>
        {marker} {en}
      </div>
      {isBilingual && (
        <div className="doc-hi pl-3.5 text-[8.8pt] leading-[1.32] text-neutral-800">{hi}</div>
      )}
    </li>
  );

  // =========================================================================
  // SECTION 29 – INFRINGEMENT NOTICE
  // =========================================================================
  if (isSection29) {
    const totalPages = isBilingual ? 3 : 2;
    return (
      <>
        {/* PAGE 1 */}
        <div className="a4-page relative">
          <div>
            {renderRunningTop()}
            {renderHeaderBanner()}
            {renderRecipientAndMeta()}

            <div className="mt-2.5 text-[9.5pt] leading-[1.38] text-black">
              <div className="mb-2 text-center">
                <span className="font-bold uppercase underline">
                  LEGAL NOTICE — TRADEMARK INFRINGEMENT NOTICE UNDER SECTION 29
                </span>
                {isBilingual && (
                  <div className="doc-hi mt-0.5 text-[9.2pt] font-bold">
                    कानूनी सूचना — व्यापार चिह्न अधिनियम, 1999 की धारा 29 के तहत उल्लंघन सूचना
                  </div>
                )}
              </div>

              {isBilingual && (
                <p className="doc-hi mb-1.5 text-[9.1pt] leading-[1.38]">
                  यह आपको औपचारिक रूप से सूचित करने के लिए है कि व्यापार चिह्न अधिनियम, 1999 के वर्ग{' '}
                  <strong className="tabular-nums">{tmClass}</strong> के अंतर्गत आने वाला ट्रेडमार्क{' '}
                  <strong>&ldquo;{brand}&rdquo;</strong> हमारे ग्राहक की वैध व्यावसायिक पहचान,
                  व्यावसायिक गतिविधियों और साख (गुडविल) से जुड़ा हुआ है। हमारे ग्राहक के संज्ञान में
                  आया है कि आप वैध स्वामी से कोई प्राधिकरण, लाइसेंस या अनुमति प्राप्त किए बिना वर्ग{' '}
                  <span className="tabular-nums">{tmClass}</span> से संबंधित व्यावसायिक गतिविधियों
                  में समान या भ्रामक रूप से समान ट्रेडमार्क, व्यापारिक नाम या ब्रांडिंग का उपयोग कर
                  रहे हैं। इस अनधिकृत उपयोग से उपभोक्ताओं, ग्राहकों और आम जनता में भ्रम उत्पन्न हो
                  सकता है।
                </p>
              )}
              <p className="mb-1.5">
                This is to formally bring to your attention that the trademark{' '}
                <strong>&ldquo;{brand}&rdquo;</strong>, falling under Class{' '}
                <strong className="tabular-nums">{tmClass}</strong> of the Trade Marks Act, 1999, is
                associated with the legitimate commercial identity, business activities and goodwill
                of our client.
              </p>
              <p className="mb-1.5">
                It has come to our client&apos;s attention that you may be using an identical or
                deceptively similar trademark, trade name, business identity or branding in
                connection with commercial activities falling under or related to Class{' '}
                <span className="tabular-nums">{tmClass}</span>, without obtaining any
                authorisation, licence or permission from the rightful proprietor.
              </p>
              <p className="mb-2">
                The unauthorised adoption and commercial use of an identical or deceptively similar
                mark may create confusion among consumers, customers, business associates and other
                members of the public regarding the origin, affiliation or commercial connection of
                the respective services.
              </p>

              <div className="mb-2">
                <div className="mb-0.5 font-bold underline">
                  1. Section 29 – Infringement of Registered Trademark :
                </div>
                {isBilingual && (
                  <p className="doc-hi mb-0.5 text-[9pt] leading-[1.36]">
                    व्यापार चिह्न अधिनियम, 1999 की धारा 29 के तहत किसी पंजीकृत ट्रेडमार्क का उल्लंघन
                    तब हो सकता है जब कोई अनधिकृत व्यक्ति व्यापार के दौरान वैधानिक प्रावधान के अंतर्गत
                    आने वाली परिस्थितियों में समान या भ्रामक रूप से समान चिह्न का उपयोग करता है। इसमें
                    चिह्नों और सेवाओं की समानता, भ्रम की संभावना, पंजीकृत ट्रेडमार्क के साथ संबंध और
                    विज्ञापन या व्यावसायिक गतिविधियों में अनधिकृत उपयोग शामिल है।
                  </p>
                )}
                <p>
                  Under Section 29 of the Trade Marks Act, 1999, a registered trademark may be
                  infringed where an unauthorised person uses an identical or deceptively similar
                  mark in the course of trade in circumstances covered by the statutory provision.
                  The provision also addresses circumstances involving similarity of marks and
                  services, likelihood of confusion, association with the registered trademark and
                  unauthorised commercial use in advertising or business activities. Accordingly, if
                  the alleged use is established and the statutory requirements are satisfied, such
                  conduct may constitute trademark infringement.
                </p>
              </div>

              {!isBilingual && (
                <>
                  <div className="mb-2">
                    <div className="mb-0.5 font-bold underline">
                      2. Nature of the Alleged Violation :
                    </div>
                    <p className="mb-0.5">
                      The following activities require immediate clarification and investigation:
                    </p>
                    <ol className="space-y-0.5 pl-0">
                      {renderBilingualItem(
                        '1.',
                        <>
                          Unauthorised adoption or use of the trademark <strong>{brand}</strong> or
                          a deceptively similar mark.
                        </>,
                        '',
                      )}
                      {renderBilingualItem(
                        '2.',
                        'Use of a similar business name, trade identity, logo or branding.',
                        '',
                      )}
                      {renderBilingualItem(
                        '3.',
                        'Promotion, advertisement or marketing of commercial services under the disputed mark.',
                        '',
                      )}
                      {renderBilingualItem(
                        '4.',
                        'Use of the disputed mark on websites, social media, online marketplaces or business documents.',
                        '',
                      )}
                      {renderBilingualItem(
                        '5.',
                        'Any representation that may create an impression of association, affiliation or commercial connection with our client.',
                        '',
                      )}
                    </ol>
                  </div>
                </>
              )}
            </div>
          </div>

          {renderRunningBottom(1, totalPages)}
        </div>

        {/* PAGE 2 (Bilingual: Clauses 2, 3, 4 | English-only: Clauses 3–7 + Signature) */}
        <div className="a4-page a4-page-separator relative">
          <div>
            {renderRunningTop()}

            {isBilingual ? (
              <div className="mt-2 space-y-3 text-[9.6pt] leading-[1.4] text-black">
                <div>
                  <div className="mb-0.5 font-bold underline">
                    2. Nature of the Alleged Violation :
                  </div>
                  <p className="doc-hi mb-0.5 text-[9.1pt]">
                    निम्नलिखित गतिविधियों पर तत्काल स्पष्टीकरण और जांच आवश्यक है:
                  </p>
                  <p className="mb-1">
                    The following activities require immediate clarification and investigation:
                  </p>
                  <ol className="space-y-1 pl-0">
                    {renderBilingualItem(
                      '1.',
                      <>
                        Unauthorised adoption or use of the trademark <strong>{brand}</strong> or a
                        deceptively similar mark.
                      </>,
                      <>
                        ट्रेडमार्क <strong>{brand}</strong> या भ्रामक रूप से समान चिह्न का अनधिकृत
                        अंगीकरण या उपयोग।
                      </>,
                    )}
                    {renderBilingualItem(
                      '2.',
                      'Use of a similar business name, trade identity, logo or branding.',
                      'समान व्यावसायिक नाम, व्यापारिक पहचान, लोगो या ब्रांडिंग का उपयोग।',
                    )}
                    {renderBilingualItem(
                      '3.',
                      'Promotion, advertisement or marketing of commercial services under the disputed mark.',
                      'विवादित चिह्न के तहत व्यावसायिक सेवाओं का प्रचार, विज्ञापन या विपणन।',
                    )}
                    {renderBilingualItem(
                      '4.',
                      'Use of the disputed mark on websites, social media, online marketplaces or business documents.',
                      'वेबसाइटों, सोशल मीडिया, ऑनलाइन मार्केटप्लेस या व्यावसायिक दस्तावेज़ों पर विवादित चिह्न का उपयोग।',
                    )}
                    {renderBilingualItem(
                      '5.',
                      'Any representation that may create an impression of association, affiliation or commercial connection with our client.',
                      'ऐसा कोई भी प्रस्तुतिकरण जो हमारे ग्राहक से संबद्धता या व्यावसायिक संबंध का भ्रम उत्पन्न करे।',
                    )}
                  </ol>
                </div>

                <div>
                  <div className="mb-0.5 font-bold underline">
                    3. Commercial Prejudice and Potential Damages :
                  </div>
                  <p className="doc-hi mb-0.5 text-[9.1pt]">
                    यदि ऐसा अनधिकृत उपयोग स्थापित होता है, तो यह हमारे ग्राहक की व्यावसायिक प्रतिष्ठा,
                    ब्रांड पहचान, ग्राहक संबंधों और व्यापारिक साख को प्रतिकूल रूप से प्रभावित कर सकता
                    है। इससे ग्राहकों का भटकाव, व्यावसायिक अवसरों की हानि और बाजार में भ्रम उत्पन्न हो
                    सकता है। हमारा ग्राहक लागू कानून के अंतर्गत निषेधाज्ञा, क्षतिपूर्ति एवं अन्य कानूनी
                    उपाय प्राप्त करने का अधिकार सुरक्षित रखता है।
                  </p>
                  <p>
                    Such unauthorised use, if established, may adversely affect our client&apos;s
                    commercial reputation, brand recognition, customer relationships and business
                    goodwill. It may also result in diversion of customers, loss of business
                    opportunities and confusion in the relevant commercial market. Our client
                    reserves the right to seek appropriate legal remedies, including injunction,
                    damages and other relief available under applicable law.
                  </p>
                </div>

                <div>
                  <div className="mb-0.5 font-bold underline">
                    4. Required Action From The Recipient :
                  </div>
                  <p className="doc-hi mb-0.5 text-[9.1pt]">आपसे निम्नलिखित कार्यवाही करने की अपेक्षा है:</p>
                  <p className="mb-1">You are hereby called upon to:</p>
                  <ol className="space-y-1 pl-0">
                    {renderBilingualItem(
                      '1.',
                      <>
                        Immediately cease and desist from any unauthorised use of{' '}
                        <strong>{brand}</strong> or any deceptively similar trademark.
                      </>,
                      <>
                        <strong>{brand}</strong> या किसी भ्रामक रूप से समान ट्रेडमार्क का अनधिकृत
                        उपयोग तुरंत बंद करें।
                      </>,
                    )}
                    {renderBilingualItem(
                      '2.',
                      'Discontinue the use of the disputed mark in advertisements, websites, promotional materials and business documents.',
                      'विज्ञापनों, वेबसाइटों, प्रचार सामग्री और व्यावसायिक दस्तावेज़ों में विवादित चिह्न का उपयोग बंद करें।',
                    )}
                    {renderBilingualItem(
                      '3.',
                      "Remove or modify any online or offline branding that is found to infringe our client's registered trademark rights.",
                      'किसी भी ऑनलाइन या ऑफलाइन ब्रांडिंग को हटाएं या संशोधित करें जो हमारे ग्राहक के पंजीकृत ट्रेडमार्क अधिकारों का उल्लंघन करती हो।',
                    )}
                    {renderBilingualItem(
                      '4.',
                      'Provide a written explanation regarding the adoption and use of the disputed mark.',
                      'विवादित चिह्न को अपनाने और उसके उपयोग के संबंध में लिखित स्पष्टीकरण दें।',
                    )}
                    {renderBilingualItem(
                      '5.',
                      'Submit relevant documents establishing any claimed authorisation or independent legal entitlement to use the mark.',
                      'चिह्न के उपयोग हेतु किसी भी दावे किए गए प्राधिकरण या स्वतंत्र कानूनी अधिकार को प्रमाणित करने वाले दस्तावेज़ प्रस्तुत करें।',
                    )}
                    {renderBilingualItem(
                      '6.',
                      'Provide a written undertaking confirming compliance with the above requirements.',
                      'उपरोक्त आवश्यकताओं के अनुपालन की पुष्टि करने वाला लिखित वचनपत्र (अंडरटेकिंग) प्रदान करें।',
                    )}
                  </ol>
                </div>
              </div>
            ) : (
              <div className="mt-2 space-y-3 text-[9.7pt] leading-[1.44] text-black">
                <div>
                  <div className="mb-0.5 font-bold underline">
                    3. Commercial Prejudice and Potential Damages :
                  </div>
                  <p>
                    Such unauthorised use, if established, may adversely affect our client&apos;s
                    commercial reputation, brand recognition, customer relationships and business
                    goodwill. It may also result in diversion of customers, loss of business
                    opportunities and confusion in the relevant commercial market. Our client
                    reserves the right to seek appropriate legal remedies, including injunction,
                    damages and other relief available under applicable law.
                  </p>
                </div>
                <div>
                  <div className="mb-0.5 font-bold underline">
                    4. Required Action From The Recipient :
                  </div>
                  <ol className="space-y-0.5 pl-0">
                    <li>1. Immediately cease and desist from any unauthorised use of <strong>{brand}</strong> or any deceptively similar trademark.</li>
                    <li>2. Discontinue the use of the disputed mark in advertisements, websites, promotional materials and business documents.</li>
                    <li>3. Remove or modify any online or offline branding that is found to infringe our client&apos;s registered trademark rights.</li>
                    <li>4. Provide a written explanation regarding the adoption and use of the disputed mark.</li>
                    <li>5. Submit relevant documents establishing any claimed authorisation or independent legal entitlement to use the mark.</li>
                    <li>6. Provide a written undertaking confirming compliance with the above requirements.</li>
                  </ol>
                </div>
                {showAmount && (
                  <div>
                    <div className="mb-0.5 font-bold underline">5. Monetary Claim – {claimFormatted} :</div>
                    <p>
                      An amount of <strong className="tabular-nums">{claimFormatted} ({claimWordsEn})</strong> is hereby specified as the proposed monetary claim in relation to the alleged infringement and resulting commercial prejudice, subject to supporting facts, evidence and applicable legal assessment. This amount is not represented as a statutory government fee or a fixed penalty under Section 29.
                    </p>
                  </div>
                )}
                <div>
                  <div className="mb-0.5 font-bold underline">6. Time For Compliance :</div>
                  <p>
                    You are requested to provide your written response and clarification within <strong>{complianceDaysEn}</strong> from receipt of this notice. Failure to respond or take appropriate corrective action may compel our client to consider appropriate civil and other legal remedies available under the Trade Marks Act, 1999 and applicable law, entirely at your risk as to costs and consequences.
                  </p>
                </div>
                <div>
                  <div className="mb-0.5 font-bold underline">7. Reservation of Legal Rights :</div>
                  <p>
                    Nothing contained in this notice shall be construed as a waiver of any legal, statutory or equitable rights available to our client. Our client expressly reserves the right to initiate appropriate proceedings and seek all available remedies before the competent forum.
                  </p>
                </div>
                {renderSignatureBlock()}
              </div>
            )}
          </div>

          {renderRunningBottom(2, totalPages)}
        </div>

        {/* PAGE 3 (Bilingual only: Clauses 5, 6, 7 + Signature) */}
        {isBilingual && (
          <div className="a4-page a4-page-separator relative">
            <div>
              {renderRunningTop()}
              <div className="mt-2 space-y-3.5 text-[9.8pt] leading-[1.44] text-black">
                {showAmount && (
                  <div>
                    <div className="mb-1 font-bold underline">
                      5. Monetary Claim – {claimFormatted} :
                    </div>
                    <p className="doc-hi mb-1 text-[9.3pt]">
                      कथित उल्लंघन और उसके परिणामस्वरूप हुई व्यावसायिक क्षति के संबंध में{' '}
                      <strong className="tabular-nums">
                        {claimFormatted} ({claimWordsHi})
                      </strong>{' '}
                      की राशि प्रस्तावित मौद्रिक दावे के रूप में निर्दिष्ट की जाती है, जो सहायक तथ्यों,
                      साक्ष्यों और लागू कानूनी मूल्यांकन के अधीन है। यह राशि धारा 29 के तहत कोई वैधानिक
                      सरकारी शुल्क या निश्चित जुर्माना नहीं दर्शाती है।
                    </p>
                    <p className="mb-1">
                      An amount of{' '}
                      <strong className="tabular-nums">
                        {claimFormatted} ({claimWordsEn})
                      </strong>{' '}
                      is hereby specified as the proposed monetary claim in relation to the alleged
                      infringement and resulting commercial prejudice, subject to supporting facts,
                      evidence and applicable legal assessment.
                    </p>
                    <p>
                      This amount is not represented as a statutory government fee or a fixed penalty
                      under Section 29.
                    </p>
                  </div>
                )}

                <div>
                  <div className="mb-1 font-bold underline">6. Time For Compliance :</div>
                  <p className="doc-hi mb-1 text-[9.3pt]">
                    आपसे अनुरोध है कि इस सूचना की प्राप्ति से{' '}
                    <strong>{complianceDaysHi}</strong> के भीतर अपना लिखित उत्तर और स्पष्टीकरण
                    प्रस्तुत करें। उत्तर न देने या उचित सुधारात्मक कार्रवाई न करने पर हमारा ग्राहक
                    व्यापार चिह्न अधिनियम, 1999 और लागू कानून के तहत सिविल व अन्य कानूनी उपाय करने
                    के लिए बाध्य होगा, जिसकी समस्त लागत एवं परिणामों की जिम्मेदारी आपकी होगी।
                  </p>
                  <p className="mb-1">
                    You are requested to provide your written response and clarification within{' '}
                    <strong>{complianceDaysEn}</strong> from receipt of this notice.
                  </p>
                  <p>
                    Failure to respond or take appropriate corrective action may compel our client to
                    consider appropriate civil and other legal remedies available under the Trade
                    Marks Act, 1999 and applicable law, entirely at your risk as to costs and
                    consequences.
                  </p>
                </div>

                <div>
                  <div className="mb-1 font-bold underline">7. Reservation of Legal Rights :</div>
                  <p className="doc-hi mb-1 text-[9.3pt]">
                    इस सूचना में निहित किसी भी बात को हमारे ग्राहक के पास उपलब्ध किसी भी कानूनी,
                    वैधानिक या न्यायसंगत अधिकार के त्याग के रूप में नहीं माना जाएगा। हमारा ग्राहक
                    सक्षम न्यायालय/मंच के समक्ष उचित कार्यवाही शुरू करने और सभी उपलब्ध उपचार मांगने का
                    अधिकार स्पष्ट रूप से सुरक्षित रखता है।
                  </p>
                  <p className="mb-1">
                    Nothing contained in this notice shall be construed as a waiver of any legal,
                    statutory or equitable rights available to our client.
                  </p>
                  <p>
                    Our client expressly reserves the right to initiate appropriate proceedings and
                    seek all available remedies before the competent forum.
                  </p>
                </div>

                {renderSignatureBlock()}
              </div>
            </div>

            {renderRunningBottom(3, 3)}
          </div>
        )}
      </>
    );
  }

  // =========================================================================
  // SECTION 27(2) – PASSING OFF NOTICE
  // =========================================================================
  const totalPages = isBilingual ? 3 : 2;
  return (
    <>
      {/* PAGE 1 */}
      <div className="a4-page relative">
        <div>
          {renderRunningTop()}
          {renderHeaderBanner()}
          {renderRecipientAndMeta()}

          <div className="mt-2.5 text-[9.4pt] leading-[1.37] text-black">
            <div className="mb-2 text-center">
              <span className="font-bold uppercase underline">
                LEGAL NOTICE — PASSING OFF NOTICE UNDER SECTION 27(2)
              </span>
              {isBilingual && (
                <div className="doc-hi mt-0.5 text-[9.1pt] font-bold">
                  कानूनी सूचना — व्यापार चिह्न अधिनियम, 1999 की धारा 27(2) के तहत पासिंग ऑफ सूचना
                </div>
              )}
            </div>

            {isBilingual && (
              <p className="doc-hi mb-1.5 text-[9pt] leading-[1.36]">
                यह आपको औपचारिक रूप से सूचित करने के लिए है कि हमारा ग्राहक व्यापार चिह्न अधिनियम,
                1999 के वर्ग <strong className="tabular-nums">{tmClass}</strong> के अंतर्गत व्यावसायिक
                सेवाओं से जुड़े ब्रांड नाम <strong>&ldquo;{brand}&rdquo;</strong> पर पूर्ववर्ती
                व्यावसायिक अधिकार, साख (गुडविल) और व्यापारिक प्रतिष्ठा का दावा करता है। हमारे ग्राहक
                के संज्ञान में आया है कि आप समान या भ्रामक रूप से समान व्यापारिक नाम, ट्रेडमार्क या
                ब्रांडिंग का उपयोग कर रहे हैं जिससे ग्राहकों में भ्रम उत्पन्न हो सकता है। कथित आचरण
                धारा 27(2) के अंतर्गत संरक्षित पासिंग ऑफ के सिद्धांतों के अधीन परीक्षणीय है।
              </p>
            )}
            <p className="mb-1.5">
              This is to formally notify you that our client claims prior commercial rights, goodwill
              and business reputation associated with the brand name{' '}
              <strong>&ldquo;{brand}&rdquo;</strong>, in connection with commercial and
              business-related services falling under Class{' '}
              <strong className="tabular-nums">{tmClass}</strong> of the Trade Marks Act, 1999.
            </p>
            <p className="mb-1.5">
              It has come to our client&apos;s attention that you may be adopting, using or
              promoting an identical or deceptively similar business name, trademark, trade identity
              or branding in a manner that may mislead customers and create an impression of
              commercial association with our client.
            </p>
            <p className="mb-2">
              The alleged conduct requires examination under the principles of passing off preserved
              under Section 27(2) of the Trade Marks Act, 1999.
            </p>

            <div className="mb-2">
              <div className="mb-0.5 font-bold underline">
                1. Section 27(2) – Preservation of Passing Off Rights :
              </div>
              {isBilingual && (
                <p className="doc-hi mb-0.5 text-[9pt] leading-[1.35]">
                  व्यापार चिह्न अधिनियम, 1999 की धारा 27(2) किसी अन्य व्यक्ति की वस्तुओं या सेवाओं को
                  अपने रूप में प्रस्तुत करने (पासिंग ऑफ) के विरुद्ध कार्रवाई के अधिकार को स्पष्ट रूप से
                  सुरक्षित रखती है। ट्रेडमार्क पंजीकरण की अनुपस्थिति स्वतः पासिंग ऑफ की कार्रवाई को
                  समाप्त नहीं करती। यह अधिकार कानूनी रूप से स्थापित साख, गलत बयानी और व्यावसायिक क्षति
                  या उसकी संभावना पर आधारित है।
                </p>
              )}
              <p>
                Section 27(2) of the Trade Marks Act, 1999 expressly preserves the right of action
                against a person for passing off goods or services as those of another person or as
                services provided by another person. Accordingly, the absence of trademark
                registration does not, by itself, extinguish an otherwise maintainable passing-off
                action. The right to seek protection is based on legally established goodwill,
                misrepresentation and damage or likelihood of damage to the claimant&apos;s business
                reputation and commercial interests.
              </p>
            </div>

            {!isBilingual && (
              <div>
                <div className="mb-0.5 font-bold underline">
                  2. Prior Use and Commercial Goodwill :
                </div>
                <ol className="space-y-0.5 pl-0">
                  <li>1. Evidence of the date of first commercial use.</li>
                  <li>2. Invoices, bills and business transaction records.</li>
                  <li>3. Advertising and promotional materials.</li>
                  <li>4. Website and social media records.</li>
                  <li>5. Customer communications and business correspondence.</li>
                  <li>6. Other documents demonstrating goodwill and market recognition.</li>
                </ol>
              </div>
            )}
          </div>
        </div>

        {renderRunningBottom(1, totalPages)}
      </div>

      {/* PAGE 2 (Bilingual: Clauses 2, 3, 4 | English-only: Clauses 3–8 + Signature) */}
      <div className="a4-page a4-page-separator relative">
        <div>
          {renderRunningTop()}

          {isBilingual ? (
            <div className="mt-2 space-y-2.5 text-[9.3pt] leading-[1.35] text-black">
              <div>
                <div className="mb-0.5 font-bold underline">
                  2. Prior Use and Commercial Goodwill :
                </div>
                <p className="doc-hi mb-0.5 text-[8.9pt]">
                  हमारा ग्राहक दावा करता है कि ब्रांड नाम <strong>{brand}</strong> उसकी व्यावसायिक
                  गतिविधियों से जुड़ा रहा है। सहायक दस्तावेज़ों में निम्नलिखित शामिल हो सकते हैं:
                </p>
                <ol className="space-y-0.5 pl-0">
                  {renderBilingualItem(
                    '1.',
                    'Evidence of the date of first commercial use.',
                    'प्रथम व्यावसायिक उपयोग की तिथि का साक्ष्य।',
                  )}
                  {renderBilingualItem(
                    '2.',
                    'Invoices, bills and business transaction records.',
                    'बीजक, बिल और व्यावसायिक लेन-देन के अभिलेख।',
                  )}
                  {renderBilingualItem(
                    '3.',
                    'Advertising and promotional materials.',
                    'विज्ञापन और प्रचार सामग्री।',
                  )}
                  {renderBilingualItem(
                    '4.',
                    'Website and social media records.',
                    'वेबसाइट और सोशल मीडिया के अभिलेख।',
                  )}
                  {renderBilingualItem(
                    '5.',
                    'Customer communications and business correspondence.',
                    'ग्राहक संवाद और व्यावसायिक पत्राचार।',
                  )}
                  {renderBilingualItem(
                    '6.',
                    'Other documents demonstrating goodwill and market recognition.',
                    'साख और बाजार पहचान दर्शाने वाले अन्य दस्तावेज़।',
                  )}
                </ol>
              </div>

              <div>
                <div className="mb-0.5 font-bold underline">
                  3. Misrepresentation and Likelihood of Confusion :
                </div>
                <p className="doc-hi mb-0.5 text-[8.9pt]">
                  समान व्यावसायिक सेवाओं के लिए समान या भ्रामक ब्रांड पहचान का उपयोग ग्राहकों को यह
                  विश्वास दिला सकता है कि सेवाएं हमारे ग्राहक से जुड़ी हैं। कथित आचरण में शामिल हो सकता है:
                </p>
                <ol className="space-y-0.5 pl-0">
                  {renderBilingualItem(
                    '•',
                    'Misrepresentation of business identity.',
                    'व्यावसायिक पहचान की गलत बयानी।',
                  )}
                  {renderBilingualItem(
                    '•',
                    `Unauthorised association with the ${brand} brand.`,
                    `${brand} ब्रांड के साथ अनधिकृत संबद्धता।`,
                  )}
                  {renderBilingualItem(
                    '•',
                    'Diversion of potential customers.',
                    'संभावित ग्राहकों का भटकाव।',
                  )}
                  {renderBilingualItem(
                    '•',
                    'Misleading online advertisements and business listings.',
                    'भ्रामक ऑनलाइन विज्ञापन और व्यावसायिक सूचियाँ।',
                  )}
                  {renderBilingualItem(
                    '•',
                    "Unfair commercial advantage arising from another party's goodwill.",
                    'अन्य पक्ष की साख से अनुचित व्यावसायिक लाभ उठाना।',
                  )}
                </ol>
              </div>

              <div>
                <div className="mb-0.5 font-bold underline">
                  4. Damage to Goodwill and Business Reputation :
                </div>
                <p className="doc-hi mb-0.5 text-[8.9pt]">
                  पासिंग ऑफ हमारे ग्राहक के वैध व्यावसायिक हितों को गंभीर क्षति पहुँचा सकता है, जिसमें शामिल हैं:
                </p>
                <ol className="space-y-0.5 pl-0">
                  {renderBilingualItem('1.', 'Loss of customer confidence.', 'ग्राहक विश्वास की हानि।')}
                  {renderBilingualItem(
                    '2.',
                    'Diversion of business enquiries and prospective customers.',
                    'व्यावसायिक पूछताछ और संभावित ग्राहकों का भटकाव।',
                  )}
                  {renderBilingualItem(
                    '3.',
                    'Damage to established commercial goodwill.',
                    'स्थापित व्यावसायिक साख को क्षति।',
                  )}
                  {renderBilingualItem(
                    '4.',
                    'Confusion regarding the source and affiliation of services.',
                    'सेवाओं के स्रोत और संबद्धता को लेकर भ्रम।',
                  )}
                  {renderBilingualItem(
                    '5.',
                    'Unfair commercial advantage to the party adopting the disputed identity.',
                    'विवादित पहचान अपनाने वाले पक्ष को अनुचित व्यावसायिक लाभ।',
                  )}
                </ol>
              </div>
            </div>
          ) : (
            <div className="mt-1.5 space-y-2.5 text-[9.3pt] leading-[1.36] text-black">
              <div>
                <div className="mb-0.5 font-bold underline">3. Misrepresentation and Likelihood of Confusion :</div>
                <p>The adoption or use of an identical or deceptively similar brand identity in connection with overlapping commercial services may lead customers to believe that the services originate from, are authorised by, or are commercially connected with our client.</p>
                <ul className="list-disc space-y-0.5 pl-5 mt-0.5">
                  <li>Misrepresentation of business identity.</li>
                  <li>Unauthorised association with the {brand} brand.</li>
                  <li>Diversion of potential customers.</li>
                  <li>Misleading online advertisements and business listings.</li>
                  <li>Unfair commercial advantage arising from another party&apos;s goodwill.</li>
                </ul>
              </div>
              <div>
                <div className="mb-0.5 font-bold underline">4. Damage to Goodwill and Business Reputation :</div>
                <ol className="list-decimal space-y-0.5 pl-5">
                  <li>Loss of customer confidence.</li>
                  <li>Diversion of business enquiries and prospective customers.</li>
                  <li>Damage to established commercial goodwill.</li>
                  <li>Confusion regarding the source and affiliation of services.</li>
                  <li>Unfair commercial advantage to the party adopting the disputed identity.</li>
                </ol>
              </div>
              <div>
                <div className="mb-0.5 font-bold underline">5. Required Action From The Recipient :</div>
                <ol className="list-decimal space-y-0.5 pl-5">
                  <li>Immediately discontinue the unauthorised use of <strong>{brand}</strong> or any deceptively similar business identity.</li>
                  <li>Stop representing your business or services in a manner that creates confusion with our client&apos;s brand.</li>
                  <li>Remove misleading references, advertisements and promotional content.</li>
                  <li>Provide a written explanation regarding the origin and adoption of the disputed brand identity.</li>
                  <li>Disclose the relevant period and commercial purpose of the alleged use.</li>
                  <li>Provide a written undertaking against any future misleading or unauthorised representation.</li>
                </ol>
              </div>
              {showAmount && (
                <div>
                  <div className="mb-0.5 font-bold underline">6. Monetary Claim – {claimFormatted} :</div>
                  <p>An amount of <strong className="tabular-nums">{claimFormatted} ({claimWordsEn})</strong> is hereby specified as the proposed monetary claim in connection with the alleged passing-off activities and resulting commercial prejudice, subject to evidence and applicable legal assessment. This amount is not a statutory fee or fixed government penalty under Section 27(2).</p>
                </div>
              )}
              <div>
                <div className="mb-0.5 font-bold underline">7. Time For Compliance :</div>
                <p>You are requested to submit your written response and clarification within <strong>{complianceDaysEn}</strong> from receipt of this notice.</p>
              </div>
              <div>
                <div className="mb-0.5 font-bold underline">8. Reservation of Rights :</div>
                <p>All rights and remedies of our client under the Trade Marks Act, 1999, common law principles and other applicable laws are expressly reserved.</p>
              </div>
              {renderSignatureBlock()}
            </div>
          )}
        </div>

        {renderRunningBottom(2, totalPages)}
      </div>

      {/* PAGE 3 (Bilingual only: Clauses 5, 6, 7, 8 + Signature) */}
      {isBilingual && (
        <div className="a4-page a4-page-separator relative">
          <div>
            {renderRunningTop()}
            <div className="mt-1.5 space-y-2.5 text-[9.3pt] leading-[1.35] text-black">
              <div>
                <div className="mb-0.5 font-bold underline">
                  5. Required Action From The Recipient :
                </div>
                <p className="doc-hi mb-0.5 text-[8.9pt]">आपसे निम्नलिखित कार्यवाही करने की अपेक्षा है:</p>
                <ol className="space-y-0.5 pl-0">
                  {renderBilingualItem(
                    '1.',
                    <>
                      Immediately discontinue the unauthorised use of <strong>{brand}</strong> or any
                      deceptively similar business identity.
                    </>,
                    <>
                      <strong>{brand}</strong> या किसी भ्रामक रूप से समान व्यावसायिक पहचान का अनधिकृत
                      उपयोग तुरंत बंद करें।
                    </>,
                  )}
                  {renderBilingualItem(
                    '2.',
                    "Stop representing your business or services in a manner that creates confusion with our client's brand.",
                    'अपने व्यवसाय या सेवाओं को ऐसे तरीके से प्रस्तुत करना बंद करें जो हमारे ग्राहक के ब्रांड से भ्रम उत्पन्न करे।',
                  )}
                  {renderBilingualItem(
                    '3.',
                    'Remove misleading references, advertisements and promotional content.',
                    'भ्रामक संदर्भ, विज्ञापन और प्रचार सामग्री हटाएं।',
                  )}
                  {renderBilingualItem(
                    '4.',
                    'Provide a written explanation regarding the origin and adoption of the disputed brand identity.',
                    'विवादित ब्रांड पहचान की उत्पत्ति और अंगीकरण के संबंध में लिखित स्पष्टीकरण दें।',
                  )}
                  {renderBilingualItem(
                    '5.',
                    'Disclose the relevant period and commercial purpose of the alleged use.',
                    'कथित उपयोग की अवधि और व्यावसायिक उद्देश्य का खुलासा करें।',
                  )}
                  {renderBilingualItem(
                    '6.',
                    'Provide a written undertaking against any future misleading or unauthorised representation.',
                    'भविष्य में किसी भी भ्रामक या अनधिकृत प्रस्तुतिकरण के विरुद्ध लिखित वचनपत्र दें।',
                  )}
                </ol>
              </div>

              {showAmount && (
                <div>
                  <div className="mb-0.5 font-bold underline">
                    6. Monetary Claim – {claimFormatted} :
                  </div>
                  <p className="doc-hi mb-0.5 text-[8.9pt]">
                    कथित पासिंग ऑफ गतिविधियों और परिणामी व्यावसायिक क्षति के संबंध में{' '}
                    <strong className="tabular-nums">
                      {claimFormatted} ({claimWordsHi})
                    </strong>{' '}
                    की राशि प्रस्तावित मौद्रिक दावे के रूप में निर्दिष्ट की जाती है। यह राशि धारा 27(2)
                    के तहत वैधानिक शुल्क या निश्चित सरकारी जुर्माना नहीं है।
                  </p>
                  <p>
                    An amount of{' '}
                    <strong className="tabular-nums">
                      {claimFormatted} ({claimWordsEn})
                    </strong>{' '}
                    is hereby specified as the proposed monetary claim in connection with the alleged
                    passing-off activities and resulting commercial prejudice, subject to evidence and
                    applicable legal assessment. This amount is not a statutory fee or fixed
                    government penalty under Section 27(2).
                  </p>
                </div>
              )}

              <div>
                <div className="mb-0.5 font-bold underline">7. Time For Compliance :</div>
                <p className="doc-hi mb-0.5 text-[8.9pt]">
                  आपसे अनुरोध है कि इस सूचना की प्राप्ति से{' '}
                  <strong>{complianceDaysHi}</strong> के भीतर अपना लिखित उत्तर और स्पष्टीकरण
                  प्रस्तुत करें। अनुपालन न करने की स्थिति में हमारा ग्राहक निषेधाज्ञा एवं अन्य कानूनी
                  उपायों के लिए कार्यवाही करने का अधिकार सुरक्षित रखता है।
                </p>
                <p>
                  You are requested to submit your written response and clarification within{' '}
                  <strong>{complianceDaysEn}</strong> from receipt of this notice. In the event of
                  non-compliance, our client reserves the right to pursue appropriate legal
                  proceedings, including injunctive relief and other remedies available under
                  applicable law.
                </p>
              </div>

              <div>
                <div className="mb-0.5 font-bold underline">8. Reservation of Rights :</div>
                <p className="doc-hi mb-0.5 text-[8.9pt]">
                  व्यापार चिह्न अधिनियम, 1999, कॉमन लॉ सिद्धांतों और अन्य लागू कानूनों के तहत हमारे
                  ग्राहक के सभी अधिकार एवं उपचार स्पष्ट रूप से सुरक्षित हैं।
                </p>
                <p>
                  All rights and remedies of our client under the Trade Marks Act, 1999, common law
                  principles and other applicable laws are expressly reserved. Nothing in this
                  notice shall operate as a waiver of any existing or future legal claim.
                </p>
              </div>

              {renderSignatureBlock()}
            </div>
          </div>

          {renderRunningBottom(3, 3)}
        </div>
      )}
    </>
  );
}
