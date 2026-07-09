import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class CostB2 extends Model {}

CostB2.init(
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
        company_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        unit_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        unit_address: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        year_of_company: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        financial_year_from: {
            type: DataTypes.STRING(10),
            defaultValue: '',
        },
        financial_year_to: {
            type: DataTypes.STRING(10),
            defaultValue: '',
        },
        reporting_period_from: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        reporting_period_to: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        product_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cta_heading: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        unit_of_measure: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        // CY quantitative
        production_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        finished_goods_purchased_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        finished_stock_adjustment_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        captive_consumption_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        other_adjustments_qty_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        quantity_sold_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        // PY quantitative
        production_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        finished_goods_purchased_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        finished_stock_adjustment_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        captive_consumption_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        other_adjustments_qty_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        quantity_sold_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        // Cost statement CY (stored as JSON)
        cost_statement: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        // Cost statement PY (stored as JSON)
        cost_statement_py: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        // Cost statement CY legacy columns
        cs_materials_consumed_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_process_materials_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_utilities_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_direct_employees_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_direct_expenses_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_consumable_stores_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_repairs_maintenance_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_quality_control_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_r_and_d_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_tech_fee_royalty_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_depreciation_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_other_overheads_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_industry_specific_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_total_1_13_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_wip_change_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_credits_recoveries_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_primary_packing_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_production_ops_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_finished_goods_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_total_cost_production_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_stock_finished_goods_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_self_captive_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_other_adjustments_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_sold_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_admin_overheads_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_secondary_packing_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_selling_distribution_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_sales_before_finance_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_finance_cost_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_sales_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_net_sales_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_margin_cy: { type: DataTypes.STRING(50), defaultValue: '0' },
        // Cost statement PY legacy columns
        cs_materials_consumed_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_process_materials_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_utilities_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_direct_employees_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_direct_expenses_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_consumable_stores_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_repairs_maintenance_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_quality_control_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_r_and_d_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_tech_fee_royalty_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_depreciation_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_other_overheads_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_industry_specific_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_total_1_13_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_wip_change_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_credits_recoveries_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_primary_packing_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_production_ops_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_finished_goods_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_total_cost_production_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_stock_finished_goods_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_self_captive_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_other_adjustments_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_sold_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_admin_overheads_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_secondary_packing_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_selling_distribution_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_sales_before_finance_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_finance_cost_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_cost_sales_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_net_sales_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        cs_margin_py: { type: DataTypes.STRING(50), defaultValue: '0' },
        // Metadata fields
        location: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        reporting_type: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        reporting_from_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        reporting_to_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        financial_reporting_period: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        financial_year: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        item_code: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        item_description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
        updated_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        sequelize,
        tableName: 'users_cost_b2',
        timestamps: false,
    }
);

export default CostB2;
