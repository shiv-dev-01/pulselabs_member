import React from "react";
import { AlertCircle, FileText, BookOpen } from "lucide-react";

const URL_REGEX = /https?:\/\/[^\s]+/g;

function linkify(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  const re = new RegExp(URL_REGEX.source, "g");
  let match;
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

function withLineBreaks(text: string, keyPrefix: string): React.ReactNode[] {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  lines.forEach((line, idx) => {
    if (idx > 0) out.push(<br key={`${keyPrefix}-br-${idx}`} />);
    out.push(linkify(line, `${keyPrefix}-${idx}`));
  });
  return out;
}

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

function isSectionHeading(line: string): boolean {
  const t = line.trim();
  return t.length > 0 && t.length < 120 && /^[A-Z\s*\-:?]+$/.test(t) && (t.endsWith(":") || t.endsWith("?"));
}

function getCalloutType(
  block: string
): "dosing" | "note" | "instructions" | "detailed_info" | null {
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

export function PrescriptionContentBody({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/).filter(Boolean);
  return (
    <div className="text-[15px] leading-relaxed">
      {blocks.map((block, i) => renderBlock(block, `block-${i}`))}
    </div>
  );
}
