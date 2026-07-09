import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class PrimaryAllocationData extends Model {}

PrimaryAllocationData.init(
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
        gl_desc: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        cost_centre: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0.00,
        },
        head: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        dept: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        base: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        variable_of_bases: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        percent_variable_of_bases: {
            type: DataTypes.STRING(20),
            defaultValue: '',
        },
        flag: {
            type: DataTypes.STRING(20),
            defaultValue: 'Red Flag',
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
        tableName: 'users_primaryallocationdata',
        timestamps: false,
    }
);

export default PrimaryAllocationData;