import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface BuildMasterAttributes {
    id: number;
    plant_name: string;
    period_from: string | null;
    period_to: string | null;
    financial_type: string;
    custom_year: string;
    financial_reporting: string;
    fg_item_code: string;
    fg_desc: string;
    rm_component_item_code: string;
    rm_component_desc: string;
    bom_level: string;
    parent_assembly_code: string;
    item_uom: string;
    gross_std_qty_required: string;
    scrap_percent_qty: string;
    net_std_qty_required: string;
    item_unit_rate_price: string;
    total_item_cost: string;
    effective_from: string;
    effective_to: string;
    supplier_code: string;
    customer_code: string;
    remarks: string;
    custom_data: any;
    created_at: Date;
    updated_at: Date;
}

type BuildMasterCreationAttributes = Optional<BuildMasterAttributes, 'id' | 'created_at' | 'updated_at'>;

class BuildMaster extends Model<BuildMasterAttributes, BuildMasterCreationAttributes>
    implements BuildMasterAttributes {
    public id!: number;
    public plant_name!: string;
    public period_from!: string | null;
    public period_to!: string | null;
    public financial_type!: string;
    public custom_year!: string;
    public financial_reporting!: string;
    public fg_item_code!: string;
    public fg_desc!: string;
    public rm_component_item_code!: string;
    public rm_component_desc!: string;
    public bom_level!: string;
    public parent_assembly_code!: string;
    public item_uom!: string;
    public gross_std_qty_required!: string;
    public scrap_percent_qty!: string;
    public net_std_qty_required!: string;
    public item_unit_rate_price!: string;
    public total_item_cost!: string;
    public effective_from!: string;
    public effective_to!: string;
    public supplier_code!: string;
    public customer_code!: string;
    public remarks!: string;
    public custom_data!: any;
    public created_at!: Date;
    public updated_at!: Date;
}

BuildMaster.init(
    {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        plant_name: { type: DataTypes.STRING(255), allowNull: false },
        period_from: { type: DataTypes.DATEONLY, allowNull: true },
        period_to: { type: DataTypes.DATEONLY, allowNull: true },
        financial_type: { type: DataTypes.STRING(50), defaultValue: 'year' },
        custom_year: { type: DataTypes.STRING(50), defaultValue: '' },
        financial_reporting: { type: DataTypes.STRING(50), defaultValue: '' },
        fg_item_code: { type: DataTypes.STRING(100), allowNull: false },
        fg_desc: { type: DataTypes.TEXT, defaultValue: '' },
        rm_component_item_code: { type: DataTypes.STRING(100), allowNull: false },
        rm_component_desc: { type: DataTypes.TEXT, defaultValue: '' },
        bom_level: { type: DataTypes.STRING(50), defaultValue: '' },
        parent_assembly_code: { type: DataTypes.STRING(100), defaultValue: '' },
        item_uom: { type: DataTypes.STRING(50), defaultValue: '' },
        gross_std_qty_required: { type: DataTypes.STRING(100), defaultValue: '' },
        scrap_percent_qty: { type: DataTypes.STRING(100), defaultValue: '' },
        net_std_qty_required: { type: DataTypes.STRING(100), defaultValue: '' },
        item_unit_rate_price: { type: DataTypes.STRING(100), defaultValue: '' },
        total_item_cost: { type: DataTypes.STRING(100), defaultValue: '' },
        effective_from: { type: DataTypes.STRING(50), defaultValue: '' },
        effective_to: { type: DataTypes.STRING(50), defaultValue: '' },
        supplier_code: { type: DataTypes.STRING(100), defaultValue: '' },
        customer_code: { type: DataTypes.STRING(100), defaultValue: '' },
        remarks: { type: DataTypes.TEXT, defaultValue: '' },
        custom_data: { type: DataTypes.JSON, defaultValue: {} },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    {
        sequelize,
        tableName: 'users_buildmaster',
        timestamps: false,
    }
);

export default BuildMaster;

