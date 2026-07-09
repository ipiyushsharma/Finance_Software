import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface GeneralInformationAttributes {
    id: number;
    cin: string;
    name: string;
    address: string;
    email: string;
    corporate_address: string;
    registered_address: string;
    pan: string;
    reporting_period_from: Date | null;
    reporting_period_to: Date | null;
    head_of_costing_dept: string;
    covered_under_cost_audit: string;
    covered_under_cost_records: string;
    date_of_board_meeting: Date | null;
    reporting_currency: string;
    round_off_level: string;
    phone_no: string;
    telephone: string;
    website: string;
    contact_email: string;
    emergency_contact: string;
    remarks: string;
    financial_reporting: object;
}

type GeneralInformationCreationAttributes = Optional<GeneralInformationAttributes, 'id'>;

class GeneralInformation extends Model<GeneralInformationAttributes, GeneralInformationCreationAttributes>
    implements GeneralInformationAttributes {
    public id!: number;
    public cin!: string;
    public name!: string;
    public address!: string;
    public email!: string;
    public corporate_address!: string;
    public registered_address!: string;
    public pan!: string;
    public reporting_period_from!: Date | null;
    public reporting_period_to!: Date | null;
    public head_of_costing_dept!: string;
    public covered_under_cost_audit!: string;
    public covered_under_cost_records!: string;
    public date_of_board_meeting!: Date | null;
    public reporting_currency!: string;
    public round_off_level!: string;
    public phone_no!: string;
    public telephone!: string;
    public website!: string;
    public contact_email!: string;
    public emergency_contact!: string;
    public remarks!: string;
    public financial_reporting!: object;
}

GeneralInformation.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        cin: {
            type: DataTypes.STRING(21),
            unique: true,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        address: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        email: {
            type: DataTypes.STRING,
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
        reporting_period_from: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        reporting_period_to: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        head_of_costing_dept: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        covered_under_cost_audit: {
            type: DataTypes.STRING(3),
            defaultValue: 'No',
        },
        covered_under_cost_records: {
            type: DataTypes.STRING(3),
            defaultValue: 'No',
        },
        date_of_board_meeting: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        reporting_currency: {
            type: DataTypes.STRING(20),
            defaultValue: 'INR',
        },
        round_off_level: {
            type: DataTypes.STRING(20),
            defaultValue: 'Actual',
        },
        phone_no: {
            type: DataTypes.STRING(15),
            defaultValue: '',
        },
        telephone: {
            type: DataTypes.STRING(15),
            defaultValue: '',
        },
        website: {
            type: DataTypes.STRING,
            defaultValue: '',
        },
        contact_email: {
            type: DataTypes.STRING,
            defaultValue: '',
        },
        emergency_contact: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        remarks: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        financial_reporting: {
            type: DataTypes.JSON,
            defaultValue: {},
        },
    },
    {
        sequelize,
        tableName: 'users_generalinformation',
        timestamps: false,
    }
);

export default GeneralInformation;