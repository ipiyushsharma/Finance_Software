import { Request, Response } from 'express';
import { ItemMaster } from '../models/index';

export const saveItemMaster = async (req: Request, res: Response): Promise<void> => {
    try {
        const { plant_name, period_from, period_to, financial_type, custom_year, financial_reporting, custom_columns, items, is_append } = req.body;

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

        if (!is_append) {
            await ItemMaster.destroy({ where: whereClause });
        }

        const itemData = items.map((item: any) => {
            let formattedDate = null;
            if (item.date) {
                try {
                    let dateStr = String(item.date).trim();
                    if (!isNaN(Number(dateStr))) {
                        const excelEpoch = new Date(1900, 0, 1);
                        const days = parseInt(dateStr) - 2;
                        const date = new Date(excelEpoch.getTime() + days * 24 * 60 * 60 * 1000);
                        formattedDate = date.toISOString().split('T')[0];
                    } else {
                        const date = new Date(dateStr);
                        if (!isNaN(date.getTime())) {
                            formattedDate = date.toISOString().split('T')[0];
                        } else {
                            const parts = dateStr.split(/[\/\-]/);
                            if (parts.length === 3) {
                                let day, month, year;
                                const partsNum = parts.map(p => parseInt(p));
                                if (partsNum[0] > 12) [day, month, year] = partsNum;
                                else [month, day, year] = partsNum;
                                formattedDate = `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                            }
                        }
                    }
                } catch {
                    formattedDate = null;
                }
            }

            const custom_values: any = item.custom_values || {};
            // If matrix was used, custom_* keys are at top level, move them to custom_values
            Object.keys(item).forEach(key => {
                if (key.startsWith('custom_') && key !== 'custom_data') {
                    custom_values[key] = item[key];
                }
            });

            return {
                plant_name: trimmedPlant,
                period_from: period_from || null,
                period_to: period_to || null,
                financial_type: trimmedFinancialType,
                custom_year: trimmedCustomYear,
                financial_reporting: trimmedFinancialReporting,
                item_code: item.item_code || '',
                item_description: item.item_description || '',
                item_type: item.item_type || '',
                item_sub_category: item.item_sub_category || '',
                hsn_sac_code: item.hsn_sac_code || '',
                make_or_buy: item.make_or_buy || '',
                base_uom: item.base_uom || '',
                purchase_uom: item.purchase_uom || '',
                inventory_uom: item.inventory_uom || '',
                conversion_factor: item.conversion_factor || '',
                date: formattedDate,
                vendor_code: (item.vendor_code || '').trim(),
                vendor_name: (item.vendor_name || '').trim(),
                customer_code: (item.customer_code || '').trim(),
                customer_name: (item.customer_name || '').trim(),
                reorder_level: item.reorder_level || '',
                reorder_qty: item.reorder_qty || '',
                reorder_amount_inr: item.reorder_amount_inr || '',
                custom_data: {
                    plant: trimmedPlant,
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_type: trimmedFinancialType,
                    custom_year: trimmedCustomYear,
                    financial_reporting: trimmedFinancialReporting,
                    custom_columns: custom_columns || [],
                    custom_values: custom_values,
                },
            };
        });

        await ItemMaster.bulkCreate(itemData);
        res.status(200).json({ message: 'Item master saved successfully', count: itemData.length, custom_columns: custom_columns || [] });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

export const loadItemMaster = async (req: Request, res: Response): Promise<void> => {
    try {
        const { plant_name, period_from, period_to, financial_type, custom_year, financial_reporting } = req.body;

        if (!plant_name) {
            res.status(400).json({ error: 'Plant name is required' });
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

        const items = await ItemMaster.findAll({ where: whereClause, order: [['id', 'ASC']] });

        const formattedItems = items.map(item => {
            const itemData: any = item.toJSON();
            let formattedDate = '';
            if (itemData.date) {
                try {
                    const date = new Date(itemData.date);
                    if (!isNaN(date.getTime())) formattedDate = date.toISOString().split('T')[0];
                } catch {}
            }

            const customValues = itemData.custom_data?.custom_values || {};

            return {
                ...itemData,
                ...customValues,
                date: formattedDate,
                customer_code: (itemData.customer_code || '').toLowerCase(),
                customer_name: (itemData.customer_name || '').toLowerCase(),
                vendor_code: (itemData.vendor_code || '').toLowerCase(),
                vendor_name: (itemData.vendor_name || '').toLowerCase(),
                reorder_level: itemData.reorder_level || '',
                reorder_qty: itemData.reorder_qty || '',
                reorder_amount_inr: itemData.reorder_amount_inr || '',
            };
        });

        let customColumns: any[] = [];
        if (formattedItems.length > 0) {
            const customData = formattedItems[0].custom_data || {};
            if (Array.isArray(customData.custom_columns)) customColumns = customData.custom_columns;
        }

        res.status(200).json({ items: formattedItems, custom_columns: customColumns });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

export const deleteAllItemMaster = async (req: Request, res: Response): Promise<void> => {
    try {
        const deletedCount = await ItemMaster.destroy({ where: {} });
        res.status(200).json({ message: 'All Item Master data deleted successfully', deleted_count: deletedCount });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

export const loadAllItemMaster = async (req: Request, res: Response): Promise<void> => {
    try {
        const { plant_name, period_from, period_to, financial_type, custom_year, financial_reporting } = req.body;

        if (!plant_name) {
            res.status(200).json({ items: [] });
            return;
        }

        const trimmedPlant = String(plant_name).trim();
        const whereClause: any = { plant_name: trimmedPlant };
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_type) whereClause.financial_type = String(financial_type).trim();
        if (financial_reporting) whereClause.financial_reporting = String(financial_reporting).trim();
        if (custom_year) whereClause.custom_year = String(custom_year).trim();

        const items = await ItemMaster.findAll({
            where: whereClause,
            attributes: ['id', 'item_code', 'item_description', 'item_type', 'base_uom'],
            order: [['id', 'ASC']],
        });

        res.status(200).json({ items });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' });
    }
};

