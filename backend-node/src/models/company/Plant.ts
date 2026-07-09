import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface PlantAttributes {
    id: number;
    company_id: number;
    name: string;
    plant_code: string;
    address: string;
    business_sector: string;
    plant_head_name: string;
    cost_auditor_name: string;
    cost_auditor_frn: string;
    cost_auditor_signing_partner: string;
    cost_auditor_membership: string;
    covered_under_cost_audit: string;
    covered_under_cost_records: string;
    gstin: string;
}

type PlantCreationAttributes = Optional<PlantAttributes, 'id'>;

class Plant extends Model<PlantAttributes, PlantCreationAttributes>
    implements PlantAttributes {
    public id!: number;
    public company_id!: number;
    public name!: string;
    public plant_code!: string;
    public address!: string;
    public business_sector!: string;
    public plant_head_name!: string;
    public cost_auditor_name!: string;
    public cost_auditor_frn!: string;
    public cost_auditor_signing_partner!: string;
    public cost_auditor_membership!: string;
    public covered_under_cost_audit!: string;
    public covered_under_cost_records!: string;
    public gstin!: string;
}

Plant.init(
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
        plant_code: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        address: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        business_sector: {
            type: DataTypes.STRING(20),
            defaultValue: 'Manufacturing',
        },
        plant_head_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_auditor_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_auditor_frn: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_auditor_signing_partner: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        cost_auditor_membership: {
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
        gstin: {
            type: DataTypes.STRING(30),
            defaultValue: '',
        },
    },
    {
        sequelize,
        tableName: 'users_plant',
        timestamps: false,
    }
);

export default Plant;