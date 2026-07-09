import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class CostGroupWithCostCenter extends Model {}

CostGroupWithCostCenter.init(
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
        cost_center_code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        cost_center_name: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        cost_center_head: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_center_dept: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_group: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        sub_cost_group: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        flag: {
            type: DataTypes.STRING(20),
            defaultValue: 'Red Flag',
        },
        location: {
            type: DataTypes.STRING(255),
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
            defaultValue: '',
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        sequelize,
        tableName: 'users_costgroup_costcenter',
        timestamps: false,
    }
);

export default CostGroupWithCostCenter;
