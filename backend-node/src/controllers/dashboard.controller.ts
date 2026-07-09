import { Request, Response } from 'express';
import { DashboardSelections, Plant, GeneralInformation } from '../models/index';

// =====================
// SAVE DASHBOARD SELECTIONS
// =====================
export const saveDashboardSelections = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        // Delete existing and create new
        await DashboardSelections.destroy({ where: { cin } });

        await DashboardSelections.create({
            cin,
            location: location || '',
            period_from: period_from || null,
            period_to: period_to || null,
            financial_reporting: financial_reporting || '',
        });

        res.status(200).json({ message: 'Dashboard selections saved successfully' });
    } catch (error) {
        console.error('Save dashboard selections error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET DASHBOARD SELECTIONS
// =====================
export const getDashboardSelections = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const selections = await DashboardSelections.findOne({ where: { cin } });

        if (!selections) {
            res.status(404).json({ error: 'No dashboard selections found' });
            return;
        }

        res.status(200).json(selections);
    } catch (error) {
        console.error('Get dashboard selections error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET PLANTS
// =====================
export const getPlants = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const company = await GeneralInformation.findOne({
            where: { cin },
            include: [{ model: Plant, as: 'plants' }],
        });

        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        res.status(200).json(company.get('plants'));
    } catch (error) {
        console.error('Get plants error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET PLANTS FOR GL LEDGER - Simplified
// =====================
export const getPlantsForGLLedger = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        // Try via GeneralInformation first
        const company = await GeneralInformation.findOne({
            where: { cin },
            include: [{ model: Plant, as: 'plants' }],
        });

        if (company) {
            const plants = company.get('plants');
            if (plants && (plants as any).length > 0) {
                res.status(200).json(plants);
                return;
            }
        }

        // Fallback: Get plants directly from Plant table using company_id
        const companyRec = await GeneralInformation.findOne({ where: { cin } });
        if (companyRec) {
            const plantList = await Plant.findAll({
                where: { company_id: companyRec.get('id') },
            });
            res.status(200).json(plantList);
            return;
        }

        res.status(200).json([]);
    } catch (error) {
        console.error('Get plants for GL ledger error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET DASHBOARD SELECTIONS FOR GL LEDGER
// =====================
export const getDashboardSelectionsForGLLedger = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const selections = await DashboardSelections.findOne({ where: { cin } });

        if (!selections) {
            res.status(404).json({ error: 'No dashboard selections found' });
            return;
        }

        res.status(200).json(selections);
    } catch (error) {
        console.error('Get dashboard selections for GL ledger error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};