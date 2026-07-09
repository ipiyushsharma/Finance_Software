import { Request, Response } from 'express';
import { GSTOutput, GSTInput, UtilityStatement } from '../models/index';

// =====================
// SAVE GST OUTPUT
// =====================
export const saveGSTOutput = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, values } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        await GSTOutput.destroy({ where: { cin } });
        await GSTOutput.create({ cin, values: values || {} });

        res.status(200).json({ message: 'GST output saved successfully' });
    } catch (error) {
        console.error('Save GST output error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET GST OUTPUT
// =====================
export const getGSTOutput = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const data = await GSTOutput.findOne({ where: { cin } });

        if (!data) {
            res.status(404).json({ error: 'GST output not found' });
            return;
        }

        res.status(200).json(data);
    } catch (error) {
        console.error('Get GST output error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE GST INPUT
// =====================
export const saveGSTInput = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, gstin, t31, t4, t61, remarks } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        await GSTInput.destroy({ where: { cin } });
        await GSTInput.create({
            cin,
            location: location || '',
            gstin: gstin || '',
            t31: t31 || {},
            t4: t4 || {},
            t61: t61 || {},
            remarks: remarks || '',
        });

        res.status(200).json({ message: 'GST input saved successfully' });
    } catch (error) {
        console.error('Save GST input error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET GST INPUT
// =====================
export const getGSTInput = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const data = await GSTInput.findOne({ where: { cin } });

        if (!data) {
            res.status(404).json({ error: 'GST input not found' });
            return;
        }

        res.status(200).json(data);
    } catch (error) {
        console.error('Get GST input error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE UTILITY
// =====================
export const saveUtility = async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            cin, utility_type, top_info, rows_data,
            transfers, location, period_from, period_to,
            financial_reporting
        } = req.body;

        if (!cin || !utility_type) {
            res.status(400).json({ error: 'CIN and utility type are required' });
            return;
        }

        await UtilityStatement.destroy({ where: { cin, utility_type } });
        await UtilityStatement.create({
            cin,
            utility_type,
            top_info: top_info || {},
            rows_data: rows_data || {},
            transfers: transfers || {},
            location: location || '',
            period_from: period_from || null,
            period_to: period_to || null,
            financial_reporting: financial_reporting || '',
        });

        res.status(200).json({ message: 'Utility saved successfully' });
    } catch (error) {
        console.error('Save utility error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET UTILITY
// =====================
export const getUtility = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { utility_type } = req.query;

        const whereClause: any = { cin };
        if (utility_type) whereClause.utility_type = utility_type;

        const data = await UtilityStatement.findAll({ where: whereClause });
        res.status(200).json(data);
    } catch (error) {
        console.error('Get utility error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET UTILITY TYPES
// =====================
export const getUtilityTypes = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const data = await UtilityStatement.findAll({
            where: { cin },
            attributes: ['utility_type'],
        });

        const types = data.map((d: any) => d.get('utility_type'));
        res.status(200).json(types);
    } catch (error) {
        console.error('Get utility types error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};