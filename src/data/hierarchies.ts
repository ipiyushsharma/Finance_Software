// Path: src/data/hierarchies.ts

import type { HeadingHierarchy, CostGroupHierarchy } from '../types/costGroup'

export const HEADING_HIERARCHY: HeadingHierarchy = {
  "Assets": {
    "Current Assets": {
      "Inventories": ["Raw Materials","Work-in-Progress","Finished Goods","Stores & Spares","Loose Tools","Packing Materials"],
      "Trade Receivables": ["Trade Receivables - More than 6 months","Trade Receivables - Less than 6 months"],
      "Cash & Cash Equivalents": ["Cash in Hand","Bank Balances - Current Account","Bank Balances - Cash Credit"],
      "Other Bank Balances": ["Bank Balances - Fixed Deposit","Unpaid Dividend Account","Margin Money Deposit"],
      "Loans & Advances": ["Staff Loans","Advance to Vendors","Prepaid Expenses"],
      "Other Current Assets": ["GST Input Credit","TDS Receivable","Accrued Income"]
    },
    "Non Current Assets": {
      "Property, Plant & Equipment": ["Building","Plant & Machinery","Land - Freehold","Furniture & Fixtures","Office Equipment","Vehicles","Electrical Installations"],
      "Investment Property": ["Investment Property","Property Held for Investment","Investment Building","Investment Land"],
      "Capital work in progress": ["CWIP-Building","CWIP-Plant & Machinery","CWIP-Others","Capital Work In Progress"],
      "Intangible Assets": ["Computer Software","Goodwill","Patent & Trademark"],
      "Financial Assets": ["Security Deposits","Long Term Loans","Non Current Investments"],
      "Deferred Tax Assets": ["Deferred Tax Assets"],
      "Other Non Current Assets": ["Long Term Periodic Expenses","Capital Advances","Other Long Term Receivables"]
    }
  },
  "Liabilities": {
    "Long-Term Liabilities": {
      "Secured Loans": ["Term Loan from Bank - Secured","Vehicle Loan - Secured"],
      "Unsecured Loans": ["Term Loan from Bank - Unsecured","Inter Corporate Loan - Unsecured"],
      "Lease Liabilities": ["Lease Liabilities - Property","Lease Liabilities - Equipment"],
      "Deferred Tax": ["Deferred Tax Liability"],
      "Provisions": ["Provision for Employee Benefits - Gratuity"]
    },
    "Current Liabilities": {
      "Borrowings": ["Cash Credit From Bank","Bank Overdraft","Short Term Loan from Directors"],
      "Trade Payables": ["Trade Payables - Micro & Small Enterprises","Trade Payables - Others"],
      "Statutory Dues": ["GST Payable","TDS Payable"],
      "Other Current Liabilities": ["Advance from Customers","Salary Payable","Accrued Expenses"],
      "Provisions": ["Provision for Bonus","Provision for Income Tax"]
    }
  },
  "Equity": {
    "Equity": {
      "Share Capital": ["Equity Share Capital","Preference Share Capital"]
    },
    "Other Equity": {
      "Securities Premium": ["Securities Premium Account"],
      "General Reserves": ["General Reserve"],
      "Retained Earnings": ["Surplus in Statement of Profit & Loss"],
      "Accumulated Other Comprehensive Income (AOCI)": ["Remeasurement Gain/Loss on Defined Benefit Plans","Actuarial Gain/Loss"]
    }
  },
  "Income": {
    "Revenue from Operations": {
      "Sale of Products": ["Domestic Sales - Finished Goods","Export Sales - Finished Goods","Scrap Sales"],
      "Other Operating Revenues": ["Job Work Income","Export Incentives","Processing Charges"]
    },
    "Other Income": {
      "Interest Income": ["Interest Income - Bank","Interest Income - Others"],
      "Non Operating Income": ["Rent Received","Profit on Sale of Fixed Assets","Miscellaneous Income"]
    }
  },
  "Expenses": {
    "Cost of Materials": {
      "Raw Materials": ["Raw Material Purchases - Domestic","Raw Material Purchases - Import","Packing Material"]
    },
    "Employee Benefits Expense": {
      "Salaries & Wages": ["Salaries & Wages","Overtime"],
      "Contribution": ["PF Contribution","ESI Contribution"],
      "Staff Welfare": ["Staff Welfare Expenses"],
      "Bonus": ["Bonus & Incentives"]
    },
    "Finance Cost": {
      "Borrowing Costs": ["Interest - Term Loan","Interest - Cash Credit","Interest - Others"],
      "Charges": ["Bank Charges","Loan Processing Charges"]
    },
    "Depreciation": {
      "Depreciation": ["Depreciation - Intangible Assets","Depreciation - Tangible Assets"]
    },
    "Other Expenses": {
      "Manufacturing": ["Power & Fuel","Water Charges","Job Work Charges","Repair & Maintenance - Plant"],
      "Admin": ["Office Expenses","Rent","Rates & Taxes","Printing & Stationery","Legal & Professional Charges"],
      "Selling": ["Advertisement & Sales Promotion","Freight Outward","Sales Commission"],
      "Misc": ["Bad Debts Written Off","Provision for Bad Debts","Loss on Sale of Fixed Assets"]
    }
  },
  "Tax": {
    "Income Tax": {
      "Current Tax": ["Current Tax Expense"],
      "Deferred Tax": ["Deferred Tax Expense"]
    }
  }
}

export const COST_GROUP_HIERARCHY: CostGroupHierarchy = {
  "Materials consumed": [],
  "Process materials or chemicals consumed": [],
  "Utilities consumed": ["Power & Fuel","Air Compressor","Boiler-Steam","ETP","WTP","STP","Gases"],
  "Direct employees": [],
  "Direct expenses": [],
  "Stores and spares consumed": [],
  "Repairs and maintenance": [],
  "Quality control": [],
  "Research and development": [],
  "Technical knowhow fee or royalty": [],
  "Depreciation or amortization": [],
  "Other production overheads": [],
  "Industry specific operating expenses": [],
  "Increase/decrease in work-in-progress": [],
  "Credits for recoveries": [],
  "Primary packing": [],
  "Finished goods purchased": [],
  "Cost of outsourced": [],
  "Contractual services": [],
  "Increase/decrease in finished goods": [],
  "Self or captive consumption": [],
  "Other adjustments": [],
  "Administrative overheads": [],
  "Secondary packing": [],
  "Selling and distribution overheads": [],
  "Finance charges": [],
  "Net Sales Realisation": [],
  "Non Cost Expense": [],
  "Non Cost Income": [],
  "Other": []
}