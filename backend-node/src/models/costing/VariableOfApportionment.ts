import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class VariableOfApportionment extends Model {}

VariableOfApportionment.init(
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
        parent_code: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        parent_base: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        head: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        code: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        additional_info: {
            type: DataTypes.TEXT,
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
        tableName: 'users_variableofapportionment',
        timestamps: false,
    }
);

export default VariableOfApportionment;