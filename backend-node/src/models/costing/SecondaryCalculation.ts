import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class SecondaryCalculation extends Model {}

SecondaryCalculation.init(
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
        // Parent cost center info
        parent_cost_center_code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        parent_cost_center_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        parent_cost_center_head: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        parent_allocation_base: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        parent_amount: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        // Child cost center info
        allocation_base: {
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
        variable_of_bases: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        percent_variable_of_bases: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        flag: {
            type: DataTypes.STRING(20),
            defaultValue: 'Red Flag',
        },
        amount: {
            type: DataTypes.DECIMAL(30, 5),
            defaultValue: 0,
        },
        // Dashboard context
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
        tableName: 'users_secondarycalculation',
        timestamps: false,
    }
);

export default SecondaryCalculation;