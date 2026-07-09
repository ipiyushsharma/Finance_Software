import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface CycleTimeAttributes {
    id: number;
    plant_name: string;
    period_from: string | null;
    period_to: string | null;
    financial_type: string;
    custom_year: string;
    financial_reporting: string;
    routing_id: string;
    fg_item_code: string;
    fg_desc: string;
    operation_seq: string;
    operation_code: string;
    operation_description: string;
    operation_uom: string;
    work_center_code: string;
    machine_setup_time_min: string;
    standard_machine_process_time_min: string;
    standard_labour_time_min: string;
    total_time_min: string;
    labour_category: string;
    quality_check: string;
    effective_from: string;
    effective_to: string;
    remarks: string;
    custom_data: any;
    created_at: Date;
    updated_at: Date;
}

type CycleTimeCreationAttributes = Optional<CycleTimeAttributes, 'id' | 'created_at' | 'updated_at'>;

class CycleTime extends Model<CycleTimeAttributes, CycleTimeCreationAttributes>
    implements CycleTimeAttributes {
    public id!: number;
    public plant_name!: string;
    public period_from!: string | null;
    public period_to!: string | null;
    public financial_type!: string;
    public custom_year!: string;
    public financial_reporting!: string;
    public routing_id!: string;
    public fg_item_code!: string;
    public fg_desc!: string;
    public operation_seq!: string;
    public operation_code!: string;
    public operation_description!: string;
    public operation_uom!: string;
    public work_center_code!: string;
    public machine_setup_time_min!: string;
    public standard_machine_process_time_min!: string;
    public standard_labour_time_min!: string;
    public total_time_min!: string;
    public labour_category!: string;
    public quality_check!: string;
    public effective_from!: string;
    public effective_to!: string;
    public remarks!: string;
    public custom_data!: any;
    public created_at!: Date;
    public updated_at!: Date;
}

CycleTime.init(
    {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        plant_name: { type: DataTypes.STRING(255), allowNull: false },
        period_from: { type: DataTypes.DATEONLY, allowNull: true },
        period_to: { type: DataTypes.DATEONLY, allowNull: true },
        financial_type: { type: DataTypes.STRING(50), defaultValue: 'year' },
        custom_year: { type: DataTypes.STRING(50), defaultValue: '' },
        financial_reporting: { type: DataTypes.STRING(50), defaultValue: '' },
        routing_id: { type: DataTypes.STRING(100), allowNull: false },
        fg_item_code: { type: DataTypes.STRING(100), allowNull: false },
        fg_desc: { type: DataTypes.TEXT, defaultValue: '' },
        operation_seq: { type: DataTypes.STRING(50), defaultValue: '' },
        operation_code: { type: DataTypes.STRING(100), defaultValue: '' },
        operation_description: { type: DataTypes.TEXT, defaultValue: '' },
        operation_uom: { type: DataTypes.STRING(50), defaultValue: '' },
        work_center_code: { type: DataTypes.STRING(100), defaultValue: '' },
        machine_setup_time_min: { type: DataTypes.STRING(100), defaultValue: '' },
        standard_machine_process_time_min: { type: DataTypes.STRING(100), defaultValue: '' },
        standard_labour_time_min: { type: DataTypes.STRING(100), defaultValue: '' },
        total_time_min: { type: DataTypes.STRING(100), defaultValue: '' },
        labour_category: { type: DataTypes.STRING(100), defaultValue: '' },
        quality_check: { type: DataTypes.STRING(10), defaultValue: '' },
        effective_from: { type: DataTypes.STRING(50), defaultValue: '' },
        effective_to: { type: DataTypes.STRING(50), defaultValue: '' },
        remarks: { type: DataTypes.TEXT, defaultValue: '' },
        custom_data: { type: DataTypes.JSON, defaultValue: {} },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    {
        sequelize,
        tableName: 'users_cycletime',
        timestamps: false,
    }
);

export default CycleTime;

