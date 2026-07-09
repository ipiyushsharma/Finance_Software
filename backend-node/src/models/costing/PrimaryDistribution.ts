import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class PrimaryDistribution extends Model {}

PrimaryDistribution.init(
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
        gl_code: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        account_description: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        account_group: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        amount: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        cost_group: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_group_gl: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cc_code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        cc_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cc_dept: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cc_head: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cc_amount: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        cc_column_total: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        cc_column_parent_total: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        row_total: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        adjustment: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        checked: {
            type: DataTypes.STRING(20),
            defaultValue: '',
        },
        // Dashboard Context Fields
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
        tableName: 'users_primarydistribution',
        timestamps: false,
    }
);

export default PrimaryDistribution;