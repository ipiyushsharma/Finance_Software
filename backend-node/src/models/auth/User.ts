import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface UserAttributes {
    id: number;
    cin: string;
    userid: string;
    password: string;
    email: string;
    phone: string;
    company_name: string;
    corporate_address: string;
    registered_address: string;
    pan: string;
}

type UserCreationAttributes = Optional<UserAttributes, 'id'>;
class User extends Model<UserAttributes, UserCreationAttributes>
    implements UserAttributes {
    public id!: number;
    public cin!: string;
    public userid!: string;
    public password!: string;
    public email!: string;
    public phone!: string;
    public company_name!: string;
    public corporate_address!: string;
    public registered_address!: string;
    public pan!: string;
}

User.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        cin: {
            type: DataTypes.STRING(100),
            unique: true,
            allowNull: false,
        },
        userid: {
            type: DataTypes.STRING(100),
            unique: true,
            allowNull: false,
        },
        password: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
        },
        phone: {
            type: DataTypes.STRING(15),
            allowNull: false,
        },
        company_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        corporate_address: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        registered_address: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        pan: {
            type: DataTypes.STRING(10),
            defaultValue: '',
        },
    },
    {
        sequelize,
        tableName: 'users_user',
        timestamps: false,
    }
);

export default User;