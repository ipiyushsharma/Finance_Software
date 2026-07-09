import { Request, Response } from 'express';
import { BuildMaster } from '../models/index';

export const saveBuildMaster = async (req: Request, res: Response): Promise<void> => {
    try {
        const { plant_name, period_from, period_to, financial_type, custom_year, financial_reporting, custom_columns, items } = req.body;

        if (!plant_name || !items || !Array.isArray(items)) {
            res.status(400).json({ error: 'Plant name and items array are required' });
            return;
        }

        const trimmedPlant = String(plant_name).trim();
        const trimmedFinancialType = financial_type ? String(financial_type).trim() : 'year';
        const trimmedFinancialReporting = financial_reporting ? String(financial_reporting).trim() : '';
        const trimmedCustomYear = custom_year ? String(custom_year).trim() : '';

        const whereClause: any = { plant_name: trimmedPlant };
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        whereClause.financial_type = trimmedFinancialType;
        whereClause.financial_reporting = trimmedFinancialReporting;
        whereClause.custom_year = trimmedCustomYear;

        await BuildMaster.destroy({ where: whereClause });

        const itemData = items.map((item: any) => ({
            plant_name: trimmedPlant,
            period_from: period_from || null,
            period_to: period_to || null,
            financial_type: trimmedFinancialType,
            custom_year: trimmedCustomYear,
            financial_reporting: trimmedFinancialReporting,
            fg_item_code: item.fg_item_code || '',
            fg_desc: item.fg_desc || '',
            rm_component_item_code: item.rm_component_item_code || '',
            rm_component_desc: item.rm_component_desc || '',
            bom_level: item.bom_level || '',
            parent_assembly_code: item.parent_assembly_code || '',
            item_uom: item.item_uom || '',
            gross_std_qty_required: item.gross_std_qty_required || '',
            scrap_percent_qty: item.scrap_percent_qty || '',
            net_std_qty_required: item.net_std_qty_required || '',
            item_unit_rate_price: item.item_unit_rate_price || '',
            total_item_cost: item.total_item_cost || '',
            effective_from: item.effective_from || '',
            effective_to: item.effective_to || '',
            supplier_code: item.supplier_code || '',
            customer_code: item.customer_code || '',
            remarks: item.remarks || '',
            custom_data: {
                plant: trimmedPlant,
                period_from,
                period_to,
                financial_type: trimmedFinancialType,
                custom_year: trimmedCustomYear,
                custom_columns: custom_columns || [],
                ...(item.custom_data || {}),
            },
        }));

        await BuildMaster.bulkCreate(itemData);
        res.status(200).json({ message: 'Build master saved successfully', count: itemData.length, custom_columns: custom_columns || [] });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

export const loadBuildMaster = async (req: Request, res: Response): Promise<void> => {
    try {
        const { plant_name, period_from, period_to, financial_type, custom_year, financial_reporting } = req.body;

        if (!plant_name) {
            res.status(400).json({ error: 'Plant name is required' });
            return;
        }

        const trimmedPlant = String(plant_name).trim();
        const whereClause: any = { plant_name: trimmedPlant };
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_type) whereClause.financial_type = String(financial_type).trim();
        if (financial_reporting) whereClause.financial_reporting = String(financial_reporting).trim();
        if (custom_year) whereClause.custom_year = String(custom_year).trim();

        const items = await BuildMaster.findAll({ where: whereClause, order: [['id', 'ASC']] });

        let customColumns: any[] = [];
        if (items.length > 0 && (items[0] as any).custom_data) {
            const firstItemData = (items[0] as any).custom_data as any;
            if (Array.isArray(firstItemData.custom_columns)) customColumns = firstItemData.custom_columns;
        }

        res.status(200).json({ items, custom_columns: customColumns });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

