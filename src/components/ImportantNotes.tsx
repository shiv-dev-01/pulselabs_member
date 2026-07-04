import { useEffect, useState } from "react";
import { AlertTriangle, Snowflake } from "lucide-react";
import { getNote } from "../services/api/note";

export function ImportantNotes() {
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getNote(1)
      .then((res) => {
        if (!cancelled && res?.data?.note?.trim()) {
          let decodedNote = decodeURIComponent(res.data.note.trim());
          setNote(decodedNote);
        }
      })
      .catch(() => {
        // Silently ignore API errors; don't show banner
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!note) return null;

  return (
    <div
      className="rounded-lg overflow-hidden flex"
      style={{
        backgroundColor: "#FCECEE",
        border: "none",
      }}
    >
      {/* Left accent bar */}
      <div
        className="shrink-0 w-1 min-h-full self-stretch"
        style={{ backgroundColor: "#E8A0A0" }}
      />
      <div className="flex items-start gap-2 py-3 px-4 flex-1 min-w-0">
        <AlertTriangle
          className="w-5 h-5 shrink-0 mt-0.5"
          style={{ color: "#C97070" }}
          strokeWidth={2}
        />

        <p
          className="text-sm leading-relaxed flex-1 min-w-0"
          style={{ color: "#8B3A3A" }}
        >
          {note}
        </p>
      </div>
    </div>
  );
}
