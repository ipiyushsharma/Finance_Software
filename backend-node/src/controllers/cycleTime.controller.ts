import { Request, Response } from 'express';
import { CycleTime } from '../models/index';

export const saveCycleTime = async (req: Request, res: Response): Promise<void> => {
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

        await CycleTime.destroy({ where: whereClause });

        const itemData = items.map((item: any) => ({
            plant_name: trimmedPlant,
            period_from: period_from || null,
            period_to: period_to || null,
            financial_type: trimmedFinancialType,
            custom_year: trimmedCustomYear,
            financial_reporting: trimmedFinancialReporting,
            routing_id: item.routing_id || '',
            fg_item_code: item.fg_item_code || '',
            fg_desc: item.fg_desc || '',
            operation_seq: item.operation_seq || '',
            operation_code: item.operation_code || '',
            operation_description: item.operation_description || '',
            operation_uom: item.operation_uom || '',
            work_center_code: item.work_center_code || '',
            machine_setup_time_min: item.machine_setup_time_min || '',
            standard_machine_process_time_min: item.standard_machine_process_time_min || '',
            standard_labour_time_min: item.standard_labour_time_min || '',
            total_time_min: item.total_time_min || '',
            labour_category: item.labour_category || '',
            quality_check: item.quality_check || '',
            effective_from: item.effective_from || '',
            effective_to: item.effective_to || '',
            remarks: item.remarks || '',
            custom_data: {
                plant: trimmedPlant,
                period_from,
                period_to,
                financial_type: trimmedFinancialType,
                custom_year: trimmedCustomYear,
                financial_reporting: trimmedFinancialReporting,
                custom_columns: custom_columns || [],
                ...(item.custom_data || {}),
            },
        }));

        await CycleTime.bulkCreate(itemData);
        res.status(200).json({ message: 'Cycle time saved successfully', count: itemData.length, custom_columns: custom_columns || [] });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

export const loadCycleTime = async (req: Request, res: Response): Promise<void> => {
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

        const items = await CycleTime.findAll({ where: whereClause, order: [['id', 'ASC']] });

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

