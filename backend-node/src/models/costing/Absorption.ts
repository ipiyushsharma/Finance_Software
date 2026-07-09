import { DataTypes, Model } from 'sequelize'
import sequelize from '../../config/database'

class Absorption extends Model {}

Absorption.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    cin: {
      type: DataTypes.STRING(21),
      allowNull: false,
    },
    sr_no: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: '',
    },
    item_code: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    item_description: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    item_category_segment: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    item_uom: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    item_hsn_code: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    opening_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    opening_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    purchase_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    purchase_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    production_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    production_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    stock_transfer_in_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    stock_transfer_in_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    captive_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    captive_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    stock_transfer_out_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    stock_transfer_out_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    other_adjustment_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    other_adjustment_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    sales_domestic_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    sales_domestic_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    sales_export_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    sales_export_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    closing_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    closing_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    check_qty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    check_value: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_raw_material: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_labour_employee: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_utility: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_overheads: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_wip: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_scrap: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_primary_packing: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_admin_corp: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_sd: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    basis_interest: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_1_material_consumed: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_2_process_material: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_3_utilities: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_4_direct_employee_cost: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_5_direct_expenses: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_6_consumable_stores_spares: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_7_repair_maintenance: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_8_quality_control_expenses: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_9_research_development: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_10_technical_knowhow_royalty: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_11_depreciation_amortization: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_12_other_production_overheads: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_13_industry_specific_operating_expenses: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_14_total_1_to_13: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_15_increase_decrease_wip: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_16_credits_for_recoveries: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_17_primary_packing_cost: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_18_cost_of_production_operations: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_19_cost_of_finished_goods_purchased: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_20_total_cost_of_production_purchase: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_21_increase_decrease_finished_goods_stock: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_22_self_captive_consumption: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_23_other_adjustment: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_24_cost_production_operation_of_product_sold: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_25_administrative_overheads: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_26_secondary_packing_cost: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_27_selling_distribution_overheads: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_28_cost_of_sales_before_finance_charges: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_29_finance_cost: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_30_cost_of_sales: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_31_net_sales_realization: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    oh_32_margin: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    period_from: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    period_to: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    financial_reporting: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: '',
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'users_absorption',
    timestamps: false,
  }
)

export default Absorption
