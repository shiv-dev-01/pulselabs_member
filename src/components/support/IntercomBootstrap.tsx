import { useEffect, useState } from "react";
import Intercom, { shutdown, show } from "@intercom/messenger-js-sdk";
import { MessageCircle } from "lucide-react";
import { storage } from "../../utils/storage";
import { fetchIntercomIdentity } from "../../services/api/intercomHash";

const INTERCOM_APP_ID =
  (import.meta.env.VITE_INTERCOM_APP_ID as string) || "r2p0ub4f";

/**
 * Loads Intercom with identity from generateHash (secure mode).
 * Replaces legacy third-party chat widgets; use the floating button to open.
 */
export function IntercomBootstrap() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      const userData = storage.getUserData();
      if (!userData?.userId || !userData?.email) return;

      try {
        const { hash_id, intercom_user_id } = await fetchIntercomIdentity(
          userData.userId,
          userData.email,
        );
        if (cancelled) return;

        Intercom({
          app_id: INTERCOM_APP_ID,
          region: "us",
          user_hash: hash_id,
          user_id: intercom_user_id,
          name: userData.firstName,
          email: userData.email,
          created_at: Math.floor(Date.now() / 1000),
          hide_default_launcher: true,
        });
        setReady(true);
      } catch (err) {
        console.error("[Intercom] bootstrap failed:", err);
      }
    };

    void boot();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      try {
        shutdown();
      } catch {
        /* noop */
      }
    };
  }, []);

  if (!ready) return null;

  return (
    <button
      type="button"
      onClick={() => show()}
      className="fixed z-[10000] right-3 md:right-4 bottom-[5.5rem] md:bottom-8 flex items-center gap-2 rounded-full bg-primary text-white px-4 py-2.5 shadow-lg hover:bg-primary-700 text-sm font-medium"
      aria-label="Open support chat"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      Support Chat
    </button>
  );
}
