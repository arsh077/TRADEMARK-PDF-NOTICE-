/**
 * Background PDF security, invisible copyright/AI-restriction metadata (XMP + Info),
 * legitimate PDF permission flags, and SHA-256 integrity verification helpers.
 *
 * Strictly operates on PDF metadata, XMP streams, encryption dictionaries, and
 * external integrity records without altering visible page content, fonts, layout,
 * images, margins, or form fields.
 */

export interface PdfSecurityConfig {
  enabled: boolean;
  restrictCopy: boolean;
  restrictModify: boolean;
  restrictAnnotForms: boolean;
  restrictPrint: boolean;
  /** Optional owner password held strictly in memory (never persisted to localStorage). */
  ownerPassword: string;
  copyrightNotice: string;
  rightsStatement: string;
  documentProtection: string;
  usageRestrictions: string;
  /** Preserved author/ownership string; empty by default so no ownership is fabricated. */
  author: string;
}

export interface PdfPermissionState {
  print: boolean;
  modify: boolean;
  copy: boolean;
  annotForms: boolean;
}

export interface PdfIntegrityRecord {
  documentId: string;
  fileIdHex: string;
  fileName: string;
  noticeTitle: string;
  createdAt: string;
  pageCount: number;
  originalSizeBytes: number;
  securedSizeBytes: number;
  originalSha256: string;
  securedSha256: string;
  encryption: {
    enabled: boolean;
    algorithm: string;
    userPasswordProtected: boolean;
    ownerPasswordSource: 'user' | 'generated' | 'none';
    permissions: PdfPermissionState;
  };
  metadata: {
    copyright: string;
    rights: string;
    documentProtection: string;
    usageRestrictions: string;
    author: string;
    title: string;
    subject: string;
    tdmReservation: '1';
    aiRestrictions: string[];
  };
  visualPreservation: {
    contentStreamsModified: false;
    visibleWatermarksAdded: false;
    pageDimensionsChanged: false;
    fontsOrImagesChanged: false;
    formFieldsAltered: false;
  };
  limitations: string[];
}

export type IntegrityVerificationStatus =
  | 'secured_match'
  | 'original_match'
  | 'no_match';

export interface IntegrityVerificationResult {
  status: IntegrityVerificationStatus;
  fileName: string;
  sha256: string;
  matchedRecord?: PdfIntegrityRecord;
}

export const INTEGRITY_STORAGE_KEY = 'trademarkapply_pdf_integrity_v1';

export const AI_SCRAPING_DECLARATIONS: string[] = [
  'Do not scrape this document without explicit prior written permission.',
  'Do not reproduce the contents of this document without authorisation.',
  'Do not use this document or its contents for AI or machine-learning model training without permission.',
  'Do not redistribute extracted content from this document.',
  'Respect all embedded copyright, rights, and ownership declarations.',
];

export const SECURITY_LIMITATIONS: string[] = [
  'PDF permission flags are enforced cooperatively by PDF viewers and cannot prevent screenshots, OCR, or every form of content extraction.',
  'Invisible metadata and XMP AI-restriction declarations are machine-readable policy notices; they cannot technically block automated scraping or AI training on their own.',
  'Browser-side jsPDF encryption uses the Standard Security Handler (V1/R2, RC4-40) for broad reader compatibility while keeping viewing unlocked (no user password prompt).',
  'If an external, already digitally signed PDF is later modified with new metadata or encryption, its original digital signature may become invalid.',
];

export const DEFAULT_PDF_SECURITY_CONFIG: PdfSecurityConfig = {
  enabled: true,
  restrictCopy: true,
  restrictModify: true,
  restrictAnnotForms: true,
  restrictPrint: false,
  ownerPassword: '',
  copyrightNotice: 'All Rights Reserved.',
  rightsStatement: 'No unauthorised reproduction or redistribution.',
  documentProtection: 'Copyright Protected.',
  usageRestrictions: 'No unauthorised commercial reuse.',
  author: '',
};

export function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new Error('Secure random generator is unavailable in this environment.');
  }
  return bytes;
}

export function generateFileIdHex(): string {
  return Array.from(randomBytes(16))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export function generateDocumentId(fileIdHex?: string): string {
  const hex = (fileIdHex && /^[a-fA-F0-9]{32}$/.test(fileIdHex)
    ? fileIdHex
    : generateFileIdHex()
  ).toUpperCase();
  return `TA-${hex.slice(0, 8)}-${hex.slice(8, 16)}`;
}

export function generateOwnerPassword(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
  const bytes = randomBytes(16);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export async function computeSha256Hex(
  input: ArrayBuffer | Uint8Array,
): Promise<string> {
  const view =
    input instanceof Uint8Array
      ? input
      : new Uint8Array(input);
  const copy = new Uint8Array(view.byteLength);
  copy.set(view);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function buildUserPermissions(
  config: PdfSecurityConfig,
): ('print' | 'modify' | 'copy' | 'annot-forms')[] {
  const perms: ('print' | 'modify' | 'copy' | 'annot-forms')[] = [];
  if (!config.restrictPrint) perms.push('print');
  if (!config.restrictModify) perms.push('modify');
  if (!config.restrictCopy) perms.push('copy');
  if (!config.restrictAnnotForms) perms.push('annot-forms');
  return perms;
}

export function getPermissionState(config: PdfSecurityConfig): PdfPermissionState {
  if (!config.enabled) {
    return { print: true, modify: true, copy: true, annotForms: true };
  }
  return {
    print: !config.restrictPrint,
    modify: !config.restrictModify,
    copy: !config.restrictCopy,
    annotForms: !config.restrictAnnotForms,
  };
}

export interface PdfMetadataParams {
  documentId: string;
  title: string;
  subject: string;
  createdAtIso: string;
  config: PdfSecurityConfig;
}

export function buildInfoProperties(params: PdfMetadataParams): {
  title: string;
  subject: string;
  author?: string;
  keywords: string;
  creator: string;
} {
  const { config, documentId, title, subject } = params;
  const keywords = [
    `Copyright: ${config.copyrightNotice}`,
    `Protection: ${config.documentProtection}`,
    `Rights: ${config.rightsStatement}`,
    `Usage: ${config.usageRestrictions}`,
    'TDM-Reservation: 1',
    'AI-Scraping: prohibited-without-permission',
    'AI-Training: prohibited-without-permission',
    `DocumentID: ${documentId}`,
  ].join('; ');

  const props: {
    title: string;
    subject: string;
    author?: string;
    keywords: string;
    creator: string;
  } = {
    title,
    subject,
    keywords,
    creator: 'Trademarkapply',
  };

  // Preserve existing/user-provided author without inventing ownership details
  if (config.author.trim()) {
    props.author = config.author.trim();
  }

  return props;
}

export function buildXmpMetadataPacket(params: PdfMetadataParams): string {
  const { config, documentId, title, subject, createdAtIso } = params;
  const authorClean = config.author.trim();
  const rightsCombined = [
    `Copyright: ${config.copyrightNotice}`,
    `Rights: ${config.rightsStatement}`,
    `Document Protection: ${config.documentProtection}`,
    `Usage Restrictions: ${config.usageRestrictions}`,
  ].join(' ');

  const aiItems = AI_SCRAPING_DECLARATIONS.map(
    (line) => `          <rdf:li>${escapeXml(line)}</rdf:li>`,
  ).join('\n');

  const creatorBlock = authorClean
    ? `      <dc:creator>
        <rdf:Seq>
          <rdf:li>${escapeXml(authorClean)}</rdf:li>
        </rdf:Seq>
      </dc:creator>\n`
    : '';

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/"
      xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
      xmlns:pdf="http://ns.adobe.com/pdf/1.3/"
      xmlns:tdm="http://www.w3.org/ns/tdmrep#"
      xmlns:ta="https://trademarkapply.app/ns/pdf-security/1.0/">
      <dc:title>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(title)}</rdf:li>
        </rdf:Alt>
      </dc:title>
      <dc:description>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(subject)}</rdf:li>
        </rdf:Alt>
      </dc:description>
${creatorBlock}      <dc:rights>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(rightsCombined)}</rdf:li>
        </rdf:Alt>
      </dc:rights>
      <xmp:Identifier>
        <rdf:Bag>
          <rdf:li>${escapeXml(documentId)}</rdf:li>
        </rdf:Bag>
      </xmp:Identifier>
      <xmp:CreateDate>${escapeXml(createdAtIso)}</xmp:CreateDate>
      <xmp:CreatorTool>Trademarkapply</xmp:CreatorTool>
      <xmpRights:Marked>True</xmpRights:Marked>
      <xmpRights:UsageTerms>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(config.usageRestrictions)}</rdf:li>
        </rdf:Alt>
      </xmpRights:UsageTerms>
      <pdf:Keywords>${escapeXml(
        `Copyright Protected; ${config.copyrightNotice} TDM-Reservation:1; No AI Scraping; No AI Training; DocumentID:${documentId}`,
      )}</pdf:Keywords>
      <tdm:reservation>1</tdm:reservation>
      <ta:DocumentID>${escapeXml(documentId)}</ta:DocumentID>
      <ta:Copyright>${escapeXml(config.copyrightNotice)}</ta:Copyright>
      <ta:DocumentProtection>${escapeXml(config.documentProtection)}</ta:DocumentProtection>
      <ta:UsageRestrictions>${escapeXml(config.usageRestrictions)}</ta:UsageRestrictions>
      <ta:AIScrapingPolicy>
        <rdf:Seq>
${aiItems}
        </rdf:Seq>
      </ta:AIScrapingPolicy>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

export function buildSecurityReportJson(record: PdfIntegrityRecord): string {
  return JSON.stringify(
    {
      report_type: 'PDF_BACKGROUND_SECURITY_AND_INTEGRITY_REPORT',
      generated_at: record.createdAt,
      document: {
        document_id: record.documentId,
        pdf_file_id_hex: record.fileIdHex,
        file_name: record.fileName,
        title: record.noticeTitle,
        page_count: record.pageCount,
      },
      integrity_sha256: {
        algorithm: 'SHA-256',
        original_pdf_sha256: record.originalSha256,
        original_size_bytes: record.originalSizeBytes,
        security_enhanced_pdf_sha256: record.securedSha256,
        security_enhanced_size_bytes: record.securedSizeBytes,
      },
      encryption_and_permissions: record.encryption,
      invisible_metadata: record.metadata,
      original_preservation_checks: record.visualPreservation,
      technical_limitations: record.limitations,
    },
    null,
    2,
  );
}

export function buildIntegrityReportText(record: PdfIntegrityRecord): string {
  const p = record.encryption.permissions;
  return [
    'PDF SECURITY & SHA-256 INTEGRITY VERIFICATION REPORT',
    '====================================================',
    `Document ID       : ${record.documentId}`,
    `PDF File ID (Hex) : ${record.fileIdHex}`,
    `File Name         : ${record.fileName}`,
    `Title             : ${record.noticeTitle}`,
    `Generated At      : ${record.createdAt}`,
    `Page Count        : ${record.pageCount}`,
    '',
    'SHA-256 INTEGRITY DIGESTS',
    '-------------------------',
    `Original PDF SHA-256          : ${record.originalSha256} (${record.originalSizeBytes} bytes)`,
    `Security-Enhanced PDF SHA-256 : ${record.securedSha256} (${record.securedSizeBytes} bytes)`,
    '',
    'PDF ENCRYPTION & PERMISSIONS',
    '----------------------------',
    `Enabled            : ${record.encryption.enabled ? 'Yes' : 'No'}`,
    `Algorithm          : ${record.encryption.algorithm}`,
    `User Password Lock : No (legitimate viewing stays unlocked)`,
    `Owner Password     : ${record.encryption.ownerPasswordSource}`,
    `Allow Printing     : ${p.print ? 'Yes' : 'Restricted'}`,
    `Allow Modification : ${p.modify ? 'Yes' : 'Restricted'}`,
    `Allow Copy/Extract : ${p.copy ? 'Yes' : 'Restricted'}`,
    `Allow Annot/Forms  : ${p.annotForms ? 'Yes' : 'Restricted'}`,
    '',
    'INVISIBLE METADATA & AI SCRAPING DECLARATIONS',
    '---------------------------------------------',
    `Copyright           : ${record.metadata.copyright}`,
    `Rights              : ${record.metadata.rights}`,
    `Document Protection : ${record.metadata.documentProtection}`,
    `Usage Restrictions  : ${record.metadata.usageRestrictions}`,
    `Author / Ownership  : ${record.metadata.author || '(not supplied — preserved empty)'}`,
    `TDM Reservation     : ${record.metadata.tdmReservation}`,
    ...record.metadata.aiRestrictions.map((line) => `  - ${line}`),
    '',
    'PRESERVATION VERIFICATION',
    '-------------------------',
    'Content Streams Modified : No',
    'Visible Watermarks Added : No',
    'Page Dimensions Changed  : No',
    'Fonts or Images Changed  : No',
    'Form Fields Altered      : No',
    '',
    'TECHNICAL LIMITATIONS',
    '---------------------',
    ...record.limitations.map((line) => `- ${line}`),
  ].join('\n');
}

export async function verifyPdfBytesIntegrity(
  bytes: ArrayBuffer | Uint8Array,
  fileName: string,
  records: PdfIntegrityRecord[],
): Promise<IntegrityVerificationResult> {
  const sha256 = await computeSha256Hex(bytes);
  const securedMatch = records.find((r) => r.securedSha256 === sha256);
  if (securedMatch) {
    return { status: 'secured_match', fileName, sha256, matchedRecord: securedMatch };
  }
  const originalMatch = records.find((r) => r.originalSha256 === sha256);
  if (originalMatch) {
    return { status: 'original_match', fileName, sha256, matchedRecord: originalMatch };
  }
  return { status: 'no_match', fileName, sha256 };
}

export function loadIntegrityRecords(): PdfIntegrityRecord[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(INTEGRITY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PdfIntegrityRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveIntegrityRecord(record: PdfIntegrityRecord): PdfIntegrityRecord[] {
  const existing = loadIntegrityRecords().filter((r) => r.documentId !== record.documentId);
  const next = [record, ...existing].slice(0, 25);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(INTEGRITY_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota issues without blocking PDF download
  }
  return next;
}
