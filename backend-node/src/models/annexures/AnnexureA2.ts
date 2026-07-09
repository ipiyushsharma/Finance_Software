import { DataTypes, Model } from 'sequelize';
import sequelize from '../../config/database';

class AnnexureA2 extends Model {}

AnnexureA2.init(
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
        is_lead_auditor: {
            type: DataTypes.STRING(5),
            defaultValue: '',
        },
        auditor_category: {
            type: DataTypes.STRING(30),
            defaultValue: '',
        },
        firm_registration_number: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        firm_registered_years: {
            type: DataTypes.STRING(10),
            defaultValue: '',
        },
        pan_number: {
            type: DataTypes.STRING(20),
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
        membership_number: {
            type: DataTypes.STRING(50),
            defaultValue: '',
        },
        partner_signing_report: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        director_authorised: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        audit_committee_invited: {
            type: DataTypes.STRING(10),
            defaultValue: '',
        },
        audit_committee_attended: {
            type: DataTypes.STRING(10),
            defaultValue: '',
        },
        date_of_signing: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        place_of_signing: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        srn_number: {
            type: DataTypes.STRING(100),
            defaultValue: '',
        },
        remarks: {
            type: DataTypes.TEXT,
            defaultValue: '',
        },
        cost_auditor_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        director_name: {
            type: DataTypes.STRING(255),
            defaultValue: '',
        },
        din_number: {
            type: DataTypes.STRING(50),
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
        tableName: 'users_annexurea2',
        timestamps: false,
    }
);

export default AnnexureA2;