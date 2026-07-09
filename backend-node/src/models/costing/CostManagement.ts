import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class CostManagement extends Model {}

CostManagement.init(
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
        code: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        head: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        additional_info: {
            type: DataTypes.TEXT,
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
    },
    {
        sequelize,
        tableName: 'users_costmanagement',
        timestamps: false,
    }
);

export default CostManagement;