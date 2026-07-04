import axios from "axios";
import { api } from "./config";
import type { GetEmailByCaseDetailsResponse } from "../../types/prescription";

export interface GetPrescriptionByEmailPayload {
  email: string;
}

/** Error message thrown when API returns Case ID not found (status 0) - show friendly "pending review" UI */
export const CASE_NOT_FOUND_ERROR = "CASE_NOT_FOUND";

/**
 * Fetch prescriptions (case details) by patient email.
 * POST get_email_by_case_details
 */
export async function getPrescriptionByEmail(
  email: string
): Promise<GetEmailByCaseDetailsResponse> {
  const response = await api.post<GetEmailByCaseDetailsResponse>(
    "/get_email_by_case_details",
    { email }
  );
  const data = response.data;
  if (data.status !== 1) {
    if (data.status === 0 && data.message?.toLowerCase().includes("case id not found")) {
      const err = new Error("Your prescription is under review.");
      (err as Error & { code: string }).code = CASE_NOT_FOUND_ERROR;
      throw err;
    }
    throw new Error(data.message ?? "Failed to load prescriptions");
  }
  return data;
}

/**
 * Fetch prescriptions by order_id and email (for Order Details page).
 * POST get_email_by_case_details with order_id and email.
 */
export async function getPrescriptionByOrderId(
  orderId: string,
  email: string
): Promise<GetEmailByCaseDetailsResponse> {
  const response = await api.post<GetEmailByCaseDetailsResponse>(
    "/get_email_by_case_details",
    { order_id: orderId, email }
  );
  const data = response.data;
  if (data.status !== 1) {
    if (data.status === 0 && data.message?.toLowerCase().includes("case id not found")) {
      const err = new Error("Prescription is under review.");
      (err as Error & { code: string }).code = CASE_NOT_FOUND_ERROR;
      throw err;
    }
    throw new Error(data.message ?? "Failed to load prescription for this order");
  }
  return data;
}
