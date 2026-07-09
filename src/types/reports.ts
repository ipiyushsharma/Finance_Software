// Path: src/types/reports.ts

// ── Common base for all report screens ───────────────────────
export interface ReportBase {
  company_name:       string
  cin:                string
  period_from:        string
  period_to:          string
  cost_auditor_name:  string
  membership_number:  string
  director_name:      string
  din_number:         string
}

// ── Annexure A2 ───────────────────────────────────────────────
export interface AnnexureA2Data {
  cin:                          string
  is_lead_auditor:              'YES' | 'NO' | ''
  auditor_category:             'LLP' | 'Firm' | 'Sole Proprietorship' | ''
  firm_registration_number:     string
  firm_registered_years:        string
  pan_number:                   string
  address:                      string
  email:                        string
  membership_number:            string
  partner_signing_report:       string
  director_authorised:          string
  audit_committee_invited:      string
  audit_committee_attended:     string
  date_of_signing:              string
  place_of_signing:             string
  srn_number:                   string
  remarks:                      string
  cost_auditor_name:            string
  director_name:                string
  din_number:                   string
}

// ── Part A1 ───────────────────────────────────────────────────
export interface PartA1Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  corporate_identity_number:  string
  company_address:            string
  corporate_office_address:   string
  email_address:              string
  reporting_financial_year_begin: string
  reporting_financial_year_end:   string
  previous_financial_year_begin:  string
  previous_financial_year_end:    string
  rounding_level:                 string
  indian_accounting_standards:    'Yes' | 'No' | ''
  number_of_cost_auditors:        string
  board_meeting_date:             string
  report_has_qualifications:      'Yes' | 'No' | ''
  consolidated_qualifications:    string
  consolidated_observations:      string
  related_party_transactions:     'Yes' | 'No' | ''
  firm_of_cost_auditor:           string
  cost_accountants:               string
  firm_reg_no:                    string
  partner_signing_report:         string
  company_secretary_name:         string
  company_secretary_membership:   string
  director_name:                  string
  director_din:                   string
}

// ── Part A2 ───────────────────────────────────────────────────
export interface PartA2Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  is_lead_auditor:            'Yes' | 'No' | ''
  auditor_category:           string
  firm_registration_number:   string
  cost_auditor_name:          string
  pan_number:                 string
  address:                    string
  email:                      string
  membership_number:          string
  member_signing_report:      string
  products_with_cta:          string
  srn_number:                 string
  audit_committee_invited:    string
  audit_committee_attended:   string
  date_of_signing:            string
  place_of_signing:           string
  disclosure_audit_conformity:        string
  disclosure_information_explanation: string
  disclosure_cost_records:            string
  disclosure_branches_not_visited:    string
  disclosure_companies_act:           string
  disclosure_internal_audit:          string
  disclosure_true_fair_view:          string
  disclosure_audited_certified:       string
  auditors_observations:              string
}

// ── Part A3 ───────────────────────────────────────────────────
export interface PartA3Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  cost_accounting_policy:                     string
  disclosure_cost_centres:                    string
  disclosure_material_cost:                   string
  disclosure_overheads:                       string
  disclosure_depreciation:                    string
  disclosure_by_products:                     string
  disclosure_inventory_valuation:             string
  disclosure_inter_unit_transactions:         string
  disclosure_abnormal_costs:                  string
  disclosure_other_policies:                  string
  disclosure_changes_policy:                  string
  disclosure_budgetary_control:               string
}

// ── Part A4 ───────────────────────────────────────────────────
export interface PartA4Row {
  id:               string
  sno:              number
  product_service:  string
  uom:              string
  cta_heading:      string
  covered_under_audit: 'Yes' | 'No' | ''
  cy_revenue:       string
  py_revenue:       string
}

export interface PartA4Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  rows:                       PartA4Row[]
  total_net_operational_revenue_cy:     string
  total_net_operational_revenue_py:     string
  other_operating_incomes_cy:           string
  other_operating_incomes_py:           string
  total_operating_incomes_cy:           string
  total_operating_incomes_py:           string
  other_incomes_cy:                     string
  other_incomes_py:                     string
  total_revenue_financial_accounts_cy:  string
  total_revenue_financial_accounts_py:  string
  exceptional_income_cy:                string
  exceptional_income_py:                string
  other_comprehensive_income_cy:        string
  other_comprehensive_income_py:        string
  total_revenue_including_exceptional_cy: string
  total_revenue_including_exceptional_py: string
  turnover_excise_gst_cy:               string
  turnover_excise_gst_py:               string
  explanation_difference:               string
}

// ── Annexure D1 ───────────────────────────────────────────────
export interface AnnexureD1Row {
  id:                   string
  sno:                  number
  ceta:                 string
  particulars:          string
  cy_sales:             string
  cy_cost_of_sales:     string
  cy_margin:            string
  py_sales:             string
  py_cost_of_sales:     string
  py_margin:            string
}

export interface AnnexureD1Data {
  cin:      string
  remarks:  string
  rows:     AnnexureD1Row[]
}

// ── Annexure D2 ───────────────────────────────────────────────
export interface AnnexureD2Row {
  key:          string
  particulars:  string
  cy_amount:    string
  py_amount:    string
  isHeader?:    boolean
  isSubRow?:    boolean
}

// ── Annexure D3 ───────────────────────────────────────────────
export interface AnnexureD3Row {
  key:          string
  sno:          string
  particulars:  string
  cy_amount:    string
  py_amount:    string
  isHeader?:    boolean
  isSubRow?:    boolean
}

// ── Annexure D5 ───────────────────────────────────────────────
export interface AnnexureD5Row {
  id:                     string
  sno:                    number
  related_party_name:     string
  nature_of_transaction:  string
  cin_related_party:      string
  pan_related_party:      string
  country:                string
  foreign_identification: string
  aggregate_quantity:     string
  avg_transfer_price:     string
  avg_amount:             string
  avg_normal_price:       string
  basis_normal_price:     string
}

// ── GST Output row ────────────────────────────────────────────
export interface GSTOutputRow {
  key:            string
  sno:            string
  particulars:    string
  taxable_value:  string
  excise_duty:    string
  cgst:           string
  sgst:           string
  igst:           string
  cess:           string
  isHeader?:      boolean
  isNACol?:       string[] // column keys that are N/A
}

// ── Part B1 ───────────────────────────────────────────────────
export interface PartB1Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  installed_capacity_uom:     string
  installed_capacity_cy:      string
  installed_capacity_py:      string
  capacity_enhanced_uom:      string
  capacity_enhanced_cy:       string
  capacity_enhanced_py:       string
  capacity_leased_uom:        string
  capacity_leased_cy:         string
  capacity_leased_py:         string
  capacity_loan_license_uom:  string
  capacity_loan_license_cy:   string
  capacity_loan_license_py:   string
  total_available_capacity_uom: string
  total_available_capacity_cy:  string
  total_available_capacity_py:  string
  self_manufactured_uom:        string
  self_manufactured_cy:         string
  self_manufactured_py:         string
  produced_leased_uom:          string
  produced_leased_cy:           string
  produced_leased_py:           string
  produced_job_work_uom:        string
  produced_job_work_cy:         string
  produced_job_work_py:         string
  total_production_uom:         string
  total_production_cy:          string
  total_production_py:          string
  production_excise_gst_uom:    string
  production_excise_gst_cy:     string
  production_excise_gst_py:     string
  capacity_utilization_uom:     string
  capacity_utilization_cy:      string
  capacity_utilization_py:      string
  domestic_purchase_uom:        string
  domestic_purchase_cy:         string
  domestic_purchase_py:         string
  imports_uom:                  string
  imports_cy:                   string
  imports_py:                   string
  total_finished_purchased_uom: string
  total_finished_purchased_cy:  string
  total_finished_purchased_py:  string
  change_in_stock_uom:          string
  change_in_stock_cy:           string
  change_in_stock_py:           string
  self_captive_consumption_uom: string
  self_captive_consumption_cy:  string
  self_captive_consumption_py:  string
  other_adjustments_uom:        string
  other_adjustments_cy:         string
  other_adjustments_py:         string
  total_adjustments_uom:        string
  total_adjustments_cy:         string
  total_adjustments_py:         string
  total_available_quantity_uom: string
  total_available_quantity_cy:  string
  total_available_quantity_py:  string
  domestic_sales_product_uom:   string
  domestic_sales_product_cy:    string
  domestic_sales_product_py:    string
  domestic_sales_traded_uom:    string
  domestic_sales_traded_cy:     string
  domestic_sales_traded_py:     string
  export_sales_product_uom:     string
  export_sales_product_cy:      string
  export_sales_product_py:      string
  export_sales_traded_uom:      string
  export_sales_traded_cy:       string
  export_sales_traded_py:       string
  total_quantity_sold_uom:      string
  total_quantity_sold_cy:       string
  total_quantity_sold_py:       string
}

// ── Part B2 ───────────────────────────────────────────────────

export interface PartB2Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  // CY quantitative
  production_cy:                        string
  finished_goods_purchased_cy:          string
  finished_stock_adjustment_cy:         string
  captive_consumption_cy:               string
  other_adjustments_qty_cy:             string
  quantity_sold_cy:                     string
  // PY quantitative
  production_py:                        string
  finished_goods_purchased_py:          string
  finished_stock_adjustment_py:         string
  captive_consumption_py:               string
  other_adjustments_qty_py:             string
  quantity_sold_py:                     string
  // legacy (kept for backward compat)
  production_self:            string
  production_finished_purchased: string
  production_finished_stock_adjustment: string
  production_captive_consumption: string
  production_other_adjustments: string
  quantity_sold_domestic_product: string
  quantity_sold_domestic_traded: string
  quantity_sold_export_product: string
  quantity_sold_export_traded: string
  cost_statement: {
    materials_consumed: string
    process_materials_chemicals: string
    utilities: string
    direct_employees_cost: string
    direct_expenses: string
    consumable_stores_spares: string
    repairs_maintenance: string
    quality_control_expenses: string
    r_and_d_expenses: string
    technical_know_how_fee_royalty: string
    depreciation_amortization: string
    other_production_overheads: string
    industry_specific_expenses: string
    total_1_to_13: string
    increase_decrease_wip: string
    credits_recoveries: string
    primary_packing_cost: string
    cost_of_production_operations: string
    cost_of_finished_goods_purchased: string
    total_cost_of_production_purchases: string
    increase_decrease_stock_finished_goods: string
    self_captive_consumption: string
    other_adjustments: string
    cost_of_production_operations_sold: string
    administrative_overheads: string
    secondary_packing_cost: string
    selling_distribution_overheads: string
    cost_of_sales_before_finance_charges: string
    finance_cost: string
    cost_of_sales: string
    net_sales_realization: string
    margin: string
  }
}

// ── Part B2A ──────────────────────────────────────────────────
export interface PartB2AData {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  materials_consumed: {
    raw_materials: string
    components: string
    consumables: string
    stores: string
    spares: string
    packaging_materials: string
    fuel: string
    power: string
    water: string
    other_materials: string
    total: string
  }
}

// ── Part B2B ──────────────────────────────────────────────────
export interface PartB2BData {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  utilities: {
    power: string
    water: string
    steam: string
    compressed_air: string
    other_utilities: string
    total: string
  }
}

// ── Part B2C ──────────────────────────────────────────────────
export interface PartB2CData {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  industry_specific_expenses: {
    mining: string
    manufacturing: string
    services: string
    other_industry_expenses: string
    total: string
  }
}

// ── Part D1 ───────────────────────────────────────────────────
export interface PartD1Row {
  id:                     string
  sno:                    number
  cost_centre:            string
  cost_element:           string
  cy_amount:              string
  py_amount:              string
}

export interface PartD1Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  rows:                       PartD1Row[]
  total_amount_cy:            string
  total_amount_py:            string
}

// ── Part D2 ───────────────────────────────────────────────────
export interface PartD2Row {
  id:                     string
  sno:                    number
  cost_centre:            string
  cost_element:           string
  cy_amount:              string
  py_amount:              string
}

export interface PartD2Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  rows:                       PartD2Row[]
  total_amount_cy:            string
  total_amount_py:            string
}

// ── Part D3 ───────────────────────────────────────────────────
export interface PartD3Row {
  id:                     string
  sno:                    number
  cost_centre:            string
  cost_element:           string
  cy_amount:              string
  py_amount:              string
}

export interface PartD3Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  rows:                       PartD3Row[]
  total_amount_cy:            string
  total_amount_py:            string
}

// ── Part D4 ───────────────────────────────────────────────────
export interface PartD4Row {
  id:                     string
  sno:                    number
  cost_centre:            string
  cost_element:           string
  cy_amount:              string
  py_amount:              string
}

export interface PartD4Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  rows:                       PartD4Row[]
  total_amount_cy:            string
  total_amount_py:            string
}

// ── Part D5 ───────────────────────────────────────────────────
export interface PartD5Row {
  id:                     string
  sno:                    number
  cost_centre:            string
  cost_element:           string
  cy_amount:              string
  py_amount:              string
}

export interface PartD5Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  rows:                       PartD5Row[]
  total_amount_cy:            string
  total_amount_py:            string
}

// ── Part D6 ───────────────────────────────────────────────────
export interface PartD6Row {
  id:                     string
  sno:                    number
  cost_centre:            string
  cost_element:           string
  cy_amount:              string
  py_amount:              string
}

export interface PartD6Data {
  cin:                        string
  company_name:               string
  unit_name:                  string
  unit_address:               string
  year_of_company:            string
  financial_year_from:        string
  financial_year_to:          string
  reporting_period_from:      string
  reporting_period_to:        string
  product_name:               string
  cta_heading:                string
  unit_of_measure:            string
  rows:                       PartD6Row[]
  total_amount_cy:            string
  total_amount_py:            string
}
