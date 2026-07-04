import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FileText, Download, ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { getPrescriptionByEmail, getPrescriptionByOrderId, CASE_NOT_FOUND_ERROR } from "../../services/api/prescription";
import { storage } from "../../utils/storage";
import { downloadPrescriptionPdf } from "../../utils/prescriptionPrint";
import type { CasePrescription } from "../../types/prescription";

import { SUPPORT_EMAIL } from "../../constants/site";

/** Extract diagnosis from clinical_note (DIAGNOSIS: ...) or thank_you_note. */
function getDiagnosisDisplay(prescription: CasePrescription): string {
  const clinical = prescription.clinical_note || "";
  const thankYou = prescription.thank_you_note || "";

  const diagnosisMatch = clinical.match(/DIAGNOSIS\s*:\s*([^\n]+)/i);
  if (diagnosisMatch) {
    const value = diagnosisMatch[1].trim();
    if (value && value !== "[icd_10]") return value;
  }

  const icdLine = clinical.split(/\n/).find((line) => /DIAGNOSIS/i.test(line));
  if (icdLine) {
    const afterColon = icdLine.replace(/^.*DIAGNOSIS\s*:\s*/i, "").trim();
    if (afterColon && afterColon !== "[icd_10]") return afterColon;
  }

  const icdInThankYou = thankYou.match(/\b([EZ]\d{2}(?:\.\d{2})?[A-Z0-9]*)\s*[-–—]\s*([^\n.]+)/i);
  if (icdInThankYou) return `${icdInThankYou[1]} - ${icdInThankYou[2].trim()}`;

  const diagnosisPhrase = thankYou.match(/diagnosis\s+(?:and\s+treatment\s+)?(?:for\s+)?([^.\n]+)/i);
  if (diagnosisPhrase) {
    const phrase = diagnosisPhrase[1].trim();
    if (phrase.length > 2 && phrase.length < 200) return phrase;
  }

  const conditions = [
    /(?:morbid\s*)?(?:severe\s*)?obesity\s*(?:due\s+to\s+[^.\n]+)?/i,
    /weight\s+loss\s+(?:treatment|program)/i,
    /(?:excess\s+calories|BMI)/i,
  ];
  for (const re of conditions) {
    const m = thankYou.match(re);
    if (m) return m[0].trim();
  }

  return "";
}

export function Prescription() {
  const location = useLocation();
  const navigate = useNavigate();
  const orderIdFromState = (location.state as { orderId?: string } | null)?.orderId;
  const [data, setData] = useState<Awaited<ReturnType<typeof getPrescriptionByEmail>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingReview, setPendingReview] = useState(false);

  useEffect(() => {
    const user = storage.getUserData();
    const email = user?.email?.trim();
    if (!email) {
      setError("Please log in to view your prescriptions.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setPendingReview(false);
    const fetchPrescription = orderIdFromState
      ? getPrescriptionByOrderId(orderIdFromState, email)
      : getPrescriptionByEmail(email);
    fetchPrescription
      .then((res) => setData(res))
      .catch((err) => {
        const code = (err as Error & { code?: string })?.code;
        if (code === CASE_NOT_FOUND_ERROR) {
          setPendingReview(true);
          setError(null);
        } else {
          setError(err?.message ?? "Failed to load prescriptions.");
        }
      })
      .finally(() => setLoading(false));
  }, [orderIdFromState]);

  const user = storage.getUserData();
  const patientName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || "Patient"
    : "Patient";
  const generatedDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleDownload = () => {
    if (!data?.prescriptions?.length) return;
    const user = storage.getUserData();
    const patientName = user
      ? [user.firstName, user.lastName].filter(Boolean).join(" ") || "Patient"
      : "Patient";
    const orderId = data.latest_order_id ?? data.case_id ?? "";
    const dobRaw = data.patient_dob ?? "";
    const dobFormatted = dobRaw
      ? (() => {
        const parts = dobRaw.split("-");
        if (parts.length >= 3) {
          const [y, m, d] = parts;
          return `${m}/${d}/${y}`;
        }
        return dobRaw;
      })()
      : "";
    downloadPrescriptionPdf({
      patientName,
      dobFormatted,
      orderId,
      generatedDate,
      supportEmail: SUPPORT_EMAIL,
      prescriptions: data.prescriptions.map((p) => ({
        id: p.id,
        name: p.name,
        title: p.title,
        status: p.status,
        directions: p.directions,
      })),
      diseases: data.diseases?.map((d) => ({
        description: d.description,
        name: d.name,
      })),
    });
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="print:hidden inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium text-sm mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-900 border-t-transparent mb-4" />
          <p>Loading your prescriptions…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="print:hidden inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium text-sm mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-6 text-red-700 text-center">
          <p className="font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (pendingReview) {
    return (
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="print:hidden inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium text-sm mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-8 text-center text-amber-900 max-w-md mx-auto">
          <FileText className="w-12 h-12 mx-auto mb-4 text-amber-600" />
          <p className="font-medium">Your prescription is under review</p>
          <p className="text-sm mt-2 text-amber-800">
            Our doctor will check your case and get back to you shortly. Please wait—your prescription details will appear here once they are ready.
          </p>
        </div>
      </div>
    );
  }

  if (!data || !data.prescriptions?.length) {
    return (
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="print:hidden inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium text-sm mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-8 text-center text-gray-600">
          <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p className="font-medium">No prescriptions found</p>
          <p className="text-sm mt-1">Your prescription documents will appear here once available.</p>
        </div>
      </div>
    );
  }

  const prescriptions = data.prescriptions;
  const orderId = data.latest_order_id ?? data.case_id ?? "";
  const dobRaw = data.patient_dob ?? ""; // e.g. "1962-12-13"
  const dobFormatted = dobRaw
    ? (() => {
      const parts = dobRaw.split("-");
      if (parts.length >= 3) {
        const [y, m, d] = parts;
        return `${m}/${d}/${y}`; // MM/DD/YYYY
      }
      return dobRaw;
    })()
    : "";

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 print:hidden">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <Button variant="secondary" size="sm" onClick={handleDownload} className="!py-2">
          <Download className="w-4 h-4 mr-1.5" />
          Download PDF
        </Button>
      </div>

      {/* A4 page container: 210mm × 297mm (responsive: full width on small screens) */}
      <div
        id="prescription-pdf-content"
        className="prescription-print-only bg-white overflow-hidden print:shadow-none w-full max-w-[210mm] min-h-[297mm] mx-auto shadow-md border border-gray-200 print:border-0 print:shadow-none"
      >
        {/* Document: minimal padding; even tighter for print/PDF */}
        <div className="px-4 pt-4 pb-4 print:px-2 print:pt-2 print:pb-2 h-full text-[13px] text-gray-800 leading-relaxed">
          {/* Title + Patient info */}
          <h2 className="text-[15px] font-bold text-gray-900 mb-2 print:mb-1">Prescribed Medications</h2>
          <div className="space-y-0.5 mb-2 print:mb-1">
            <p>Patient: {patientName}</p>
            <p>DOB: {dobFormatted || "—"}</p>
            <p>Order ID: {orderId || "—"}</p>
            <p>Generated: {generatedDate}</p>
          </div>
          <hr className="border-black mb-3 print:mb-2" />

          {/* Diseases / Diagnosis – from API diseases array (use description) */}
          {data.diseases && data.diseases.length > 0 && (
            <div className="rounded-[5px] border border-gray-300 p-2 mb-3 print:p-1.5 print:mb-2">
              <h3 className="text-[15px] font-bold text-gray-900 mb-1.5 print:mb-1">
                Diseases / Diagnosis
              </h3>
              <ul className="space-y-2 print:space-y-1 list-none pl-0">
                {data.diseases.map((d, i) => (
                  <li key={i} className="text-[13px] text-gray-800 leading-relaxed">
                    {d.description ?? d.name ?? "—"}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Note - border only, no background */}
          <div className="rounded-[5px] border border-gray-300 p-2 mb-3 print:p-1.5 print:mb-2">
            <p>
              <span className="font-bold text-[15px] text-gray-900">Note:</span>{" "}
              This document is a summary of your prescribed medications as recorded in our
              system. It is provided for your reference only and does not replace medical
              advice. Please verify all medication details, dosages, and directions through
              your physician portal or by contacting your prescribing doctor directly. If
              you have any questions or notice any discrepancies, please reach out to your
              care team or contact us at{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-gray-900 underline hover:text-black"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
          </div>

          {/* Recommended Usage Order - border only, no background */}
          <div className="rounded-[5px] border border-gray-300 p-2 mb-3 print:p-1.5 print:mb-2">
            <h3 className="text-[15px] font-bold text-gray-900 mb-1.5 print:mb-1">
              Recommended Usage Order:
            </h3>
            <p className="mb-2 print:mb-1">
              You typically start with the lowest dose first, then titrate up (increase
              dosage) with each subsequent vial.
            </p>
            <ol className="list-decimal list-inside space-y-0.5 mb-2 print:mb-1">
              {prescriptions.map((p, i) => (
                <li key={p.id}>
                  {p.name || p.title || `Prescription ${i + 1}`}
                </li>
              ))}
            </ol>
            <p>
              Please check your Member Portal for your doctor's message to confirm the
              correct order and dosing instructions. If you're unsure, you can message your
              doctor directly through the portal.
            </p>
          </div>

          {/* Medication blocks */}
          <div className="space-y-3 print:space-y-2">
            {prescriptions.map((prescription, idx) => (
              <section
                key={prescription.id}
                className="rounded-[5px] border border-gray-300 p-2 print:p-1.5 print:break-inside-avoid"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5 print:mb-1">
                  <h4 className="text-[15px] font-bold text-gray-900">
                    {idx + 1}. {prescription.name || prescription.title}
                  </h4>
                </div>
                <div>
                  <span className="font-bold text-gray-900">Directions: </span>
                  <span className="whitespace-pre-wrap">
                    {prescription.directions || "—"}
                  </span>
                </div>
              </section>
            ))}
          </div>

          {/* Footer */}
          <p className="mt-4 print:mt-2 text-gray-500">
            Generated on {generatedDate}
            {orderId ? ` from order ${orderId}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
