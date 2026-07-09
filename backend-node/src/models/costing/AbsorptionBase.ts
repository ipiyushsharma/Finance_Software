import { DataTypes, Model } from 'sequelize'
import sequelize from '../../config/database'

class AbsorptionBase extends Model {}

AbsorptionBase.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    cin: { type: DataTypes.STRING(21), allowNull: false },
    sr_no: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    item_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    item_description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    item_category_segment: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    item_uom: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    item_hsn_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    basis_raw_material: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_labour_employee: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_utility: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_overheads: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_wip: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_scrap: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_primary_packing: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_admin_corp: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_sd: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    basis_interest: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    location: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
    period_from: { type: DataTypes.DATEONLY, allowNull: true },
    period_to: { type: DataTypes.DATEONLY, allowNull: true },
    financial_reporting: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'absorption_base',
    timestamps: false,
  }
)

export default AbsorptionBase
