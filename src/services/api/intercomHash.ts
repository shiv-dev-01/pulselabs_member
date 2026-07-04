import { api } from "./config";

export interface IntercomHashPayload {
  hash_id?: string;
  intercom_user_id?: string;
}

function unwrapResponse<T extends object>(raw: unknown): T | null {
  if (raw == null) return null;
  if (typeof raw === "string") {
    try {
      return unwrapResponse(JSON.parse(raw) as unknown);
    } catch {
      return null;
    }
  }
  if (Array.isArray(raw) && raw.length > 0) {
    return raw[0] as T;
  }
  if (typeof raw === "object") return raw as T;
  return null;
}

/**
 * POST /generateHash — FormData `id`, `email` (panel Obu Health API).
 */
export async function fetchIntercomIdentity(
  userId: number,
  email: string,
): Promise<{ hash_id: string; intercom_user_id: string }> {
  const formData = new FormData();
  formData.append("id", String(userId));
  formData.append("email", email);

  const response = await api.post<unknown>("/generateHash", formData);

  const data = unwrapResponse<IntercomHashPayload>(response.data);
  if (!data) {
    throw new Error("Empty response from generateHash");
  }

  const hash_id = data.hash_id;
  const intercom_user_id =
    data.intercom_user_id != null ? String(data.intercom_user_id) : "";

  if (!hash_id || !intercom_user_id) {
    throw new Error("Missing hash_id or intercom_user_id from generateHash");
  }

  return { hash_id, intercom_user_id };
}
