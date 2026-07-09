import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface DirectorAttributes {
    id: number;
    company_id: number;
    name: string;
    designation: string;
    din_no: string;
}

type DirectorCreationAttributes = Optional<DirectorAttributes, 'id'>;

class Director extends Model<DirectorAttributes, DirectorCreationAttributes>
    implements DirectorAttributes {
    public id!: number;
    public company_id!: number;
    public name!: string;
    public designation!: string;
    public din_no!: string;
}

Director.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        designation: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        din_no: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
    },
    {
        sequelize,
        tableName: 'users_director',
        timestamps: false,
    }
);

export default Director;