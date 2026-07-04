export interface CasePrescription {
  id: string;
  case_prescription_id: string;
  order: number;
  title: string;
  name: string;
  is_important: boolean;
  refills: number;
  quantity: number;
  days_supply: number;
  directions: string;
  dispense_unit_id: number;
  is_additional_approval_needed: boolean;
  dispense_unit_name: string;
  pharmacy_id: number;
  pharmacy_name: string;
  thank_you_note: string | null;
  clinical_note: string | null;
  status: string;
  status_details: string;
  [key: string]: unknown;
}

/** Disease/case item from get_email_by_case_details (e.g. diagnosis list). */
export interface DiseaseItem {
  description?: string;
  name?: string;
  code?: string;
  [key: string]: unknown;
}

export interface GetEmailByCaseDetailsResponse {
  status: number;
  message?: string;
  email: string;
  case_id: string;
  prescriptions: CasePrescription[];
  diseases?: DiseaseItem[];
  latest_order_id?: string;
  patient_dob?: string;
}
