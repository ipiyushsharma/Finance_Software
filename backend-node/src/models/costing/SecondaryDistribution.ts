import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class SecondaryDistribution extends Model {}

SecondaryDistribution.init(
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
        parent_code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        parent_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        parent_head: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        allocation_base: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        parent_amount: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        cost_group: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        child_cc_code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        child_cc_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        child_cc_dept: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        child_cc_head: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        distribution_amount: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        running_total: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        row_total: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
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
        tableName: 'users_secondarydistribution',
        timestamps: false,
    }
);

export default SecondaryDistribution;
