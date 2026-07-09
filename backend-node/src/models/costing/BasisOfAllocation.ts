import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class BasisOfAllocation extends Model {}

BasisOfAllocation.init(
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
        cost_center_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        head: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        additional_info: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        base: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        base_code: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        variable_of_bases: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        percent_variable_of_bases: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: true,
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
    },
    {
        sequelize,
        tableName: 'users_basisofallocation',
        timestamps: false,
    }
);

export default BasisOfAllocation;