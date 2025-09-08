// Micro-Insurance Service - Automatic insurance calculation for all rentals
// Even small items like chargers get protection through micro-fees

import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';

export interface InsurancePolicy {
  id: string;
  bookingId: string;
  productId: string;
  productValue: number;
  coverageAmount: number;
  premiumAmount: number;
  deductible: number;
  policyType: 'basic' | 'premium' | 'comprehensive';
  startDate: Date;
  endDate: Date;
  status: 'active' | 'expired' | 'claimed' | 'cancelled';
  claimHistory: InsuranceClaim[];
}

export interface InsuranceClaim {
  id: string;
  policyId: string;
  claimDate: Date;
  damageType: 'minor' | 'major' | 'total_loss' | 'theft';
  estimatedCost: number;
  approvedAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  evidence: {
    photos: string[];
    videos: string[];
    aiAnalysisReport: any;
  };
}

// Insurance calculation tiers based on product value
const INSURANCE_TIERS = {
  MICRO: { // ₹0 - ₹500
    premiumRate: 0.08, // 8% of daily rental
    coverageRate: 0.8, // 80% of product value
    deductible: 100,
    maxCoverage: 500
  },
  BASIC: { // ₹501 - ₹5000
    premiumRate: 0.06, // 6% of daily rental
    coverageRate: 0.85, // 85% of product value
    deductible: 200,
    maxCoverage: 5000
  },
  STANDARD: { // ₹5001 - ₹25000
    premiumRate: 0.05, // 5% of daily rental
    coverageRate: 0.9, // 90% of product value
    deductible: 500,
    maxCoverage: 25000
  },
  PREMIUM: { // ₹25001+
    premiumRate: 0.04, // 4% of daily rental
    coverageRate: 0.95, // 95% of product value
    deductible: 1000,
    maxCoverage: 250000
  }
};

/**
 * Calculate micro-insurance premium and coverage
 */
export const calculateInsurance = (
  productValue: number,
  dailyRentalRate: number,
  rentalDays: number,
  honorScore: number = 100
): {
  premiumAmount: number;
  coverageAmount: number;
  deductible: number;
  policyType: 'basic' | 'premium' | 'comprehensive';
  breakdown: {
    basePremium: number;
    honorScoreDiscount: number;
    totalPremium: number;
  };
} => {
  // Determine insurance tier
  let tier = INSURANCE_TIERS.MICRO;
  let policyType: 'basic' | 'premium' | 'comprehensive' = 'basic';
  
  if (productValue <= 500) {
    tier = INSURANCE_TIERS.MICRO;
    policyType = 'basic';
  } else if (productValue <= 5000) {
    tier = INSURANCE_TIERS.BASIC;
    policyType = 'basic';
  } else if (productValue <= 25000) {
    tier = INSURANCE_TIERS.STANDARD;
    policyType = 'premium';
  } else {
    tier = INSURANCE_TIERS.PREMIUM;
    policyType = 'comprehensive';
  }

  // Calculate base premium
  const totalRentalAmount = dailyRentalRate * rentalDays;
  const basePremium = Math.round(totalRentalAmount * tier.premiumRate);
  
  // Honor Score discount (higher score = lower premium)
  let honorScoreDiscount = 0;
  if (honorScore >= 90) {
    honorScoreDiscount = basePremium * 0.2; // 20% discount for Platinum
  } else if (honorScore >= 80) {
    honorScoreDiscount = basePremium * 0.1; // 10% discount for Gold
  } else if (honorScore < 50) {
    honorScoreDiscount = -basePremium * 0.15; // 15% penalty for low scores
  }

  const totalPremium = Math.max(5, Math.round(basePremium - honorScoreDiscount)); // Minimum ₹5 premium
  const coverageAmount = Math.min(productValue * tier.coverageRate, tier.maxCoverage);

  return {
    premiumAmount: totalPremium,
    coverageAmount: Math.round(coverageAmount),
    deductible: tier.deductible,
    policyType,
    breakdown: {
      basePremium,
      honorScoreDiscount,
      totalPremium
    }
  };
};

/**
 * Create insurance policy for a booking
 */
export const createInsurancePolicy = async (
  bookingId: string,
  productId: string,
  productValue: number,
  dailyRate: number,
  rentalDays: number,
  startDate: Date,
  honorScore: number = 100
): Promise<InsurancePolicy> => {
  const insurance = calculateInsurance(productValue, dailyRate, rentalDays, honorScore);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + rentalDays);

  const policy: InsurancePolicy = {
    id: `policy_${bookingId}_${Date.now()}`,
    bookingId,
    productId,
    productValue,
    coverageAmount: insurance.coverageAmount,
    premiumAmount: insurance.premiumAmount,
    deductible: insurance.deductible,
    policyType: insurance.policyType,
    startDate,
    endDate,
    status: 'active',
    claimHistory: []
  };

  await setDoc(doc(db, 'insurancePolicies', policy.id), policy);
  return policy;
};

/**
 * File insurance claim with AI damage analysis
 */
export const fileInsuranceClaim = async (
  policyId: string,
  damageType: 'minor' | 'major' | 'total_loss' | 'theft',
  estimatedCost: number,
  evidence: {
    photos: string[];
    videos: string[];
    aiAnalysisReport: any;
  }
): Promise<InsuranceClaim> => {
  const claim: InsuranceClaim = {
    id: `claim_${policyId}_${Date.now()}`,
    policyId,
    claimDate: new Date(),
    damageType,
    estimatedCost,
    approvedAmount: 0,
    status: 'pending',
    evidence
  };

  // Auto-approve small claims under certain conditions
  const policy = await getInsurancePolicy(policyId);
  if (policy && shouldAutoApproveClaim(claim, policy)) {
    claim.status = 'approved';
    claim.approvedAmount = calculateApprovedAmount(claim, policy);
  }

  // Save claim to policy
  const policyRef = doc(db, 'insurancePolicies', policyId);
  const policyDoc = await getDoc(policyRef);
  
  if (policyDoc.exists()) {
    const currentPolicy = policyDoc.data() as InsurancePolicy;
    await updateDoc(policyRef, {
      claimHistory: [...currentPolicy.claimHistory, claim]
    });
  }

  return claim;
};

/**
 * Get insurance policy by ID
 */
export const getInsurancePolicy = async (policyId: string): Promise<InsurancePolicy | null> => {
  const policyDoc = await getDoc(doc(db, 'insurancePolicies', policyId));
  return policyDoc.exists() ? policyDoc.data() as InsurancePolicy : null;
};

/**
 * Get insurance policies for a booking
 */
export const getInsurancePoliciesForBooking = async (bookingId: string): Promise<InsurancePolicy[]> => {
  const q = query(
    collection(db, 'insurancePolicies'),
    where('bookingId', '==', bookingId)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as InsurancePolicy);
};

/**
 * Determine if claim should be auto-approved
 */
const shouldAutoApproveClaim = (claim: InsuranceClaim, policy: InsurancePolicy): boolean => {
  // Auto-approve conditions:
  // 1. Minor damage under ₹500
  // 2. AI analysis confidence > 85%
  // 3. No previous claims on this policy
  
  if (claim.damageType === 'minor' && 
      claim.estimatedCost <= 500 && 
      policy.claimHistory.length === 0 &&
      claim.evidence.aiAnalysisReport?.confidence > 85) {
    return true;
  }
  
  return false;
};

/**
 * Calculate approved claim amount
 */
const calculateApprovedAmount = (claim: InsuranceClaim, policy: InsurancePolicy): number => {
  let approvedAmount = claim.estimatedCost;
  
  // Apply deductible
  approvedAmount = Math.max(0, approvedAmount - policy.deductible);
  
  // Cap at coverage amount
  approvedAmount = Math.min(approvedAmount, policy.coverageAmount);
  
  // Apply damage type multipliers
  switch (claim.damageType) {
    case 'minor':
      approvedAmount = Math.min(approvedAmount, policy.coverageAmount * 0.3);
      break;
    case 'major':
      approvedAmount = Math.min(approvedAmount, policy.coverageAmount * 0.7);
      break;
    case 'total_loss':
    case 'theft':
      approvedAmount = policy.coverageAmount;
      break;
  }
  
  return Math.round(approvedAmount);
};

/**
 * Process insurance payout
 */
export const processInsurancePayout = async (
  claimId: string,
  policyId: string,
  approvedAmount: number
): Promise<boolean> => {
  try {
    // Update claim status
    const policyRef = doc(db, 'insurancePolicies', policyId);
    const policyDoc = await getDoc(policyRef);
    
    if (!policyDoc.exists()) return false;
    
    const policy = policyDoc.data() as InsurancePolicy;
    const updatedClaims = policy.claimHistory.map(claim => 
      claim.id === claimId 
        ? { ...claim, status: 'paid' as const, approvedAmount }
        : claim
    );
    
    await updateDoc(policyRef, {
      claimHistory: updatedClaims
    });
    
    // In a real implementation, this would integrate with payment systems
    // to transfer funds to the lender
    
    return true;
  } catch (error) {
    console.error('Error processing insurance payout:', error);
    return false;
  }
};

/**
 * Get insurance statistics for analytics
 */
export const getInsuranceStats = async (): Promise<{
  totalPolicies: number;
  totalPremiumCollected: number;
  totalClaimsPaid: number;
  claimRatio: number;
  profitMargin: number;
}> => {
  const policiesSnapshot = await getDocs(collection(db, 'insurancePolicies'));
  const policies = policiesSnapshot.docs.map(doc => doc.data() as InsurancePolicy);
  
  const totalPolicies = policies.length;
  const totalPremiumCollected = policies.reduce((sum, policy) => sum + policy.premiumAmount, 0);
  
  const allClaims = policies.flatMap(policy => policy.claimHistory);
  const paidClaims = allClaims.filter(claim => claim.status === 'paid');
  const totalClaimsPaid = paidClaims.reduce((sum, claim) => sum + claim.approvedAmount, 0);
  
  const claimRatio = totalPremiumCollected > 0 ? totalClaimsPaid / totalPremiumCollected : 0;
  const profitMargin = totalPremiumCollected - totalClaimsPaid;
  
  return {
    totalPolicies,
    totalPremiumCollected,
    totalClaimsPaid,
    claimRatio,
    profitMargin
  };
};
