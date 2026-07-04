import { jsPDF } from "jspdf";

/**
 * Builds a standalone HTML document containing only the Prescribed Medications view
 * for reliable PDF download (no app shell, nav, or buttons).
 */

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

export interface PrescriptionPrintItem {
  id: string;
  name?: string | null;
  title?: string | null;
  status?: string | null;
  directions?: string | null;
}

export interface PrescriptionPrintData {
  patientName: string;
  dobFormatted: string;
  orderId: string;
  generatedDate: string;
  supportEmail: string;
  prescriptions: PrescriptionPrintItem[];
  /** Optional diseases/diagnosis list – each item's description is shown */
  diseases?: { description?: string; name?: string }[];
}

export function getPrescriptionPrintDocument(data: PrescriptionPrintData): string {
  const {
    patientName,
    dobFormatted,
    orderId,
    generatedDate,
    supportEmail,
    prescriptions,
  } = data;

  const medicationListHtml = prescriptions
    .map(
      (p, idx) => `
      <section class="med-block">
        <div class="med-header">
          <h4>${idx + 1}. ${escapeHtml(p.name || p.title || `Prescription ${idx + 1}`)}</h4>
        </div>
        <div class="med-directions">
          <strong>Directions: </strong><span class="whitespace-pre">${escapeHtml(p.directions || "—")}</span>
        </div>
      </section>`
    )
    .join("");

  const usageOrderListHtml = prescriptions
    .map(
      (p, i) =>
        `<li>${escapeHtml(p.name || p.title || `Prescription ${i + 1}`)}</li>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Prescribed Medications</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px 20px;
      font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13px;
      line-height: 1.5;
      color: #1f2937;
      background: #fff;
      max-width: 210mm;
      margin-left: auto;
      margin-right: auto;
    }
    .doc-title {
      font-size: 15px;
      font-weight: 700;
      color: #111;
      margin: 0 0 8px 0;
    }
    .meta {
      margin-bottom: 8px;
      line-height: 1.4;
    }
    .meta p { margin: 2px 0; }
    hr {
      border: none;
      border-top: 1px solid #000;
      margin: 0 0 12px 0;
    }
    .box {
      border: 1px solid #d1d5db;
      border-radius: 5px;
      padding: 8px 10px;
      margin-bottom: 12px;
    }
    .box p { margin: 0; }
    .box-note .label { font-weight: 700; font-size: 15px; color: #111; }
    .box h3 {
      font-size: 15px;
      font-weight: 700;
      color: #111;
      margin: 0 0 6px 0;
    }
    .box ol {
      margin: 8px 0;
      padding-left: 20px;
    }
    .box li { margin: 2px 0; }
    .med-block {
      border: 1px solid #d1d5db;
      border-radius: 5px;
      padding: 8px 10px;
      margin-bottom: 12px;
      break-inside: avoid;
    }
    .med-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 6px;
    }
    .med-header h4 {
      font-size: 15px;
      font-weight: 700;
      color: #111;
      margin: 0;
      flex: 1 1 auto;
    }
    .med-status {
      font-size: 12px;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      flex-shrink: 0;
    }
    .med-directions { font-size: 13px; }
    .whitespace-pre { white-space: pre-wrap; }
    .footer {
      margin-top: 16px;
      font-size: 13px;
      color: #6b7280;
    }
    a { color: #D87220; text-decoration: underline; }
    @media print {
      body { padding: 10px 14px; }
      .box, .med-block { margin-bottom: 10px; }
    }
  </style>
</head>
<body>
  <h2 class="doc-title">Prescribed Medications</h2>
  <div class="meta">
    <p>Patient: ${escapeHtml(patientName)}</p>
    <p>DOB: ${escapeHtml(dobFormatted || "—")}</p>
    <p>Order ID: ${escapeHtml(orderId || "—")}</p>
    <p>Generated: ${escapeHtml(generatedDate)}</p>
  </div>
  <hr>

  <div class="box box-note">
    <p>
      <span class="label">Note:</span>
      This document is a summary of your prescribed medications as recorded in our
      system. It is provided for your reference only and does not replace medical
      advice. Please verify all medication details, dosages, and directions through
      your physician portal or by contacting your prescribing doctor directly. If
      you have any questions or notice any discrepancies, please reach out to your
      care team or contact us at
      <a href="mailto:${escapeHtml(supportEmail)}">${escapeHtml(supportEmail)}</a>.
    </p>
  </div>

  <div class="box">
    <h3>Recommended Usage Order:</h3>
    <p style="margin-bottom: 8px;">You typically start with the lowest dose first, then titrate up (increase dosage) with each subsequent vial.</p>
    <ol>${usageOrderListHtml}</ol>
    <p style="margin-top: 8px; margin-bottom: 0;">
      Please check your Member Portal for your doctor's message to confirm the
      correct order and dosing instructions. If you're unsure, you can message your
      doctor directly through the portal.
    </p>
  </div>

  <div class="meds-list">
    ${medicationListHtml}
  </div>

  <p class="footer">
    Generated on ${escapeHtml(generatedDate)}${orderId ? ` from order ${escapeHtml(orderId)}` : ""}
  </p>

  <script>
    window.onload = function() {
      window.print();
      window.onafterprint = function() { window.close(); };
    };
  </script>
</body>
</html>`;
}

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 12;
const LINE_HEIGHT = 5.2;
const BOX_PAD = 6;
const BOX_PAD_TOP = 6;
const BOX_PAD_X = 3;
const BOX_GAP = 3;
const FOOTER_TOP_PAD = 8;
const FONT_NORMAL = 11;
const FONT_SMALL = 10;
const FONT_TITLE = 14;
const FONT_SECTION = 12;
const BORDER_GRAY = { r: 209, g: 213, b: 219 }; // gray-300

/** Splits text into lines that fit within maxWidth; returns array of lines. */
function wrapText(doc: jsPDF, text: string, maxWidth: number): string[] {
  return doc.splitTextToSize(text, maxWidth);
}

/** Returns height in mm for wrapped text (number of lines * LINE_HEIGHT). */
function getWrappedHeight(doc: jsPDF, text: string, maxWidth: number, fontSize: number = FONT_NORMAL): number {
  doc.setFontSize(fontSize);
  const lines = wrapText(doc, text, maxWidth);
  return lines.length * LINE_HEIGHT;
}

/** Draw a bordered box (same as on-screen: gray border, no fill). */
function drawBox(doc: jsPDF, x: number, y: number, w: number, h: number): void {
  doc.setDrawColor(BORDER_GRAY.r, BORDER_GRAY.g, BORDER_GRAY.b);
  doc.setLineWidth(0.35);
  doc.rect(x, y, w, h);
}

/** Add a block of text with wrapping; returns final y. */
function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number = FONT_NORMAL
): number {
  doc.setFontSize(fontSize);
  const lines = wrapText(doc, text, maxWidth);
  for (const line of lines) {
    if (y > PAGE_H - MARGIN - 10) {
      doc.addPage();
      y = MARGIN;
    }
    doc.text(line, x, y);
    y += LINE_HEIGHT;
  }
  return y;
}

/** Ensure we have space for at least minLines; add page if needed. Returns new y. */
function ensureSpace(doc: jsPDF, y: number, minLines: number): number {
  if (y + minLines * LINE_HEIGHT > PAGE_H - MARGIN) {
    doc.addPage();
    return MARGIN;
  }
  return y;
}

/**
 * Generates a PDF with only the Prescribed Medications content and triggers download.
 * Layout and borders match the on-screen view.
 */
export function downloadPrescriptionPdf(data: PrescriptionPrintData): void {
  const {
    patientName,
    dobFormatted,
    orderId,
    generatedDate,
    supportEmail,
    prescriptions,
    diseases,
  } = data;

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const maxW = PAGE_W - 2 * MARGIN;
  const innerW = maxW - 2 * BOX_PAD_X;
  let y = MARGIN;

  doc.setFontSize(FONT_TITLE);
  doc.setFont("helvetica", "bold");
  doc.text("Prescribed Medications", MARGIN, y);
  y += LINE_HEIGHT + 1;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(FONT_NORMAL);
  doc.text(`Patient: ${patientName}`, MARGIN, y);
  y += LINE_HEIGHT;
  doc.text(`DOB: ${dobFormatted || "—"}`, MARGIN, y);
  y += LINE_HEIGHT;
  doc.text(`Order ID: ${orderId || "—"}`, MARGIN, y);
  y += LINE_HEIGHT;
  doc.text(`Generated: ${generatedDate}`, MARGIN, y);
  y += LINE_HEIGHT + 1;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.4);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += LINE_HEIGHT + 1;

  /* Diseases / Diagnosis – from API diseases array (use description) */
  if (diseases && diseases.length > 0) {
    let diseasesHeight = BOX_PAD_TOP + LINE_HEIGHT + 1;
    diseases.forEach((d) => {
      const text = d.description ?? d.name ?? "—";
      diseasesHeight += getWrappedHeight(doc, text, innerW, FONT_NORMAL);
      diseasesHeight += 1;
    });
    diseasesHeight += BOX_PAD;
    y = ensureSpace(doc, y, Math.ceil(diseasesHeight / LINE_HEIGHT) + 1);
    const diseasesY0 = y;
    drawBox(doc, MARGIN, y, maxW, diseasesHeight);
    y += BOX_PAD_TOP;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(FONT_SECTION);
    doc.text("Diseases / Diagnosis", MARGIN + BOX_PAD_X, y);
    y += LINE_HEIGHT + 1;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(FONT_NORMAL);
    diseases.forEach((d) => {
      const text = d.description ?? d.name ?? "—";
      y = addWrappedText(doc, text, MARGIN + BOX_PAD_X, y, innerW) + 1;
    });
    y = diseasesY0 + diseasesHeight + BOX_GAP;
  }

  const noteIntro = "Note: ";
  const noteBody =
    `This document is a summary of your prescribed medications as recorded in our system. ` +
    `It is provided for your reference only and does not replace medical advice. ` +
    `Please verify all medication details, dosages, and directions through your physician portal or by contacting your prescribing doctor directly. ` +
    `If you have any questions or notice any discrepancies, please reach out to your care team or contact us at ${supportEmail}.`;
  doc.setFontSize(FONT_NORMAL);
  const noteLabelW = doc.getTextWidth(noteIntro);
  const noteBodyLines = wrapText(doc, noteBody, innerW - noteLabelW).length;
  const noteHeight = BOX_PAD_TOP + noteBodyLines * LINE_HEIGHT + BOX_PAD;
  y = ensureSpace(doc, y, Math.ceil(noteHeight / LINE_HEIGHT) + 1);
  const noteY0 = y;
  drawBox(doc, MARGIN, y, maxW, noteHeight);
  y += BOX_PAD_TOP;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(FONT_SECTION);
  doc.text("Note:", MARGIN + BOX_PAD_X, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(FONT_NORMAL);
  y = addWrappedText(doc, noteBody, MARGIN + BOX_PAD_X + noteLabelW, y, innerW - noteLabelW);
  y = noteY0 + noteHeight + BOX_GAP;

  const usageIntro =
    "You typically start with the lowest dose first, then titrate up (increase dosage) with each subsequent vial.";
  const usageEnd =
    "Please check your Member Portal for your doctor's message to confirm the correct order and dosing instructions. " +
    "If you're unsure, you can message your doctor directly through the portal.";
  let usageHeight = BOX_PAD_TOP + LINE_HEIGHT + 1;
  usageHeight += getWrappedHeight(doc, usageIntro, innerW);
  usageHeight += LINE_HEIGHT * prescriptions.length + 1;
  usageHeight += getWrappedHeight(doc, usageEnd, innerW);
  usageHeight += BOX_PAD;
  y = ensureSpace(doc, y, Math.ceil(usageHeight / LINE_HEIGHT) + 1);
  const usageY0 = y;
  drawBox(doc, MARGIN, y, maxW, usageHeight);
  y += BOX_PAD_TOP;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(FONT_SECTION);
  doc.text("Recommended Usage Order:", MARGIN + BOX_PAD_X, y);
  y += LINE_HEIGHT + 1;
  doc.setFont("helvetica", "normal");
  y = addWrappedText(doc, usageIntro, MARGIN + BOX_PAD_X, y, innerW) + 1;
  prescriptions.forEach((p, i) => {
    doc.text(`${i + 1}. ${p.name || p.title || `Prescription ${i + 1}`}`, MARGIN + BOX_PAD_X + 3, y);
    y += LINE_HEIGHT;
  });
  y += 1;
  y = addWrappedText(doc, usageEnd, MARGIN + BOX_PAD_X, y, innerW);
  y = usageY0 + usageHeight + BOX_GAP;

  prescriptions.forEach((p, idx) => {
    const medTitle = `${idx + 1}. ${p.name || p.title || `Prescription ${idx + 1}`}`;
    const dirText = p.directions || "—";
    doc.setFont("helvetica", "bold");
    doc.setFontSize(FONT_NORMAL);
    const dirLabelW = doc.getTextWidth("Directions: ");
    doc.setFont("helvetica", "normal");
    let medHeight = BOX_PAD_TOP + LINE_HEIGHT + 1;
    medHeight += getWrappedHeight(doc, dirText, innerW - dirLabelW, FONT_NORMAL);
    medHeight += BOX_PAD;
    y = ensureSpace(doc, y, Math.ceil(medHeight / LINE_HEIGHT) + 1);
    const medY0 = y;
    drawBox(doc, MARGIN, y, maxW, medHeight);
    y += BOX_PAD_TOP;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(FONT_SECTION);
    doc.text(medTitle, MARGIN + BOX_PAD_X, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(FONT_NORMAL);
    y += LINE_HEIGHT + 1;
    doc.setFont("helvetica", "bold");
    doc.text("Directions: ", MARGIN + BOX_PAD_X, y);
    doc.setFont("helvetica", "normal");
    y = addWrappedText(doc, dirText, MARGIN + BOX_PAD_X + dirLabelW, y, innerW - dirLabelW);
    y = medY0 + medHeight + BOX_GAP;
  });

  y += FOOTER_TOP_PAD;
  y = ensureSpace(doc, y, 2);
  doc.setFontSize(FONT_SMALL);
  doc.setTextColor(107, 114, 128);
  doc.text(
    `Generated on ${generatedDate}${orderId ? ` from order ${orderId}` : ""}`,
    MARGIN,
    y
  );
  doc.setTextColor(0, 0, 0);

  const filename = `Prescribed-Medications-${orderId || "download"}.pdf`;
  doc.save(filename);
}
