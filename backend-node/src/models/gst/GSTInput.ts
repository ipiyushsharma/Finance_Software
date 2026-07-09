import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class GSTInput extends Model {}

GSTInput.init(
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
        location: {
            type: DataTypes.STRING(10),
            defaultValue: '',
        },
        gstin: {
            type: DataTypes.STRING(20),
            defaultValue: '',
        },
        t31: {
            type: DataTypes.JSON,
            defaultValue: {},
        },
        t4: {
            type: DataTypes.JSON,
            defaultValue: {},
        },
        t61: {
            type: DataTypes.JSON,
            defaultValue: {},
        },
        remarks: {
            type: DataTypes.TEXT,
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
        tableName: 'users_gstinput',
        timestamps: false,
    }
);

export default GSTInput;