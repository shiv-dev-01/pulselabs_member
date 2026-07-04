import React, { useEffect, useState } from "react";
import { X, FileText, Printer, User, Mail, Package, MapPin, AlertCircle, BookOpen, CheckCircle2 } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { getPrescriptionByOrder } from "../../../services/api/orders";
import { storage } from "../../../utils/storage";
import { replacePlaceholders } from "../../../utils/prescriptionUtils";
import type { Order } from "../../../types/orders";
import type { BillingAddressResponse } from "../../../types/orders";

const CUSTOMER_SUPPORT_EMAIL =
  import.meta.env.VITE_SUPPORT_EMAIL || "support@example.com";
const DEFAULT_CLINICIAN = "Your Physician";
const DEFAULT_PARTNER_NAME = "our";
const DEFAULT_PHARMACY = "our partnered pharmacy";

const URL_REGEX = /https?:\/\/[^\s]+/g;

interface PrescriptionViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  order: Order;
  billingAddress: BillingAddressResponse | null;
}

/** Extract key instruction snippets from content for dynamic summary */
function extractSummaryFromContent(content: string): {
  dosingShort: string | null;
  shippingNote: string | null;
  followUpNote: string | null;
} {
  let dosingShort: string | null = null;
  let shippingNote: string | null = null;
  let followUpNote: string | null = null;

  const injectMatch = content.match(/inject\s+(\d+)\s+units\s*\([^)]+\)\s*subcutaneously\s+(once\s+weekly|[\w\s]+)/i);
  if (injectMatch) {
    dosingShort = `Inject ${injectMatch[1]} units ${injectMatch[2].toLowerCase()}`;
  }

  if (/refrigerat|ship.*\d+\s*business\s*days|fedex\s*tracking/i.test(content)) {
    shippingNote = "Prescription ships within 5 business days; refrigerate when it arrives.";
  }
  if (/check\s*in\s*\d+\s*weeks|follow-up|follow\s*up\s*visit|2\s*weeks\s*before/i.test(content)) {
    followUpNote = "Check in 2 weeks before the end of treatment for your follow-up and refill.";
  }

  return { dosingShort, shippingNote, followUpNote };
}

/** Turn URLs in text into clickable links */
function linkify(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;
  const re = new RegExp(URL_REGEX.source, "g");
  let key = 0;
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`${keyPrefix}-t-${key++}`}>{text.slice(lastIndex, match.index)}</span>
      );
    }
    parts.push(
      <a
        key={`${keyPrefix}-a-${key++}`}
        href={match[0]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-gray-900 underline hover:text-gray-800 break-all"
      >
        {match[0]}
      </a>
    );
    lastIndex = re.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(<span key={`${keyPrefix}-t-${key++}`}>{text.slice(lastIndex)}</span>);
  }
  return parts.length ? parts : [text];
}

/** Split text by newlines and return array of segments and <br /> for rendering */
function withLineBreaks(text: string, keyPrefix: string): React.ReactNode[] {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  lines.forEach((line, idx) => {
    if (idx > 0) out.push(<br key={`${keyPrefix}-br-${idx}`} />);
    out.push(linkify(line, `${keyPrefix}-${idx}`));
  });
  return out;
}

/** Parse **bold** segments and return React nodes */
function parseBoldSegments(para: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let remaining = para;
  let key = 0;
  while (remaining.length > 0) {
    const boldStart = remaining.indexOf("**");
    if (boldStart === -1) {
      parts.push(
        <span key={`${keyPrefix}-${key++}`}>
          {withLineBreaks(remaining, `${keyPrefix}-${key}`)}
        </span>
      );
      break;
    }
    if (boldStart > 0) {
      parts.push(
        <span key={`${keyPrefix}-${key++}`}>
          {withLineBreaks(remaining.slice(0, boldStart), `${keyPrefix}-${key}`)}
        </span>
      );
    }
    const boldEnd = remaining.indexOf("**", boldStart + 2);
    if (boldEnd === -1) {
      parts.push(
        <span key={`${keyPrefix}-${key++}`}>
          {withLineBreaks(remaining.slice(boldStart), `${keyPrefix}-${key}`)}
        </span>
      );
      break;
    }
    parts.push(
      <strong key={`${keyPrefix}-${key++}`}>
        {withLineBreaks(
          remaining.slice(boldStart + 2, boldEnd),
          `${keyPrefix}-${key}`
        )}
      </strong>
    );
    remaining = remaining.slice(boldEnd + 2);
  }
  return parts;
}

/** Section heading pattern (all caps, ends with : or ?) */
function isSectionHeading(line: string): boolean {
  const t = line.trim();
  return t.length > 0 && t.length < 120 && /^[A-Z\s*\-:?]+$/.test(t) && (t.endsWith(":") || t.endsWith("?"));
}

/** Detect if block is a note/dosing/instructions/detailed-info callout for better visibility */
function getCalloutType(
  block: string
): "dosing" | "note" | "instructions" | "detailed_info" | null {
  const lower = block.toLowerCase().trim();
  const firstLine = block.split("\n")[0]?.trim().toLowerCase() ?? "";
  if (
    /titration as follows|dosed on a titration|your medicine is dosed|inject\s+\d+\s+units|dosed as follows/i.test(
      block
    ) ||
    firstLine.includes("titration as follows") ||
    firstLine.includes("dosed as follows")
  ) {
    return "dosing";
  }
  if (
    /\*\*?please note\*\*?|^\*{1,2}\s*please note|important:\s|we recommend that you keep/i.test(
      block
    )
  ) {
    return "note";
  }
  if (/as follows:\s*$/im.test(firstLine) || firstLine.endsWith("as follows:")) {
    return "instructions";
  }
  if (/below is more detailed information about/i.test(block)) {
    return "detailed_info";
  }
  return null;
}

const CALLOUT_CONFIG: Record<
  "dosing" | "note" | "instructions" | "detailed_info",
  { label: string; icon: React.ReactNode; className: string; iconClassName: string }
> = {
  dosing: {
    label: "Dosing instructions",
    icon: <AlertCircle className="w-4 h-4 shrink-0" />,
    className:
      "border-l-4 border-gray-900 bg-gray-50/60 text-gray-900 rounded-r-lg",
    iconClassName: "text-gray-900",
  },
  note: {
    label: "Note",
    icon: <AlertCircle className="w-4 h-4 shrink-0" />,
    className:
      "border-l-4 border-amber-500 bg-amber-50/70 text-gray-900 rounded-r-lg",
    iconClassName: "text-amber-600",
  },
  instructions: {
    label: "Instructions",
    icon: <FileText className="w-4 h-4 shrink-0" />,
    className:
      "border-l-4 border-gray-900 bg-gray-50/50 text-gray-900 rounded-r-lg",
    iconClassName: "text-gray-900",
  },
  detailed_info: {
    label: "Detailed information",
    icon: <BookOpen className="w-4 h-4 shrink-0" />,
    className:
      "border-l-4 border-slate-600 bg-slate-50 text-gray-900 rounded-r-lg",
    iconClassName: "text-slate-600",
  },
};

/** Render one block: callout (note/dosing), section heading, bullet list, or paragraph */
function renderBlock(block: string, blockKey: string): React.ReactNode {
  const lines = block.split("\n").filter((l) => l.trim().length > 0);
  if (lines.length === 0) return null;

  const calloutType = getCalloutType(block);
  if (calloutType) {
    const config = CALLOUT_CONFIG[calloutType];
    return (
      <div
        key={blockKey}
        className={`${config.className} pl-4 pr-4 py-3 my-4 print:break-inside-avoid`}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className={config.iconClassName}>{config.icon}</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
            {config.label}
          </span>
        </div>
        <div className="text-[15px] leading-relaxed space-y-2">
          {lines.map((line, i) => {
            const trimmed = line.trim();
            if (!trimmed) return null;
            const isBullet = /^[-*•]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed);
            const text = isBullet
              ? trimmed.replace(/^[-*•]\s+/, "").replace(/^\d+\.\s+/, "")
              : trimmed;
            return (
              <div
                key={`${blockKey}-line-${i}`}
                className={isBullet ? "pl-4 border-l-2 border-gray-200/60 ml-1" : ""}
              >
                <p className={i === 0 && !isBullet ? "font-medium text-gray-900" : ""}>
                  {parseBoldSegments(text, `${blockKey}-p-${i}`)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const first = lines[0].trim();
  if (lines.length === 1 && isSectionHeading(first)) {
    return (
      <h3 key={blockKey} className="text-sm font-semibold text-gray-900 mt-6 mb-2 uppercase tracking-wide border-b border-gray-200 pb-1 first:mt-0">
        {first}
      </h3>
    );
  }

  const bulletLines = lines.filter((l) => /^\s*-\s+/.test(l) || /^\s*\*\s+/.test(l));
  if (bulletLines.length >= 2 && bulletLines.length >= lines.length * 0.6) {
    return (
      <ul key={blockKey} className="list-disc pl-5 mb-3 space-y-1 text-gray-800">
        {lines.map((line, i) => {
          const trimmed = line.replace(/^\s*[-*]\s+/, "").trim();
          if (!trimmed) return null;
          return (
            <li key={`${blockKey}-${i}`} className="leading-relaxed">
              {parseBoldSegments(trimmed, `${blockKey}-li-${i}`)}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <p key={blockKey} className="mb-3 text-gray-800 leading-relaxed">
      {parseBoldSegments(block.trim(), blockKey)}
    </p>
  );
}

/** Render full prescription content with sections, lists, and paragraphs */
function formatPrescriptionContent(content: string): React.ReactNode {
  const blocks = content.split(/\n\n+/).filter(Boolean);
  return (
    <>
      {blocks.map((block, i) => renderBlock(block, `block-${i}`))}
    </>
  );
}

/** Dynamic summary card built from content + order/user data */
function PatientInstructionsSummary({
  content,
  displayName,
  displayEmail,
  order,
  billingAddress,
  supportEmail,
}: {
  content: string;
  displayName: string;
  displayEmail: string;
  order: Order;
  billingAddress: BillingAddressResponse | null;
  supportEmail: string;
}) {
  const summary = extractSummaryFromContent(content);
  const medication = order?.productName ?? "Your prescription";
  const state =
    billingAddress?.billing_state_name || billingAddress?.shipping_state || "";

  const items: { icon: React.ReactNode; text: string }[] = [
    {
      icon: <User className="w-4 h-4 shrink-0 text-gray-700" />,
      text: `Instructions for ${displayName}${displayEmail ? ` (${displayEmail})` : ""}`,
    },
    {
      icon: <Package className="w-4 h-4 shrink-0 text-gray-700" />,
      text: `Prescription: ${medication}`,
    },
  ];

  if (summary.dosingShort) {
    items.push({
      icon: <CheckCircle2 className="w-4 h-4 shrink-0 text-gray-700" />,
      text: summary.dosingShort,
    });
  }
  if (summary.shippingNote) {
    items.push({
      icon: <Package className="w-4 h-4 shrink-0 text-gray-700" />,
      text: summary.shippingNote,
    });
  }
  if (summary.followUpNote) {
    items.push({
      icon: <CheckCircle2 className="w-4 h-4 shrink-0 text-gray-700" />,
      text: summary.followUpNote,
    });
  }
  if (state) {
    items.push({
      icon: <MapPin className="w-4 h-4 shrink-0 text-gray-700" />,
      text: `Licensed for your state: ${state}`,
    });
  }
  items.push({
    icon: <Mail className="w-4 h-4 shrink-0 text-gray-700" />,
    text: `Questions? Contact ${supportEmail}`,
  });

  return (
    <div className="rounded-xl border-2 border-gray-200 bg-gray-50/40 p-4 sm:p-5 print:border print:bg-gray-50/30">
      <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <CheckCircle2 className="w-5 h-5 text-gray-900" />
        Summary — at a glance
      </h3>
      <ul className="space-y-2.5 text-sm text-gray-800">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3">
            {item.icon}
            <span className="leading-snug">{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PrescriptionViewModal({
  isOpen,
  onClose,
  orderId,
  order,
  billingAddress,
}: PrescriptionViewModalProps) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !orderId) return;
    setError(null);
    setContent(null);
    setLoading(true);
    getPrescriptionByOrder(orderId)
      .then((res) => {
        const raw = res?.content ?? "";
        const user = storage.getUserData();
        const patientName = user
          ? [user.firstName, user.lastName].filter(Boolean).join(" ") || "Patient"
          : "Patient";
        const patientState =
          billingAddress?.billing_state_name ||
          billingAddress?.shipping_state ||
          "";
        const prescriptions = order?.productName ?? "your treatment";
        const filled = replacePlaceholders(raw, {
          patient_name: patientName,
          customer_support_email: CUSTOMER_SUPPORT_EMAIL,
          clinician_name: DEFAULT_CLINICIAN,
          patient_state: patientState,
          partner_name: DEFAULT_PARTNER_NAME,
          pharmacy: DEFAULT_PHARMACY,
          prescriptions,
        });
        setContent(filled);
      })
      .catch((err) => {
        setError(err?.message ?? "Failed to load prescription.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [isOpen, orderId, order?.productName, billingAddress]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  const user = storage.getUserData();
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || "Patient"
    : "Patient";
  const displayEmail = user?.email ?? "";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto print:block">
      <div className="flex min-h-screen items-start justify-center p-4 sm:p-6 print:p-0">
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm print:hidden"
          onClick={onClose}
          aria-hidden
        />

        <div className="relative w-full max-w-3xl transform rounded-2xl bg-white shadow-2xl transition-all print:max-w-none print:shadow-none print:rounded-none">
          {/* Header - hide when printing */}
          <div className="flex items-center justify-between border-b border-gray-200 px-4 sm:px-6 py-4 print:border-b print:pb-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-50">
                <FileText className="h-5 w-5 text-gray-900" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Patient instructions
                </h2>
                <p className="text-sm text-gray-500">
                  Message from your doctor · {displayName}
                  {displayEmail && (
                    <span className="text-gray-400"> · {displayEmail}</span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handlePrint}
                className="!py-2 print:hidden"
              >
                <Printer className="w-4 h-4 mr-1.5" />
                Print
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 print:hidden"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Body - PDF-style document */}
          <div className="px-4 sm:px-8 py-6 sm:py-8 max-h-[calc(100vh-140px)] overflow-y-auto print:max-h-none print:overflow-visible">
            {loading && (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-900 border-t-transparent mb-3" />
                <p>Loading prescription…</p>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm">
                {error}
              </div>
            )}

            {!loading && !error && content && (
              <div className="space-y-6">
                {/* Dynamic summary – at a glance */}
                <PatientInstructionsSummary
                  content={content}
                  displayName={displayName}
                  displayEmail={displayEmail}
                  order={order}
                  billingAddress={billingAddress}
                  supportEmail={CUSTOMER_SUPPORT_EMAIL}
                />

                {/* Your details – patient & order */}
                <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-4 sm:p-5 print:border print:bg-white">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                    Your details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-gray-500 block">Patient</span>
                        <span className="font-medium text-gray-900">{displayName}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Mail className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-gray-500 block">Email</span>
                        <a
                          href={`mailto:${displayEmail}`}
                          className="font-medium text-gray-900 hover:underline break-all"
                        >
                          {displayEmail || "—"}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Package className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-gray-500 block">Prescription</span>
                        <span className="font-medium text-gray-900">
                          {order?.productName ?? "—"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-gray-500 block">State</span>
                        <span className="font-medium text-gray-900">
                          {billingAddress?.billing_state_name ||
                            billingAddress?.shipping_state ||
                            "—"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 sm:col-span-2">
                      <FileText className="w-4 h-4 text-gray-700 shrink-0 mt-0.5" />
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          <span className="text-gray-500">Order </span>
                          <span className="font-medium text-gray-900">#{order?.id ?? "—"}</span>
                        </span>
                        {order?.date && (
                          <span>
                            <span className="text-gray-500">Date </span>
                            <span className="font-medium text-gray-900">{order.date}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <span className="text-gray-500 text-sm">Support</span>
                    <a
                      href={`mailto:${CUSTOMER_SUPPORT_EMAIL}`}
                      className="ml-2 text-gray-900 text-sm hover:underline"
                    >
                      {CUSTOMER_SUPPORT_EMAIL}
                    </a>
                  </div>
                </div>

                {/* Full message from your doctor */}
                <section>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    Full message & instructions
                  </h3>
                <article
                  className="prescription-document mx-auto max-w-[65ch] bg-white text-gray-900 print:max-w-none"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  <div className="text-[15px] leading-relaxed">
                    {formatPrescriptionContent(content)}
                  </div>
                </article>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
