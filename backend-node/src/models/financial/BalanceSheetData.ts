import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class BalanceSheetData extends Model {}

BalanceSheetData.init(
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
        ppe: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        right_of_use: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        capital_work: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        investment_property: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        goodwill: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        Other_intengible_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        intangible_under_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        investment_in_wholly: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        financial_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_financial_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        income_tax_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        deffered_tax_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_noncurrent_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_noncurrent_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        inventory: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        trade_receivables: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        cash_equivalents: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        bank_balance: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        loans: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_current_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_current_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_assets: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        equity_share_capital: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_equity: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_equity: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        lease_libility_non_current: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_financial_libility_non_current: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        provision_non_current: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_non_current_liabilities: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_non_current_liabilities: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        browings: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        lease_libility_current: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        trade_payable: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_outstanding_due_of_micro: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_outstanding_due_of_creditors: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_financial_libility_current: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        other_current_libility: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        provision_current: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        current_tax_libility: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_current_libility: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_libility: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        total_equity_libility: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0,
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        sequelize,
        tableName: 'users_balancesheetdata',
        timestamps: false,
    }
);

export default BalanceSheetData;