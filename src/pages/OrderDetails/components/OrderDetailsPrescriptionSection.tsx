import React, { useEffect, useState } from "react";
import { FileText, Download } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { getPrescriptionByOrderId, CASE_NOT_FOUND_ERROR } from "../../../services/api/prescription";
import { storage } from "../../../utils/storage";
import { downloadPrescriptionPdf } from "../../../utils/prescriptionPrint";
import type { Order } from "../../../types/orders";
import { SUPPORT_EMAIL } from "../../../constants/site";

interface OrderDetailsPrescriptionSectionProps {
  orderId: string;
  email: string;
  order: Order;
}

export function OrderDetailsPrescriptionSection({
  orderId,
  email,
  order,
}: OrderDetailsPrescriptionSectionProps) {
  const [data, setData] = useState<Awaited<ReturnType<typeof getPrescriptionByOrderId>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingReview, setPendingReview] = useState(false);

  useEffect(() => {
    if (!orderId || !email?.trim()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setPendingReview(false);
    getPrescriptionByOrderId(orderId, email.trim())
      .then((res) => setData(res))
      .catch((err) => {
        const code = (err as Error & { code?: string })?.code;
        if (code === CASE_NOT_FOUND_ERROR) {
          setPendingReview(true);
          setError(null);
        } else {
          setError(err?.message ?? "Failed to load prescription for this order.");
        }
      })
      .finally(() => setLoading(false));
  }, [orderId, email]);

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
    const resOrderId = data.latest_order_id ?? data.case_id ?? orderId;
    downloadPrescriptionPdf({
      patientName,
      dobFormatted,
      orderId: resOrderId,
      generatedDate,
      supportEmail: SUPPORT_EMAIL,
      prescriptions: data.prescriptions.map((p) => ({
        id: p.id,
        name: p.name,
        title: p.title,
        status: p.status,
        directions: p.directions,
      })),
    });
  };

  if (loading) {
    return (
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-bold text-gray-900">Prescription</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-10 text-gray-500">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-900 border-t-transparent mb-3" />
          <p className="text-sm">Loading prescription for this order…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-bold text-gray-900">Prescription</h3>
        </div>
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm">
          {error}
        </div>
      </div>
    );
  }

  if (pendingReview) {
    return (
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-bold text-gray-900">Prescription</h3>
        </div>
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-4 text-center text-amber-900">
          <p className="font-medium">Prescription is under review</p>
          <p className="text-sm mt-1 text-amber-800">
            Your prescription details will appear here once they are ready.
          </p>
        </div>
      </div>
    );
  }

  if (!data || !data.prescriptions?.length) {
    return (
      <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-bold text-gray-900">Prescription</h3>
        </div>
        <div className="rounded-lg bg-gray-50 border border-gray-200 px-4 py-4 text-center text-gray-600 text-sm">
          No prescription found for this order yet.
        </div>
      </div>
    );
  }

  const prescriptions = data.prescriptions;
  const resOrderId = data.latest_order_id ?? data.case_id ?? orderId;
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

  return (
    <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-bold text-gray-900">Prescription</h3>
        </div>
        <Button variant="secondary" size="sm" onClick={handleDownload} className="!py-2">
          <Download className="w-4 h-4 mr-1.5" />
          Download PDF
        </Button>
      </div>

      <div className="text-[13px] text-gray-800 leading-relaxed space-y-3">
        <h4 className="text-[15px] font-bold text-gray-900">Prescribed Medications</h4>
        <div className="space-y-0.5">
          <p>Patient: {patientName}</p>
          <p>DOB: {dobFormatted || "—"}</p>
          <p>Order ID: {resOrderId || "—"}</p>
          <p>Generated: {generatedDate}</p>
        </div>
        <hr className="border-gray-300" />

        <div className="rounded-[5px] border border-gray-300 p-2">
          <p>
            <span className="font-bold text-[15px] text-gray-900">Note:</span>{" "}
            This document is a summary of your prescribed medications. Verify details through
            your physician portal or contact your prescribing doctor. Contact us at{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-gray-900 underline">
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </div>

        <div className="rounded-[5px] border border-gray-300 p-2">
          <h4 className="text-[15px] font-bold text-gray-900 mb-1">Recommended Usage Order:</h4>
          <p className="mb-2">Start with the lowest dose first, then titrate up with each vial.</p>
          <ol className="list-decimal list-inside space-y-0.5 mb-2">
            {prescriptions.map((p, i) => (
              <li key={p.id}>{p.name || p.title || `Prescription ${i + 1}`}</li>
            ))}
          </ol>
          <p className="text-sm">Confirm order and dosing in your Member Portal or with your doctor.</p>
        </div>

        <div className="space-y-2">
          {prescriptions.map((prescription, idx) => (
            <section
              key={prescription.id}
              className="rounded-[5px] border border-gray-300 p-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                <h4 className="text-[15px] font-bold text-gray-900">
                  {idx + 1}. {prescription.name || prescription.title}
                </h4>
              </div>
              <div>
                <span className="font-bold text-gray-900">Directions: </span>
                <span className="whitespace-pre-wrap">{prescription.directions || "—"}</span>
              </div>
            </section>
          ))}
        </div>

        <p className="text-gray-500 text-sm">
          Generated on {generatedDate}
          {resOrderId ? ` from order ${resOrderId}` : ""}
        </p>
      </div>
    </div>
  );
}
