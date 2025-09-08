// Insurance service for calculating rental insurance fees
// This service calculates insurance fees based on product value, category, and rental duration

// Base insurance rates by category (percentage of daily rental rate)
const INSURANCE_RATES: Record<string, number> = {
  'electronics': 0.08,    // 8% of daily rate
  'tools': 0.05,          // 5% of daily rate
  'appliances': 0.06,     // 6% of daily rate
  'furniture': 0.03,      // 3% of daily rate
  'sports': 0.04,         // 4% of daily rate
  'clothing': 0.02,       // 2% of daily rate
  'vehicles': 0.12,       // 12% of daily rate (higher risk)
  'other': 0.05           // 5% default
};

// Risk multipliers based on product value
const VALUE_RISK_MULTIPLIERS: { min: number; max: number; multiplier: number }[] = [
  { min: 0, max: 100, multiplier: 0.8 },        // Low value items - lower insurance
  { min: 100, max: 500, multiplier: 1.0 },      // Medium value items - standard rate
  { min: 500, max: 2000, multiplier: 1.2 },     // High value items - higher insurance
  { min: 2000, max: Infinity, multiplier: 1.5 } // Very high value items - premium insurance
];

// Duration discounts (longer rentals get better insurance rates)
const DURATION_DISCOUNTS: { minDays: number; discount: number }[] = [
  { minDays: 1, discount: 0 },      // 1-6 days: no discount
  { minDays: 7, discount: 0.1 },    // 7-13 days: 10% discount
  { minDays: 14, discount: 0.15 },  // 14-29 days: 15% discount
  { minDays: 30, discount: 0.2 }    // 30+ days: 20% discount
];

export interface InsuranceCalculationParams {
  category: string;
  dailyRate: number;
  productValue: number;
  rentalDays: number;
  isOptional?: boolean;
}

export interface InsuranceResult {
  dailyInsuranceFee: number;
  totalInsuranceFee: number;
  insuranceRate: number;
  coverage: {
    damageProtection: number;
    theftProtection: number;
    liabilityProtection: number;
  };
  isRecommended: boolean;
  savings?: number; // If duration discount applies
}

/**
 * Calculate insurance fee for a rental
 */
export const calculateInsuranceFee = (params: InsuranceCalculationParams): InsuranceResult => {
  const { category, dailyRate, productValue, rentalDays, isOptional = false } = params;
  
  // Get base insurance rate for category
  const baseRate = INSURANCE_RATES[category.toLowerCase()] || INSURANCE_RATES.other;
  
  // Apply value-based risk multiplier
  const riskMultiplier = VALUE_RISK_MULTIPLIERS.find(
    range => productValue >= range.min && productValue < range.max
  )?.multiplier || 1.0;
  
  // Apply duration discount
  const durationDiscount = DURATION_DISCOUNTS
    .filter(d => rentalDays >= d.minDays)
    .reduce((max, current) => current.discount > max ? current.discount : max, 0);
  
  // Calculate final insurance rate
  const adjustedRate = baseRate * riskMultiplier * (1 - durationDiscount);
  
  // Calculate fees
  const dailyInsuranceFee = Math.round((dailyRate * adjustedRate) * 100) / 100;
  const totalInsuranceFee = Math.round((dailyInsuranceFee * rentalDays) * 100) / 100;
  
  // Calculate savings from duration discount
  const savingsAmount = durationDiscount > 0 
    ? Math.round((dailyRate * baseRate * riskMultiplier * durationDiscount * rentalDays) * 100) / 100
    : 0;
  
  // Determine coverage amounts based on product value
  const coverage = {
    damageProtection: Math.min(productValue, 10000), // Max $10k damage coverage
    theftProtection: Math.min(productValue, 15000),  // Max $15k theft coverage
    liabilityProtection: 50000 // Standard $50k liability
  };
  
  // Recommend insurance for high-value items or high-risk categories
  const isRecommended = productValue > 500 || 
                       ['electronics', 'vehicles', 'tools'].includes(category.toLowerCase()) ||
                       !isOptional;
  
  return {
    dailyInsuranceFee,
    totalInsuranceFee,
    insuranceRate: adjustedRate,
    coverage,
    isRecommended,
    ...(savingsAmount > 0 && { savings: savingsAmount })
  };
};

/**
 * Get insurance options for a product
 */
export const getInsuranceOptions = (category: string, productValue: number) => {
  const baseRate = INSURANCE_RATES[category.toLowerCase()] || INSURANCE_RATES.other;
  
  return {
    basicPlan: {
      name: 'Basic Protection',
      rate: baseRate * 0.7,
      coverage: {
        damageProtection: Math.min(productValue * 0.8, 5000),
        theftProtection: Math.min(productValue * 0.8, 7500),
        liabilityProtection: 25000
      },
      features: ['Accidental damage coverage', 'Basic theft protection', 'Limited liability']
    },
    standardPlan: {
      name: 'Standard Protection',
      rate: baseRate,
      coverage: {
        damageProtection: Math.min(productValue, 10000),
        theftProtection: Math.min(productValue, 15000),
        liabilityProtection: 50000
      },
      features: ['Full damage coverage', 'Comprehensive theft protection', 'Standard liability', '24/7 support']
    },
    premiumPlan: {
      name: 'Premium Protection',
      rate: baseRate * 1.3,
      coverage: {
        damageProtection: Math.min(productValue * 1.2, 20000),
        theftProtection: Math.min(productValue * 1.2, 25000),
        liabilityProtection: 100000
      },
      features: ['Enhanced damage coverage', 'Premium theft protection', 'Extended liability', 'Priority support', 'Replacement guarantee']
    }
  };
};

/**
 * Check if insurance is mandatory for a product
 */
export const isInsuranceMandatory = (category: string, productValue: number): boolean => {
  // Insurance is mandatory for high-value items or high-risk categories
  return productValue > 2000 || 
         ['vehicles', 'electronics'].includes(category.toLowerCase());
};

/**
 * Get insurance recommendations based on product details
 */
export const getInsuranceRecommendation = (
  category: string, 
  productValue: number, 
  rentalDays: number
): string => {
  if (isInsuranceMandatory(category, productValue)) {
    return 'Insurance is required for this item due to its high value or category risk.';
  }
  
  if (productValue > 1000) {
    return 'We strongly recommend insurance for this high-value item to protect both you and the renter.';
  }
  
  if (rentalDays >= 7) {
    return 'Consider insurance for longer rentals - you\'ll get a discount and better peace of mind.';
  }
  
  if (['tools', 'sports', 'appliances'].includes(category.toLowerCase())) {
    return 'Insurance is recommended for this category due to higher usage risks.';
  }
  
  return 'Insurance is optional but recommended for additional protection.';
};
