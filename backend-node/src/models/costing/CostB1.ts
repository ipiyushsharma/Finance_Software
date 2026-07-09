import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class CostB1 extends Model {}

CostB1.init(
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
        installed_capacity_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        installed_capacity_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        installed_capacity_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_enhanced_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        capacity_enhanced_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_enhanced_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_leased_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        capacity_leased_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_leased_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_loan_license_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        capacity_loan_license_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_loan_license_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_available_capacity_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        total_available_capacity_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_available_capacity_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        self_manufactured_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        self_manufactured_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        self_manufactured_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        produced_leased_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        produced_leased_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        produced_leased_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        produced_job_work_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        produced_job_work_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        produced_job_work_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_production_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        total_production_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_production_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        production_excise_gst_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        production_excise_gst_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        production_excise_gst_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_utilization_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        capacity_utilization_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        capacity_utilization_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        domestic_purchase_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        domestic_purchase_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        domestic_purchase_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        imports_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        imports_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        imports_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_finished_purchased_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        total_finished_purchased_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_finished_purchased_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        change_in_stock_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        change_in_stock_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        change_in_stock_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        self_captive_consumption_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        self_captive_consumption_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        self_captive_consumption_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        other_adjustments_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        other_adjustments_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        other_adjustments_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_adjustments_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        total_adjustments_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_adjustments_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_available_quantity_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        total_available_quantity_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_available_quantity_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        domestic_sales_product_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        domestic_sales_product_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        domestic_sales_product_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        domestic_sales_traded_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        domestic_sales_traded_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        domestic_sales_traded_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        export_sales_product_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        export_sales_product_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        export_sales_product_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        export_sales_traded_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        export_sales_traded_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        export_sales_traded_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_quantity_sold_uom: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        total_quantity_sold_cy: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
        total_quantity_sold_py: {
            type: DataTypes.STRING(50),
            defaultValue: '0',
        },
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
        tableName: 'users_cost_b1',
        timestamps: false,
    }
);

export default CostB1;
