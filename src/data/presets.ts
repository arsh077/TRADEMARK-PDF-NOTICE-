import type { NoticeData, NoticePreset } from '../types/notice';

export const DEFAULT_HEADER_LOGO =
  '/assets/aistudio/Indian_Intellectual_Property_Office_Header_d01362c4.png';

export const DEFAULT_IP_INDIA_LOGO = '/assets/ip_india_logo.png';

export const DEFAULT_GOVT_EMBLEM = '/assets/ashoka_emblem.png';

export const DEFAULT_PORTAL_URL =
  'https://tmrsearch.ipindia.gov.in/estatus/RegisteredTM/Examreport?APPLICATION_NUMBER=WFIaW1xdLyctMcsnLVhZWltcXQ==';

export const REGISTRY_OFFICES = [
  { en: 'MUMBAI', hi: 'मुंबई' },
  { en: 'NEW DELHI', hi: 'नई दिल्ली' },
  { en: 'KOLKATA', hi: 'कोलकाता' },
  { en: 'CHENNAI', hi: 'चेन्नई' },
  { en: 'AHMEDABAD', hi: 'अहमदाबाद' },
];

export const STICKERCON_SECTION_11: NoticeData = {
  noticeType: 'SECTION_11_REVIEW',
  languageMode: 'bilingual',
  fontStyle: 'serif',
  templateStyle: 'registry_objection',
  showHeaderLogo: true,
  headerLogoUrl: DEFAULT_HEADER_LOGO,
  ipIndiaLogoUrl: DEFAULT_IP_INDIA_LOGO,
  govtEmblemUrl: DEFAULT_GOVT_EMBLEM,
  headerLayout: 'compact_banner',
  metadata: {
    dateOfIssuance: '26-12-2026',
    registrarOffice: 'MUMBAI',
    registrarOfficeHi: 'मुंबई',
    referenceNumber: 'TAT/2026/00123',
    examinationReportCode: 'EXM001',
    portalUrlFooter: DEFAULT_PORTAL_URL,
    runningHeaderTimestamp: '26/12/2026, 15:04',
    runningHeaderTitle: 'Hearing Notice',
    showRunningChrome: true,
  },
  applicant: {
    brandName: 'STICKERCON',
    applicationNumber: '8193063',
    trademarkClass: '35',
    applicationDate: '26-12-2026',
    usedSince: 'PROPOSED TO BE USED',
    usedSinceHi: 'प्रस्तावित है',
    applicantName: 'STICKERCON ENTERPRISES',
    applicantAddress: 'Mumbai, Maharashtra - 400001',
    goodsDescription:
      'Advertising; business management; retail and wholesale services featuring printed stickers, graphic decals, stationery, and promotional merchandise.',
  },
  section11: {
    earlierCitedTrademark: 'STICKEROO',
    earlierApplicationNumber: '6999461',
    similarityConcern: 'phonetic or structural similarity',
    similarityConcernHi:
      'ध्वन्यात्मक या संरचनात्मक समानता जो उपभोक्ताओं में भ्रम उत्पन्न करने की संभावना रखती है',
  },
  section9: {
    subSection: 'Section 9(1)(b)',
    lackOfDistinctivenessReason:
      'the mark consists exclusively of words or indications which may serve in trade to designate the intended purpose of the service or other characteristics of the service.',
    lackOfDistinctivenessReasonHi:
      'प्रस्तावित चिह्न पूर्णतः वर्णनात्मक शब्दों या संकेतों से बना है जो व्यापार में वस्तुओं या सेवाओं के प्रकार, गुणवत्ता, इच्छित उद्देश्य या अन्य विशेषताओं को निर्दिष्ट कर सकता है।',
  },
  financial: {
    feeLabelType: 'professional',
    amountNumeric: 12000,
    amountFormatted: '₹12,000/-',
    autoGenerateWords: true,
    chargeInWordsEn: 'Rupees Twelve Thousand Only',
    chargeInWordsHi: 'बारह हजार रुपये मात्र',
    paymentInstructionEn: 'Needs to be submitted through assigned attorney code.',
    paymentInstructionHi: 'निर्दिष्ट अटॉर्नी कोड के माध्यम से जमा किया जाना है।',
  },
  action: {
    responseTimeLimitEn: '24 hours',
    responseTimeLimitHi: '24 घंटे',
    supportingDocuments: [
      {
        id: 'doc-1',
        en: 'Evidence of independent adoption and use of the [BRAND_NAME] brand.',
        hi: '[BRAND_NAME] ब्रांड के स्वतंत्र अंगीकरण और उपयोग का साक्ष्य।',
      },
      {
        id: 'doc-2',
        en: 'Relevant business, product, packaging or promotional documents.',
        hi: 'प्रासंगिक व्यावसायिक, उत्पाद, पैकेजिंग या प्रचार दस्तावेज़।',
      },
      {
        id: 'doc-3',
        en: 'A clear representation of the applied trademark and its distinctive features.',
        hi: 'आवेदित ट्रेडमार्क और इसकी विशिष्ट विशेषताओं का स्पष्ट प्रतिनिधित्व।',
      },
      {
        id: 'doc-4',
        en: "Any other documents supporting the applicant's claim of distinctiveness and absence of consumer confusion.",
        hi: 'आवेदक के विशिष्टता के दावे और उपभोक्ता भ्रम की अनुपस्थिति का समर्थन करने वाले अन्य दस्तावेज़।',
      },
    ],
    showAbandonmentNote: true,
    abandonmentNoteEn:
      'Please Note that: if no reply is received or a request for a hearing is applied for within the above mentioned stipulated time, the said application shall be treated to have been abandoned for lack of prosecution under Section 132 of the Trade Marks Act, 1999 and there after the status of application in the computer database shall reflect the factual position.',
    abandonmentNoteHi:
      'कृपया ध्यान दें: यदि निर्धारित समय के भीतर कोई उत्तर प्राप्त नहीं होता है या सुनवाई के लिए अनुरोध नहीं किया जाता है, तो उक्त आवेदन को व्यापार चिह्न अधिनियम, 1999 की धारा 132 के तहत अभियोजन के अभाव में परित्यक्त माना जाएगा। इसके बाद, कंप्यूटर डेटाबेस में आवेदन की स्थिति वास्तविक स्थिति को दर्शाएगी।',
  },
  approval: {
    nextStageEn: 'Journal Publication & Further Registration Formalities',
    nextStageHi: 'जर्नल प्रकाशन एवं आगे की पंजीकरण औपचारिकताएँ',
    formalities: [
      {
        id: 'frm-1',
        en: 'Completion of the remaining Trademark Registry formalities.',
        hi: 'शेष ट्रेडमार्क रजिस्ट्री औपचारिकताओं को पूर्ण करना।',
      },
      {
        id: 'frm-2',
        en: 'Processing for publication in the Trade Marks Journal, as applicable.',
        hi: 'लागू होने पर ट्रेडमार्क जर्नल में प्रकाशन के लिए प्रसंस्करण।',
      },
      {
        id: 'frm-3',
        en: 'Completion of the statutory opposition period.',
        hi: 'वैधानिक विरोध अवधि को पूर्ण करना।',
      },
      {
        id: 'frm-4',
        en: 'Further processing towards registration and issuance of the Trademark Registration Certificate, subject to applicable statutory requirements.',
        hi: 'लागू वैधानिक आवश्यकताओं के अधीन पंजीकरण और ट्रेडमार्क पंजीकरण प्रमाणपत्र जारी करने की प्रक्रिया।',
      },
    ],
  },
  examReport: {
    showFormalitySection: true,
    formalityItems: [
      'You are required to specify Goods/services Description as per NICE Classification by way of filing TM-M with prescribed fee as the goods fall in different class.',
      'You are required to amend the "category and applicant type" of the applicant by way of filing TM-M (correction of clerical error) with prescribed fee. As per the legal entity and name of the applicant.',
    ],
    includeSection9Substantive: true,
    includeSection11Substantive: true,
    prohibitionUnderSection: 'None',
    otherObjection: 'None',
    objectedClass: 'NA',
    citedMarks: [
      {
        id: 'cm-1',
        applicationNo: '5361986',
        applicationDate: '08/03/2022',
        trademarkClass: '41',
        usedSince: 'Proposed to be used',
        validUpto: '08/03/2032',
        journalNo: '2145',
        similarMark: 'BRIGHTFLIXX',
        proprietor:
          'BRIGHTFLIXX ENTERTAINMENT VISUAL RECORDED MEDIA DISTRIBUTION L.L.C., Boulevard Plaza Tower 1, 09th Floor– Down Town Dubai, P.O. Box: 186386, Dubai – United Arab Emirates (U.A.E.)',
        currentStatus: 'Registered',
        goodsDescription:
          'Entertainment; entertainment information; entertainment services; film distribution; film production, other than advertising films; providing films, not downloadable, via video-on-demand services; providing online music, not downloadable; providing online videos, not downloadable',
      },
      {
        id: 'cm-2',
        applicationNo: '6901617',
        applicationDate: '12/03/2025',
        trademarkClass: '41',
        usedSince: '30/10/2024',
        validUpto: '',
        journalNo: 'NA',
        similarMark: 'BRIGHTEN',
        proprietor:
          'IBRAHIM V M, VARIKKOTTIL, PAZHAMPALLIMEETHAL, PARAMMAL, MAVOOR PO. KOZHIKODE, KERALA, PIN 673661',
        currentStatus: 'Formalities Chk Pass',
        goodsDescription: 'EDUCATION, TRAINING PROGRAMME; CULTURAL ACTIVITIES AND ENTERTAINMENTS',
      },
      {
        id: 'cm-3',
        applicationNo: '4869116',
        applicationDate: '18/02/2021',
        trademarkClass: '41',
        usedSince: 'Proposed to be used',
        validUpto: '',
        journalNo: '2164',
        similarMark: 'BRIGHT',
        proprietor:
          'Bright Live Inc., 1223 Wilshire Blvd #30, Santa Monica, California 90403 U.S.A.',
        currentStatus: 'Accepted & Advertised',
        goodsDescription:
          'Online training services, namely, providing an online platform for training or coaching sessions in fields of general interest; online booking services, namely, booking and scheduling of training or coaching sessions in fields of general interest; providing audio or video recordings of training or coaching sessions in fields of general interest.',
      },
    ],
    examinerName: 'SUNIL S VARNEKAR',
    examinerDesignationHi: 'परीक्षक व्यापार चिह्न, भौगोलिक उपदर्शन एवं प्रतिलिप्यधिकार',
    examinerDesignationEn: 'EXAMINER OF TRADE MARKS, GI & COPYRIGHT',
    showSearchReport: true,
    showMisrBox: true,
    showExaminerBlock: true,
    showAssociatedMarksTable: true,
    showRegistrarFooter: true,
  },
  legalNotice: {
    oppositePartyName: '[Name of Opposite Party / Infringing Entity]',
    oppositePartyAddress: '[Complete Address]',
    registrationNumber: '[Registration Number]',
    proprietorName: '[Client / Applicant Name]',
    subject:
      'FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK – ROVONO',
    subjectHi:
      'समान या भ्रामक रूप से समान ट्रेडमार्क – ROVONO के अनधिकृत उपयोग के संबंध में औपचारिक कानूनी सूचना',
    advocateName: '[Name of Advocate / Legal Representative]',
    officeName: '[Office / Organisation Name]',
    advocateContact: '[Address and Contact Details]',
    complianceDays: '7 (Seven) days',
  },
};

export const BRIGHTNESS_EXAM_REPORT_PRESET: NoticeData = {
  ...STICKERCON_SECTION_11,
  noticeType: 'EXAMINATION_REPORT',
  languageMode: 'bilingual',
  fontStyle: 'serif',
  showHeaderLogo: false,
  headerLayout: 'compact_banner',
  metadata: {
    dateOfIssuance: '30-10-2026',
    registrarOffice: 'NEW DELHI',
    registrarOfficeHi: 'नई दिल्ली',
    referenceNumber: 'EXM/2026/8069406',
    examinationReportCode: 'EXM001',
    portalUrlFooter: DEFAULT_PORTAL_URL,
    runningHeaderTimestamp: '30/10/2026, 15:04',
    runningHeaderTitle: 'Hearing Notice',
    showRunningChrome: true,
  },
  applicant: {
    brandName: 'BRIGHTNESS PICTURES “THE NEW WAVE OF CINEMA”',
    applicationNumber: '8069406',
    trademarkClass: '41',
    applicationDate: '30-10-2026',
    usedSince: 'PROPOSED TO BE USED',
    usedSinceHi: 'प्रस्तावित है',
    applicantName: 'BRIGHTNESS PICTURES PRIVATE LIMITED',
    applicantAddress:
      'KH No 101/24 Ground Floor, Kamal Vihar West Kamalpur, Burari, North Delhi, Delhi- 110084',
    goodsDescription:
      'To carry on the business of producing, directing, financing, developing, acquiring, distributing, exhibiting, and marketing films, web series, documentaries, music videos, animation, and all forms of audio-visual content for theatrical, satellite, OTT, digital, or any other media platforms. To engage in all creative and technical aspects of content creation including script writing, casting, cinematography, sound, VFX, editing, post-production, and direction; and to act as producers, co-producers, or executive producers.',
  },
  action: {
    ...STICKERCON_SECTION_11.action,
    responseTimeLimitEn: 'ONE MONTH',
    responseTimeLimitHi: 'एक महीने',
  },
};

export const ABZ_APPROVAL_PRESET: NoticeData = {
  ...STICKERCON_SECTION_11,
  noticeType: 'EXAMINER_APPROVAL',
  languageMode: 'bilingual',
  fontStyle: 'serif',
  showHeaderLogo: true,
  headerLayout: 'compact_banner',
  metadata: {
    ...STICKERCON_SECTION_11.metadata,
    dateOfIssuance: '22-12-2026',
    registrarOffice: 'MUMBAI',
    registrarOfficeHi: 'मुंबई',
    referenceNumber: 'TAT/2026/00124',
    runningHeaderTimestamp: '22/12/2026, 15:04',
    runningHeaderTitle: 'Examiner Approval Notice',
  },
  applicant: {
    ...STICKERCON_SECTION_11.applicant,
    brandName: 'ABZ (INDIA)',
    applicationNumber: '8193780',
    applicationDate: '22-12-2026',
    trademarkClass: '25',
    applicantName: 'ABZ (INDIA)',
    applicantAddress: 'Mumbai, Maharashtra - 400001',
  },
};

export const ZOARF_BILINGUAL_PRESET: NoticeData = {
  ...STICKERCON_SECTION_11,
  noticeType: 'SECTION_11_REVIEW',
  languageMode: 'bilingual',
  fontStyle: 'serif',
  templateStyle: 'registry_objection',
  showHeaderLogo: true,
  headerLogoUrl: DEFAULT_HEADER_LOGO,
  ipIndiaLogoUrl: DEFAULT_IP_INDIA_LOGO,
  govtEmblemUrl: DEFAULT_GOVT_EMBLEM,
  headerLayout: 'compact_banner',
  metadata: {
    ...STICKERCON_SECTION_11.metadata,
    dateOfIssuance: '26-12-2026',
    registrarOffice: 'MUMBAI',
    registrarOfficeHi: 'मुंबई',
    referenceNumber: 'TAT/2026/00123',
    runningHeaderTitle: 'Hearing Notice',
  },
  applicant: {
    brandName: 'ZOARF',
    applicationNumber: '8168043',
    trademarkClass: '41',
    applicationDate: '26-12-2026',
    usedSince: 'PROPOSED TO BE USED',
    usedSinceHi: 'प्रस्तावित है',
    applicantName: 'ZOARF ENTERPRISES PVT LTD',
    applicantAddress: '123, Business Park, New Delhi, 110001',
    goodsDescription: '',
  },
  section11: {
    earlierCitedTrademark: 'ZARF',
    earlierApplicationNumber: '3226928',
    similarityConcern: 'phonetic, visual or structural similarity',
    similarityConcernHi:
      'ध्वन्यात्मक, दृश्य या संरचनात्मक समानता जो उपभोक्ताओं में भ्रम उत्पन्न करने की संभावना रखती है',
  },
  action: {
    ...STICKERCON_SECTION_11.action,
    responseTimeLimitEn: '24 hours',
    responseTimeLimitHi: '24 घंटे',
    supportingDocuments: [
      {
        id: 'doc-1',
        en: 'Evidence of independent adoption and use of the brand.',
        hi: 'ब्रांड के स्वतंत्र गोद लेने और उपयोग का साक्ष्य।',
      },
      {
        id: 'doc-2',
        en: 'Relevant business, product, packaging or promotional documents.',
        hi: 'प्रासंगिक व्यावसायिक, उत्पाद, पैकेजिंग या प्रचार दस्तावेज़।',
      },
      {
        id: 'doc-3',
        en: 'A clear representation of the applied trademark and its distinctive features.',
        hi: 'लागू ट्रेडमार्क और इसकी विशिष्ट विशेषताओं का स्पष्ट प्रतिनिधित्व।',
      },
      {
        id: 'doc-4',
        en: 'Written clarification establishing distinctiveness and legitimate basis for registration.',
        hi: 'पंजीकरण के लिए विशिष्टता और वैध आधार स्थापित करने वाला लिखित स्पष्टीकरण।',
      },
    ],
    abandonmentNoteEn:
      'If no reply is received or a request for a hearing is not made within the stipulated time, the said application shall be treated to have been abandoned for lack of prosecution under Section 132 of the Trade Marks Act, 1999.',
    abandonmentNoteHi:
      'यदि निर्धारित समय के भीतर कोई उत्तर प्राप्त नहीं होता है या सुनवाई का अनुरोध नहीं किया जाता है, तो उक्त आवेदन को ट्रेडमार्क अधिनियम, 1999 की धारा 132 के तहत अभियोजन की कमी के लिए छोड़ा हुआ माना जाएगा।',
  },
  examReport: {
    ...STICKERCON_SECTION_11.examReport,
    examinerName: 'SUNIL S VARNEKAR',
    examinerDesignationEn: 'EXAMINER OF TRADE MARKS, GI & COPYRIGHT',
    examinerDesignationHi: 'व्यापार चिन्ह, भौगोलिक संकेतक और कॉपीराइट परीक्षक',
  },
};

export const SECTION_9_PRESET: NoticeData = {
  ...STICKERCON_SECTION_11,
  noticeType: 'SECTION_9_REVIEW',
  languageMode: 'bilingual',
  fontStyle: 'serif',
  metadata: {
    ...STICKERCON_SECTION_11.metadata,
    runningHeaderTitle: 'Hearing Notice',
  },
  applicant: {
    ...STICKERCON_SECTION_11.applicant,
    brandName: 'DELHI FRESH FOODS',
    applicationNumber: '8201452',
    trademarkClass: '30',
    applicantName: 'DELHI FRESH FOODS LLP',
    applicantAddress: 'Plot 14, Okhla Industrial Area Phase II, New Delhi - 110020',
  },
  section9: {
    subSection: 'Section 9(1)(b)',
    lackOfDistinctivenessReason:
      'the mark consists exclusively of geographical name "DELHI" and descriptive words "FRESH FOODS" which may serve in trade to designate the geographical origin, kind or quality of the goods.',
    lackOfDistinctivenessReasonHi:
      'प्रस्तावित चिह्न पूर्णतः भौगोलिक नाम "DELHI" और वर्णनात्मक शब्दों "FRESH FOODS" से बना है जो व्यापार में वस्तुओं की उत्पत्ति, प्रकार या गुणवत्ता को निर्दिष्ट कर सकता है।',
  },
};

export const ROVONO_SECTION_29_PRESET: NoticeData = {
  ...STICKERCON_SECTION_11,
  noticeType: 'SECTION_29_INFRINGEMENT',
  languageMode: 'bilingual',
  fontStyle: 'serif',
  templateStyle: 'registry_objection',
  showHeaderLogo: true,
  headerLogoUrl: DEFAULT_HEADER_LOGO,
  ipIndiaLogoUrl: DEFAULT_IP_INDIA_LOGO,
  govtEmblemUrl: DEFAULT_GOVT_EMBLEM,
  headerLayout: 'compact_banner',
  metadata: {
    ...STICKERCON_SECTION_11.metadata,
    dateOfIssuance: '26-12-2026',
    registrarOffice: 'MUMBAI',
    registrarOfficeHi: 'मुंबई',
    referenceNumber: 'LN/S29/2026/001',
    runningHeaderTimestamp: '26/12/2026, 15:04',
    runningHeaderTitle: 'Legal Notice – Section 29',
    showRunningChrome: true,
  },
  applicant: {
    ...STICKERCON_SECTION_11.applicant,
    brandName: 'ROVONO',
    applicationNumber: '[Registration Number]',
    trademarkClass: '35',
    applicationDate: '26-12-2026',
    usedSince: 'PROPOSED TO BE USED',
    usedSinceHi: 'प्रस्तावित है',
    applicantName: '[Client / Applicant Name]',
    applicantAddress: '[Complete Address]',
    goodsDescription: '',
  },
  financial: {
    ...STICKERCON_SECTION_11.financial,
    feeLabelType: 'professional',
    amountNumeric: 43000,
    amountFormatted: '₹43,000/-',
    autoGenerateWords: true,
    chargeInWordsEn: 'Rupees Forty-Three Thousand Only',
    chargeInWordsHi: 'तैंतालीस हजार रुपये मात्र',
    paymentInstructionEn:
      'Proposed monetary claim subject to supporting facts, evidence and applicable legal assessment.',
    paymentInstructionHi:
      'प्रस्तावित मौद्रिक दावा जो सहायक तथ्यों, साक्ष्यों और लागू कानूनी मूल्यांकन के अधीन है।',
  },
  action: {
    ...STICKERCON_SECTION_11.action,
    responseTimeLimitEn: '7 (Seven) days',
    responseTimeLimitHi: '7 (सात) दिन',
  },
  legalNotice: {
    oppositePartyName: '[Name of Opposite Party / Infringing Entity]',
    oppositePartyAddress: '[Complete Address]',
    registrationNumber: '[Registration Number]',
    proprietorName: '[Client / Applicant Name]',
    subject:
      'FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK – ROVONO',
    subjectHi:
      'समान या भ्रामक रूप से समान ट्रेडमार्क – ROVONO के अनधिकृत उपयोग के संबंध में औपचारिक कानूनी सूचना',
    advocateName: '[Name of Advocate / Legal Representative]',
    officeName: '[Office / Organisation Name]',
    advocateContact: '[Address and Contact Details]',
    complianceDays: '7 (Seven) days',
  },
};

export const ROVONO_SECTION_27_PRESET: NoticeData = {
  ...ROVONO_SECTION_29_PRESET,
  noticeType: 'SECTION_27_PASSING_OFF',
  metadata: {
    ...ROVONO_SECTION_29_PRESET.metadata,
    referenceNumber: 'LN/S27/2026/001',
    runningHeaderTitle: 'Legal Notice – Section 27(2)',
  },
  applicant: {
    ...ROVONO_SECTION_29_PRESET.applicant,
    applicationNumber: '[If Applicable]',
    applicantName: '[Client Name]',
  },
  financial: {
    ...ROVONO_SECTION_29_PRESET.financial,
    amountNumeric: 35000,
    amountFormatted: '₹35,000/-',
    autoGenerateWords: true,
    chargeInWordsEn: 'Rupees Thirty-Five Thousand Only',
    chargeInWordsHi: 'पैंतीस हजार रुपये मात्र',
    paymentInstructionEn:
      'Proposed monetary claim subject to evidence and applicable legal assessment.',
    paymentInstructionHi: 'प्रस्तावित मौद्रिक दावा जो साक्ष्य और लागू कानूनी मूल्यांकन के अधीन है।',
  },
  legalNotice: {
    oppositePartyName: '[Name of Opposite Party / Infringing Entity]',
    oppositePartyAddress: '[Complete Address]',
    registrationNumber: '[If Applicable]',
    proprietorName: '[Client Name]',
    subject:
      'FORMAL LEGAL NOTICE REGARDING PASSING OFF, MISREPRESENTATION AND UNAUTHORISED COMMERCIAL USE OF THE BRAND NAME “ROVONO”',
    subjectHi:
      'ब्रांड नाम “ROVONO” के पासिंग ऑफ, गलत बयानी और अनधिकृत व्यावसायिक उपयोग के संबंध में औपचारिक कानूनी सूचना',
    advocateName: '[Name of Advocate / Legal Representative]',
    officeName: '[Office / Organisation Name]',
    advocateContact: '[Address and Contact Details]',
    complianceDays: '7 (Seven) days',
  },
};

export const NOTICE_PRESETS: NoticePreset[] = [
  {
    id: 'zoarf-bilingual',
    label: 'ZOARF',
    subtitle: 'Section 11 Bilingual Notice · With Logo',
    data: ZOARF_BILINGUAL_PRESET,
  },
  {
    id: 'brightness-exam',
    label: 'BRIGHTNESS PICTURES',
    subtitle: 'Exact 2-Page Examination Report',
    data: BRIGHTNESS_EXAM_REPORT_PRESET,
  },
  {
    id: 'stickercon-s11',
    label: 'STICKERCON',
    subtitle: 'Section 11 Notice · ₹12,000',
    data: STICKERCON_SECTION_11,
  },
  {
    id: 'abz-approval',
    label: 'ABZ (INDIA)',
    subtitle: 'Examiner Approval Notice',
    data: ABZ_APPROVAL_PRESET,
  },
  {
    id: 'delhi-fresh-s9',
    label: 'DELHI FRESH FOODS',
    subtitle: 'Section 9 Notice',
    data: SECTION_9_PRESET,
  },
  {
    id: 'rovono-s29',
    label: 'ROVONO',
    subtitle: 'Section 29 Infringement Notice · ₹43,000',
    data: ROVONO_SECTION_29_PRESET,
  },
  {
    id: 'rovono-s27',
    label: 'ROVONO',
    subtitle: 'Section 27(2) Passing Off Notice · ₹35,000',
    data: ROVONO_SECTION_27_PRESET,
  },
];
