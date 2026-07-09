import { Request, Response } from 'express';
import { GLLedgerMapping } from '../models/index';
import { Op } from 'sequelize';
import sequelize from '../config/database';
import { 
    getFinancialYearFromPeriod, 
    getPreviousFinancialYear, 
    getFinancialYearDateRange 
} from '../utils/financialYearUtils';

const parseAmountValue = (value: unknown): number => {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (value === null || value === undefined || value === '') return 0;

    const normalized = String(value).trim().replace(/,/g, '');
    if (!normalized || normalized === '-') return 0;

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
};

const aggregateLedgerRows = (rows: any[]) => {
    const map = new Map<string, any>();

    rows.forEach(item => {
        const key = `${item.gl_code}||${item.gl_description}||${item.head1}||${item.head2}||${item.head3}||${item.head4}||${item.head5}||${item.location}||${item.period_from}||${item.period_to}||${item.financial_reporting}`;
        const existing = map.get(key);
        const amount = parseAmountValue(item.amount);
        const amount1 = parseAmountValue(item.amount1);

        if (existing) {
            existing.amount += amount;
            existing.amount1 += amount1;
        } else {
            map.set(key, {
                gl_code: item.gl_code,
                gl_description: item.gl_description,
                head1: item.head1,
                head2: item.head2,
                head3: item.head3,
                head4: item.head4,
                head5: item.head5,
                amount,
                amount1,
                location: item.location,
                period_from: item.period_from,
                period_to: item.period_to,
                financial_reporting: item.financial_reporting,
            });
        }
    });

    return Array.from(map.values()).map(item => ({
        ...item,
        amount: parseFloat(item.amount.toString()) || 0,
        amount1: parseFloat(item.amount1.toString()) || 0,
    }));
};

// =====================
// SAVE LEDGER MAPPING
// =====================
export const saveLedgerMapping = async (req: Request, res: Response): Promise<void> => {
    const transaction = await sequelize.transaction();
    try {
        const { cin, location, period_from, period_to, financial_reporting, items } = req.body;

        if (!items || !Array.isArray(items)) {
            await transaction.rollback();
            res.status(400).json({ error: 'Items array is required' });
            return;
        }

        const normalizedLocation = String(location || '').trim();
        const normalizedPeriodFrom = period_from || null;
        const normalizedPeriodTo = period_to || null;
        const normalizedFinancialReporting = String(financial_reporting || '').trim();

        // Replace all existing ledger mappings for this filter set
        const deleteCount = await GLLedgerMapping.destroy({
            where: {
                location: normalizedLocation,
                period_from: normalizedPeriodFrom,
                period_to: normalizedPeriodTo,
                financial_reporting: normalizedFinancialReporting,
            },
            transaction,
        });

        const rows = items.map((item: any) => ({
            gl_code: item.gl_code,
            gl_description: item.gl_description,
            head1: item.head1,
            head2: item.head2,
            head3: item.head3,
            head4: item.head4,
            head5: item.head5,
            amount: parseAmountValue(item.amount),
            amount1: parseAmountValue(item.amount1),
            location: normalizedLocation,
            period_from: normalizedPeriodFrom,
            period_to: normalizedPeriodTo,
            financial_reporting: normalizedFinancialReporting,
        }));

        const uniqueRowsMap = new Map<string, any>();
        for (const row of rows) {
            const key = `${row.gl_code}||${row.head1}||${row.head2}||${row.head3}||${row.head4}||${row.head5}||${row.location}||${row.period_from}||${row.period_to}||${row.financial_reporting}`;
            const existing = uniqueRowsMap.get(key);
            if (existing) {
                existing.amount += row.amount;
                existing.amount1 += row.amount1;
            } else {
                uniqueRowsMap.set(key, { ...row });
            }
        }

        const uniqueRows = Array.from(uniqueRowsMap.values());
        const created = await GLLedgerMapping.bulkCreate(uniqueRows, { transaction });
        await transaction.commit();

        res.status(200).json({
            message: `Ledger mapping saved successfully. Deleted: ${deleteCount}, Created: ${created.length}, Input: ${rows.length}, Unique: ${uniqueRows.length}`,
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Save ledger mapping error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET LEDGER MAPPING LIST
// =====================
export const getLedgerMappingList = async (req: Request, res: Response): Promise<void> => {
    try {
        const { location, financial_reporting } = req.query;

        const whereClause: any = {};
        if (location) whereClause.location = location;
        if (financial_reporting) whereClause.financial_reporting = financial_reporting;

        const mappings = await GLLedgerMapping.findAll({
            where: whereClause,
        });

        res.status(200).json(mappings);
    } catch (error) {
        console.error('Get ledger mapping list error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// =====================
// GET GL LEDGER DATA
// =====================
export const getGLLedgerData = async (req: Request, res: Response): Promise<void> => {
    try {
        const { location, financial_reporting, period_from, period_to } = req.query;

        if (!location || !financial_reporting || !period_from || !period_to) {
            res.status(400).json({ error: 'Missing required parameters: location, financial_reporting, period_from, period_to' });
            return;
        }

        // ── Consolidation Logic ──────────────────────────────────
        if (location === 'Consolidate') {
            // When consolidating, we sum Standalone data from all plants.
            // If the user selected 'Consolidated' in the filter, we map it to 'Standalone'.
            const finRep = financial_reporting === 'Consolidated' ? 'Standalone' : financial_reporting;

            const consolidatedData = await GLLedgerMapping.findAll({
                where: {
                    financial_reporting: finRep,
                    period_from,
                    period_to,
                },
                attributes: [
                    'gl_code',
                    'gl_description',
                    'head1', 'head2', 'head3', 'head4', 'head5',
                    [sequelize.fn('SUM', sequelize.col('amount')), 'amount'],
                    [sequelize.fn('SUM', sequelize.col('amount1')), 'amount1'],
                    [sequelize.fn('GROUP_CONCAT', sequelize.col('location')), 'source_locations'],
                ],
                group: ['gl_code', 'gl_description', 'head1', 'head2', 'head3', 'head4', 'head5'],
            });

            const result = consolidatedData.map(item => ({
                gl_code: item.get('gl_code'),
                gl_description: item.get('gl_description'),
                head1: item.get('head1'),
                head2: item.get('head2'),
                head3: item.get('head3'),
                head4: item.get('head4'),
                head5: item.get('head5'),
                amount: parseAmountValue(item.get('amount')),
                amount1: parseAmountValue(item.get('amount1')),
                location: 'Consolidated',
                period_from,
                period_to,
                financial_reporting,
            }));

            res.status(200).json(result);
            return;
        }

        // First, try to fetch data for the exact selected period
        const exactPeriodData = await GLLedgerMapping.findAll({
            where: {
                location,
                financial_reporting,
                period_from,
                period_to,
            },
        });

        // Return exact data if found; do not collapse exact rows into fewer rows.
        if (exactPeriodData.length > 0) {
            const result = exactPeriodData.map(item => ({
                gl_code: item.getDataValue('gl_code'),
                gl_description: item.getDataValue('gl_description'),
                head1: item.getDataValue('head1'),
                head2: item.getDataValue('head2'),
                head3: item.getDataValue('head3'),
                head4: item.getDataValue('head4'),
                head5: item.getDataValue('head5'),
                amount: parseAmountValue(item.getDataValue('amount')),
                amount1: parseAmountValue(item.getDataValue('amount1')),
                location: item.getDataValue('location'),
                period_from: item.getDataValue('period_from'),
                period_to: item.getDataValue('period_to'),
                financial_reporting: item.getDataValue('financial_reporting'),
            }));

            res.status(200).json(result);
            return;
        }

        // If no data for exact period, fall back to financial year range approach
        // Get the financial year for the selected period
        const currentFinancialYear = getFinancialYearFromPeriod(period_to as string);
        const previousFinancialYear = getPreviousFinancialYear(currentFinancialYear);

        // Get the date ranges for current and previous financial years
        const currentFYRange = getFinancialYearDateRange(currentFinancialYear);
        const previousFYRange = getFinancialYearDateRange(previousFinancialYear);

        // Fetch data for current financial year
        const currentYearLedger = await GLLedgerMapping.findAll({
            where: {
                location,
                financial_reporting,
                [Op.and]: [
                    { period_from: { [Op.gte]: currentFYRange.startDate } },
                    { period_to: { [Op.lte]: currentFYRange.endDate } }
                ]
            },
        });

        // Fetch data for previous financial year
        const previousYearLedger = await GLLedgerMapping.findAll({
            where: {
                location,
                financial_reporting,
                [Op.and]: [
                    { period_from: { [Op.gte]: previousFYRange.startDate } },
                    { period_to: { [Op.lte]: previousFYRange.endDate } }
                ]
            },
        });

        // Combine current year data
        const currentYearMap = new Map();
        currentYearLedger.forEach(item => {
            const code = item.getDataValue('gl_code');
            currentYearMap.set(code, {
                gl_code: code,
                gl_description: item.getDataValue('gl_description'),
                head1: item.getDataValue('head1'),
                head2: item.getDataValue('head2'),
                head3: item.getDataValue('head3'),
                head4: item.getDataValue('head4'),
                head5: item.getDataValue('head5'),
                location: item.getDataValue('location'),
                period_from: item.getDataValue('period_from'),
                period_to: item.getDataValue('period_to'),
                financial_reporting: item.getDataValue('financial_reporting'),
                amount: parseFloat(item.getDataValue('amount')) || 0,
            });
        });

        // Combine previous year data
        const previousYearMap = new Map();
        previousYearLedger.forEach(item => {
            const code = item.getDataValue('gl_code');
            previousYearMap.set(code, {
                gl_code: code,
                gl_description: item.getDataValue('gl_description'),
                head1: item.getDataValue('head1'),
                head2: item.getDataValue('head2'),
                head3: item.getDataValue('head3'),
                head4: item.getDataValue('head4'),
                head5: item.getDataValue('head5'),
                location: item.getDataValue('location'),
                period_from: item.getDataValue('period_from'),
                period_to: item.getDataValue('period_to'),
                financial_reporting: item.getDataValue('financial_reporting'),
                amount: parseFloat(item.getDataValue('amount')) || 0,
            });
        });

        // Final combine of current and previous year
        const result: any[] = [];
        const processedCodes = new Set<string>();

        currentYearMap.forEach((currItem, glCode) => {
            processedCodes.add(glCode);
            const prevItem = previousYearMap.get(glCode);
            result.push({
                ...currItem,
                amount1: prevItem ? prevItem.amount : 0,
            });
        });

        previousYearMap.forEach((prevItem, glCode) => {
            if (!processedCodes.has(glCode)) {
                result.push({
                    ...prevItem,
                    amount: 0,
                    amount1: prevItem.amount,
                });
            }
        });

        res.status(200).json(result);
    } catch (error) {
        console.error('Get GL ledger data error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};



