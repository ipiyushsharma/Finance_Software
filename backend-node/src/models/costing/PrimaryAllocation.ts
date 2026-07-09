import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class PrimaryAllocation extends Model {}

PrimaryAllocation.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        gl_code: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        account_group: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        account_description: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0.00,
        },
        allocation_base: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_group: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_center_code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        cost_center_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_center_dept: {
            type: DataTypes.STRING(255),
            defaultValue: '',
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
        tableName: 'users_primaryallocation',
        timestamps: false,
    }
);

export default PrimaryAllocation;