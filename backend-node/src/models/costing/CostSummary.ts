import { DataTypes, Model } from 'sequelize'
import sequelize from '../../config/database'

class CostSummary extends Model {}

CostSummary.init(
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
    cost_group: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
    },
    primary_amount: {
      type: DataTypes.DECIMAL(30, 5),
      allowNull: false,
      defaultValue: 0,
    },
    secondary_amount: {
      type: DataTypes.DECIMAL(30, 5),
      allowNull: false,
      defaultValue: 0,
    },
    other_amount: {
      type: DataTypes.DECIMAL(30, 5),
      allowNull: false,
      defaultValue: 0,
    },
    total_amount: {
      type: DataTypes.DECIMAL(30, 5),
      allowNull: false,
      defaultValue: 0,
    },

    // Dashboard Context Fields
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
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'users_cost_summary',
    timestamps: false,
  }
)

export default CostSummary

