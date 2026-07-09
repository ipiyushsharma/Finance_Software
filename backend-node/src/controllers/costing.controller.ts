import { Request, Response } from 'express';
import sequelize from '../config/database';
import {
    BasisOfAllocation,
    BasisOfApportionment,
    VariableOfApportionment,
    PrimaryAllocation,
    PrimaryAllocationData,
    GLCosting,
    PrimaryDistribution,
    CostGroup,
    CostGroupWithCostCenter,
    GeneralInformation,
    DashboardSelections,
    GLLedgerMapping,
    CostSummary,
    Absorption,
    AbsorptionBase,
    InventoryManagement
} from '../models/index';
import { DataTypes, Op } from 'sequelize';

// =====================
// GET BASIS ALLOCATIONS
// =====================
export const getBasisAllocations = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { company_id: company.get('id') };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const allocations = await BasisOfAllocation.findAll({
            where: whereClause,
        });

        res.status(200).json(allocations);
    } catch (error) {
        console.error('Get basis allocations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE BASIS ALLOCATIONS
// =====================
export const saveBasisAllocations = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, allocations } = req.body;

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

        if (allocations && Array.isArray(allocations)) {
            await BasisOfAllocation.destroy({ 
                where: { 
                    company_id: companyId,
                    location: location || '',
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                } 
            });
            const allocationData = allocations.map((a: any) => ({
                ...a,
                company_id: companyId,
                location: location || '',
                period_from: period_from || null,
                period_to: period_to || null,
                financial_reporting: financial_reporting || '',
            }));
            await BasisOfAllocation.bulkCreate(allocationData);
        }

        res.status(200).json({ message: 'Basis allocations saved successfully' });
    } catch (error) {
        console.error('Save basis allocations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET BASIS APPORTIONMENT
// =====================
export const getBasisApportionment = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { company_id: company.get('id') };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const apportionment = await BasisOfApportionment.findAll({
            where: whereClause,
        });

        res.status(200).json(apportionment);
    } catch (error) {
        console.error('Get basis apportionment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE BASIS APPORTIONMENT
// =====================
export const saveBasisApportionment = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, apportionment } = req.body;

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

        if (apportionment && Array.isArray(apportionment)) {
            await BasisOfApportionment.destroy({ 
                where: { 
                    company_id: companyId,
                    location: location || '',
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                } 
            });
            const apportionmentData = apportionment.map((a: any) => ({
                ...a,
                company_id: companyId,
                location: location || '',
                period_from: period_from || null,
                period_to: period_to || null,
                financial_reporting: financial_reporting || '',
            }));
            await BasisOfApportionment.bulkCreate(apportionmentData);
        }

        res.status(200).json({ message: 'Basis apportionment saved successfully' });
    } catch (error) {
        console.error('Save basis apportionment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET VARIABLE PARENTS
// =====================
export const getVariableParents = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { company_id: company.get('id') };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const parents = await VariableOfApportionment.findAll({
            where: whereClause,
        });

        res.status(200).json(parents);
    } catch (error) {
        console.error('Get variable parents error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET VARIABLE BY HEAD BASE
// =====================
export const getVariableByHeadBase = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, head, base } = req.params;

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { 
            company_id: company.get('id'),
            head,
            parent_base: base,
        };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const variable = await VariableOfApportionment.findAll({
            where: whereClause,
        });

        res.status(200).json(variable);
    } catch (error) {
        console.error('Get variable by head base error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET VARIABLE BY PARENT
// =====================
export const getVariableByParent = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { parent_code, parent_base } = req.body;

        const company = await GeneralInformation.findOne({ where: { cin } });
        if (!company) {
            res.status(404).json({ error: 'Company not found' });
            return;
        }

        const { location, period_from, period_to, financial_reporting } = req.body;

        const whereClause: any = {
            company_id: company.get('id'),
            parent_code,
            parent_base,
        };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const variable = await VariableOfApportionment.findAll({
            where: whereClause,
        });

        res.status(200).json(variable);
    } catch (error) {
        console.error('Get variable by parent error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE VARIABLE APPORTIONMENT
// =====================
export const saveVariableApportionment = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, selected_data, variable_apportionment } = req.body;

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
        const dashboard = await DashboardSelections.findOne({ where: { cin } });

        const ctx = {
            location: dashboard?.get('location') || '',
            period_from: dashboard?.get('period_from') || null,
            period_to: dashboard?.get('period_to') || null,
            financial_reporting: dashboard?.get('financial_reporting') || '',
        };

        // Django ki tarah selected_data se parent_code aur parent_base lo
        const parent_code = selected_data?.[0]?.code || '';
        const parent_base = selected_data?.[0]?.base || '';

        if (!Array.isArray(variable_apportionment)) {
            res.status(400).json({ error: 'variable_apportionment array required' });
            return;
        }

        for (const vap of variable_apportionment) {
            const pct = vap.percent_variable_of_bases
                ? parseFloat(String(vap.percent_variable_of_bases).replace('%', '').trim())
                : null;

            const existing = await VariableOfApportionment.findOne({
                where: {
                    company_id: companyId,
                    parent_code,
                    parent_base,
                    code: vap.code || '',
                    location: ctx.location,
                    period_from: ctx.period_from,
                    period_to: ctx.period_to,
                    financial_reporting: ctx.financial_reporting
                },
            });

            if (existing) {
                await existing.update({
                    head: vap.head || '',
                    name: vap.name || '',
                    additional_info: vap.additional_info || '',
                    variable_of_bases: vap.variable_of_bases || '',
                    percent_variable_of_bases: pct,
                    flag: vap.flag || 'Red Flag',
                    ...ctx,
                });
            } else {
                await VariableOfApportionment.create({
                    company_id: companyId,
                    parent_code,
                    parent_base,
                    head: vap.head || '',
                    code: vap.code || '',
                    name: vap.name || '',
                    additional_info: vap.additional_info || '',
                    variable_of_bases: vap.variable_of_bases || '',
                    percent_variable_of_bases: pct,
                    flag: vap.flag || 'Red Flag',
                    ...ctx,
                });
            }
        }

        res.status(200).json({ message: 'Variable apportionment saved successfully' });
    } catch (error) {
        console.error('Save variable apportionment error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE PRIMARY ALLOCATION
// =====================
export const savePrimaryAllocation = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, allocations } = req.body;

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

        if (allocations && Array.isArray(allocations)) {
            await PrimaryAllocation.destroy({ where: { company_id: companyId } });
            const allocationData = allocations.map((a: any) => ({
                ...a,
                company_id: companyId,
            }));
            await PrimaryAllocation.bulkCreate(allocationData);
        }

        res.status(200).json({ message: 'Primary allocation saved successfully' });
    } catch (error) {
        console.error('Save primary allocation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET PRIMARY ALLOCATION DATA
// =====================
export const getPrimaryAllocationData = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { gl_code, allocation_base, location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { cin };
        if (gl_code) whereClause.gl_code = gl_code;
        if (allocation_base) whereClause.base = allocation_base;

        if (location && location !== 'Consolidate') {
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

        let data;
        if (location === 'Consolidate') {
            // Return all records for the CIN and filters, ignoring location
            data = await PrimaryAllocationData.findAll({ where: whereClause });
        } else {
            data = await PrimaryAllocationData.findAll({ where: whereClause });
        }

        res.status(200).json({ data: data, total: data.length });
    } catch (error) {
        console.error('Get primary allocation data error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE PRIMARY ALLOCATION DATA
// =====================
export const savePrimaryAllocationData = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, primary_allocation } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const dashboard = await DashboardSelections.findOne({ where: { cin } });
        
        // Helper to get non-empty value
        const getVal = (bodyVal: any, dbVal: any, fallback: any = '') => {
            if (bodyVal !== undefined && bodyVal !== null && bodyVal !== '') return bodyVal;
            if (dbVal !== undefined && dbVal !== null && dbVal !== '') return dbVal;
            return fallback;
        };

        const ctx = {
            location: getVal(req.body.location, dashboard?.get('location')),
            period_from: getVal(req.body.period_from, dashboard?.get('period_from'), null),
            period_to: getVal(req.body.period_to, dashboard?.get('period_to'), null),
            financial_reporting: getVal(req.body.financial_reporting, dashboard?.get('financial_reporting')),
        };

        if (primary_allocation && Array.isArray(primary_allocation) && primary_allocation.length > 0) {
            const gl_code = primary_allocation[0].gl_code;
            const base = primary_allocation[0].base;

            // Delete existing records only for this GL code AND context to allow incremental saves without affecting other plants
            await PrimaryAllocationData.destroy({ 
                where: { 
                    cin, 
                    gl_code,
                    base, // Also filter by base
                    location: ctx.location,
                    period_from: ctx.period_from,
                    period_to: ctx.period_to,
                    financial_reporting: ctx.financial_reporting
                } 
            });
            
            const allocationData = primary_allocation.map((d: any) => ({
                ...d,
                cin,
                ...ctx,
            }));
            await PrimaryAllocationData.bulkCreate(allocationData);
        }

        res.status(200).json({ message: 'Primary allocation data saved successfully' });
    } catch (error) {
        console.error('Save primary allocation data error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE GL COSTING
// =====================
export const saveGLCosting = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, gl_costing, location, period_from, period_to, financial_reporting } = req.body;  // data → gl_costing

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const dashboard = await DashboardSelections.findOne({ where: { cin } });

        const getVal = (bodyVal: any, dbVal: any, fallback: any = '') => {
            if (bodyVal !== undefined && bodyVal !== null && bodyVal !== '') return bodyVal;
            if (dbVal !== undefined && dbVal !== null && dbVal !== '') return dbVal;
            return fallback;
        };

        const ctx = {
            location: getVal(location, dashboard?.get('location')),
            period_from: getVal(period_from, dashboard?.get('period_from'), null),
            period_to: getVal(period_to, dashboard?.get('period_to'), null),
            financial_reporting: getVal(financial_reporting, dashboard?.get('financial_reporting')),
        };

        if (!Array.isArray(gl_costing) || gl_costing.length === 0) {
            res.status(400).json({ error: 'gl_costing array is required' });
            return;
        }

        // Delete existing for this specific context only
        await GLCosting.destroy({ 
            where: { 
                cin,
                location: ctx.location,
                period_from: ctx.period_from,
                period_to: ctx.period_to,
                financial_reporting: ctx.financial_reporting
            } 
        });

        // Bulk create in chunks of 1000
        const CHUNK = 1000;
        const records = gl_costing.map((item: any) => {
            const allFilled = !!(
                String(item.gl_code || '').trim() &&
                String(item.gl_desc || '').trim() &&
                String(item.cost_centre || '').trim() &&
                String(item.amount || '').trim() &&
                String(item.head || '').trim() &&
                String(item.dept || '').trim()
            );
            return {
                cin,
                gl_code: String(item.gl_code || '').trim(),
                gl_desc: String(item.gl_desc || '').trim(),
                cost_centre: String(item.cost_centre || '').trim(),
                name: String(item.name || '').trim(),
                amount: parseFloat(String(item.amount || '0').replace(/,/g, '')) || 0,
                head: String(item.head || '').trim(),
                dept: String(item.dept || '').trim(),
                flag: allFilled ? 'Green Flag' : 'Red Flag',
                ...ctx,
            };
        });

        let saved = 0;
        for (let i = 0; i < records.length; i += CHUNK) {
            await GLCosting.bulkCreate(records.slice(i, i + CHUNK));
            saved += Math.min(CHUNK, records.length - i);
            console.log(`GL Costing saved: ${saved}/${records.length}`);
        }

        res.status(200).json({ 
            message: `GL Costing saved. Total: ${saved}`,
            count: saved 
        });
    } catch (error) {
        console.error('Save GL costing error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET GL COSTING
// =====================
export const getGLCosting = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { cin };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) {
            if (financial_reporting === 'Consolidated' && (!location || location === 'Consolidate')) {
                whereClause.financial_reporting = { [Op.in]: ['Standalone', 'Consolidated'] };
            } else {
                whereClause.financial_reporting = financial_reporting;
            }
        }

        const data = await GLCosting.findAll({ where: whereClause });
        res.status(200).json(data);
    } catch (error) {
        console.error('Get GL costing error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};


// =====================
// GET GL DISTRIBUTION  
// =====================
export const getGLCostingDistribution = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { cin };
        
        // Apply dashboard filters if provided
        if (location && location !== 'Consolidate') {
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

        console.log(`[getGLCostingDistribution] Fetching for CIN=${cin}, filters=`, whereClause);

        const records = await GLCosting.findAll({
            where: whereClause,
            order: [['gl_code', 'ASC']],
        });

        if (!records.length) {
            console.log(`[getGLCostingDistribution] No records found for CIN=${cin} with filters`);
            res.status(200).json({ data: [], cost_centres: [], head_structure: [], total: 0 });
            return;
        }

        // Head → Cost Centre structure banao
        const headCCMap: Record<string, { code: string; dept: string; name: string }[]> = {};
        const deptMap: Record<string, string> = {};
        const nameMap: Record<string, string> = {};

        for (const rec of records) {
            const cc = String(rec.get('cost_centre') || '');
            const head = String(rec.get('head') || 'Unknown');
            const dept = String(rec.get('dept') || '');
            const name = String(rec.get('name') || '');

            if (!cc) continue;
            if (!deptMap[cc]) deptMap[cc] = dept;
            if (!nameMap[cc]) nameMap[cc] = name;

            if (!headCCMap[head]) headCCMap[head] = [];
            if (!headCCMap[head].some(x => x.code === cc)) {
                headCCMap[head].push({ code: cc, dept, name });
            }
        }

        const allCostCentres = Object.values(headCCMap).flat().map(x => x.code);

        // GL totals
        const glTotalsMap: Record<string, { gl_desc: string; total: number }> = {};
        const distMap: Record<string, Record<string, number>> = {};

        for (const rec of records) {
            const gl = String(rec.get('gl_code') || '');
            const cc = String(rec.get('cost_centre') || '');
            const amount = parseFloat(String(rec.get('amount') || '0'));
            const gl_desc = String(rec.get('gl_desc') || '');

            if (!glTotalsMap[gl]) glTotalsMap[gl] = { gl_desc, total: 0 };
            glTotalsMap[gl].total += amount;

            if (!distMap[gl]) distMap[gl] = {};
            distMap[gl][cc] = (distMap[gl][cc] || 0) + amount;
        }

        // Rows banao
        const rows = Object.entries(glTotalsMap).map(([gl_code, val]) => ({
            gl_code,
            account_group: '',
            account_description: val.gl_desc,
            amount: val.total,
            cost_centre_amounts: Object.fromEntries(
                allCostCentres.map(cc => [cc, distMap[gl_code]?.[cc] || 0])
            ),
        }));

        // CC column totals
        const ccColumnTotals: Record<string, number> = {};
        for (const cc of allCostCentres) {
            ccColumnTotals[cc] = records
                .filter(r => String(r.get('cost_centre')) === cc)
                .reduce((sum, r) => sum + parseFloat(String(r.get('amount') || '0')), 0);
        }

        // Head structure
        const headStructure = Object.entries(headCCMap).map(([head, ccs]) => ({
            head,
            cost_centres: ccs.map(item => ({
                code: item.code,
                dept: item.dept,
                name: item.name,
                column_total: ccColumnTotals[item.code] || 0,
            })),
        }));

        res.status(200).json({
            data: rows,
            cost_centres: allCostCentres,
            head_structure: headStructure,
            total: rows.length,
        });
    } catch (error) {
        console.error('Get GL costing distribution error:', error);
        res.status(500).json({ error: 'Internal server error', details: error instanceof Error ? error.message : String(error) });
    }
};

// =====================
// SAVE PRIMARY DISTRIBUTION
// =====================
export const savePrimaryDistribution = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, records, is_first_chunk } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const dashboard = await DashboardSelections.findOne({ where: { cin } });
        const ctx = {
            location: location || dashboard?.get('location') || '',
            period_from: period_from || dashboard?.get('period_from') || null,
            period_to: period_to || dashboard?.get('period_to') || null,
            financial_reporting: financial_reporting || dashboard?.get('financial_reporting') || '',
        };

        // Ensure new column exists before inserts
        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'users_primarydistribution';
        const tableDef = await queryInterface.describeTable(tableName);
        if (!tableDef.cost_group_gl) {
            await queryInterface.addColumn(tableName, 'cost_group_gl', {
                type: DataTypes.STRING(255),
                allowNull: true,
                defaultValue: '',
            });
        }
        if (!tableDef.cc_column_parent_total) {
            await queryInterface.addColumn(tableName, 'cc_column_parent_total', {
                type: DataTypes.DECIMAL(30, 5),
                allowNull: true,
                defaultValue: 0,
            });
        }

        // Sirf pehle chunk mein delete karo - but filter by context
        if (is_first_chunk === true || is_first_chunk === undefined) {
            await PrimaryDistribution.destroy({ 
                where: { 
                    cin,
                    location: ctx.location,
                    period_from: ctx.period_from,
                    period_to: ctx.period_to,
                    financial_reporting: ctx.financial_reporting
                } 
            });
            console.log(`[PrimaryDistribution] Deleted old records for CIN=${cin}, location=${ctx.location}`);
        }

        if (!Array.isArray(records) || records.length === 0) {
            res.status(200).json({ message: 'No records to save', count: 0 });
            return;
        }

        const objs = records.map((r: any) => ({
            cin,
            gl_code: String(r.gl_code || '').slice(0, 100),
            account_description: String(r.account_description || ''),
            account_group: String(r.account_group || '').slice(0, 100),
            amount: parseFloat(String(r.amount || '0').replace(/,/g, '')) || 0,
            cost_group: String(r.cost_group || '').slice(0, 255),
            cost_group_gl: String(r.cost_group_gl || '').slice(0, 255),
            cc_code: String(r.cc_code || '').slice(0, 100),
            cc_name: String(r.cc_name || '').slice(0, 255),
            cc_dept: String(r.cc_dept || '').slice(0, 255),
            cc_head: String(r.cc_head || '').slice(0, 255),
            cc_amount: parseFloat(String(r.cc_amount || '0').replace(/,/g, '')) || 0,
            cc_column_total: parseFloat(String(r.cc_column_total || '0').replace(/,/g, '')) || 0,
            cc_column_parent_total: parseFloat(String(r.cc_column_parent_total || r.cc_column_total || '0').replace(/,/g, '')) || 0,
            row_total: parseFloat(String(r.row_total || '0').replace(/,/g, '')) || 0,
            adjustment: String(r.adjustment || '').slice(0, 50),
            checked: String(r.checked || '').slice(0, 20),
            ...ctx,
        }));

        const CHUNK = 500;
        let saved = 0;
        for (let i = 0; i < objs.length; i += CHUNK) {
            await PrimaryDistribution.bulkCreate(objs.slice(i, i + CHUNK));
            saved += Math.min(CHUNK, objs.length - i);
        }

        console.log(`[PrimaryDistribution] Saved ${saved} records for CIN=${cin}`);
        res.status(200).json({ message: `Saved ${saved} records`, count: saved });

    } catch (error) {
        console.error('Save primary distribution error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET PRIMARY DISTRIBUTION
// =====================
export const getPrimaryDistribution = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;
        const whereClause: any = { cin };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) {
            if (financial_reporting === 'Consolidated' && (!location || location === 'Consolidate')) {
                whereClause.financial_reporting = { [Op.in]: ['Standalone', 'Consolidated'] };
            } else {
                whereClause.financial_reporting = financial_reporting;
            }
        }
        const data = await PrimaryDistribution.findAll({ where: whereClause });
        res.status(200).json({ data: data, total: data.length });
    } catch (error) {
        console.error('Get primary distribution error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE COST GROUP
// =====================
export const saveCostGroup = async (req: Request, res: Response): Promise<void> => {
    try {
        console.log('Starting saveCostGroup...');
        const { cin, location, period_from, period_to, financial_reporting, data, extra_amount_columns } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        if (data && Array.isArray(data)) {
            const queryInterface = sequelize.getQueryInterface();
            const tableName = 'users_costgroup';
            
            console.log('Checking for dynamic columns...');
            const tableDef = await queryInterface.describeTable(tableName);

            const dynamicAmountKeys = new Set<string>();
            if (Array.isArray(extra_amount_columns)) {
                for (const c of extra_amount_columns) {
                    const key = String(c?.key || '').trim();
                    if (/^amount_\d+$/.test(key)) dynamicAmountKeys.add(key);
                }
            }
            for (const row of data) {
                Object.keys(row || {}).forEach((k) => {
                    if (/^amount_\d+$/.test(k)) dynamicAmountKeys.add(k);
                });
            }

            for (const col of dynamicAmountKeys) {
                if (!tableDef[col]) {
                    console.log(`Adding missing column: ${col}`);
                    await queryInterface.addColumn(tableName, col, {
                        type: DataTypes.DECIMAL(20, 2),
                        allowNull: true,
                        defaultValue: 0,
                    });
                }
            }

            console.log('Deleting existing records for context...');
            await CostGroup.destroy({ 
                where: { 
                    cin,
                    location: location || '',
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                } 
            });

            console.log(`Preparing ${data.length} rows for insertion...`);
            const costGroupData = data.map((d: any) => {
                const row: Record<string, any> = {
                    cin,
                    gl_code: String(d.gl_code || '').trim(),
                    gl_desc: String(d.gl_desc || '').trim(),
                    head1: String(d.head1 || '').trim(),
                    head2: String(d.head2 || '').trim(),
                    cost_group: String(d.cost_group || '').trim(),
                    sub_cost_group: String(d.sub_cost_group || '').trim(),
                    amount: parseFloat(String(d.amount || '0').replace(/,/g, '')) || 0,
                    flag: String(d.flag || '').trim() || 'Red Flag',
                    location: location || '',
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                };

                for (const key of dynamicAmountKeys) {
                    row[key] = parseFloat(String(d[key] || '0').replace(/,/g, '')) || 0;
                }
                return row;
            });

            // Using raw query for bulk insert to support dynamic columns without model definition
            if (costGroupData.length > 0) {
                console.log(`Executing bulk insert for ${costGroupData.length} rows...`);
                // Chunk the data to avoid "too many placeholders" or "packet too large" errors
                const chunkSize = 100;
                for (let i = 0; i < costGroupData.length; i += chunkSize) {
                    const chunk = costGroupData.slice(i, i + chunkSize);
                    console.log(`Inserting chunk ${Math.floor(i / chunkSize) + 1} of ${Math.ceil(costGroupData.length / chunkSize)}`);
                    try {
                        await queryInterface.bulkInsert(tableName, chunk);
                    } catch (chunkError) {
                        console.error(`Error in chunk ${i}:`, chunkError);
                        throw chunkError;
                    }
                }
            }
        }

        console.log('Save completed successfully.');
        res.status(200).json({ message: 'Cost group saved successfully' });
    } catch (error: any) {
        console.error('Save cost group error:', error);
        res.status(500).json({ 
            error: 'Internal server error', 
            details: error?.message || String(error),
            stack: error?.stack
        });
    }
};

// =====================
// GET COST GROUP
// =====================
export const getCostGroup = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        const queryInterface = sequelize.getQueryInterface();
        const tableDef = await queryInterface.describeTable('users_costgroup');
        const dynamicAmountColumns = Object.keys(tableDef)
            .filter((col) => /^amount_\d+$/.test(col))
            .sort((a, b) => Number(a.split('_')[1]) - Number(b.split('_')[1]));

        const whereClause: any = { cin };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const data = await CostGroup.findAll({ where: whereClause, raw: true });
        res.status(200).json({
            rows: data,
            extra_amount_columns: dynamicAmountColumns.map((col, idx) => ({
                key: col,
                header: `Amount${idx + 1}`,
            })),
        });
    } catch (error) {
        console.error('Get cost group error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE COST GROUP WITH COST CENTER
// =====================
export const saveCostGroupWithCostCenter = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, data, extra_columns } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        if (data && Array.isArray(data)) {
            const queryInterface = sequelize.getQueryInterface();
            const tableName = 'users_costgroup_costcenter';
            const tableDef = await queryInterface.describeTable(tableName);

            const dynamicKeys = new Set<string>();
            if (Array.isArray(extra_columns)) {
                for (const c of extra_columns) {
                    const key = String(c?.key || '').trim();
                    if (/^extra_\d+$/.test(key)) dynamicKeys.add(key);
                }
            }
            for (const row of data) {
                Object.keys(row || {}).forEach((k) => {
                    if (/^extra_\d+$/.test(k)) dynamicKeys.add(k);
                });
            }

            for (const col of dynamicKeys) {
                if (!tableDef[col]) {
                    await queryInterface.addColumn(tableName, col, {
                        type: DataTypes.TEXT,
                        allowNull: true,
                    });
                }
            }

            await CostGroupWithCostCenter.destroy({
                where: {
                    cin,
                    location: location || '',
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                }
            });

            const rows = data.map((d: any) => {
                const row: Record<string, any> = {
                    cin,
                    cost_center_code: String(d.cost_center_code || '').trim(),
                    cost_center_name: String(d.cost_center_name || '').trim(),
                    cost_center_head: String(d.cost_center_head || '').trim(),
                    cost_center_dept: String(d.cost_center_dept || '').trim(),
                    cost_group: String(d.cost_group || '').trim(),
                    sub_cost_group: String(d.sub_cost_group || '').trim(),
                    flag: String(d.flag || '').trim() || 'Red Flag',
                    location: location || '',
                    period_from: period_from || null,
                    period_to: period_to || null,
                    financial_reporting: financial_reporting || '',
                    created_at: new Date(),
                };

                for (const key of dynamicKeys) {
                    row[key] = String(d[key] || '');
                }
                return row;
            });

            await queryInterface.bulkInsert(tableName, rows);
        }

        res.status(200).json({ message: 'Cost group with cost center saved successfully' });
    } catch (error) {
        console.error('Save cost group with cost center error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET COST GROUP WITH COST CENTER
// =====================
export const getCostGroupWithCostCenter = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        const queryInterface = sequelize.getQueryInterface();
        const tableDef = await queryInterface.describeTable('users_costgroup_costcenter');
        const dynamicColumns = Object.keys(tableDef)
            .filter((col) => /^extra_\d+$/.test(col))
            .sort((a, b) => Number(a.split('_')[1]) - Number(b.split('_')[1]));

        const whereClause: any = { cin };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const data = await CostGroupWithCostCenter.findAll({ where: whereClause, raw: true });
        res.status(200).json({
            rows: data,
            extra_columns: dynamicColumns.map((col, idx) => ({
                key: col,
                header: `Extra ${idx + 1}`,
            })),
        });
    } catch (error) {
        console.error('Get cost group with cost center error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET GL LEDGER MAPPING
// =====================
export const getGLLedgerMapping = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = { };
        if (location && location !== 'Consolidate') whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const data = await GLLedgerMapping.findAll({ 
            where: whereClause,
            order: [['gl_code', 'ASC']]
        });
        res.status(200).json(data);
    } catch (error) {
        console.error('Get GL ledger mapping error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE COST SUMMARY
// =====================
export const saveCostSummary = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, rows } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        if (!Array.isArray(rows)) {
            res.status(400).json({ error: 'rows array is required' });
            return;
        }

        // Ensure table exists
        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'users_cost_summary';
        const existingTables = await queryInterface.showAllTables();
        const hasTable = existingTables.map((t) => String(t)).includes(tableName);

        if (!hasTable) {
            await queryInterface.createTable(tableName, {
                id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
                cin: { type: DataTypes.STRING(21), allowNull: false },
                cost_group: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                primary_amount: { type: DataTypes.DECIMAL(30, 5), allowNull: false, defaultValue: 0 },
                secondary_amount: { type: DataTypes.DECIMAL(30, 5), allowNull: false, defaultValue: 0 },
                other_amount: { type: DataTypes.DECIMAL(30, 5), allowNull: false, defaultValue: 0 },
                total_amount: { type: DataTypes.DECIMAL(30, 5), allowNull: false, defaultValue: 0 },
                location: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                period_from: { type: DataTypes.DATEONLY, allowNull: true },
                period_to: { type: DataTypes.DATEONLY, allowNull: true },
                financial_reporting: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
                created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
            });
        }

        // Delete existing for context
        await CostSummary.destroy({
            where: {
                cin,
                location: location || '',
                period_from: period_from || null,
                period_to: period_to || null,
                financial_reporting: financial_reporting || '',
            },
        });

        if (rows.length === 0) {
            res.status(200).json({ message: 'No rows to save', count: 0 });
            return;
        }

        const insertRows = rows.map((r: any) => ({
            cin,
            cost_group: String(r.costGroup || '').trim(),
            primary_amount: parseFloat(String(r.primaryAmount ?? 0)) || 0,
            secondary_amount: parseFloat(String(r.secondaryAmount ?? 0)) || 0,
            other_amount: parseFloat(String(r.otherAmount ?? 0)) || 0,
            total_amount: parseFloat(String(r.totalAmount ?? 0)) || 0,
            location: location || '',
            period_from: period_from || null,
            period_to: period_to || null,
            financial_reporting: financial_reporting || '',
        }))

        await CostSummary.bulkCreate(insertRows)

        res.status(200).json({
            message: 'Cost summary saved successfully',
            count: insertRows.length,
        });
    } catch (error) {
        console.error('Save cost summary error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ABSORPTION
// =====================
export const saveAbsorption = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, rows } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        if (!Array.isArray(rows)) {
            res.status(400).json({ error: 'rows array is required' });
            return;
        }

        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'users_absorption';
        const existingTables = await queryInterface.showAllTables();
        const hasTable = existingTables.map((t) => String(t)).includes(tableName);

        if (!hasTable) {
            await queryInterface.createTable(tableName, {
                id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
                cin: { type: DataTypes.STRING(21), allowNull: false },
                sr_no: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
                item_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                item_category_segment: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_uom: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_hsn_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                opening_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                opening_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                purchase_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                purchase_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                production_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                production_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_in_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_in_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                captive_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                captive_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_out_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_out_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                other_adjustment_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                other_adjustment_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_domestic_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_domestic_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_export_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_export_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                closing_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                closing_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                check_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                check_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_raw_material: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_labour_employee: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_utility: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_overheads: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_wip: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_scrap: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_primary_packing: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_admin_corp: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_sd: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_interest: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_1_material_consumed: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_2_process_material: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_3_utilities: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_4_direct_employee_cost: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_5_direct_expenses: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_6_consumable_stores_spares: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_7_repair_maintenance: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_8_quality_control_expenses: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_9_research_development: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_10_technical_knowhow_royalty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_11_depreciation_amortization: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_12_other_production_overheads: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_13_industry_specific_operating_expenses: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_14_total_1_to_13: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_15_increase_decrease_wip: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_16_credits_for_recoveries: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_17_primary_packing_cost: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_18_cost_of_production_operations: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_19_cost_of_finished_goods_purchased: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_20_total_cost_of_production_purchase: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_21_increase_decrease_finished_goods_stock: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_22_self_captive_consumption: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_23_other_adjustment: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_24_cost_production_operation_of_product_sold: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_25_administrative_overheads: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_26_secondary_packing_cost: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_27_selling_distribution_overheads: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_28_cost_of_sales_before_finance_charges: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_29_finance_cost: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_30_cost_of_sales: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_31_net_sales_realization: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                oh_32_margin: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                location: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                period_from: { type: DataTypes.DATEONLY, allowNull: true },
                period_to: { type: DataTypes.DATEONLY, allowNull: true },
                financial_reporting: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
                created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
            });
        }

        await Absorption.destroy({
            where: {
                cin,
                location: location || '',
                period_from: period_from || null,
                period_to: period_to || null,
                financial_reporting: financial_reporting || '',
            },
        });

        if (rows.length === 0) {
            res.status(200).json({ message: 'No rows to save', count: 0 });
            return;
        }

        const insertRows = rows.map((row: any) => ({
            cin,
            location: location || '',
            period_from: period_from || null,
            period_to: period_to || null,
            financial_reporting: financial_reporting || '',
            sr_no: String(row.sr_no || row.srNo || ''),
            item_code: String(row.item_code || ''),
            item_description: String(row.item_description || ''),
            item_category_segment: String(row.item_category_segment || ''),
            item_uom: String(row.item_uom || ''),
            item_hsn_code: String(row.item_hsn_code || ''),
            opening_qty: String(row.opening_qty || ''),
            opening_value: String(row.opening_value || ''),
            purchase_qty: String(row.purchase_qty || ''),
            purchase_value: String(row.purchase_value || ''),
            production_qty: String(row.production_qty || ''),
            production_value: String(row.production_value || ''),
            stock_transfer_in_qty: String(row.stock_transfer_in_qty || ''),
            stock_transfer_in_value: String(row.stock_transfer_in_value || ''),
            captive_qty: String(row.captive_qty || ''),
            captive_value: String(row.captive_value || ''),
            stock_transfer_out_qty: String(row.stock_transfer_out_qty || ''),
            stock_transfer_out_value: String(row.stock_transfer_out_value || ''),
            other_adjustment_qty: String(row.other_adjustment_qty || ''),
            other_adjustment_value: String(row.other_adjustment_value || ''),
            sales_domestic_qty: String(row.sales_domestic_qty || ''),
            sales_domestic_value: String(row.sales_domestic_value || ''),
            sales_export_qty: String(row.sales_export_qty || ''),
            sales_export_value: String(row.sales_export_value || ''),
            closing_qty: String(row.closing_qty || ''),
            closing_value: String(row.closing_value || ''),
            check_qty: String(row.check_qty || ''),
            check_value: String(row.check_value || ''),
            basis_raw_material: String(row.basis_raw_material || ''),
            basis_labour_employee: String(row.basis_labour_employee || ''),
            basis_utility: String(row.basis_utility || ''),
            basis_overheads: String(row.basis_overheads || ''),
            basis_wip: String(row.basis_wip || ''),
            basis_scrap: String(row.basis_scrap || ''),
            basis_primary_packing: String(row.basis_primary_packing || ''),
            basis_admin_corp: String(row.basis_admin_corp || ''),
            basis_sd: String(row.basis_sd || ''),
            basis_interest: String(row.basis_interest || ''),
            oh_1_material_consumed: String(row.oh_1_material_consumed || ''),
            oh_2_process_material: String(row.oh_2_process_material || ''),
            oh_3_utilities: String(row.oh_3_utilities || ''),
            oh_4_direct_employee_cost: String(row.oh_4_direct_employee_cost || ''),
            oh_5_direct_expenses: String(row.oh_5_direct_expenses || ''),
            oh_6_consumable_stores_spares: String(row.oh_6_consumable_stores_spares || ''),
            oh_7_repair_maintenance: String(row.oh_7_repair_maintenance || ''),
            oh_8_quality_control_expenses: String(row.oh_8_quality_control_expenses || ''),
            oh_9_research_development: String(row.oh_9_research_development || ''),
            oh_10_technical_knowhow_royalty: String(row.oh_10_technical_knowhow_royalty || ''),
            oh_11_depreciation_amortization: String(row.oh_11_depreciation_amortization || ''),
            oh_12_other_production_overheads: String(row.oh_12_other_production_overheads || ''),
            oh_13_industry_specific_operating_expenses: String(row.oh_13_industry_specific_operating_expenses || ''),
            oh_14_total_1_to_13: String(row.oh_14_total_1_to_13 || ''),
            oh_15_increase_decrease_wip: String(row.oh_15_increase_decrease_wip || ''),
            oh_16_credits_for_recoveries: String(row.oh_16_credits_for_recoveries || ''),
            oh_17_primary_packing_cost: String(row.oh_17_primary_packing_cost || ''),
            oh_18_cost_of_production_operations: String(row.oh_18_cost_of_production_operations || ''),
            oh_19_cost_of_finished_goods_purchased: String(row.oh_19_cost_of_finished_goods_purchased || ''),
            oh_20_total_cost_of_production_purchase: String(row.oh_20_total_cost_of_production_purchase || ''),
            oh_21_increase_decrease_finished_goods_stock: String(row.oh_21_increase_decrease_finished_goods_stock || ''),
            oh_22_self_captive_consumption: String(row.oh_22_self_captive_consumption || ''),
            oh_23_other_adjustment: String(row.oh_23_other_adjustment || ''),
            oh_24_cost_production_operation_of_product_sold: String(row.oh_24_cost_production_operation_of_product_sold || ''),
            oh_25_administrative_overheads: String(row.oh_25_administrative_overheads || ''),
            oh_26_secondary_packing_cost: String(row.oh_26_secondary_packing_cost || ''),
            oh_27_selling_distribution_overheads: String(row.oh_27_selling_distribution_overheads || ''),
            oh_28_cost_of_sales_before_finance_charges: String(row.oh_28_cost_of_sales_before_finance_charges || ''),
            oh_29_finance_cost: String(row.oh_29_finance_cost || ''),
            oh_30_cost_of_sales: String(row.oh_30_cost_of_sales || ''),
            oh_31_net_sales_realization: String(row.oh_31_net_sales_realization || ''),
            oh_32_margin: String(row.oh_32_margin || ''),
        }));

        await Absorption.bulkCreate(insertRows);

        res.status(200).json({
            message: 'Absorption saved successfully',
            count: insertRows.length,
        });
    } catch (error) {
        console.error('Save absorption error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET ABSORPTION
// =====================
export const getAbsorption = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const whereClause: any = { cin };
        if (location) whereClause.location = String(location);
        if (period_from) whereClause.period_from = String(period_from);
        if (period_to) whereClause.period_to = String(period_to);
        if (financial_reporting) whereClause.financial_reporting = String(financial_reporting);

        const rows = await Absorption.findAll({ where: whereClause });

        res.status(200).json({ data: rows });
    } catch (error) {
        console.error('Get absorption error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET COST SUMMARY
// =====================
export const getCostSummary = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const whereClause: any = { cin };

        if (location) whereClause.location = String(location);
        if (period_from) whereClause.period_from = String(period_from);
        if (period_to) whereClause.period_to = String(period_to);
        if (financial_reporting) whereClause.financial_reporting = String(financial_reporting);

        const rows = await CostSummary.findAll({ where: whereClause });

        res.status(200).json({
            data: rows.map((r) => ({
                costGroup: r.get('cost_group'),
                primaryAmount: Number(r.get('primary_amount')),
                secondaryAmount: Number(r.get('secondary_amount')),
                otherAmount: Number(r.get('other_amount')),
                totalAmount: Number(r.get('total_amount')),
            })),
        });
    } catch (error) {
        console.error('Get cost summary error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE ABSORPTION BASE
// =====================
export const saveAbsorptionBase = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, rows } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        if (!Array.isArray(rows)) {
            res.status(400).json({ error: 'rows array is required' });
            return;
        }

        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'absorption_base';
        const existingTables = await queryInterface.showAllTables();
        const hasTable = existingTables.map((t) => String(t)).includes(tableName);

        if (!hasTable) {
            await queryInterface.createTable(tableName, {
                id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
                cin: { type: DataTypes.STRING(21), allowNull: false },
                sr_no: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
                item_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                item_category_segment: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_uom: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_hsn_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                basis_raw_material: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_labour_employee: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_utility: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_overheads: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_wip: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_scrap: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_primary_packing: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_admin_corp: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_sd: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                basis_interest: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                location: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                period_from: { type: DataTypes.DATEONLY, allowNull: true },
                period_to: { type: DataTypes.DATEONLY, allowNull: true },
                financial_reporting: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
                created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
            });
        }

        await AbsorptionBase.destroy({
            where: {
                cin,
                location: location || '',
                period_from: period_from || null,
                period_to: period_to || null,
                financial_reporting: financial_reporting || '',
            },
        });

        if (rows.length === 0) {
            res.status(200).json({ message: 'No rows to save', count: 0 });
            return;
        }

        const insertRows = rows.map((row: any) => ({
            cin,
            location: location || '',
            period_from: period_from || null,
            period_to: period_to || null,
            financial_reporting: financial_reporting || '',
            sr_no: String(row.sr_no || row.srNo || ''),
            item_code: String(row.item_code || ''),
            item_description: String(row.item_description || ''),
            item_category_segment: String(row.item_category_segment || ''),
            item_uom: String(row.item_uom || ''),
            item_hsn_code: String(row.item_hsn_code || ''),
            basis_raw_material: String(row.basis_raw_material || ''),
            basis_labour_employee: String(row.basis_labour_employee || ''),
            basis_utility: String(row.basis_utility || ''),
            basis_overheads: String(row.basis_overheads || ''),
            basis_wip: String(row.basis_wip || ''),
            basis_scrap: String(row.basis_scrap || ''),
            basis_primary_packing: String(row.basis_primary_packing || ''),
            basis_admin_corp: String(row.basis_admin_corp || ''),
            basis_sd: String(row.basis_sd || ''),
            basis_interest: String(row.basis_interest || ''),
        }));

        await AbsorptionBase.bulkCreate(insertRows);

        res.status(200).json({
            message: 'Absorption Base saved successfully',
            count: insertRows.length,
        });
    } catch (error) {
        console.error('Save absorption base error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET ABSORPTION BASE
// =====================
export const getAbsorptionBase = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const whereClause: any = { cin };
        if (location) whereClause.location = String(location);
        if (period_from) whereClause.period_from = String(period_from);
        if (period_to) whereClause.period_to = String(period_to);
        if (financial_reporting) whereClause.financial_reporting = String(financial_reporting);

        const rows = await AbsorptionBase.findAll({ where: whereClause });

        res.status(200).json({ data: rows });
    } catch (error) {
        console.error('Get absorption base error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE INVENTORY MANAGEMENT
// =====================
export const saveInventoryManagement = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, rows } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        if (!Array.isArray(rows)) {
            res.status(400).json({ error: 'rows array is required' });
            return;
        }

        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'inventory_managment';
        const existingTables = await queryInterface.showAllTables();
        const hasTable = existingTables.map((t) => String(t)).includes(tableName);

        if (!hasTable) {
            await queryInterface.createTable(tableName, {
                id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
                cin: { type: DataTypes.STRING(21), allowNull: false },
                sr_no: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
                item_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                item_category_segment: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_uom: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                item_hsn_code: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                opening_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                opening_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                purchase_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                purchase_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                production_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                production_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_in_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_in_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                captive_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                captive_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_out_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                stock_transfer_out_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                other_adjustment_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                other_adjustment_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_domestic_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_domestic_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_export_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                sales_export_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                closing_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                closing_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                check_qty: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                check_value: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
                location: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
                period_from: { type: DataTypes.DATEONLY, allowNull: true },
                period_to: { type: DataTypes.DATEONLY, allowNull: true },
                financial_reporting: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
                created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
            });
        }

        await InventoryManagement.destroy({
            where: {
                cin,
                location: location || '',
                period_from: period_from || null,
                period_to: period_to || null,
                financial_reporting: financial_reporting || '',
            },
        });

        if (rows.length === 0) {
            res.status(200).json({ message: 'No rows to save', count: 0 });
            return;
        }

        const insertRows = rows.map((row: any) => ({
            cin,
            location: location || '',
            period_from: period_from || null,
            period_to: period_to || null,
            financial_reporting: financial_reporting || '',
            sr_no: String(row.sr_no || row.srNo || ''),
            item_code: String(row.item_code || ''),
            item_description: String(row.item_description || ''),
            item_category_segment: String(row.item_category_segment || ''),
            item_uom: String(row.item_uom || ''),
            item_hsn_code: String(row.item_hsn_code || ''),
            opening_qty: String(row.opening_qty || ''),
            opening_value: String(row.opening_value || ''),
            purchase_qty: String(row.purchase_qty || ''),
            purchase_value: String(row.purchase_value || ''),
            production_qty: String(row.production_qty || ''),
            production_value: String(row.production_value || ''),
            stock_transfer_in_qty: String(row.stock_transfer_in_qty || ''),
            stock_transfer_in_value: String(row.stock_transfer_in_value || ''),
            captive_qty: String(row.captive_qty || ''),
            captive_value: String(row.captive_value || ''),
            stock_transfer_out_qty: String(row.stock_transfer_out_qty || ''),
            stock_transfer_out_value: String(row.stock_transfer_out_value || ''),
            other_adjustment_qty: String(row.other_adjustment_qty || ''),
            other_adjustment_value: String(row.other_adjustment_value || ''),
            sales_domestic_qty: String(row.sales_domestic_qty || ''),
            sales_domestic_value: String(row.sales_domestic_value || ''),
            sales_export_qty: String(row.sales_export_qty || ''),
            sales_export_value: String(row.sales_export_value || ''),
            closing_qty: String(row.closing_qty || ''),
            closing_value: String(row.closing_value || ''),
            check_qty: String(row.check_qty || ''),
            check_value: String(row.check_value || ''),
        }));

        await InventoryManagement.bulkCreate(insertRows);

        res.status(200).json({
            message: 'Inventory Management saved successfully',
            count: insertRows.length,
        });
    } catch (error) {
        console.error('Save inventory management error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET INVENTORY MANAGEMENT
// =====================
export const getInventoryManagement = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { location, period_from, period_to, financial_reporting } = req.query;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        const whereClause: any = { cin };
        if (location) whereClause.location = String(location);
        if (period_from) whereClause.period_from = String(period_from);
        if (period_to) whereClause.period_to = String(period_to);
        if (financial_reporting) whereClause.financial_reporting = String(financial_reporting);

        const rows = await InventoryManagement.findAll({ where: whereClause });

        res.status(200).json({ data: rows });
    } catch (error) {
        console.error('Get inventory management error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

