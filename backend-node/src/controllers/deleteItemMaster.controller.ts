import { Request, Response } from 'express';
import { ItemMaster } from '../models/index';

export const deleteItemsFromMaster = async (req: Request, res: Response): Promise<void> => {
    try {
        const { plant_name, period_from, period_to, financial_type, financial_reporting, item_ids } = req.body;

        if (!plant_name || !item_ids || !Array.isArray(item_ids)) {
            res.status(400).json({ error: 'Plant name and item_ids array are required' });
            return;
        }

        const whereClause: any = {
            id: item_ids,
            plant_name,
        };
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_type) whereClause.financial_type = financial_type;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const deleted = await ItemMaster.destroy({ where: whereClause });
        res.status(200).json({ message: 'Items deleted successfully', count: deleted });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

