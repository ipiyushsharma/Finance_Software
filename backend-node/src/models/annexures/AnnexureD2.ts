import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class AnnexureD2 extends Model {}

AnnexureD2.init(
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
        remarks: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        values: {
            type: DataTypes.JSON,
            defaultValue: {},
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
        tableName: 'users_annexured2',
        timestamps: false,
    }
);

export default AnnexureD2;