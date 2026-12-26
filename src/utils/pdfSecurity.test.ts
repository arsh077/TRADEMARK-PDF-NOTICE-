import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PDF_SECURITY_CONFIG,
  buildInfoProperties,
  buildIntegrityReportText,
  buildSecurityReportJson,
  buildUserPermissions,
  buildXmpMetadataPacket,
  computeSha256Hex,
  escapeXml,
  generateDocumentId,
  generateFileIdHex,
  generateOwnerPassword,
  verifyPdfBytesIntegrity,
} from './pdfSecurity';

test('escapes XML entities safely in XMP metadata without altering safe text', () => {
  assert.equal(escapeXml('A & B <C> "D" \'E\''), 'A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;');
  assert.equal(escapeXml('All Rights Reserved.'), 'All Rights Reserved.');
});

test('generates unique cryptographically random IDs and owner passwords', () => {
  const id1 = generateFileIdHex();
  const id2 = generateFileIdHex();
  assert.match(id1, /^[A-F0-9]{32}$/);
  assert.notEqual(id1, id2);

  const docId = generateDocumentId(id1);
  assert.match(docId, /^TA-[A-F0-9]{8}-[A-F0-9]{8}$/);

  const pw1 = generateOwnerPassword();
  const pw2 = generateOwnerPassword();
  assert.equal(pw1.length, 16);
  assert.notEqual(pw1, pw2);
});

test('builds PDF userPermissions array accurately from restriction toggles', () => {
  assert.deepEqual(buildUserPermissions(DEFAULT_PDF_SECURITY_CONFIG), ['print']);
  assert.deepEqual(
    buildUserPermissions({
      ...DEFAULT_PDF_SECURITY_CONFIG,
      restrictPrint: true,
    }),
    [],
  );
  assert.deepEqual(
    buildUserPermissions({
      ...DEFAULT_PDF_SECURITY_CONFIG,
      restrictCopy: false,
      restrictModify: false,
      restrictAnnotForms: false,
      restrictPrint: false,
    }),
    ['print', 'modify', 'copy', 'annot-forms'],
  );
});

test('builds valid invisible XMP metadata packet with copyright, TDM, and AI restrictions', () => {
  const xmp = buildXmpMetadataPacket({
    documentId: 'TA-12345678-ABCDEF01',
    title: 'ROVONO <Notice>',
    subject: 'Section 29 Notice & Claim',
    createdAtIso: '2026-12-26T12:00:00.000Z',
    config: DEFAULT_PDF_SECURITY_CONFIG,
  });
  assert.match(xmp, /<x:xmpmeta/);
  assert.match(xmp, /ROVONO &lt;Notice&gt;/);
  assert.match(xmp, /Section 29 Notice &amp; Claim/);
  assert.match(xmp, /All Rights Reserved\./);
  assert.match(xmp, /No unauthorised reproduction or redistribution\./);
  assert.match(xmp, /Copyright Protected\./);
  assert.match(xmp, /No unauthorised commercial reuse\./);
  assert.match(xmp, /<tdm:reservation>1<\/tdm:reservation>/);
  assert.match(xmp, /model training without permission/i);
  assert.match(xmp, /TA-12345678-ABCDEF01/);
  // Must NOT fabricate dc:creator when author is empty
  assert.doesNotMatch(xmp, /<dc:creator>/);

  const info = buildInfoProperties({
    documentId: 'TA-12345678-ABCDEF01',
    title: 'ROVONO',
    subject: 'Section 29 Notice',
    createdAtIso: '2026-12-26T12:00:00.000Z',
    config: DEFAULT_PDF_SECURITY_CONFIG,
  });
  assert.equal(info.author, undefined);
  assert.match(info.keywords, /TDM-Reservation: 1/);
});

test('verifies SHA-256 integrity of original, secured, and modified PDF bytes', async () => {
  const originalBytes = new TextEncoder().encode('original-pdf-content');
  const securedBytes = new TextEncoder().encode('secured-pdf-content');
  const tamperedBytes = new TextEncoder().encode('tampered-pdf-content');

  const originalSha256 = await computeSha256Hex(originalBytes);
  const securedSha256 = await computeSha256Hex(securedBytes);

  const record = {
    documentId: 'TA-11223344-55667788',
    fileIdHex: '112233445566778899AABBCCDDEEFF00',
    fileName: 'ROVONO_123.pdf',
    noticeTitle: 'Legal Notice',
    createdAt: '2026-12-26T12:00:00.000Z',
    pageCount: 3,
    originalSizeBytes: originalBytes.byteLength,
    securedSizeBytes: securedBytes.byteLength,
    originalSha256,
    securedSha256,
    encryption: {
      enabled: true,
      algorithm: 'Standard Security Handler V1/R2 (RC4-40)',
      userPasswordProtected: false,
      ownerPasswordSource: 'generated' as const,
      permissions: { print: true, modify: false, copy: false, annotForms: false },
    },
    metadata: {
      copyright: 'All Rights Reserved.',
      rights: 'No unauthorised reproduction or redistribution.',
      documentProtection: 'Copyright Protected.',
      usageRestrictions: 'No unauthorised commercial reuse.',
      author: '',
      title: 'Legal Notice',
      subject: 'Trademark Notice',
      tdmReservation: '1' as const,
      aiRestrictions: ['Do not scrape'],
    },
    visualPreservation: {
      contentStreamsModified: false as const,
      visibleWatermarksAdded: false as const,
      pageDimensionsChanged: false as const,
      fontsOrImagesChanged: false as const,
      formFieldsAltered: false as const,
    },
    limitations: ['Screenshots cannot be blocked.'],
  };

  assert.equal(
    (await verifyPdfBytesIntegrity(securedBytes, 'ROVONO_123.pdf', [record])).status,
    'secured_match',
  );
  assert.equal(
    (await verifyPdfBytesIntegrity(originalBytes, 'ROVONO_123_orig.pdf', [record])).status,
    'original_match',
  );
  assert.equal(
    (await verifyPdfBytesIntegrity(tamperedBytes, 'modified.pdf', [record])).status,
    'no_match',
  );

  const jsonReport = JSON.parse(buildSecurityReportJson(record));
  assert.equal(jsonReport.integrity_sha256.original_pdf_sha256, originalSha256);
  assert.equal(jsonReport.integrity_sha256.security_enhanced_pdf_sha256, securedSha256);

  const txtReport = buildIntegrityReportText(record);
  assert.match(txtReport, new RegExp(originalSha256));
  assert.match(txtReport, new RegExp(securedSha256));
});
