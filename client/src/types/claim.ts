// Shared TypeScript types for claims

export type ClaimItem = {
  id?: number;
  expense_date: string;
  expense_type: string;
  description?: string;
  receipt_number?: string;
  amount: number;
  payment_method: "cash" | "card" | "bank";
};

export type Attachment = {
  id: number;
  filename_original: string;
  filename_stored: string;
  mimetype: string;
  size: number;
  uploaded_at: string;
};

export type Claim = {
  id: number;
  claim_number: string;
  claimant_name: string;
  date_from?: string;
  date_to?: string;
  nature_of_meeting?: string;
  travel_from?: string;
  travel_to?: string;
  travel_kms?: number;
  travel_rate?: number;
  meeting_cost?: number;
  night_out_days?: number;
  night_out_allowance?: number;
  quarterly_airtime_allowance?: number;
  airtime_period_from?: string;
  airtime_period_to?: string;
  subtotal: number;
  total: number;
  status: "draft" | "submitted" | "checked" | "approved" | "paid";
  created_at?: string;
  updated_at?: string;
  // certifications info for admin/print view
  received_name?: string;
  received_date?: string;
  checked_name?: string;
  checked_date?: string;
  approved_name?: string;
  approved_date?: string;
  paid_by?: string;
  paid_date?: string;
  // extras
  items?: ClaimItem[];
  attachments?: Attachment[];
};
