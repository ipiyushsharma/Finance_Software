import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class ProfitLoss extends Model {}

ProfitLoss.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        financial_year: {
            type: DataTypes.STRING(10),
            allowNull: false,
        },
        row_id: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        note_no: {
            type: DataTypes.STRING(20),
            defaultValue: '',
        },
        particular: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        current_year_amount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        previous_year_amount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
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
        tableName: 'users_profitloss',
        timestamps: false,
    }
);

export default ProfitLoss;