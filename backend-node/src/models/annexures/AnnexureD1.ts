import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class AnnexureD1 extends Model {}

AnnexureD1.init(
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
        rows_data: {
            type: DataTypes.JSON,
            defaultValue: [],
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
        tableName: 'users_annexured1',
        timestamps: false,
    }
);

export default AnnexureD1;