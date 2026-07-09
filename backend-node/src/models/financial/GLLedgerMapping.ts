import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class GLLedgerMapping extends Model {}

GLLedgerMapping.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        gl_code: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        gl_description: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        head1: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        head2: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        head3: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        head4: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        head5: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        amount: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0.00,
        },
        amount1: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0.00,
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
        tableName: 'users_glledgermapping',
        timestamps: false,
    }
);

export default GLLedgerMapping;