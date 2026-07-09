import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class CostGroup extends Model {}

CostGroup.init(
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
        head1: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        head2: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_group: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        sub_cost_group: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        amount: {
            type: DataTypes.DECIMAL(20, 2),
            defaultValue: 0,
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
        tableName: 'users_costgroup',
        timestamps: false,
    }
);

export default CostGroup;