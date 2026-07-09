import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class HeadingMaster extends Model {}

HeadingMaster.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        heading_code: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        heading_name: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },
        heading_type: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        parent_heading: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        level: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        status: {
            type: DataTypes.STRING(50),
            defaultValue: 'Active',
        },
    },
    {
        sequelize,
        tableName: 'users_headingmaster',
        timestamps: false,
    }
);

export default HeadingMaster;