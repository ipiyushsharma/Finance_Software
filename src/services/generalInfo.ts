// Path: src/services/generalInfo.ts
// ============================================================

import type { GeneralInfoFormData } from '../types/generalInfo';

export const fetchCompanyInfo = async (cin: string): Promise<GeneralInfoFormData | null> => {
  // TODO: Uncomment when wiring
  // const res = await fetch(`/users/company-info/${cin}/`);
  // if (!res.ok) throw new Error('Company not found');
  // return res.json();
  console.log('fetchCompanyInfo called for CIN:', cin);
  return null;
};

export const saveCompanyInfo = async (data: GeneralInfoFormData): Promise<void> => {
  // TODO: Uncomment when wiring
  // const res = await fetch('/users/save-company-info/', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(data),
  // });
  // if (!res.ok) throw new Error('Save failed');
  console.log('saveCompanyInfo called with:', data);
};