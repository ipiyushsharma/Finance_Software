import { Request, Response } from 'express';
import { DataTypes } from 'sequelize';
import {
    sequelize,
    BalanceSheetData,
    ProfitLoss,
    AnnexureA2,
    AnnexureD1,
    AnnexureD2,
    AnnexureD3,
    AnnexureD4,
    AnnexureD5,
    PartB1,
    CostB1,
    CostB2,
} from '../models/index';

// =====================
// SAVE BALANCE SHEET
// =====================
export const saveBalanceSheet = async (req: Request, res: Response): Promise<void> => {
    try {
        const { financial_year, ...data } = req.body;

        if (!financial_year) {
            res.status(400).json({ error: 'Financial year is required' });
            return;
        }

        await BalanceSheetData.destroy({ where: { financial_year } });
        await BalanceSheetData.create({ financial_year, ...data });

        res.status(200).json({ message: 'Balance sheet saved successfully' });
    } catch (error) {
        console.error('Save balance sheet error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET BALANCE SHEET LIST
// =====================
export const getBalanceSheetList = async (req: Request, res: Response): Promise<void> => {
    try {
        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = {};
        if (location) whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const data = await BalanceSheetData.findAll({ where: whereClause });
        res.status(200).json(data);
    } catch (error) {
        console.error('Get balance sheet list error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE P&L
// =====================
export const savePNL = async (req: Request, res: Response): Promise<void> => {
    try {
        const { financial_year, rows } = req.body;

        if (!financial_year) {
            res.status(400).json({ error: 'Financial year is required' });
            return;
        }

        await ProfitLoss.destroy({ where: { financial_year } });

        if (rows && Array.isArray(rows)) {
            const pnlData = rows.map((row: any) => ({
                ...row,
                financial_year,
            }));
            await ProfitLoss.bulkCreate(pnlData);
        }

        res.status(200).json({ message: 'P&L saved successfully' });
    } catch (error) {
        console.error('Save P&L error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET P&L LIST
// =====================
export const getPNLList = async (req: Request, res: Response): Promise<void> => {
    try {
        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = {};
        if (location) whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const data = await ProfitLoss.findAll({ where: whereClause });
        res.status(200).json(data);
    } catch (error) {
        console.error('Get P&L list error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ANNEXURE A2
// =====================
export const saveAnnexureA2 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, ...data } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        await AnnexureA2.destroy({ where: { cin } });
        await AnnexureA2.create({ cin, ...data });

        res.status(200).json({ message: 'Annexure A2 saved successfully' });
    } catch (error) {
        console.error('Save Annexure A2 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET ANNEXURE A2
// =====================
export const getAnnexureA2 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const data = await AnnexureA2.findOne({ where: { cin } });

        if (!data) {
            res.status(404).json({ error: 'Annexure A2 not found' });
            return;
        }

        res.status(200).json(data);
    } catch (error) {
        console.error('Get Annexure A2 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ANNEXURE D1
// =====================
export const saveAnnexureD1 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, remarks, rows_data } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        await AnnexureD1.destroy({ where: { cin } });
        await AnnexureD1.create({ cin, remarks: remarks || '', rows_data: rows_data || [] });

        res.status(200).json({ message: 'Annexure D1 saved successfully' });
    } catch (error) {
        console.error('Save Annexure D1 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET ANNEXURE D1
// =====================
export const getAnnexureD1 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const data = await AnnexureD1.findOne({ where: { cin } });

        if (!data) {
            res.status(404).json({ error: 'Annexure D1 not found' });
            return;
        }

        res.status(200).json(data);
    } catch (error) {
        console.error('Get Annexure D1 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ANNEXURE D2
// =====================
export const saveAnnexureD2 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, remarks, values } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        await AnnexureD2.destroy({ where: { cin } });
        await AnnexureD2.create({ cin, remarks: remarks || '', values: values || {} });

        res.status(200).json({ message: 'Annexure D2 saved successfully' });
    } catch (error) {
        console.error('Save Annexure D2 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET ANNEXURE D2
// =====================
export const getAnnexureD2 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const data = await AnnexureD2.findOne({ where: { cin } });

        if (!data) {
            res.status(404).json({ error: 'Annexure D2 not found' });
            return;
        }

        res.status(200).json(data);
    } catch (error) {
        console.error('Get Annexure D2 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ANNEXURE D3
// =====================
export const saveAnnexureD3 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, remarks, values } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        await AnnexureD3.destroy({ where: { cin } });
        await AnnexureD3.create({ cin, remarks: remarks || '', values: values || {} });

        res.status(200).json({ message: 'Annexure D3 saved successfully' });
    } catch (error) {
        console.error('Save Annexure D3 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET ANNEXURE D3
// =====================
export const getAnnexureD3 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const data = await AnnexureD3.findOne({ where: { cin } });

        if (!data) {
            res.status(404).json({ error: 'Annexure D3 not found' });
            return;
        }

        res.status(200).json(data);
    } catch (error) {
        console.error('Get Annexure D3 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ANNEXURE D4
// =====================
export const saveAnnexureD4 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, remarks, values } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        try {
            await AnnexureD4.destroy({ where: { cin } });
            await AnnexureD4.create({ cin, remarks: remarks || '', values: values || {} });
            res.status(200).json({ message: 'Annexure D4 saved successfully' });
        } catch (tableError: any) {
            if (tableError.original?.errno === 1146 || tableError.message?.includes('doesn\'t exist')) {
                res.status(400).json({ error: 'Table does not exist. Please create database table first.' });
                return;
            }
            throw tableError;
        }
    } catch (error) {
        console.error('Save Annexure D4 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET ANNEXURE D4
// =====================
export const getAnnexureD4 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        
        // Check if table exists first
        try {
            const data = await AnnexureD4.findOne({ where: { cin } });

            if (!data) {
                res.status(200).json({ data: { values: {}, remarks: '' } });
                return;
            }

            res.status(200).json(data);
        } catch (tableError: any) {
            // Table doesn't exist, return empty data
            if (tableError.original?.errno === 1146 || tableError.message?.includes('doesn\'t exist')) {
                res.status(200).json({ data: { values: {}, remarks: '' } });
                return;
            }
            throw tableError;
        }
    } catch (error) {
        console.error('Get Annexure D4 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ANNEXURE D5
// =====================
export const saveAnnexureD5 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, remarks, rows_data } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        await AnnexureD5.destroy({ where: { cin } });
        await AnnexureD5.create({ cin, remarks: remarks || '', rows_data: rows_data || [] });

        res.status(200).json({ message: 'Annexure D5 saved successfully' });
    } catch (error) {
        console.error('Save Annexure D5 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET ANNEXURE D5
// =====================
export const getAnnexureD5 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const data = await AnnexureD5.findOne({ where: { cin } });

        if (!data) {
            res.status(404).json({ error: 'Annexure D5 not found' });
            return;
        }

        res.status(200).json(data);
    } catch (error) {
        console.error('Get Annexure D5 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE PART B1
// =====================
export const savePartB1 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { 
            cin, 
            location, 
            period_from, 
            period_to, 
            financial_reporting,
            item_code,
            item_description,
            ...formData 
        } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        // Calculate metadata fields
        const reporting_from_date = period_from || null;
        const reporting_to_date = period_to || null;
        const reporting_type = financial_reporting || '';
        const financial_reporting_period = (period_from && period_to) ? `${period_from} to ${period_to}` : '';
        
        let financial_year = '';
        if (period_to) {
            const toDate = new Date(period_to);
            const year = toDate.getFullYear();
            const month = toDate.getMonth() + 1;
            let cyStart = year;
            let cyEnd = year + 1;
            if (month < 4) {
                cyStart = year - 1;
                cyEnd = year;
            }
            financial_year = `${cyStart}-${cyEnd.toString().slice(-2)}`;
        }

        // Dynamically add columns if missing
        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'users_partb1';
        const tableDef = await queryInterface.describeTable(tableName);
        
        const metadataCols = {
            location: { type: DataTypes.STRING(255), allowNull: true },
            reporting_type: { type: DataTypes.STRING(50), allowNull: true },
            reporting_from_date: { type: DataTypes.DATEONLY, allowNull: true },
            reporting_to_date: { type: DataTypes.DATEONLY, allowNull: true },
            financial_reporting_period: { type: DataTypes.STRING(100), allowNull: true },
            financial_year: { type: DataTypes.STRING(50), allowNull: true },
            item_code: { type: DataTypes.STRING(255), allowNull: true },
            item_description: { type: DataTypes.TEXT, allowNull: true },
        };

        for (const [colName, colDef] of Object.entries(metadataCols)) {
            if (!tableDef[colName]) {
                await queryInterface.addColumn(tableName, colName, colDef);
                console.log(`[PartB1] Added missing column ${colName} to users_partb1`);
            }
        }

        // Delete existing saved record for this context + item_code (if item_code is selected)
        const destroyWhere: any = {
            cin,
            location: location || '',
            reporting_type: reporting_type || '',
            reporting_from_date: reporting_from_date || null,
            reporting_to_date: reporting_to_date || null,
        };
        if (item_code) {
            destroyWhere.item_code = item_code;
        }

        await PartB1.destroy({ where: destroyWhere });

        // Save the new record
        const recordData = {
            ...formData,
            cin,
            location: location || '',
            reporting_type: reporting_type || '',
            reporting_from_date,
            reporting_to_date,
            financial_reporting_period,
            financial_year,
            item_code: item_code || '',
            item_description: item_description || formData.product_name || '',
        };

        await PartB1.create(recordData);

        res.status(200).json({ message: 'Part B1 saved successfully' });
    } catch (error) {
        console.error('Save Part B1 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET PART B1
// =====================
export const getPartB1 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting, item_code } = req.query;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const whereClause: any = { cin };
        if (location) whereClause.location = String(location);
        if (period_from) whereClause.reporting_from_date = String(period_from);
        if (period_to) whereClause.reporting_to_date = String(period_to);
        if (financial_reporting) whereClause.reporting_type = String(financial_reporting);
        if (item_code) whereClause.item_code = String(item_code);

        const data = await PartB1.findOne({ where: whereClause });
        res.status(200).json({ data });
    } catch (error) {
        console.error('Get Part B1 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE COST B1
// =====================
export const saveCostB1 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { 
            cin, 
            location, 
            period_from, 
            period_to, 
            financial_reporting,
            item_code,
            item_description,
            ...formData 
        } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        // Calculate metadata fields
        const reporting_from_date = period_from || null;
        const reporting_to_date = period_to || null;
        const reporting_type = financial_reporting || '';
        const financial_reporting_period = (period_from && period_to) ? `${period_from} to ${period_to}` : '';
        
        let financial_year = '';
        if (period_to) {
            const toDate = new Date(period_to);
            const year = toDate.getFullYear();
            const month = toDate.getMonth() + 1;
            let cyStart = year;
            let cyEnd = year + 1;
            if (month < 4) {
                cyStart = year - 1;
                cyEnd = year;
            }
            financial_year = `${cyStart}-${cyEnd.toString().slice(-2)}`;
        }

        // Dynamically add columns if missing
        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'users_cost_b1';
        
        try {
            await queryInterface.describeTable(tableName);
        } catch {
            // Table doesn't exist, CostB1.sync() will handle creation automatically
            await CostB1.sync();
        }

        const tableDef = await queryInterface.describeTable(tableName);
        const metadataCols = {
            location: { type: DataTypes.STRING(255), allowNull: true },
            reporting_type: { type: DataTypes.STRING(50), allowNull: true },
            reporting_from_date: { type: DataTypes.DATEONLY, allowNull: true },
            reporting_to_date: { type: DataTypes.DATEONLY, allowNull: true },
            financial_reporting_period: { type: DataTypes.STRING(100), allowNull: true },
            financial_year: { type: DataTypes.STRING(50), allowNull: true },
            item_code: { type: DataTypes.STRING(255), allowNull: true },
            item_description: { type: DataTypes.TEXT, allowNull: true },
        };

        for (const [colName, colDef] of Object.entries(metadataCols)) {
            if (!tableDef[colName]) {
                await queryInterface.addColumn(tableName, colName, colDef);
                console.log(`[CostB1] Added missing column ${colName} to ${tableName}`);
            }
        }

        // Delete existing saved record for this context + item_code
        const destroyWhere: any = {
            cin,
            location: location || '',
            reporting_type: reporting_type || '',
            reporting_from_date: reporting_from_date || null,
            reporting_to_date: reporting_to_date || null,
        };
        if (item_code) {
            destroyWhere.item_code = item_code;
        }

        await CostB1.destroy({ where: destroyWhere });

        // Save the new record
        const recordData = {
            ...formData,
            cin,
            location: location || '',
            reporting_type: reporting_type || '',
            reporting_from_date,
            reporting_to_date,
            financial_reporting_period,
            financial_year,
            item_code: item_code || '',
            item_description: item_description || formData.product_name || '',
        };

        await CostB1.create(recordData);

        res.status(200).json({ message: 'Cost B1 saved successfully' });
    } catch (error) {
        console.error('Save Cost B1 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET COST B1
// =====================
export const getCostB1 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting, item_code } = req.query;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        try {
            await sequelize.getQueryInterface().describeTable('users_cost_b1');
        } catch {
            res.status(200).json({ data: null });
            return;
        }

        const whereClause: any = { cin };
        if (location) whereClause.location = String(location);
        if (period_from) whereClause.reporting_from_date = String(period_from);
        if (period_to) whereClause.reporting_to_date = String(period_to);
        if (financial_reporting) whereClause.reporting_type = String(financial_reporting);
        if (item_code) whereClause.item_code = String(item_code);

        const data = await CostB1.findOne({ where: whereClause });
        res.status(200).json({ data });
    } catch (error) {
        console.error('Get Cost B1 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE COST B2
// =====================
export const saveCostB2 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { 
            cin, 
            location, 
            period_from, 
            period_to, 
            financial_reporting,
            item_code,
            item_description,
            cost_statement,
            cost_statement_py,
            ...formData 
        } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        // Calculate metadata fields
        const reporting_from_date = period_from || null;
        const reporting_to_date = period_to || null;
        const reporting_type = financial_reporting || '';
        const financial_reporting_period = (period_from && period_to) ? `${period_from} to ${period_to}` : '';
        
        let financial_year = '';
        if (period_to) {
            const toDate = new Date(period_to);
            const year = toDate.getFullYear();
            const month = toDate.getMonth() + 1;
            let cyStart = year;
            let cyEnd = year + 1;
            if (month < 4) {
                cyStart = year - 1;
                cyEnd = year;
            }
            financial_year = `${cyStart}-${cyEnd}`;
        }

        // Dynamically add columns if missing
        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'users_cost_b2';
        
        try {
            await queryInterface.describeTable(tableName);
        } catch {
            await CostB2.sync();
        }

        const tableDef = await queryInterface.describeTable(tableName);
        const metadataCols = {
            location: { type: DataTypes.STRING(255), allowNull: true },
            reporting_type: { type: DataTypes.STRING(50), allowNull: true },
            reporting_from_date: { type: DataTypes.DATEONLY, allowNull: true },
            reporting_to_date: { type: DataTypes.DATEONLY, allowNull: true },
            financial_reporting_period: { type: DataTypes.STRING(100), allowNull: true },
            financial_year: { type: DataTypes.STRING(50), allowNull: true },
            item_code: { type: DataTypes.STRING(255), allowNull: true },
            item_description: { type: DataTypes.TEXT, allowNull: true },
            cost_statement: { type: DataTypes.JSON, allowNull: true },
            cost_statement_py: { type: DataTypes.JSON, allowNull: true },
        };

        for (const [colName, colDef] of Object.entries(metadataCols)) {
            if (!tableDef[colName]) {
                await queryInterface.addColumn(tableName, colName, colDef);
                console.log(`[CostB2] Added missing column ${colName} to ${tableName}`);
            }
        }

        const costStatementToLegacyColumns: Record<string, string> = {
            materials_consumed: 'cs_materials_consumed_cy',
            process_materials_chemicals: 'cs_process_materials_cy',
            utilities: 'cs_utilities_cy',
            direct_employees_cost: 'cs_direct_employees_cy',
            direct_expenses: 'cs_direct_expenses_cy',
            consumable_stores_spares: 'cs_consumable_stores_cy',
            repairs_maintenance: 'cs_repairs_maintenance_cy',
            quality_control_expenses: 'cs_quality_control_cy',
            r_and_d_expenses: 'cs_r_and_d_cy',
            technical_know_how_fee_royalty: 'cs_tech_fee_royalty_cy',
            depreciation_amortization: 'cs_depreciation_cy',
            other_production_overheads: 'cs_other_overheads_cy',
            industry_specific_expenses: 'cs_industry_specific_cy',
            total_1_to_13: 'cs_total_1_13_cy',
            increase_decrease_wip: 'cs_wip_change_cy',
            credits_recoveries: 'cs_credits_recoveries_cy',
            primary_packing_cost: 'cs_primary_packing_cy',
            cost_of_production_operations: 'cs_cost_production_ops_cy',
            cost_of_finished_goods_purchased: 'cs_cost_finished_goods_cy',
            total_cost_of_production_purchases: 'cs_total_cost_production_cy',
            increase_decrease_stock_finished_goods: 'cs_stock_finished_goods_cy',
            self_captive_consumption: 'cs_self_captive_cy',
            other_adjustments: 'cs_other_adjustments_cy',
            cost_of_production_operations_sold: 'cs_cost_sold_cy',
            administrative_overheads: 'cs_admin_overheads_cy',
            secondary_packing_cost: 'cs_secondary_packing_cy',
            selling_distribution_overheads: 'cs_selling_distribution_cy',
            cost_of_sales_before_finance_charges: 'cs_cost_sales_before_finance_cy',
            finance_cost: 'cs_finance_cost_cy',
            cost_of_sales: 'cs_cost_sales_cy',
            net_sales_realization: 'cs_net_sales_cy',
            margin: 'cs_margin_cy',
        }

        const costStatementPyToLegacyColumns: Record<string, string> = {
            materials_consumed: 'cs_materials_consumed_py',
            process_materials_chemicals: 'cs_process_materials_py',
            utilities: 'cs_utilities_py',
            direct_employees_cost: 'cs_direct_employees_py',
            direct_expenses: 'cs_direct_expenses_py',
            consumable_stores_spares: 'cs_consumable_stores_py',
            repairs_maintenance: 'cs_repairs_maintenance_py',
            quality_control_expenses: 'cs_quality_control_py',
            r_and_d_expenses: 'cs_r_and_d_py',
            technical_know_how_fee_royalty: 'cs_tech_fee_royalty_py',
            depreciation_amortization: 'cs_depreciation_py',
            other_production_overheads: 'cs_other_overheads_py',
            industry_specific_expenses: 'cs_industry_specific_py',
            total_1_to_13: 'cs_total_1_13_py',
            increase_decrease_wip: 'cs_wip_change_py',
            credits_recoveries: 'cs_credits_recoveries_py',
            primary_packing_cost: 'cs_primary_packing_py',
            cost_of_production_operations: 'cs_cost_production_ops_py',
            cost_of_finished_goods_purchased: 'cs_cost_finished_goods_py',
            total_cost_of_production_purchases: 'cs_total_cost_production_py',
            increase_decrease_stock_finished_goods: 'cs_stock_finished_goods_py',
            self_captive_consumption: 'cs_self_captive_py',
            other_adjustments: 'cs_other_adjustments_py',
            cost_of_production_operations_sold: 'cs_cost_sold_py',
            administrative_overheads: 'cs_admin_overheads_py',
            secondary_packing_cost: 'cs_secondary_packing_py',
            selling_distribution_overheads: 'cs_selling_distribution_py',
            cost_of_sales_before_finance_charges: 'cs_cost_sales_before_finance_py',
            finance_cost: 'cs_finance_cost_py',
            cost_of_sales: 'cs_cost_sales_py',
            net_sales_realization: 'cs_net_sales_py',
            margin: 'cs_margin_py',
        }

        const legacyCostData: Record<string, string> = {}
        for (const [field, column] of Object.entries(costStatementToLegacyColumns)) {
            legacyCostData[column] = String((cost_statement as any)?.[field] ?? '0')
        }
        for (const [field, column] of Object.entries(costStatementPyToLegacyColumns)) {
            legacyCostData[column] = String((cost_statement_py as any)?.[field] ?? '0')
        }

        // Delete existing saved record for this context + item_code
        const destroyWhere: any = {
            cin,
            location: location || '',
            reporting_type: reporting_type || '',
            reporting_from_date: reporting_from_date || null,
            reporting_to_date: reporting_to_date || null,
        };
        if (item_code) {
            destroyWhere.item_code = item_code;
        }

        await CostB2.destroy({ where: destroyWhere });

        // Save the new record
        const recordData = {
            ...formData,
            ...legacyCostData,
            cost_statement: cost_statement || {},
            cost_statement_py: cost_statement_py || {},
            cin,
            location: location || '',
            reporting_type: reporting_type || '',
            reporting_from_date,
            reporting_to_date,
            financial_reporting_period,
            financial_year,
            item_code: item_code || '',
            item_description: item_description || formData.product_name || '',
        };

        await CostB2.create(recordData);

        res.status(200).json({ message: 'Cost B2 saved successfully' });
    } catch (error) {
        console.error('Save Cost B2 error:', error instanceof Error ? error.stack : error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET COST B2
// =====================
export const getCostB2 = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting, item_code } = req.query;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        try {
            await sequelize.getQueryInterface().describeTable('users_cost_b2');
        } catch {
            res.status(200).json({ data: null });
            return;
        }

        const whereClause: any = { cin };
        if (location) whereClause.location = String(location);
        if (period_from) whereClause.reporting_from_date = String(period_from);
        if (period_to) whereClause.reporting_to_date = String(period_to);
        if (financial_reporting) whereClause.reporting_type = String(financial_reporting);
        if (item_code) whereClause.item_code = String(item_code);

        const data = await CostB2.findOne({ where: whereClause });
        res.status(200).json({ data });
    } catch (error) {
        console.error('Get Cost B2 error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
