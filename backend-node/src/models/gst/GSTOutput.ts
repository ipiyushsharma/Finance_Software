import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class GSTOutput extends Model {}

GSTOutput.init(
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
        tableName: 'users_gstoutput',
        timestamps: false,
    }
);

export default GSTOutput;