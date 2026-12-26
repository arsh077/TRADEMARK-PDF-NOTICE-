import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { NoticeData } from '../types/notice';
import {
  AI_SCRAPING_DECLARATIONS,
  DEFAULT_PDF_SECURITY_CONFIG,
  SECURITY_LIMITATIONS,
  buildInfoProperties,
  buildUserPermissions,
  buildXmpMetadataPacket,
  computeSha256Hex,
  generateDocumentId,
  generateFileIdHex,
  generateOwnerPassword,
  getPermissionState,
  saveIntegrityRecord,
  type PdfIntegrityRecord,
  type PdfSecurityConfig,
} from './pdfSecurity';

export interface ExportPdfOptions {
  securityConfig?: PdfSecurityConfig;
  noticeTitle?: string;
  noticeSubject?: string;
  /** When false, returns bytes and integrity record without triggering browser download. */
  triggerDownload?: boolean;
}

export interface ExportPdfResult {
  fileName: string;
  originalBytes: Uint8Array;
  securedBytes: Uint8Array;
  record: PdfIntegrityRecord;
  /** Returned strictly in memory for the current export when no user owner password was supplied. */
  generatedOwnerPassword?: string;
}

interface CapturedPageImage {
  dataUrl: string;
  renderedHeightMm: number;
}

export function buildPdfFileName(data: NoticeData): string {
  const brand = (data.applicant.brandName || 'Trademark_Notice')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  const appNo = (data.applicant.applicationNumber || '').replace(/[^a-zA-Z0-9]+/g, '');
  return appNo ? `${brand}_${appNo}.pdf` : `${brand}.pdf`;
}

export function triggerBytesDownload(
  bytes: Uint8Array,
  fileName: string,
  mimeType = 'application/pdf',
): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function appendCapturedPages(pdf: jsPDF, pages: CapturedPageImage[]): void {
  const pdfWidthMm = 210;
  const pdfHeightMm = 297;

  for (let i = 0; i < pages.length; i++) {
    const { dataUrl, renderedHeightMm } = pages[i];
    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }

    if (renderedHeightMm <= pdfHeightMm * 1.18) {
      // Fit cleanly onto a single exact A4 page when content is near or slightly above 297mm
      const scale = Math.min(1, pdfHeightMm / renderedHeightMm);
      const drawW = pdfWidthMm * scale;
      const drawH = renderedHeightMm * scale;
      const offsetX = (pdfWidthMm - drawW) / 2;
      pdf.addImage(dataUrl, 'PNG', offsetX, 0, drawW, drawH, undefined, 'FAST');
    } else {
      // Handle genuinely tall multi-row reports by slicing cleanly across consecutive A4 pages
      let remainingMm = renderedHeightMm;
      let offsetMm = 0;
      pdf.addImage(dataUrl, 'PNG', 0, offsetMm, pdfWidthMm, renderedHeightMm, undefined, 'FAST');
      remainingMm -= pdfHeightMm;
      while (remainingMm > 2) {
        offsetMm -= pdfHeightMm;
        pdf.addPage('a4', 'portrait');
        pdf.addImage(dataUrl, 'PNG', 0, offsetMm, pdfWidthMm, renderedHeightMm, undefined, 'FAST');
        remainingMm -= pdfHeightMm;
      }
    }
  }
}

/**
 * Generates an exact multi-page A4 PDF matching the live DOM preview
 * (including Devanagari Hindi shaping, Times New Roman serif, header logo,
 * yellow MIS-R bar, tables, and running headers/footers).
 *
 * When background security is enabled (default), the exact same captured page
 * images are written into both the preserved Original PDF and the
 * Security-Enhanced PDF (invisible copyright & AI-restriction XMP metadata,
 * PDF permission flags, unique internal ID, and SHA-256 integrity hashes).
 */
export async function exportNoticeToPdf(
  containerEl: HTMLElement,
  fileName: string,
  options: ExportPdfOptions = {},
): Promise<ExportPdfResult> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const finalFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  const config: PdfSecurityConfig = options.securityConfig ?? DEFAULT_PDF_SECURITY_CONFIG;
  const noticeTitle = options.noticeTitle || finalFileName.replace(/\.pdf$/i, '');
  const noticeSubject = options.noticeSubject || 'Trademark Registry / Legal Notice Document';
  const triggerDownload = options.triggerDownload !== false;

  const pageNodes = Array.from(containerEl.querySelectorAll<HTMLElement>('.a4-page'));
  const targets = pageNodes.length > 0 ? pageNodes : [containerEl];

  const pdfWidthMm = 210;

  // Temporarily remove any preview transform on the ancestor wrapper so
  // html-to-image captures exact unscaled 210mm x 297mm A4 pixels.
  const zoomWrapper = containerEl.closest<HTMLElement>('.print-zoom-reset');
  const prevTransform = zoomWrapper?.style.transform ?? '';
  const prevMarginBottom = zoomWrapper?.style.marginBottom ?? '';
  const prevBoxShadow = zoomWrapper?.style.boxShadow ?? '';

  if (zoomWrapper) {
    zoomWrapper.style.transform = 'none';
    zoomWrapper.style.marginBottom = '0';
    zoomWrapper.style.boxShadow = 'none';
  }

  const capturedPages: CapturedPageImage[] = [];

  try {
    const measurePdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let i = 0; i < targets.length; i++) {
      const pageEl = targets[i];
      const prevBorderTop = pageEl.style.borderTop;
      pageEl.style.borderTop = 'none';

      let dataUrl: string;
      try {
        dataUrl = await toPng(pageEl, {
          pixelRatio: 2.2,
          backgroundColor: '#ffffff',
          cacheBust: true,
          width: pageEl.offsetWidth,
          height: pageEl.scrollHeight,
          style: {
            margin: '0',
            borderTop: 'none',
            boxShadow: 'none',
          },
        });
      } finally {
        pageEl.style.borderTop = prevBorderTop;
      }

      const imgProps = measurePdf.getImageProperties(dataUrl);
      const renderedHeightMm = (imgProps.height * pdfWidthMm) / imgProps.width;
      capturedPages.push({ dataUrl, renderedHeightMm });
    }
  } finally {
    if (zoomWrapper) {
      zoomWrapper.style.transform = prevTransform;
      zoomWrapper.style.marginBottom = prevMarginBottom;
      zoomWrapper.style.boxShadow = prevBoxShadow;
    }
  }

  const createdAtIso = new Date().toISOString();
  const fileIdHex = generateFileIdHex();
  const documentId = generateDocumentId(fileIdHex);

  // 1. Build the preserved Original PDF from the exact captured pages
  const originalPdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  originalPdf.setFileId(fileIdHex);
  appendCapturedPages(originalPdf, capturedPages);
  const originalBytes = new Uint8Array(originalPdf.output('arraybuffer'));
  const originalSha256 = await computeSha256Hex(originalBytes);
  const pageCount = originalPdf.getNumberOfPages();

  // 2. Build the Security-Enhanced PDF using the identical page images & coordinates
  let securedBytes: Uint8Array = originalBytes;
  let securedSha256 = originalSha256;
  let generatedOwnerPassword: string | undefined;
  let ownerPasswordSource: 'user' | 'generated' | 'none' = 'none';

  if (config.enabled) {
    const trimmedUserOwnerPw = config.ownerPassword.trim();
    const effectiveOwnerPassword = trimmedUserOwnerPw || generateOwnerPassword();
    if (!trimmedUserOwnerPw) {
      generatedOwnerPassword = effectiveOwnerPassword;
      ownerPasswordSource = 'generated';
    } else {
      ownerPasswordSource = 'user';
    }

    const userPermissions = buildUserPermissions(config);

    const securedPdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
      encryption: {
        userPassword: '',
        ownerPassword: effectiveOwnerPassword,
        userPermissions,
      },
    });
    securedPdf.setFileId(fileIdHex);
    securedPdf.setProperties(
      buildInfoProperties({
        documentId,
        title: noticeTitle,
        subject: noticeSubject,
        createdAtIso,
        config,
      }),
    );
    securedPdf.addMetadata(
      buildXmpMetadataPacket({
        documentId,
        title: noticeTitle,
        subject: noticeSubject,
        createdAtIso,
        config,
      }),
      true,
    );
    appendCapturedPages(securedPdf, capturedPages);
    securedBytes = new Uint8Array(securedPdf.output('arraybuffer'));
    securedSha256 = await computeSha256Hex(securedBytes);
  }

  const record: PdfIntegrityRecord = {
    documentId,
    fileIdHex,
    fileName: finalFileName,
    noticeTitle,
    createdAt: createdAtIso,
    pageCount,
    originalSizeBytes: originalBytes.byteLength,
    securedSizeBytes: securedBytes.byteLength,
    originalSha256,
    securedSha256,
    encryption: {
      enabled: config.enabled,
      algorithm: config.enabled
        ? 'Standard Security Handler V1/R2 (RC4-40)'
        : 'None (security disabled)',
      userPasswordProtected: false,
      ownerPasswordSource,
      permissions: getPermissionState(config),
    },
    metadata: {
      copyright: config.copyrightNotice,
      rights: config.rightsStatement,
      documentProtection: config.documentProtection,
      usageRestrictions: config.usageRestrictions,
      author: config.author.trim(),
      title: noticeTitle,
      subject: noticeSubject,
      tdmReservation: '1',
      aiRestrictions: AI_SCRAPING_DECLARATIONS,
    },
    visualPreservation: {
      contentStreamsModified: false,
      visibleWatermarksAdded: false,
      pageDimensionsChanged: false,
      fontsOrImagesChanged: false,
      formFieldsAltered: false,
    },
    limitations: SECURITY_LIMITATIONS,
  };

  saveIntegrityRecord(record);

  if (triggerDownload) {
    triggerBytesDownload(config.enabled ? securedBytes : originalBytes, finalFileName);
  }

  return {
    fileName: finalFileName,
    originalBytes,
    securedBytes,
    record,
    generatedOwnerPassword,
  };
}
