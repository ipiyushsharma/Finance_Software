// Path: src/utils/generalInfoHelpers.ts
// ============================================================

import type {
  GeneralInfoFormData,
  Director,
  Plant,
} from '../types/generalInfo';

const genId = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export const createEmptyDirector = (): Director => ({
  id: genId(),
  name: '',
  designation: '',
  din_no: '',
});

export const createEmptyPlant = (): Plant => ({
  id: genId(),
  name: '',
  plant_code: '',
  address: '',
  business_sector: 'Manufacturing',
  plant_head_name: '',
  cost_auditor: {
    name: '',
    frn_no: '',
    signing_partner: '',
    membership_no: '',
  },
  covered_under_cost_audit: 'No',
  covered_under_cost_records: 'No',
  gstin: '',
});

export const initialFormData: GeneralInfoFormData = {
  company: {
    cin: '',
    name: '',
    address: '',
    email: '',
    corporate_address: '',
    registered_address: '',
    pan: '',
  },
  reporting: {
    reporting_period_from: '',
    reporting_period_to: '',
    head_of_costing_dept: '',
    covered_under_cost_audit: 'No',
    covered_under_cost_records: 'No',
    date_of_board_meeting: '',
  },
  currency: {
    reporting_currency: 'INR',
    round_off_level: 'Actual',
  },
  financial_reporting: {
    type: '',
    subtype: '',
    from: '',
    to: '',
  },
  contact: {
    phone_no: '',
    telephone: '',
    website: '',
    contact_email: '',
    emergency_contact: '',
    remarks: '',
  },
  directors: [],
  plants: [],
};