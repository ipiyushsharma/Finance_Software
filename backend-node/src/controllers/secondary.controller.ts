import { Request, Response } from 'express';
import { Op } from 'sequelize';
import SecondaryCalculation from '../models/costing/SecondaryCalculation';
import PrimaryDistribution from '../models/costing/PrimaryDistribution';
import SecondaryDistribution from '../models/costing/SecondaryDistribution';
import DashboardSelections from '../models/dashboard/DashboardSelections';
import sequelize from '../config/database';
import { DataTypes } from 'sequelize';

// =====================
// GET SAVED PRIMARY DISTRIBUTION
// (Secondary Allocation page ke liye — cost centers with column totals)
// =====================
export const getSavedPrimaryDistribution = async (req: Request, res: Response): Promise<void> => {
    try {
        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = {};
        if (location) whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const records = await PrimaryDistribution.findAll({
            where: whereClause,
            order: [['cc_head', 'ASC'], ['cc_code', 'ASC']],
        });

        res.status(200).json({ data: records, total: records.length });
    } catch (error) {
        console.error('Get saved primary distribution error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET SAVED SECONDARY PARENTS
// (Secondary Allocation page mein green flag dikhane ke liye)
// =====================
export const getSavedSecondaryParents = async (req: Request, res: Response): Promise<void> => {
    try {
        const { location, period_from, period_to, financial_reporting } = req.query;

        const whereClause: any = {};
        if (location) whereClause.location = location;
        if (period_from) whereClause.period_from = period_from;
        if (period_to) whereClause.period_to = period_to;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        // Distinct parent combinations nikalo
        const records = await SecondaryCalculation.findAll({
            where: whereClause,
            attributes: [
                'parent_cost_center_code',
                'parent_cost_center_name',
                'parent_allocation_base',
            ],
        });

        // Unique parents
        const seen = new Set<string>();
        const data: { code: string; name: string; base: string; flag: string }[] = [];

        for (const rec of records) {
            const code = rec.get('parent_cost_center_code') as string;
            const name = rec.get('parent_cost_center_name') as string;
            const base = rec.get('parent_allocation_base') as string;
            const key = `${code}__${base}`;
            if (!seen.has(key)) {
                seen.add(key);
                data.push({ code, name, base, flag: 'Green Flag' });
            }
        }

        res.status(200).json({ data });
    } catch (error) {
        console.error('Get saved secondary parents error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET SECONDARY CALCULATION
// (Secondary Calculation page — edit mode mein saved data load karna)
// =====================
export const getSecondaryCalculation = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin } = req.params;
        const { parent_code, location, period_from, period_to, financial_reporting } = req.query;

        const where: any = { cin };
        if (parent_code) where.parent_cost_center_code = parent_code;
        if (location && location !== 'Consolidate') where.location = location;
        if (period_from) where.period_from = period_from;
        if (period_to) where.period_to = period_to;
        if (financial_reporting) where.financial_reporting = financial_reporting;

        const records = await SecondaryCalculation.findAll({ where });

        // Har record ke saath child column total aur head bhi attach karo (PrimaryDistribution se)
        const data = await Promise.all(
            records.map(async (rec) => {
                const ccCode = rec.get('cost_center_code') as string;

                const dist = await PrimaryDistribution.findOne({
                    where: { cin, cc_code: ccCode },
                    attributes: ['cc_column_parent_total', 'cc_head'],
                });

                const childColumnTotal = dist
                    ? parseFloat(String(dist.get('cc_column_parent_total') || '0'))
                    : 0;
                
                const childHead = dist?.get('cc_head') as string || '';

                return {
                    id: rec.get('id'),
                    parent_cost_center_code: rec.get('parent_cost_center_code'),
                    parent_cost_center_name: rec.get('parent_cost_center_name'),
                    parent_cost_center_head: rec.get('parent_cost_center_head'),
                    parent_allocation_base: rec.get('parent_allocation_base'),
                    parent_amount: parseFloat(String(rec.get('parent_amount') || '0')),
                    allocation_base: rec.get('allocation_base'),
                    cost_center_code: rec.get('cost_center_code'),
                    cost_center_name: rec.get('cost_center_name'),
                    cost_center_dept: rec.get('cost_center_dept'),
                    cost_center_head: childHead,
                    variable_of_bases: rec.get('variable_of_bases'),
                    percent_variable_of_bases: rec.get('percent_variable_of_bases'),
                    flag: rec.get('flag'),
                    amount: parseFloat(String(rec.get('amount') || '0')),
                    child_column_total: childColumnTotal,
                };
            })
        );

        res.status(200).json({ data });
    } catch (error) {
        console.error('Get secondary calculation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE SECONDARY CALCULATION
// =====================
export const saveSecondaryCalculation = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, parent_allocation, secondary_calculation } = req.body;

        if (!cin) {
            res.status(400).json({ error: 'CIN is required' });
            return;
        }

        if (!parent_allocation || !Array.isArray(secondary_calculation)) {
            res.status(400).json({ error: 'parent_allocation and secondary_calculation are required' });
            return;
        }

        // Dashboard context
        const dashboard = await DashboardSelections.findOne({ where: { cin } });

        // Build context - use request params or fallback
        const ctx = {
            location: location !== undefined && location !== '' ? location : (dashboard?.get('location') || ''),
            period_from: period_from || dashboard?.get('period_from') || null,
            period_to: period_to || dashboard?.get('period_to') || null,
            financial_reporting: financial_reporting || dashboard?.get('financial_reporting') || '',
        };

        // Delete only matching parent + context (ensures different plants create separate entries)
        await SecondaryCalculation.destroy({
            where: {
                cin,
                parent_cost_center_code: parent_allocation.code || '',
                location: ctx.location,
                period_from: ctx.period_from,
                period_to: ctx.period_to,
                financial_reporting: ctx.financial_reporting,
            },
        });

        // Naye records banao
        const records = secondary_calculation.map((item: {
            allocation_base?: string;
            cost_center_code?: string;
            cost_center_name?: string;
            cost_center_dept?: string;
            variable_of_bases?: string;
            percent_variable_of_bases?: string;
            flag?: string;
            amount?: number | string;
        }) => {
            // '%' strip karo
            let pct = String(item.percent_variable_of_bases || '').trim();
            if (pct.endsWith('%')) pct = pct.slice(0, -1).trim();

            const amount = parseFloat(String(item.amount || '0')) || 0;
            const parentAmount = parseFloat(String(parent_allocation.amount || '0')) || 0;

            return {
                cin,
                parent_cost_center_code: parent_allocation.code || '',
                parent_cost_center_name: parent_allocation.name || '',
                parent_cost_center_head: parent_allocation.head || '',
                parent_allocation_base: parent_allocation.base || '',
                parent_amount: parentAmount,
                allocation_base: item.allocation_base || '',
                cost_center_code: item.cost_center_code || '',
                cost_center_name: item.cost_center_name || '',
                cost_center_dept: item.cost_center_dept || '',
                variable_of_bases: item.variable_of_bases || '',
                percent_variable_of_bases: pct,
                flag: item.flag || 'Red Flag',
                amount,
                ...ctx,
            };
        });

        await SecondaryCalculation.bulkCreate(records);

        res.status(200).json({
            message: 'Secondary calculation data saved successfully',
            count: records.length,
        });
    } catch (error) {
        console.error('Save secondary calculation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// SAVE SECONDARY DISTRIBUTION (Secondary Allocation View)
// =====================
export const saveSecondaryDistribution = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cin, location, period_from, period_to, financial_reporting, records } = req.body;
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

        const queryInterface = sequelize.getQueryInterface();
        const tableName = 'users_secondarydistribution';
        const existingTables = await queryInterface.showAllTables();
        const hasTable = existingTables.map((t) => String(t)).includes(tableName);
        if (!hasTable) {
            await queryInterface.createTable(tableName, {
                id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
                cin: { type: DataTypes.STRING(21), allowNull: false },
                parent_code: { type: DataTypes.STRING(100), allowNull: true, defaultValue: '' },
                parent_name: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                parent_head: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                allocation_base: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                parent_amount: { type: DataTypes.DECIMAL(30, 5), allowNull: true, defaultValue: 0 },
                cost_group: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                child_cc_code: { type: DataTypes.STRING(100), allowNull: true, defaultValue: '' },
                child_cc_name: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                child_cc_dept: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                child_cc_head: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                distribution_amount: { type: DataTypes.DECIMAL(30, 5), allowNull: true, defaultValue: 0 },
                running_total: { type: DataTypes.DECIMAL(30, 5), allowNull: true, defaultValue: 0 },
                row_total: { type: DataTypes.DECIMAL(30, 5), allowNull: true, defaultValue: 0 },
                location: { type: DataTypes.STRING(255), allowNull: true, defaultValue: '' },
                period_from: { type: DataTypes.DATEONLY, allowNull: true },
                period_to: { type: DataTypes.DATEONLY, allowNull: true },
                financial_reporting: { type: DataTypes.STRING(50), allowNull: true, defaultValue: '' },
                created_at: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
            });
        }

        await SecondaryDistribution.destroy({
            where: {
                cin,
                location: ctx.location,
                period_from: ctx.period_from,
                period_to: ctx.period_to,
                financial_reporting: ctx.financial_reporting,
            },
        });

        if (!Array.isArray(records) || records.length === 0) {
            res.status(200).json({ message: 'No records to save', count: 0 });
            return;
        }

        const objs = records.map((r: any) => ({
            cin,
            parent_code: String(r.parent_code || '').slice(0, 100),
            parent_name: String(r.parent_name || '').slice(0, 255),
            parent_head: String(r.parent_head || '').slice(0, 255),
            allocation_base: String(r.allocation_base || '').slice(0, 255),
            parent_amount: parseFloat(String(r.parent_amount || '0').replace(/,/g, '')) || 0,
            cost_group: String(r.cost_group || '').slice(0, 255),
            child_cc_code: String(r.child_cc_code || '').slice(0, 100),
            child_cc_name: String(r.child_cc_name || '').slice(0, 255),
            child_cc_dept: String(r.child_cc_dept || '').slice(0, 255),
            child_cc_head: String(r.child_cc_head || '').slice(0, 255),
            distribution_amount: parseFloat(String(r.distribution_amount || '0').replace(/,/g, '')) || 0,
            running_total: parseFloat(String(r.running_total || '0').replace(/,/g, '')) || 0,
            row_total: parseFloat(String(r.row_total || '0').replace(/,/g, '')) || 0,
            ...ctx,
        }));

        await SecondaryDistribution.bulkCreate(objs);
        res.status(200).json({ message: `Saved ${objs.length} records`, count: objs.length });
    } catch (error) {
        console.error('Save secondary distribution error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET SECONDARY DISTRIBUTION
// =====================
export const getSecondaryDistribution = async (req: Request, res: Response): Promise<void> => {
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
        const data = await SecondaryDistribution.findAll({ where: whereClause });
        res.status(200).json({ data, total: data.length });
    } catch (error) {
        console.error('Get secondary distribution error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};