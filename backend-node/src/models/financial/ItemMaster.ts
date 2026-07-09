import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../../config/database';

interface ItemMasterAttributes {
    id: number;
    plant_name: string;
    period_from: string | null;
    period_to: string | null;
    financial_type: string;
    custom_year: string;
    financial_reporting: string;
    item_code: string;
    item_description: string;
    item_type: string;
    item_sub_category: string;
    hsn_sac_code: string;
    make_or_buy: string;
    base_uom: string;
    purchase_uom: string;
    inventory_uom: string;
    conversion_factor: string;
    date: string | null;
    customer_code: string;
    customer_name: string;
    vendor_code: string;
    vendor_name: string;
    reorder_level: string;
    reorder_qty: string;
    reorder_amount_inr: string;
    custom_data: any;
    created_at: Date;
    updated_at: Date;
}

type ItemMasterCreationAttributes = Optional<ItemMasterAttributes, 'id' | 'created_at' | 'updated_at'>;

class ItemMaster extends Model<ItemMasterAttributes, ItemMasterCreationAttributes>
    implements ItemMasterAttributes {
    public id!: number;
    public plant_name!: string;
    public period_from!: string | null;
    public period_to!: string | null;
    public financial_type!: string;
    public custom_year!: string;
    public financial_reporting!: string;
    public item_code!: string;
    public item_description!: string;
    public item_type!: string;
    public item_sub_category!: string;
    public hsn_sac_code!: string;
    public make_or_buy!: string;
    public base_uom!: string;
    public purchase_uom!: string;
    public inventory_uom!: string;
    public conversion_factor!: string;
    public date!: string;
    public customer_code!: string;
    public customer_name!: string;
    public vendor_code!: string;
    public vendor_name!: string;
    public reorder_level!: string;
    public reorder_qty!: string;
    public reorder_amount_inr!: string;
    public custom_data!: any;
    public created_at!: Date;
    public updated_at!: Date;
}

ItemMaster.init(
    {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        plant_name: { type: DataTypes.STRING(255), allowNull: false },
        period_from: { type: DataTypes.DATEONLY, allowNull: true },
        period_to: { type: DataTypes.DATEONLY, allowNull: true },
        financial_type: { type: DataTypes.STRING(50), defaultValue: 'year' },
        custom_year: { type: DataTypes.STRING(50), defaultValue: '' },
        financial_reporting: { type: DataTypes.STRING(50), defaultValue: '' },
        item_code: { type: DataTypes.STRING(100), allowNull: false },
        item_description: { type: DataTypes.TEXT, defaultValue: '' },
        item_type: { type: DataTypes.STRING(50), defaultValue: '' },
        item_sub_category: { type: DataTypes.STRING(100), defaultValue: '' },
        hsn_sac_code: { type: DataTypes.STRING(100), defaultValue: '' },
        make_or_buy: { type: DataTypes.STRING(50), defaultValue: '' },
        base_uom: { type: DataTypes.STRING(50), defaultValue: '' },
        purchase_uom: { type: DataTypes.STRING(50), defaultValue: '' },
        inventory_uom: { type: DataTypes.STRING(50), defaultValue: '' },
        conversion_factor: { type: DataTypes.STRING(50), defaultValue: '' },
        date: { type: DataTypes.DATEONLY, allowNull: true },
        customer_code: { type: DataTypes.STRING(100), defaultValue: '' },
        customer_name: { type: DataTypes.TEXT, defaultValue: '' },
        vendor_code: { type: DataTypes.STRING(100), defaultValue: '' },
        vendor_name: { type: DataTypes.TEXT, defaultValue: '' },
        reorder_level: { type: DataTypes.STRING(100), defaultValue: '' },
        reorder_qty: { type: DataTypes.STRING(100), defaultValue: '' },
        reorder_amount_inr: { type: DataTypes.STRING(100), defaultValue: '' },
        custom_data: { type: DataTypes.JSON, defaultValue: {} },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    },
    {
        sequelize,
        tableName: 'users_itemmaster',
        timestamps: false,
    }
);

export default ItemMaster;

