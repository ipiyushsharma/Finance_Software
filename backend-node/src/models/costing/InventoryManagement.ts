import { DataTypes, Model } from 'sequelize'
import sequelize from '../../config/database'

class InventoryManagement extends Model {}

InventoryManagement.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    cin: { type: DataTypes.STRING(21), allowNull: false },
    sr_no: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    item_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    item_description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    item_category_segment: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    item_uom: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    item_hsn_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    opening_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    opening_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    purchase_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    purchase_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    production_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    production_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    stock_transfer_in_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    stock_transfer_in_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    captive_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    captive_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    stock_transfer_out_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    stock_transfer_out_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    other_adjustment_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    other_adjustment_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    sales_domestic_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    sales_domestic_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    sales_export_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    sales_export_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    closing_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    closing_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    check_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    check_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    location: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    period_from: { type: DataTypes.DATEONLY, allowNull: true },
    period_to: { type: DataTypes.DATEONLY, allowNull: true },
    financial_reporting: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'inventory_managment',
    timestamps: false,
  }
)

export default InventoryManagement
