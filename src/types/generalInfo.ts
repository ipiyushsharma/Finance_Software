// Path: src/types/generalInfo.ts
// ============================================================

export interface Director {
  id: string;
  name: string;
  designation: string;
  din_no: string;
}

export interface CostAuditor {
  name: string;
  frn_no: string;
  signing_partner: string;
  membership_no: string;
}

export interface Plant {
  id: string;
  name: string;
  plant_code: string;
  address: string;
  business_sector: 'Manufacturing' | 'Service' | 'Trading';
  plant_head_name: string;
  cost_auditor: CostAuditor;
  covered_under_cost_audit: 'Yes' | 'No';
  covered_under_cost_records: 'Yes' | 'No';
  gstin: string;
}

export interface CompanyDetails {
  cin: string;
  name: string;
  address: string;
  email: string;
  corporate_address: string;
  registered_address: string;
  pan: string;
}

export interface ReportingInfo {
  reporting_period_from: string;
  reporting_period_to: string;
  head_of_costing_dept: string;
  covered_under_cost_audit: string;
  covered_under_cost_records: string;
  date_of_board_meeting: string;
}

export interface CurrencyInfo {
  reporting_currency: string;
  round_off_level: 'Actual' | 'Thousands' | 'Lakhs' | 'Millions';
}

export type FinancialReportingType = 'Standalone' | 'Consolidated' | 'Cumulative' | '';
export type StandaloneSubtype = 'Plant' | 'Consolidated Company' | '';

export interface FinancialReporting {
  type: FinancialReportingType;
  subtype?: StandaloneSubtype;
  from: string;
  to: string;
}

export interface ContactInfo {
  phone_no: string;
  telephone: string;
  website: string;
  contact_email: string;
  emergency_contact: string;
  remarks: string;
}

export interface GeneralInfoFormData {
  company: CompanyDetails;
  reporting: ReportingInfo;
  currency: CurrencyInfo;
  financial_reporting: FinancialReporting;
  contact: ContactInfo;
  directors: Director[];
  plants: Plant[];
}