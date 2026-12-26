/**
 * Deterministic, offline, rule-based English-to-Hindi legal text generator
 * tailored to Indian Trade Marks Act, 1999 notices.
 *
 * Uses pure local lookup dictionaries and phrase-substitution rules.
 * No AI models, external APIs, or network requests are used.
 */

import type { NoticeData } from '../types/notice';
import { getDefaultLegalSubjectEn, numberToIndianWordsHi } from './noticeLogic';

const OFFICE_MAP: Record<string, string> = {
  MUMBAI: 'मुंबई',
  'NEW DELHI': 'नई दिल्ली',
  DELHI: 'दिल्ली',
  KOLKATA: 'कोलकाता',
  CALCUTTA: 'कोलकाता',
  CHENNAI: 'चेन्नई',
  MADRAS: 'चेन्नई',
  AHMEDABAD: 'अहमदाबाद',
  BENGALURU: 'बेंगलुरु',
  BANGALORE: 'बेंगलुरु',
  HYDERABAD: 'हैदराबाद',
  PUNE: 'पुणे',
  JAIPUR: 'जयपुर',
  LUCKNOW: 'लखनऊ',
  NOIDA: 'नोएडा',
  GURUGRAM: 'गुरुग्राम',
  GURGAON: 'गुरुग्राम',
  CHANDIGARH: 'चंडीगढ़',
  INDORE: 'इंदौर',
  SURAT: 'सूरत',
  NAGPUR: 'नागपुर',
  PATNA: 'पटना',
  BHOPAL: 'भोपाल',
  KOCHI: 'कोच्चि',
  COCHIN: 'कोच्चि',
  KOZHIKODE: 'कोझिकोड',
  MAHARASHTRA: 'महाराष्ट्र',
  GUJARAT: 'गुजरात',
  RAJASTHAN: 'राजस्थान',
  KERALA: 'केरल',
  'TAMIL NADU': 'तमिलनाडु',
  'UTTAR PRADESH': 'उत्तर प्रदेश',
  'WEST BENGAL': 'पश्चिम बंगाल',
  KARNATAKA: 'कर्नाटक',
  TELANGANA: 'तेलंगाना',
  PUNJAB: 'पंजाब',
  HARYANA: 'हरियाणा',
  INDIA: 'भारत',
};

const EXACT_SENTENCE_MAP: Record<string, string> = {
  // Standard Supporting Documents (Section 11 & 9)
  'evidence of independent adoption and use of the [brand_name] brand.':
    '[BRAND_NAME] ब्रांड के स्वतंत्र अंगीकरण और उपयोग का साक्ष्य।',
  'evidence of the independent adoption and use of the [brand_name] brand.':
    '[BRAND_NAME] ब्रांड के स्वतंत्र अंगीकरण और उपयोग का साक्ष्य।',
  'evidence of independent adoption and use of the brand.':
    'ब्रांड के स्वतंत्र अंगीकरण और उपयोग का साक्ष्य।',
  'relevant business, product, packaging or promotional documents.':
    'प्रासंगिक व्यावसायिक, उत्पाद, पैकेजिंग या प्रचार दस्तावेज़।',
  'a clear representation of the applied trademark and its distinctive features.':
    'आवेदित ट्रेडमार्क और इसकी विशिष्ट विशेषताओं का स्पष्ट प्रतिनिधित्व।',
  "any other documents supporting the applicant's claim of distinctiveness and absence of consumer confusion.":
    'आवेदक के विशिष्टता के दावे और उपभोक्ता भ्रम की अनुपस्थिति का समर्थन करने वाले अन्य दस्तावेज़।',
  'written clarification establishing distinctiveness and legitimate basis for registration.':
    'पंजीकरण के लिए विशिष्टता और वैध आधार स्थापित करने वाला लिखित स्पष्टीकरण।',
  'retain all relevant application documents.':
    'सभी प्रासंगिक आवेदन दस्तावेज़ सुरक्षित रखें।',
  'remain available for any further communication, documentation, or verification requirements.':
    'किसी भी आगामी पत्राचार, दस्तावेज़ीकरण या सत्यापन आवश्यकता के लिए उपलब्ध रहें।',
  'remain available for any further communication, documentation, or verification requirements from the trademark registry.':
    'ट्रेडमार्क रजिस्ट्री से किसी भी आगामी पत्राचार, दस्तावेज़ीकरण या सत्यापन आवश्यकता के लिए उपलब्ध रहें।',

  // Approval Formalities
  'journal publication & further registration formalities':
    'जर्नल प्रकाशन एवं आगे की पंजीकरण औपचारिकताएँ',
  'journal publication and further registration formalities':
    'जर्नल प्रकाशन और आगे की पंजीकरण औपचारिकताएँ',
  'completion of the remaining trademark registry formalities.':
    'शेष ट्रेडमार्क रजिस्ट्री औपचारिकताओं को पूर्ण करना।',
  'processing for publication in the trade marks journal, as applicable.':
    'लागू होने पर ट्रेडमार्क जर्नल में प्रकाशन के लिए प्रसंस्करण।',
  'processing for publication in the trademark journal, as applicable.':
    'लागू होने पर ट्रेडमार्क जर्नल में प्रकाशन के लिए प्रसंस्करण।',
  'completion of the statutory opposition period.':
    'वैधानिक विरोध अवधि को पूर्ण करना।',
  'further processing towards registration and issuance of the trademark registration certificate, subject to applicable statutory requirements.':
    'लागू वैधानिक आवश्यकताओं के अधीन पंजीकरण और ट्रेडमार्क पंजीकरण प्रमाणपत्र जारी करने की प्रक्रिया।',
  'further processing towards registration and issuance of the trademark registration certificate.':
    'पंजीकरण और ट्रेडमार्क पंजीकरण प्रमाणपत्र जारी करने की ओर आगे का प्रसंस्करण।',

  // Payment Instructions
  'needs to be submitted through assigned attorney code.':
    'निर्दिष्ट अटॉर्नी कोड के माध्यम से जमा किया जाना है।',
  'to be submitted through assigned attorney code.':
    'निर्दिष्ट अटॉर्नी कोड के माध्यम से जमा किया जाना है।',
  'no professional charges applicable at this stage.':
    'इस चरण में कोई पेशेवर शुल्क लागू नहीं है।',
  'not applicable at this stage.':
    'इस चरण में लागू नहीं है।',
  'submit online via comprehensive efiling services through miscellaneous reply > reply to examination report (mis-r).':
    'कॉम्प्रिहेंसिव ई-फाइलिंग सर्विसेज के माध्यम से मिसलेनियस रिप्लाई > रिप्लाई टू एग्जामिनेशन रिपोर्ट (MIS-R) द्वारा ऑनलाइन प्रस्तुत करें।',

  // Similarity Concerns
  'phonetic or structural similarity':
    'ध्वन्यात्मक या संरचनात्मक समानता',
  'phonetic, visual or structural similarity':
    'ध्वन्यात्मक, दृश्य या संरचनात्मक समानता',
  'phonetic, visual, or structural similarity':
    'ध्वन्यात्मक, दृश्य या संरचनात्मक समानता',
  'phonetic, visual or structural similarity likely to cause confusion among consumers.':
    'ध्वन्यात्मक, दृश्य या संरचनात्मक समानता जो उपभोक्ताओं में भ्रम उत्पन्न करने की संभावना रखती है।',
  'phonetic, visual or structural similarity likely to cause confusion among consumers':
    'ध्वन्यात्मक, दृश्य या संरचनात्मक समानता जो उपभोक्ताओं में भ्रम उत्पन्न करने की संभावना रखती है',
  'phonetic or structural similarity between the two marks':
    'दोनों चिह्नों के बीच ध्वन्यात्मक या संरचनात्मक समानता',
  'visual, phonetic and structural similarity':
    'दृश्य, ध्वन्यात्मक और संरचनात्मक समानता',
  'deceptively similar to earlier cited mark':
    'पूर्ववर्ती उल्लिखित चिह्न से भ्रामक रूप से समान',

  // Section 9 Reasons
  'the mark consists exclusively of words or indications which may serve in trade to designate the intended purpose of the service or other characteristics of the service.':
    'प्रस्तावित चिह्न पूर्णतः ऐसे शब्दों या संकेतों से बना है जो व्यापार में सेवा के इच्छित उद्देश्य या सेवा की अन्य विशेषताओं को निर्दिष्ट करने के लिए प्रयुक्त हो सकते हैं।',
  'mark consists exclusively of words or indications which may serve in trade to designate the intended purpose of the service or other characteristics of the service.':
    'चिह्न विशेष रूप से ऐसे शब्दों या संकेतों से बना है जो व्यापार में सेवा के उद्देश्य या अन्य विशेषताओं को निर्दिष्ट कर सकते हैं।',
  'mark is identical with or similar to earlier marks in respect of identical or similar description of goods or services and because of such identity or similarity there exists a likelihood of confusion on the part of the public.':
    'चिह्न समान या मिलती-जुलती वस्तुओं या सेवाओं के संबंध में पूर्ववर्ती चिह्नों के समान है और ऐसी समानता के कारण जनता में भ्रम की संभावना है।',

  // Standard Section 132 Abandonment Warnings
  'please note that: if no reply is received or a request for a hearing is applied for within the above mentioned stipulated time, the said application shall be treated to have been abandoned for lack of prosecution under section 132 of the trade marks act, 1999 and there after the status of application in the computer database shall reflect the factual position.':
    'कृपया ध्यान दें: यदि निर्धारित समय के भीतर कोई उत्तर प्राप्त नहीं होता है या सुनवाई के लिए अनुरोध नहीं किया जाता है, तो उक्त आवेदन को व्यापार चिह्न अधिनियम, 1999 की धारा 132 के तहत अभियोजन के अभाव में परित्यक्त माना जाएगा। इसके बाद, कंप्यूटर डेटाबेस में आवेदन की स्थिति वास्तविक स्थिति को दर्शाएगी।',
  'if no reply is received or a request for a hearing is not made within the stipulated time, the said application shall be treated to have been abandoned for lack of prosecution under section 132 of the trade marks act, 1999.':
    'यदि निर्धारित समय के भीतर कोई उत्तर प्राप्त नहीं होता है या सुनवाई का अनुरोध नहीं किया जाता है, तो उक्त आवेदन को ट्रेडमार्क अधिनियम, 1999 की धारा 132 के तहत अभियोजन की कमी के लिए छोड़ा हुआ माना जाएगा।',
  'if no reply is received or a request for a hearing is not made within the stipulated time, the said application shall be treated to have been abandoned for lack of prosecution under section 132 of the trade marks act, 1999 and thereafter the status of application in the computer database shall reflect the factual position.':
    'यदि निर्धारित समय के भीतर कोई उत्तर प्राप्त नहीं होता है या सुनवाई का अनुरोध नहीं किया जाता है, तो उक्त आवेदन को व्यापार चिह्न अधिनियम, 1999 की धारा 132 के तहत अभियोजन के अभाव में परित्यक्त माना जाएगा। इसके बाद, कंप्यूटर डेटाबेस में आवेदन की स्थिति वास्तविक स्थिति को दर्शाएगी।',
};

const WORD_NUM_HI: Record<string, string> = {
  zero: 'शून्य',
  one: 'एक',
  two: 'दो',
  three: 'तीन',
  four: 'चार',
  five: 'पांच',
  six: 'छह',
  seven: 'सात',
  eight: 'आठ',
  nine: 'नौ',
  ten: 'दस',
  fifteen: 'पंद्रह',
  twenty: 'बीस',
  thirty: 'तीस',
  forty: 'चालीस',
  fifty: 'पचास',
  sixty: 'साठ',
};

const PHRASE_RULES: [RegExp, string][] = [
  [/\btrade\s*marks?\s+act,?\s*1999\b/gi, 'व्यापार चिह्न अधिनियम, 1999'],
  [/\btrade\s*marks?\s+rules,?\s*2017\b/gi, 'व्यापार चिह्न नियम, 2017'],
  [/\btrade\s*marks?\s+registry\b/gi, 'ट्रेडमार्क रजिस्ट्री'],
  [/\btrade\s*marks?\s+journal\b/gi, 'ट्रेडमार्क जर्नल'],
  [/\btrademark\s+registration\s+certificate\b/gi, 'ट्रेडमार्क पंजीकरण प्रमाणपत्र'],
  [/\bexamination\s+report\b/gi, 'परीक्षण रिपोर्ट'],
  [/\bassigned\s+attorney\s+code\b/gi, 'निर्दिष्ट अटॉर्नी कोड'],
  [/\bstatutory\s+opposition\s+period\b/gi, 'वैधानिक विरोध अवधि'],
  [/\bindependent\s+adoption\s+and\s+use\b/gi, 'स्वतंत्र अंगीकरण और उपयोग'],
  [/\babsence\s+of\s+consumer\s+confusion\b/gi, 'उपभोक्ता भ्रम की अनुपस्थिति'],
  [/\bdistinctive\s+character\b/gi, 'विशिष्ट चरित्र'],
  [/\bdistinctive\s+features\b/gi, 'विशिष्ट विशेषताएँ'],
  [/\bgeographical\s+origin\b/gi, 'भौगोलिक उत्पत्ति'],
  [/\bgeographical\s+name\b/gi, 'भौगोलिक नाम'],
  [/\bdescriptive\s+words?\b/gi, 'वर्णनात्मक शब्द'],
  [/\bintended\s+purpose\b/gi, 'इच्छित उद्देश्य'],
  [/\bother\s+characteristics\b/gi, 'अन्य विशेषताएँ'],
  [/\brequest\s+for\s+a\s+hearing\b/gi, 'सुनवाई का अनुरोध'],
  [/\black\s+of\s+prosecution\b/gi, 'अभियोजन का अभाव'],
  [/\bstipulated\s+time\b/gi, 'निर्धारित समय'],
  [/\bcomputer\s+database\b/gi, 'कंप्यूटर डेटाबेस'],
  [/\bfactual\s+position\b/gi, 'वास्तविक स्थिति'],
  [/\blikely\s+to\s+cause\s+confusion\b/gi, 'भ्रम उत्पन्न करने की संभावना'],
  [/\bamong\s+consumers\b/gi, 'उपभोक्ताओं में'],
  [/\bgoods\s+(?:and|or)\s+services\b/gi, 'वस्तुओं या सेवाओं'],
  [/\bgoods\s*\/\s*services\b/gi, 'वस्तुओं/सेवाओं'],
  [/\bplease\s+note\s+that:?\s*/gi, 'कृपया ध्यान दें: '],
  [/\bif\s+no\s+reply\s+is\s+received\b/gi, 'यदि कोई उत्तर प्राप्त नहीं होता है'],
  [/\bshall\s+be\s+treated\s+to\s+have\s+been\s+abandoned\b/gi, 'परित्यक्त माना जाएगा'],
  [/\bunder\s+section\s+(\d+(?:\([a-z0-9]+\))*)/gi, 'धारा $1 के तहत'],
  [/\bsection\s+(\d+(?:\([a-z0-9]+\))*)/gi, 'धारा $1'],
  [/\bfrom\s+the\s+date\s+of\s+receipt\b/gi, 'प्राप्ति की तारीख से'],
  [/\bfrom\s+the\s+issuance\s+of\s+this\s+notice\b/gi, 'इस सूचना के जारी होने से'],
  [/\bwith\s+prescribed\s+fee\b/gi, 'निर्धारित शुल्क के साथ'],
  [/\bcorrection\s+of\s+clerical\s+error\b/gi, 'लिपिकीय त्रुटि में सुधार'],
  [/\bcategory\s+and\s+applicant\s+type\b/gi, 'श्रेणी और आवेदक प्रकार'],
  [/\bnice\s+classification\b/gi, 'NICE वर्गीकरण'],
  [/\bproposed\s+to\s+be\s+used\b/gi, 'प्रस्तावित है'],
  [/\bconsists\s+exclusively\s+of\b/gi, 'पूर्णतः इनसे बना है'],
  [/\bmay\s+serve\s+in\s+trade\s+to\s+designate\b/gi, 'व्यापार में निर्दिष्ट करने के लिए प्रयुक्त हो सकते हैं'],
  [/\bbetween\s+the\s+two\s+marks\b/gi, 'दोनों चिह्नों के बीच'],
  [/\bfor\s+registration\b/gi, 'पंजीकरण के लिए'],
  [/\bat\s+this\s+stage\b/gi, 'इस चरण में'],
  [/\bas\s+applicable\b/gi, 'लागू होने पर'],
  [/\bnot\s+applicable\b/gi, 'लागू नहीं'],
  [/\bneeds\s+to\s+be\s+submitted\s+through\b/gi, 'के माध्यम से जमा किया जाना है:'],
  [/\bto\s+be\s+submitted\s+online\b/gi, 'ऑनलाइन प्रस्तुत किया जाना है'],
  [/\bformal\s+legal\s+notice\b/gi, 'औपचारिक कानूनी सूचना'],
  [/\blegal\s+notice\b/gi, 'कानूनी सूचना'],
  [/\bpassing\s+off\b/gi, 'पासिंग ऑफ'],
  [/\bbrand\s+name\b/gi, 'ब्रांड नाम'],
  [/\bdeceptively\s+similar\b/gi, 'भ्रामक रूप से समान'],
  [/\bunauthori[sz]ed\s+commercial\s+use\b/gi, 'अनधिकृत व्यावसायिक उपयोग'],
  [/\bunauthori[sz]ed\s+use\b/gi, 'अनधिकृत उपयोग'],
  [/\bregarding\b/gi, 'के संबंध में'],
];

const WORD_GLOSSARY: Record<string, string> = {
  evidence: 'साक्ष्य',
  independent: 'स्वतंत्र',
  adoption: 'अंगीकरण',
  use: 'उपयोग',
  usage: 'उपयोग',
  brand: 'ब्रांड',
  relevant: 'प्रासंगिक',
  business: 'व्यावसायिक',
  product: 'उत्पाद',
  products: 'उत्पाद',
  packaging: 'पैकेजिंग',
  promotional: 'प्रचार',
  marketing: 'विपणन',
  documents: 'दस्तावेज़',
  document: 'दस्तावेज़',
  documentation: 'दस्तावेज़ीकरण',
  clear: 'स्पष्ट',
  representation: 'प्रतिनिधित्व',
  applied: 'आवेदित',
  trademark: 'ट्रेडमार्क',
  trademarks: 'ट्रेडमार्क',
  mark: 'चिह्न',
  marks: 'चिह्नों',
  distinctiveness: 'विशिष्टता',
  distinctive: 'विशिष्ट',
  features: 'विशेषताएँ',
  supporting: 'सहायक',
  applicant: 'आवेदक',
  claim: 'दावा',
  absence: 'अनुपस्थिति',
  consumer: 'उपभोक्ता',
  consumers: 'उपभोक्ताओं',
  confusion: 'भ्रम',
  written: 'लिखित',
  clarification: 'स्पष्टीकरण',
  establishing: 'स्थापित करने वाला',
  legitimate: 'वैध',
  basis: 'आधार',
  registration: 'पंजीकरण',
  publication: 'प्रकाशन',
  journal: 'जर्नल',
  formalities: 'औपचारिकताएँ',
  completion: 'पूर्ति',
  remaining: 'शेष',
  opposition: 'विरोध',
  period: 'अवधि',
  certificate: 'प्रमाणपत्र',
  issuance: 'जारी करना',
  phonetic: 'ध्वन्यात्मक',
  visual: 'दृश्य',
  structural: 'संरचनात्मक',
  similarity: 'समानता',
  similar: 'समान',
  identical: 'समान',
  deceptively: 'भ्रामक रूप से',
  earlier: 'पूर्ववर्ती',
  cited: 'उल्लिखित',
  objection: 'आपत्ति',
  refusal: 'अस्वीकृति',
  application: 'आवेदन',
  number: 'संख्या',
  status: 'स्थिति',
  notice: 'सूचना',
  reply: 'उत्तर',
  response: 'प्रतिक्रिया',
  hearing: 'सुनवाई',
  abandoned: 'परित्यक्त',
  payment: 'भुगतान',
  charge: 'शुल्क',
  charges: 'शुल्क',
  fee: 'शुल्क',
  fees: 'शुल्क',
  professional: 'पेशेवर',
  government: 'सरकारी',
  online: 'ऑनलाइन',
  submit: 'जमा करें',
  submitted: 'जमा किया गया',
  required: 'आवश्यक',
  description: 'विवरण',
  class: 'वर्ग',
  goods: 'वस्तुएँ',
  services: 'सेवाएँ',
  service: 'सेवा',
  quality: 'गुणवत्ता',
  kind: 'प्रकार',
  quantity: 'मात्रा',
  origin: 'उत्पत्ति',
  words: 'शब्दों',
  word: 'शब्द',
  indications: 'संकेतों',
  trade: 'व्यापार',
  purpose: 'उद्देश्य',
  geographical: 'भौगोलिक',
  descriptive: 'वर्णनात्मक',
  examiner: 'परीक्षक',
  registrar: 'रजिस्ट्रार',
  retain: 'सुरक्षित रखें',
  all: 'सभी',
  any: 'कोई',
  other: 'अन्य',
  further: 'आगे की',
  verification: 'सत्यापन',
  communication: 'पत्राचार',
  invoice: 'बीजक',
  invoices: 'बीजक',
  bill: 'बिल',
  bills: 'बिल',
  website: 'वेबसाइट',
  advertisement: 'विज्ञापन',
  advertisements: 'विज्ञापन',
  logo: 'लोगो',
  label: 'लेबल',
  labels: 'लेबल',
  proof: 'प्रमाण',
  affidavit: 'शपथपत्र',
  and: 'और',
  or: 'या',
  the: '',
  a: '',
  an: '',
  of: 'का',
  for: 'के लिए',
  in: 'में',
  to: 'को',
  with: 'के साथ',
  within: 'के भीतर',
  from: 'से',
  by: 'द्वारा',
  through: 'के माध्यम से',
  under: 'के तहत',
  nil: 'शून्य',
  none: 'कोई नहीं',
  yes: 'हाँ',
  no: 'नहीं',
  formal: 'औपचारिक',
  legal: 'कानूनी',
  unauthorised: 'अनधिकृत',
  unauthorized: 'अनधिकृत',
  commercial: 'व्यावसायिक',
  misrepresentation: 'गलत बयानी',
  infringement: 'उल्लंघन',
};

function normalizeKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ');
}

function protectTokens(text: string): {
  masked: string;
  restore: (val: string) => string;
} {
  const saved: string[] = [];
  const stash = (match: string) => {
    const token = `__TOK_${saved.length}__`;
    saved.push(match);
    return token;
  };

  // Preserve placeholders [BRAND_NAME], quoted strings, INR amounts, and dates/codes
  const masked = text
    .replace(/\[[A-Z0-9_]+\]/g, stash)
    .replace(/"[^"]+"/g, stash)
    .replace(/“[^”]+”/g, stash)
    .replace(/₹[\d,]+(?:\/-)?/g, stash)
    .replace(/\b(?:TM-[A-Z0-9]+|MIS-R|NICE|EXM\d+)\b/g, stash);

  return {
    masked,
    restore: (val: string) =>
      val.replace(/__TOK_(\d+)__/g, (_, idx) => saved[Number(idx)] ?? ''),
  };
}

/**
 * General deterministic legal English -> Hindi generator.
 * Preserves placeholders ([BRAND_NAME]), quoted text, rupee amounts, and codes.
 */
export function translateLegalTextToHi(input: string): string {
  const trimmed = String(input || '').trim();
  if (!trimmed) return '';

  const exact = EXACT_SENTENCE_MAP[normalizeKey(trimmed)];
  if (exact) return exact;

  // Try matching sentence without trailing period
  const noPeriod = normalizeKey(trimmed).replace(/\.+$/, '');
  const exactWithPeriod = EXACT_SENTENCE_MAP[`${noPeriod}.`];
  if (exactWithPeriod) return exactWithPeriod;

  // Canonical Legal Notice Subject lines (Section 29 & Section 27(2))
  const s29SubjectMatch = trimmed.match(
    /^FORMAL LEGAL NOTICE REGARDING UNAUTHORISED USE OF IDENTICAL OR DECEPTIVELY SIMILAR TRADEMARK\s*[–—-]\s*(.+)$/i,
  );
  if (s29SubjectMatch) {
    return `समान या भ्रामक रूप से समान ट्रेडमार्क – ${s29SubjectMatch[1].trim()} के अनधिकृत उपयोग के संबंध में औपचारिक कानूनी सूचना`;
  }

  const s27SubjectMatch = trimmed.match(
    /^FORMAL LEGAL NOTICE REGARDING PASSING OFF, MISREPRESENTATION AND UNAUTHORISED COMMERCIAL USE OF THE BRAND NAME\s+[“"]?([^“”"]+)[”"]?$/i,
  );
  if (s27SubjectMatch) {
    return `ब्रांड नाम “${s27SubjectMatch[1].trim()}” के पासिंग ऑफ, गलत बयानी और अनधिकृत व्यावसायिक उपयोग के संबंध में औपचारिक कानूनी सूचना`;
  }

  const { masked, restore } = protectTokens(trimmed);
  let out = masked;

  for (const [pattern, replacement] of PHRASE_RULES) {
    out = out.replace(pattern, replacement);
  }

  // Translate remaining plain ASCII English words using the local glossary
  out = out.replace(/\b[A-Za-z][A-Za-z'-]*\b/g, (word) => {
    const lower = word.toLowerCase();
    if (lower.startsWith('tok_')) return word;
    if (Object.prototype.hasOwnProperty.call(WORD_GLOSSARY, lower)) {
      return WORD_GLOSSARY[lower];
    }
    return word;
  });

  out = restore(out)
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:।])/g, '$1')
    .replace(/\.$/, '।')
    .trim();

  return out;
}

export function translateOfficeToHi(officeEn: string): string {
  const clean = officeEn.trim().toUpperCase();
  if (!clean) return '';
  if (OFFICE_MAP[clean]) return OFFICE_MAP[clean];
  const parts = clean.split(',').map((p) => OFFICE_MAP[p.trim()] || p.trim());
  return parts.join(', ');
}

export function translateTimeLimitToHi(timeEn: string): string {
  const raw = String(timeEn || '').trim();
  if (!raw) return '';
  const lower = raw.toLowerCase().replace(/\s+/g, ' ');

  if (lower === 'n/a' || lower === 'na' || lower === 'none') return 'लागू नहीं';
  if (lower === 'immediately' || lower === 'immediate') return 'तत्काल';

  const receiptSuffix = lower.includes('from the date of receipt')
    ? 'प्राप्ति की तारीख से '
    : lower.includes('from the issuance')
      ? 'इस सूचना के जारी होने से '
      : '';
  const baseLower = lower
    .replace(/from the date of receipt.*/i, '')
    .replace(/from the issuance.*/i, '')
    .trim();

  const unitMap: Record<string, string> = {
    hour: 'घंटे',
    hours: 'घंटे',
    hr: 'घंटे',
    hrs: 'घंटे',
    day: 'दिन',
    days: 'दिन',
    week: 'सप्ताह',
    weeks: 'सप्ताह',
    month: 'महीने',
    months: 'महीने',
    year: 'वर्ष',
    years: 'वर्ष',
  };

  const match = baseLower.match(/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty|sixty)\s+([a-z]+)$/i);
  if (match) {
    const qtyRaw = match[1].toLowerCase();
    const unitRaw = match[2].toLowerCase();
    const unitHi = unitMap[unitRaw];
    if (unitHi) {
      const qtyHi = /^\d+$/.test(qtyRaw) ? qtyRaw : WORD_NUM_HI[qtyRaw] || qtyRaw;
      const core = `${qtyHi} ${unitHi}`;
      return receiptSuffix ? `${receiptSuffix}${core} के भीतर` : core;
    }
  }

  return translateLegalTextToHi(raw);
}

export function translateSimilarityToHi(en: string): string {
  const raw = String(en || '').trim();
  if (!raw) return '';
  const exact = EXACT_SENTENCE_MAP[normalizeKey(raw)];
  if (exact) return exact.replace(/।$/, '');
  return translateLegalTextToHi(raw).replace(/।$/, '');
}

export function translateSection9ReasonToHi(en: string): string {
  const raw = String(en || '').trim();
  if (!raw) return '';
  const exact = EXACT_SENTENCE_MAP[normalizeKey(raw)];
  if (exact) return exact;

  // Match the common Delhi Fresh Foods / descriptive pattern deterministically
  const geoMatch = raw.match(
    /geographical name\s+(["“][^"”]+["”])\s+and\s+descriptive words?\s+(["“][^"”]+["”])/i,
  );
  if (geoMatch) {
    return `प्रस्तावित चिह्न पूर्णतः भौगोलिक नाम ${geoMatch[1]} और वर्णनात्मक शब्दों ${geoMatch[2]} से बना है जो व्यापार में वस्तुओं की उत्पत्ति, प्रकार या गुणवत्ता को निर्दिष्ट कर सकता है।`;
  }

  const out = translateLegalTextToHi(raw);
  return out.endsWith('।') ? out : `${out}।`;
}

export function translatePaymentInstructionToHi(en: string): string {
  return translateLegalTextToHi(en);
}

export function translateAbandonmentNoteToHi(en: string): string {
  const raw = String(en || '').trim();
  if (!raw) return '';

  const exact = EXACT_SENTENCE_MAP[normalizeKey(raw)];
  if (exact) return exact;

  const sectionMatch = raw.match(/section\s+(\d+(?:\([a-z0-9]+\))*)/i);
  const sec = sectionMatch ? sectionMatch[1] : '132';

  if (raw.toLowerCase().includes('computer database')) {
    return `कृपया ध्यान दें: यदि निर्धारित समय के भीतर कोई उत्तर प्राप्त नहीं होता है या सुनवाई के लिए अनुरोध नहीं किया जाता है, तो उक्त आवेदन को व्यापार चिह्न अधिनियम, 1999 की धारा ${sec} के तहत अभियोजन के अभाव में परित्यक्त माना जाएगा। इसके बाद, कंप्यूटर डेटाबेस में आवेदन की स्थिति वास्तविक स्थिति को दर्शाएगी।`;
  }

  if (
    raw.toLowerCase().includes('no reply is received') &&
    raw.toLowerCase().includes('abandoned')
  ) {
    return `यदि निर्धारित समय के भीतर कोई उत्तर प्राप्त नहीं होता है या सुनवाई का अनुरोध नहीं किया जाता है, तो उक्त आवेदन को ट्रेडमार्क अधिनियम, 1999 की धारा ${sec} के तहत अभियोजन की कमी के लिए छोड़ा हुआ माना जाएगा।`;
  }

  return translateLegalTextToHi(raw);
}

export function translateNextStageToHi(en: string): string {
  return translateLegalTextToHi(en).replace(/।$/, '');
}

export function translateSupportingDocToHi(en: string): string {
  const raw = String(en || '').trim();
  if (!raw) return '';
  const out = translateLegalTextToHi(raw);
  return out.endsWith('।') ? out : `${out}।`;
}

export function translateFormalityToHi(en: string): string {
  return translateSupportingDocToHi(en);
}

/**
 * Generates Hindi values for every editable Hindi field in the form
 * strictly from the current English fields using deterministic offline rules.
 */
export function autoFillAllHindiFields(data: NoticeData): NoticeData {
  return {
    ...data,
    metadata: {
      ...data.metadata,
      registrarOfficeHi: translateOfficeToHi(data.metadata.registrarOffice),
    },
    section11: {
      ...data.section11,
      similarityConcernHi: translateSimilarityToHi(data.section11.similarityConcern),
    },
    section9: {
      ...data.section9,
      lackOfDistinctivenessReasonHi: translateSection9ReasonToHi(
        data.section9.lackOfDistinctivenessReason,
      ),
    },
    financial: {
      ...data.financial,
      chargeInWordsHi: numberToIndianWordsHi(data.financial.amountNumeric),
      paymentInstructionHi: translatePaymentInstructionToHi(data.financial.paymentInstructionEn),
    },
    action: {
      ...data.action,
      responseTimeLimitHi: translateTimeLimitToHi(data.action.responseTimeLimitEn),
      abandonmentNoteHi: translateAbandonmentNoteToHi(data.action.abandonmentNoteEn),
      supportingDocuments: data.action.supportingDocuments.map((doc) => ({
        ...doc,
        hi: doc.en.trim() ? translateSupportingDocToHi(doc.en) : doc.hi,
      })),
    },
    approval: {
      ...data.approval,
      nextStageHi: translateNextStageToHi(data.approval.nextStageEn),
      formalities: data.approval.formalities.map((step) => ({
        ...step,
        hi: step.en.trim() ? translateFormalityToHi(step.en) : step.hi,
      })),
    },
    legalNotice: data.legalNotice
      ? {
          ...data.legalNotice,
          subjectHi: translateLegalTextToHi(
            data.legalNotice.subject ||
              (data.noticeType === 'SECTION_29_INFRINGEMENT' ||
              data.noticeType === 'SECTION_27_PASSING_OFF'
                ? getDefaultLegalSubjectEn(data.noticeType, data.applicant.brandName)
                : ''),
          ),
        }
      : undefined,
  };
}
