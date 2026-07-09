/**
 * Financial Year Utility Functions
 * 
 * Indian Financial Year runs from April 1 to March 31.
 * For example, FY 2025-26 means April 1, 2025 to March 31, 2026.
 * 
 * This utility helps determine the financial year based on a given date/period.
 */

export interface FinancialYear {
    startYear: number;
    endYear: number;
    label: string; // e.g., "2025-26"
}

/**
 * Get the financial year for a given date
 * @param dateStr - Date string in format YYYY-MM-DD or Date object
 * @returns FinancialYear object with startYear, endYear, and label
 */
export function getFinancialYearFromDate(dateStr: string | Date): FinancialYear {
    const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 1-12

    let startYear: number;
    let endYear: number;

    if (month >= 4) {
        // April to December: FY is current year to next year
        startYear = year;
        endYear = year + 1;
    } else {
        // January to March: FY is previous year to current year
        startYear = year - 1;
        endYear = year;
    }

    // Create short year label (e.g., "25-26" for 2025-2026)
    const shortStart = startYear.toString().slice(-2);
    const shortEnd = endYear.toString().slice(-2);
    const label = `${startYear}-${shortEnd}`;

    return { startYear, endYear, label };
}

/**
 * Get financial year from a period (period_to date)
 * This is the main function used to determine which financial year a period belongs to
 * @param periodTo - The end date of the period in YYYY-MM-DD format
 * @returns FinancialYear object
 */
export function getFinancialYearFromPeriod(periodTo: string): FinancialYear {
    if (!periodTo) {
        // If no period provided, use current date
        return getFinancialYearFromDate(new Date());
    }
    return getFinancialYearFromDate(periodTo);
}

/**
 * Check if two periods belong to the same financial year
 * @param period1To - End date of first period
 * @param period2To - End date of second period
 * @returns true if both periods are in the same financial year
 */
export function arePeriodsInSameFinancialYear(period1To: string, period2To: string): boolean {
    const fy1 = getFinancialYearFromPeriod(period1To);
    const fy2 = getFinancialYearFromPeriod(period2To);
    return fy1.startYear === fy2.startYear && fy1.endYear === fy2.endYear;
}

/**
 * Get the previous financial year for a given financial year
 * @param fy - Current financial year
 * @returns Previous financial year
 */
export function getPreviousFinancialYear(fy: FinancialYear): FinancialYear {
    const prevStart = fy.startYear - 1;
    const prevEnd = fy.endYear - 1;
    const shortStart = prevStart.toString().slice(-2);
    const shortEnd = prevEnd.toString().slice(-2);
    
    return {
        startYear: prevStart,
        endYear: prevEnd,
        label: `${prevStart}-${shortEnd}`
    };
}

/**
 * Check if a period's financial year matches the current financial year
 * @param periodTo - End date of the period to check
 * @param currentPeriodTo - End date of the currently selected period (reference)
 * @returns true if periodTo's FY matches currentPeriodTo's FY
 */
export function isCurrentFinancialYear(periodTo: string, currentPeriodTo: string): boolean {
    return arePeriodsInSameFinancialYear(periodTo, currentPeriodTo);
}

/**
 * Check if a period's financial year is the previous financial year
 * @param periodTo - End date of the period to check
 * @param currentPeriodTo - End date of the currently selected period (reference)
 * @returns true if periodTo's FY is one year before currentPeriodTo's FY
 */
export function isPreviousFinancialYear(periodTo: string, currentPeriodTo: string): boolean {
    const fyToCheck = getFinancialYearFromPeriod(periodTo);
    const currentFY = getFinancialYearFromPeriod(currentPeriodTo);
    const previousFY = getPreviousFinancialYear(currentFY);
    
    return fyToCheck.startYear === previousFY.startYear && 
           fyToCheck.endYear === previousFY.endYear;
}

/**
 * Get the financial year range (April 1 to March 31) for a given financial year
 * @param fy - Financial year object
 * @returns Object with startDate and endDate in YYYY-MM-DD format
 */
export function getFinancialYearDateRange(fy: FinancialYear): { startDate: string; endDate: string } {
    const startDate = `${fy.startYear}-04-01`;
    const endDate = `${fy.endYear}-03-31`;
    return { startDate, endDate };
}