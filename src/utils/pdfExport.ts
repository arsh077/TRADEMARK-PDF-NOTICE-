import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { NoticeData } from '../types/notice';

export function buildPdfFileName(data: NoticeData): string {
  const brand = (data.applicant.brandName || 'Trademark_Notice')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  const appNo = (data.applicant.applicationNumber || '')
    .replace(/[^a-zA-Z0-9]+/g, '');
  return appNo ? `${brand}_${appNo}.pdf` : `${brand}.pdf`;
}

/**
 * Generates an exact multi-page A4 PDF matching the live DOM preview
 * (including Devanagari Hindi shaping, Times New Roman serif, header logo,
 * yellow MIS-R bar, tables, and running headers/footers).
 */
export async function exportNoticeToPdf(
  containerEl: HTMLElement,
  fileName: string,
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const pageNodes = Array.from(containerEl.querySelectorAll<HTMLElement>('.a4-page'));
  const targets = pageNodes.length > 0 ? pageNodes : [containerEl];

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidthMm = 210;
  const pdfHeightMm = 297;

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

  try {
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

      const imgProps = pdf.getImageProperties(dataUrl);
      const renderedHeightMm = (imgProps.height * pdfWidthMm) / imgProps.width;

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

    pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
  } finally {
    if (zoomWrapper) {
      zoomWrapper.style.transform = prevTransform;
      zoomWrapper.style.marginBottom = prevMarginBottom;
      zoomWrapper.style.boxShadow = prevBoxShadow;
    }
  }
}
