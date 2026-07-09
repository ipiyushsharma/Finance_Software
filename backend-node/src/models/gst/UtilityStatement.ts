import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class UtilityStatement extends Model {}

UtilityStatement.init(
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
        utility_type: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        top_info: {
            type: DataTypes.JSON,
            defaultValue: {},
        },
        rows_data: {
            type: DataTypes.JSON,
            defaultValue: {},
        },
        transfers: {
            type: DataTypes.JSON,
            defaultValue: {},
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
        updated_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        sequelize,
        tableName: 'users_utilitystatement',
        timestamps: false,
    }
);

export default UtilityStatement;
