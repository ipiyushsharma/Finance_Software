import { Request, Response } from 'express';
import { GeneralInformation, Director, Plant, CostManagement, User } from '../models/index';
import { Op } from 'sequelize';

// =====================
// GET COMPANY INFO
// =====================
export const getCompanyInfo = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const company = await GeneralInformation.findOne({
            where: { cin },
            include: [
                { model: Director, as: 'directors' },
                { model: Plant, as: 'plants' },
                { model: CostManagement, as: 'cost_centers' },
            ],
        });

        if (company) {
            res.status(200).json(company);
            return;
        }

        // If not in GeneralInformation, check User
        const user = await User.findOne({ where: { cin } });
        if (user) {
            const defaultData = {
                cin: user.cin,
                name: user.company_name,
                email: user.email,
                corporate_address: user.corporate_address,
                registered_address: user.registered_address,
                pan: user.pan,
                reporting_period_from: null,
                reporting_period_to: null,
                head_of_costing_dept: '',
                covered_under_cost_audit: 'No',
                covered_under_cost_records: 'No',
                date_of_board_meeting: null,
                reporting_currency: 'INR',
                round_off_level: 'Actual',
                phone_no: user.phone,
                telephone: '',
                website: '',
                contact_email: '',
                emergency_contact: '',
                remarks: '',
                financial_reporting: {},
                directors: [],
                plants: [],
                cost_centers: [],
            };
            res.status(200).json(defaultData);
            return;
        }

        res.status(404).json({ error: 'Company not found' });
    } catch (error) {
        console.error('Get company info error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE COMPANY INFO
// =====================
export const saveCompanyInfo = async (req: Request, res: Response): Promise<void> => {
    try {
        const data = req.body;
        const { cin, directors, plants, ...companyData } = data;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        // Upsert company info
        const [company] = await GeneralInformation.findOrCreate({
            where: { cin },
            defaults: { cin, ...companyData },
        });

        // Update if already exists
        await company.update({ ...companyData });

        const companyId = company.get('id') as number;

        // Save Directors
        if (directors && Array.isArray(directors)) {
            await Director.destroy({ where: { company_id: companyId } });
            const directorData = directors.map((d: any) => ({
                ...d,
                company_id: companyId,
            }));
            await Director.bulkCreate(directorData);
        }

        // Save Plants
        if (plants && Array.isArray(plants)) {
            await Plant.destroy({ where: { company_id: companyId } });
            const plantData = plants.map((p: any) => ({
                ...p,
                company_id: companyId,
            }));
            await Plant.bulkCreate(plantData);
        }

        res.status(200).json({ message: 'Company info saved successfully' });
    } catch (error) {
        console.error('Save company info error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET COMPANIES
// =====================
export const getCompanies = async (req: Request, res: Response): Promise<void> => {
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

        res.status(200).json(company);
    } catch (error) {
        console.error('Get companies error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE COST CENTERS
// =====================
export const saveCostCenters = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, cost_centers, location, period_from, period_to, financial_reporting } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const companyId = company.get('id') as number;

        // Sirf request ke andar duplicate check (within same location)
        const newCodes = new Set<string>();
        const duplicates: string[] = [];

        for (const cc of cost_centers) {
            const code = (cc.code || '').trim();
            if (code) {
                if (newCodes.has(code)) {
                    duplicates.push(code);
                } else {
                    newCodes.add(code);
                }
            }
        }

        if (duplicates.length > 0) {
            res.status(400).json({
                error: 'Duplicate codes found in request',
                duplicates,
                message: `Duplicate codes: ${duplicates.join(', ')}`,
            });
            return;
        }

        // Save each cost center — update if exists (same company, same code, same location), create if not
        for (const cc of cost_centers) {
            const code = (cc.code || '').trim();
            const name = (cc.name || '').trim();
            const head = (cc.head || '').trim();
            const flag = code && name && head ? 'Green Flag' : 'Red Flag';

            const existing = await CostManagement.findOne({
                where: { 
                    company_id: companyId, 
                    code,
                    location: location || ''
                },
            });

            if (existing) {
                await existing.update({
                    name,
                    head,
                    additional_info: cc.additional_info || '',
                    flag,
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                });
            } else {
                await CostManagement.create({
                    company_id: companyId,
                    code,
                    name,
                    head,
                    additional_info: cc.additional_info || '',
                    flag,
                    location: location || '',
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                });
            }
        }

        res.status(200).json({ message: 'Cost centers saved successfully' });
    } catch (error) {
        console.error('Save cost centers error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
// =====================
// GET COST CENTERS BY HEAD
// =====================
export const getCostCentersByHead = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, head } = req.params;

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const companyId = company.get('id') as number;

        const costCenters = await CostManagement.findAll({
            where: { company_id: companyId, head },
        });

        res.status(200).json(costCenters);
    } catch (error) {
        console.error('Get cost centers error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET FILTERED COST CENTERS
// =====================
export const getFilteredCostCenters = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const companyId = company.get('id') as number;

        const whereClause: any = { company_id: companyId };

        if (location && location !== 'Consolidate' && location !== '-') {
            whereClause.location = location;
        }

        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) {
            if (financial_reporting === 'Consolidated' && (!location || location === 'Consolidate')) {
                whereClause.financial_reporting = { [Op.in]: ['Standalone', 'Consolidated'] };
            } else {
                whereClause.financial_reporting = financial_reporting;
            }
        }

        const costCenters = await CostManagement.findAll({
            where: whereClause,
        });

        res.status(200).json(costCenters);
    } catch (error) {
        console.error('Get filtered cost centers error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};