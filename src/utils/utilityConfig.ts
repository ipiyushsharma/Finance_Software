// Path: src/utils/utilityConfig.ts

import type { TopInfoRow, UtilityRow, TransferSection } from '../types/utility'
import { v4 as uuid } from 'uuid'

const COMMON_ROWS: UtilityRow[] = [
  { s_no: 1, particular: 'Direct material usages for power (HSD, Fuel Etc.)', qty: '', per_unit: '', value: '' },
  { s_no: 2, particular: 'Direct employee cost',                               qty: '', per_unit: '', value: '' },
  { s_no: 3, particular: 'Consumables & spares',                               qty: '', per_unit: '', value: '' },
  { s_no: 4, particular: 'Depreciation',                                       qty: '', per_unit: '', value: '' },
  { s_no: 5, particular: 'Repair & maintenance',                               qty: '', per_unit: '', value: '' },
  { s_no: 6, particular: 'Depreciation on gas pipelines',                      qty: '', per_unit: '', value: '' },
  { s_no: 7, particular: 'Indirect employee cost',                             qty: '', per_unit: '', value: '' },
  { s_no: 8, particular: 'Other indirect overheads related to power',          qty: '', per_unit: '', value: '' },
]

// row10Label parameter hataya — unused tha
const DEFAULT_TRANSFERS = (): TransferSection[] => [
  {
    section_no: 12,
    title:      'Power cost transferred to Production Line',
    rows:       [],
  },
  {
    section_no: 13,
    title:      'Power cost transferred Other Utilities',
    rows:       [
      { id: uuid(), label: 'Boiler',         qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'Air compressor', qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'Cooling tower',  qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'WTP',            qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'ETP',            qty: '', per_unit: '', value: '' },
      { id: uuid(), label: 'STP',            qty: '', per_unit: '', value: '' },
    ],
  },
  {
    section_no: 14,
    title:      'Power cost transferred Other cost center',
    rows:       [],
  },
]

export interface UtilityConfig {
  topInfo:          TopInfoRow[]
  defaultRows:      UtilityRow[]
  row10Label:       string
  defaultTransfers: TransferSection[]
}

const configs: Record<string, UtilityConfig> = {
  'Power & Fuel': {
    topInfo: [
      { label: 'Installed capacity',                 unit: 'KVA',  value: '' },
      { label: 'No. of DG and GG sets',              unit: 'Nos.', value: '' },
      { label: 'No. of units generated (Generator)', unit: 'KWH',  value: '' },
      { label: 'No. of units generated (Solar)',     unit: 'KWH',  value: '' },
      { label: 'No. of units Purchased (JVVNL)',     unit: 'KWH',  value: '' },
    ],
    defaultRows:      COMMON_ROWS,
    row10Label:       'Cost of electricity purchased (JVVNL)',
    defaultTransfers: DEFAULT_TRANSFERS(),
  },
  'Boiler Steam': {
    topInfo: [
      { label: 'Installed capacity',     unit: 'Kgs.', value: '' },
      { label: 'No. of Boiler',          unit: 'Nos.', value: '' },
      { label: 'No. of Steam generated', unit: 'Kgs.', value: '' },
      { label: 'No. of units Purchased', unit: 'Kgs.', value: '' },
    ],
    defaultRows:      COMMON_ROWS,
    row10Label:       'Cost of steam purchased',
    defaultTransfers: DEFAULT_TRANSFERS(),
  },
  'Compressed Air': {
    topInfo: [
      { label: 'Installed capacity',     unit: 'CFM',  value: '' },
      { label: 'No. of Air Compressors', unit: 'Nos.', value: '' },
      { label: 'No. of units generated', unit: 'CFM',  value: '' },
      { label: 'No. of units Purchased', unit: 'CFM',  value: '' },
    ],
    defaultRows:      COMMON_ROWS,
    row10Label:       'Cost of compressed air purchased',
    defaultTransfers: DEFAULT_TRANSFERS(),
  },
  'Gases Consumed/Utilised': {
    topInfo: [
      { label: 'Installed capacity',     unit: 'Nm³',  value: '' },
      { label: 'No. of Gas units used',  unit: 'Nm³',  value: '' },
      { label: 'No. of units Purchased', unit: 'Nm³',  value: '' },
    ],
    defaultRows:      COMMON_ROWS,
    row10Label:       'Cost of gases purchased',
    defaultTransfers: DEFAULT_TRANSFERS(),
  },
  'WTP': {
    topInfo: [
      { label: 'Installed capacity',     unit: 'KLD',  value: '' },
      { label: 'No. of WTP units',       unit: 'Nos.', value: '' },
      { label: 'No. of units treated',   unit: 'KLD',  value: '' },
      { label: 'No. of units Purchased', unit: 'KLD',  value: '' },
    ],
    defaultRows:      COMMON_ROWS,
    row10Label:       'Cost of water purchased',
    defaultTransfers: DEFAULT_TRANSFERS(),
  },
  'ETP/STP': {
    topInfo: [
      { label: 'Installed capacity',     unit: 'KLD',  value: '' },
      { label: 'No. of ETP/STP units',   unit: 'Nos.', value: '' },
      { label: 'No. of units treated',   unit: 'KLD',  value: '' },
      { label: 'No. of units Purchased', unit: 'KLD',  value: '' },
    ],
    defaultRows:      COMMON_ROWS,
    row10Label:       'Cost of treatment purchased',
    defaultTransfers: DEFAULT_TRANSFERS(),
  },
}

export const getTopInfoConfig = (utilityType: string): UtilityConfig => {
  return configs[utilityType] ?? configs['Power & Fuel']
}