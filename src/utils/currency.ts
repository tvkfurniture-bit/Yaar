export interface UnitEconomicsBreakdown {
  grossAmount: number;
  platformFee: number;
  workerNet: number;
  commissionPercent: number;
}

export interface B2BGstBreakdown {
  baseAmount: number;
  cgst: number;
  sgst: number;
  totalGst: number;
  totalPayable: number;
}

/**
 * Formats an integer or decimal value in Indian Rupees (e.g. ₹1,00,000).
 */
export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

/**
 * Computes transparent HIREME marketplace unit economics.
 * Example at 10%: Customer pays ₹1,000 -> Fee ₹100 -> Worker receives ₹900.
 */
export function calculateUnitEconomics(
  grossAmount: number,
  commissionRate = 0.1
): UnitEconomicsBreakdown {
  const safeGross = Math.max(0, Math.round(grossAmount));
  const clampedRate = Math.min(0.25, Math.max(0, commissionRate));
  const platformFee = Math.round(safeGross * clampedRate);
  const workerNet = safeGross - platformFee;

  return {
    grossAmount: safeGross,
    platformFee,
    workerNet,
    commissionPercent: Math.round(clampedRate * 100),
  };
}

/**
 * Computes 18% GST split (9% CGST + 9% SGST) on platform service fees or B2B invoices.
 */
export function calculateB2BGstInvoice(
  baseAmount: number,
  gstRate = 0.18
): B2BGstBreakdown {
  const safeBase = Math.max(0, Math.round(baseAmount));
  const totalGst = Math.round(safeBase * gstRate);
  const cgst = Math.floor(totalGst / 2);
  const sgst = totalGst - cgst;

  return {
    baseAmount: safeBase,
    cgst,
    sgst,
    totalGst,
    totalPayable: safeBase + totalGst,
  };
}
